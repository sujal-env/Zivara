const { query } = require('../config/database');

const createError = (status, msg) => { const e = new Error(msg); e.statusCode = status; return e; };

const getWishlist = async (req, res) => {
  const { rows } = await query(
    `SELECT w.id, w.product_id, w.created_at,
            p.name, p.slug, p.price, p.compare_price, p.stock_quantity,
            (SELECT url FROM product_images WHERE product_id = p.id AND is_primary = true LIMIT 1) as image
     FROM wishlists w
     JOIN products p ON w.product_id = p.id
     WHERE w.user_id = $1 AND p.is_active = true
     ORDER BY w.created_at DESC`,
    [req.user.id]
  );
  res.json({ success: true, data: rows });
};

const addToWishlist = async (req, res, next) => {
  const { product_id } = req.body;
  if (!product_id) return next(createError(400, 'product_id required'));

  await query(
    'INSERT INTO wishlists (user_id, product_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
    [req.user.id, product_id]
  );
  res.json({ success: true, message: 'Added to wishlist' });
};

const removeFromWishlist = async (req, res) => {
  await query('DELETE FROM wishlists WHERE user_id = $1 AND product_id = $2', [req.user.id, req.params.productId]);
  res.json({ success: true, message: 'Removed from wishlist' });
};

module.exports = { getWishlist, addToWishlist, removeFromWishlist };
