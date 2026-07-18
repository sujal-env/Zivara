const { query } = require('../config/database');

const createError = (status, msg) => { const e = new Error(msg); e.statusCode = status; return e; };

const getOrCreateCart = async (userId, sessionId) => {
  if (userId) {
    // Get or create the user's cart
    let { rows } = await query('SELECT * FROM carts WHERE user_id = $1 ORDER BY created_at DESC LIMIT 1', [userId]);
    let userCart = rows[0];
    if (!userCart) {
      const created = await query('INSERT INTO carts (user_id) VALUES ($1) RETURNING *', [userId]);
      userCart = created.rows[0];
    }

    // Merge items from any duplicate older user carts into the newest, then delete them
    const { rows: oldCarts } = await query('SELECT id FROM carts WHERE user_id = $1 AND id != $2', [userId, userCart.id]);
    for (const old of oldCarts) {
      const { rows: oldItems } = await query('SELECT * FROM cart_items WHERE cart_id = $1', [old.id]);
      for (const item of oldItems) {
        await query(
          `INSERT INTO cart_items (cart_id, product_id, variant_id, quantity)
           VALUES ($1, $2, $3, $4)
           ON CONFLICT (cart_id, product_id, variant_id)
           DO UPDATE SET quantity = cart_items.quantity + EXCLUDED.quantity`,
          [userCart.id, item.product_id, item.variant_id, item.quantity]
        );
      }
      await query('DELETE FROM carts WHERE id = $1', [old.id]);
    }

    // If a session cart exists, merge its items into the user cart then delete it
    if (sessionId) {
      const { rows: sessionRows } = await query('SELECT * FROM carts WHERE session_id = $1 LIMIT 1', [sessionId]);
      const sessionCart = sessionRows[0];
      if (sessionCart && sessionCart.id !== userCart.id) {
        const { rows: sessionItems } = await query('SELECT * FROM cart_items WHERE cart_id = $1', [sessionCart.id]);
        for (const item of sessionItems) {
          await query(
            `INSERT INTO cart_items (cart_id, product_id, variant_id, quantity)
             VALUES ($1, $2, $3, $4)
             ON CONFLICT (cart_id, product_id, variant_id)
             DO UPDATE SET quantity = cart_items.quantity + EXCLUDED.quantity`,
            [userCart.id, item.product_id, item.variant_id, item.quantity]
          );
        }
        await query('DELETE FROM carts WHERE id = $1', [sessionCart.id]);
      }
    }

    return userCart;
  }
  if (sessionId) {
    const { rows } = await query('SELECT * FROM carts WHERE session_id = $1 ORDER BY created_at DESC LIMIT 1', [sessionId]);
    if (rows[0]) return rows[0];
    const created = await query('INSERT INTO carts (session_id) VALUES ($1) RETURNING *', [sessionId]);
    return created.rows[0];
  }
  throw createError(400, 'User or session required');
};

const getCartItems = async (cartId) => {
  const { rows } = await query(
    `SELECT ci.id, ci.quantity, ci.product_id, ci.variant_id,
            p.name, p.slug, p.price, p.compare_price, p.stock_quantity,
            pv.size, pv.color, pv.price_adjustment,
            (SELECT url FROM product_images WHERE product_id = p.id AND is_primary = true LIMIT 1) as image
     FROM cart_items ci
     JOIN products p ON ci.product_id = p.id
     LEFT JOIN product_variants pv ON ci.variant_id = pv.id
     WHERE ci.cart_id = $1`,
    [cartId]
  );
  return rows;
};

const getCart = async (req, res) => {
  const userId = req.user?.id;
  const sessionId = req.headers['x-session-id'];
  const cart = await getOrCreateCart(userId, sessionId);
  const items = await getCartItems(cart.id);

  const subtotal = items.reduce((sum, item) => {
    const price = parseFloat(item.price) + parseFloat(item.price_adjustment || 0);
    return sum + price * item.quantity;
  }, 0);

  res.json({ success: true, data: { cart_id: cart.id, items, subtotal, item_count: items.length } });
};

const addToCart = async (req, res, next) => {
  const { product_id, variant_id, quantity = 1 } = req.body;
  if (!product_id) return next(createError(400, 'product_id required'));

  const userId = req.user?.id;
  const sessionId = req.headers['x-session-id'];
  const cart = await getOrCreateCart(userId, sessionId);

  // Check product exists and has stock
  const { rows: productRows } = await query('SELECT id, stock_quantity FROM products WHERE id = $1 AND is_active = true', [product_id]);
  if (!productRows[0]) return next(createError(404, 'Product not found'));
  if (productRows[0].stock_quantity < quantity) return next(createError(400, 'Insufficient stock'));

  // Upsert cart item
  await query(
    `INSERT INTO cart_items (cart_id, product_id, variant_id, quantity)
     VALUES ($1, $2, $3, $4)
     ON CONFLICT (cart_id, product_id, variant_id)
     DO UPDATE SET quantity = cart_items.quantity + $4`,
    [cart.id, product_id, variant_id || null, quantity]
  );

  const items = await getCartItems(cart.id);
  res.json({ success: true, message: 'Added to cart', data: { items, item_count: items.length } });
};

const updateCartItem = async (req, res, next) => {
  const { itemId } = req.params;
  const { quantity } = req.body;
  if (!quantity || quantity < 1) return next(createError(400, 'Valid quantity required'));

  const userId = req.user?.id;
  const sessionId = req.headers['x-session-id'];
  const cart = await getOrCreateCart(userId, sessionId);

  await query('UPDATE cart_items SET quantity = $1 WHERE id = $2 AND cart_id = $3', [quantity, itemId, cart.id]);
  const items = await getCartItems(cart.id);
  res.json({ success: true, data: { items } });
};

const removeCartItem = async (req, res) => {
  const { itemId } = req.params;
  const userId = req.user?.id;
  const sessionId = req.headers['x-session-id'];
  const cart = await getOrCreateCart(userId, sessionId);

  await query('DELETE FROM cart_items WHERE id = $1 AND cart_id = $2', [itemId, cart.id]);
  const items = await getCartItems(cart.id);
  res.json({ success: true, data: { items } });
};

const clearCart = async (req, res) => {
  const userId = req.user?.id;
  const sessionId = req.headers['x-session-id'];
  const cart = await getOrCreateCart(userId, sessionId);
  await query('DELETE FROM cart_items WHERE cart_id = $1', [cart.id]);
  res.json({ success: true, message: 'Cart cleared' });
};

const applyCoupon = async (req, res, next) => {
  const { code } = req.body;
  if (!code) return next(createError(400, 'Coupon code required'));

  const { rows } = await query(
    `SELECT * FROM coupons WHERE code = $1 AND is_active = true AND valid_from <= NOW() AND valid_until >= NOW()
     AND (usage_limit IS NULL OR used_count < usage_limit)`,
    [code.toUpperCase()]
  );
  if (!rows[0]) return next(createError(400, 'Invalid or expired coupon code'));

  const coupon = rows[0];
  res.json({
    success: true,
    data: { code: coupon.code, type: coupon.type, value: coupon.value, max_discount: coupon.max_discount, min_order_amount: coupon.min_order_amount },
  });
};

module.exports = { getCart, addToCart, updateCartItem, removeCartItem, clearCart, applyCoupon };
