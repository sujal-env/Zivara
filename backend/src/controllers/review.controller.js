const { query } = require('../config/database');

const createError = (status, msg) => { const e = new Error(msg); e.statusCode = status; return e; };

const getProductReviews = async (req, res) => {
  const { productId } = req.params;
  const { page = 1, limit = 10 } = req.query;
  const offset = (Number(page) - 1) * Number(limit);

  const countResult = await query('SELECT COUNT(*) FROM reviews WHERE product_id = $1 AND is_approved = true', [productId]);
  const total = parseInt(countResult.rows[0].count);

  const { rows } = await query(
    `SELECT r.id, r.rating, r.title, r.body, r.images, r.is_verified_purchase, r.helpful_count, r.created_at,
            u.name as reviewer_name, u.avatar_url
     FROM reviews r JOIN users u ON r.user_id = u.id
     WHERE r.product_id = $1 AND r.is_approved = true
     ORDER BY r.helpful_count DESC, r.created_at DESC
     LIMIT $2 OFFSET $3`,
    [productId, Number(limit), offset]
  );

  // Rating distribution
  const distResult = await query(
    'SELECT rating, COUNT(*) as count FROM reviews WHERE product_id = $1 AND is_approved = true GROUP BY rating',
    [productId]
  );
  const distribution = Object.fromEntries(distResult.rows.map(r => [r.rating, parseInt(r.count)]));

  res.json({ success: true, data: rows, distribution, pagination: { total, page: Number(page), totalPages: Math.ceil(total / Number(limit)) } });
};

const createReview = async (req, res, next) => {
  const { product_id, rating, title, body } = req.body;
  if (!product_id || !rating) return next(createError(400, 'product_id and rating required'));
  if (rating < 1 || rating > 5) return next(createError(400, 'Rating must be 1-5'));

  // Check if user bought this product
  const purchaseCheck = await query(
    `SELECT 1 FROM orders o JOIN order_items oi ON o.id = oi.order_id
     WHERE o.user_id = $1 AND oi.product_id = $2 AND o.status = 'delivered' LIMIT 1`,
    [req.user.id, product_id]
  );
  const isVerifiedPurchase = purchaseCheck.rows.length > 0;

  const { rows } = await query(
    `INSERT INTO reviews (product_id, user_id, rating, title, body, is_verified_purchase, is_approved)
     VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
    [product_id, req.user.id, rating, title || null, body || null, isVerifiedPurchase, isVerifiedPurchase]
  );

  res.status(201).json({ success: true, message: isVerifiedPurchase ? 'Review published' : 'Review submitted for approval', data: rows[0] });
};

module.exports = { getProductReviews, createReview };
