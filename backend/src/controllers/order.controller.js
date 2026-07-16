const { query, getClient } = require('../config/database');
const { generateOrderNumber } = require('../utils/helpers');
const razorpay = require('../config/razorpay');
const crypto = require('crypto');
const config = require('../config');
const { sendOrderConfirmation } = require('../utils/emailService');

const createError = (status, msg) => { const e = new Error(msg); e.statusCode = status; return e; };

const createOrder = async (req, res, next) => {
  const { address_id, payment_method, coupon_code, notes } = req.body;
  const userId = req.user.id;

  if (!address_id || !payment_method) return next(createError(400, 'Address and payment method required'));

  const client = await getClient();
  try {
    await client.query('BEGIN');

    // Get address
    const addrResult = await client.query('SELECT * FROM addresses WHERE id = $1 AND user_id = $2', [address_id, userId]);
    if (!addrResult.rows[0]) return next(createError(404, 'Address not found'));
    const address = addrResult.rows[0];

    // Get cart
    const cartResult = await client.query('SELECT * FROM carts WHERE user_id = $1 ORDER BY created_at DESC LIMIT 1', [userId]);
    if (!cartResult.rows[0]) return next(createError(400, 'Cart is empty'));
    const cart = cartResult.rows[0];

    const itemsResult = await client.query(
      `SELECT ci.*, p.name, p.price, p.stock_quantity, p.sku,
              (SELECT url FROM product_images WHERE product_id = p.id AND is_primary = true LIMIT 1) as product_image,
              pv.price_adjustment, pv.sku as variant_sku
       FROM cart_items ci
       JOIN products p ON ci.product_id = p.id
       LEFT JOIN product_variants pv ON ci.variant_id = pv.id
       WHERE ci.cart_id = $1`,
      [cart.id]
    );
    if (!itemsResult.rows.length) return next(createError(400, 'Cart is empty'));

    // Check stock
    for (const item of itemsResult.rows) {
      if (item.stock_quantity < item.quantity) {
        throw createError(400, `"${item.name}" only has ${item.stock_quantity} in stock`);
      }
    }

    // Calculate totals
    let subtotal = itemsResult.rows.reduce((sum, item) => {
      const price = parseFloat(item.price) + parseFloat(item.price_adjustment || 0);
      return sum + price * item.quantity;
    }, 0);

    let discount = 0;
    let appliedCoupon = null;

    if (coupon_code) {
      const couponResult = await client.query(
        `SELECT * FROM coupons WHERE code = $1 AND is_active = true AND valid_from <= NOW() AND valid_until >= NOW()
         AND (usage_limit IS NULL OR used_count < usage_limit)`,
        [coupon_code.toUpperCase()]
      );
      if (couponResult.rows[0]) {
        const coupon = couponResult.rows[0];
        if (subtotal >= parseFloat(coupon.min_order_amount)) {
          appliedCoupon = coupon;
          if (coupon.type === 'percent') discount = (subtotal * parseFloat(coupon.value)) / 100;
          if (coupon.type === 'fixed') discount = parseFloat(coupon.value);
          if (coupon.max_discount) discount = Math.min(discount, parseFloat(coupon.max_discount));
        }
      }
    }

    const shipping = subtotal - discount >= 1299 ? 0 : 99;
    const tax = 0;
    const total = subtotal - discount + shipping + tax;

    const orderNumber = generateOrderNumber();
    const shippingAddress = {
      name: address.name, phone: address.phone,
      line1: address.line1, line2: address.line2,
      city: address.city, state: address.state,
      pincode: address.pincode, country: address.country,
    };

    // Create order
    const orderResult = await client.query(
      `INSERT INTO orders (order_number, user_id, address_id, shipping_address, subtotal, discount, shipping_cost, tax, total,
                          coupon_id, coupon_code, payment_method, status, payment_status, notes)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,'pending','pending',$13)
       RETURNING *`,
      [orderNumber, userId, address_id, shippingAddress, subtotal, discount, shipping, tax, total,
       appliedCoupon?.id || null, coupon_code?.toUpperCase() || null, payment_method, notes || null]
    );
    const order = orderResult.rows[0];

    // Insert order items + update stock
    for (const item of itemsResult.rows) {
      const price = parseFloat(item.price) + parseFloat(item.price_adjustment || 0);
      await client.query(
        `INSERT INTO order_items (order_id, product_id, variant_id, product_name, product_image, sku, quantity, unit_price, total_price)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
        [order.id, item.product_id, item.variant_id || null, item.name, item.product_image,
         item.variant_sku || item.sku, item.quantity, price, price * item.quantity]
      );
      await client.query('UPDATE products SET stock_quantity = stock_quantity - $1 WHERE id = $2', [item.quantity, item.product_id]);
    }

    // Update coupon usage
    if (appliedCoupon) {
      await client.query('UPDATE coupons SET used_count = used_count + 1 WHERE id = $1', [appliedCoupon.id]);
      await client.query('INSERT INTO coupon_usage (coupon_id, user_id, order_id) VALUES ($1,$2,$3)', [appliedCoupon.id, userId, order.id]);
    }

    // Status history
    await client.query('INSERT INTO order_status_history (order_id, status, note) VALUES ($1,$2,$3)', [order.id, 'pending', 'Order placed']);

    // Razorpay order (for online payments)
    let razorpayOrder = null;
    if (payment_method !== 'cod') {
      try {
        razorpayOrder = await razorpay.orders.create({
          amount: Math.round(total * 100),
          currency: 'INR',
          receipt: orderNumber,
          notes: { orderId: order.id },
        });
      } catch (rzpErr) {
        throw createError(502, `Payment gateway error: ${rzpErr.error?.description || rzpErr.message || 'Razorpay unavailable'}`);
      }
      await client.query('UPDATE orders SET razorpay_order_id = $1 WHERE id = $2', [razorpayOrder.id, order.id]);
    } else {
      await client.query('UPDATE orders SET status = $1, payment_status = $2 WHERE id = $3', ['confirmed', 'pending', order.id]);
      await client.query('DELETE FROM carts WHERE id = $1', [cart.id]);
    }

    await client.query('COMMIT');

    // Send confirmation email (non-blocking)
    const orderWithItems = { ...order, items: itemsResult.rows };
    const { rows: userRows } = await query('SELECT email FROM users WHERE id = $1', [userId]);
    sendOrderConfirmation(userRows[0].email, orderWithItems).catch(() => {});

    res.status(201).json({
      success: true,
      data: {
        order: { ...order, items: itemsResult.rows },
        razorpayOrder,
        razorpayKeyId: config.razorpay.keyId,
      },
    });
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
};

const verifyPayment = async (req, res, next) => {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature, order_id } = req.body;

  const sign = `${razorpay_order_id}|${razorpay_payment_id}`;
  const expectedSig = crypto.createHmac('sha256', config.razorpay.keySecret).update(sign).digest('hex');

  if (expectedSig !== razorpay_signature) return next(createError(400, 'Payment verification failed'));

  await query(
    `UPDATE orders SET payment_status = 'paid', status = 'confirmed',
     razorpay_payment_id = $1, razorpay_signature = $2, updated_at = NOW()
     WHERE id = $3 AND razorpay_order_id = $4`,
    [razorpay_payment_id, razorpay_signature, order_id, razorpay_order_id]
  );

  await query('INSERT INTO order_status_history (order_id, status, note) VALUES ($1,$2,$3)', [order_id, 'confirmed', 'Payment verified']);

  // Clear cart after successful payment
  await query('DELETE FROM carts WHERE user_id = (SELECT user_id FROM orders WHERE id = $1)', [order_id]);

  res.json({ success: true, message: 'Payment verified successfully' });
};

const getUserOrders = async (req, res) => {
  const userId = req.user.id;
  const { page = 1, limit = 10 } = req.query;
  const offset = (Number(page) - 1) * Number(limit);

  const countResult = await query('SELECT COUNT(*) FROM orders WHERE user_id = $1', [userId]);
  const total = parseInt(countResult.rows[0].count);

  const { rows } = await query(
    `SELECT o.id, o.order_number, o.total, o.status, o.payment_status, o.payment_method, o.created_at,
            (SELECT COUNT(*) FROM order_items WHERE order_id = o.id) as item_count,
            (SELECT product_image FROM order_items WHERE order_id = o.id LIMIT 1) as first_item_image
     FROM orders o WHERE o.user_id = $1
     ORDER BY o.created_at DESC LIMIT $2 OFFSET $3`,
    [userId, Number(limit), offset]
  );

  res.json({ success: true, data: rows, pagination: { total, page: Number(page), limit: Number(limit), totalPages: Math.ceil(total / Number(limit)) } });
};

const getOrderById = async (req, res, next) => {
  const { orderId } = req.params;
  const userId = req.user.id;

  const { rows } = await query('SELECT * FROM orders WHERE id = $1 AND user_id = $2', [orderId, userId]);
  if (!rows[0]) return next(createError(404, 'Order not found'));

  const order = rows[0];
  const [itemsResult, historyResult] = await Promise.all([
    query('SELECT * FROM order_items WHERE order_id = $1', [orderId]),
    query('SELECT * FROM order_status_history WHERE order_id = $1 ORDER BY created_at ASC', [orderId]),
  ]);

  order.items = itemsResult.rows;
  order.status_history = historyResult.rows;

  res.json({ success: true, data: order });
};

const cancelOrder = async (req, res, next) => {
  const { orderId } = req.params;
  const { reason } = req.body;
  const userId = req.user.id;

  const { rows } = await query('SELECT * FROM orders WHERE id = $1 AND user_id = $2', [orderId, userId]);
  if (!rows[0]) return next(createError(404, 'Order not found'));

  const order = rows[0];
  if (!['pending', 'confirmed'].includes(order.status)) {
    return next(createError(400, 'Order cannot be cancelled at this stage'));
  }

  await query('UPDATE orders SET status = $1, cancel_reason = $2, updated_at = NOW() WHERE id = $3', ['cancelled', reason || null, orderId]);
  await query('INSERT INTO order_status_history (order_id, status, note, created_by) VALUES ($1,$2,$3,$4)', [orderId, 'cancelled', reason || 'Cancelled by customer', userId]);

  // Restore stock
  const items = await query('SELECT product_id, quantity FROM order_items WHERE order_id = $1', [orderId]);
  for (const item of items.rows) {
    await query('UPDATE products SET stock_quantity = stock_quantity + $1 WHERE id = $2', [item.quantity, item.product_id]);
  }

  res.json({ success: true, message: 'Order cancelled successfully' });
};

module.exports = { createOrder, verifyPayment, getUserOrders, getOrderById, cancelOrder };
