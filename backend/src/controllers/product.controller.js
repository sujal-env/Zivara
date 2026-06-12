const { query } = require('../config/database');
const { cache } = require('../config/redis');
const { paginationMeta } = require('../utils/helpers');

const createError = (status, msg) => { const e = new Error(msg); e.statusCode = status; return e; };

const getProducts = async (req, res) => {
  const {
    category, metal_type, metal_color, gemstone, occasion, tags, product_style,
    price_min, price_max, is_featured, is_new_arrival, is_bestseller,
    sort = 'created_at_desc', search,
    page = 1, limit = 24,
  } = req.query;

  const offset = (Number(page) - 1) * Number(limit);
  const conditions = ['p.is_active = true'];
  const params = [];
  let paramIdx = 1;

  if (category) {
    const slugs = category.split(',').map(s => s.trim()).filter(Boolean);
    if (slugs.length === 1) {
      conditions.push(`c.slug = $${paramIdx++}`);
      params.push(slugs[0]);
    } else {
      conditions.push(`c.slug = ANY($${paramIdx++})`);
      params.push(slugs);
    }
  }
  if (metal_type) {
    conditions.push(`p.metal_type = $${paramIdx++}`);
    params.push(metal_type);
  }
  if (metal_color) {
    const colors = metal_color.split(',').map(s => s.trim()).filter(Boolean);
    if (colors.length === 1) {
      conditions.push(`EXISTS (SELECT 1 FROM product_variants pv WHERE pv.product_id = p.id AND pv.color ILIKE $${paramIdx++})`);
      params.push(colors[0]);
    } else {
      conditions.push(`EXISTS (SELECT 1 FROM product_variants pv WHERE pv.product_id = p.id AND pv.color ILIKE ANY($${paramIdx++}))`);
      params.push(colors);
    }
  }
  if (gemstone) {
    conditions.push(`p.gemstone ILIKE $${paramIdx++}`);
    params.push(`%${gemstone}%`);
  }
  if (occasion) {
    const occ = occasion.split(',').map(s => s.trim()).filter(Boolean);
    if (occ.length === 1) {
      conditions.push(`p.occasion @> $${paramIdx++}`);
      params.push(`{${occ[0]}}`);
    } else {
      conditions.push(`(${occ.map(() => `p.occasion @> $${paramIdx++}`).join(' OR ')})`);
      occ.forEach(o => params.push(`{${o}}`));
    }
  }
  if (tags) {
    conditions.push(`p.tags @> $${paramIdx++}`);
    params.push(`{${tags}}`);
  }
  if (product_style) {
    const styles = product_style.split(',').map(s => s.trim()).filter(Boolean);
    if (styles.length === 1) {
      conditions.push(`p.product_style = $${paramIdx++}`);
      params.push(styles[0]);
    } else {
      conditions.push(`p.product_style = ANY($${paramIdx++})`);
      params.push(styles);
    }
  }
  if (price_min) {
    conditions.push(`p.price >= $${paramIdx++}`);
    params.push(Number(price_min));
  }
  if (price_max) {
    conditions.push(`p.price <= $${paramIdx++}`);
    params.push(Number(price_max));
  }
  if (is_featured === 'true') { conditions.push('p.is_featured = true'); }
  if (is_new_arrival === 'true') { conditions.push('p.is_new_arrival = true'); }
  if (is_bestseller === 'true') { conditions.push('p.is_bestseller = true'); }
  if (search) {
    conditions.push(`p.search_vector @@ plainto_tsquery('english', $${paramIdx++})`);
    params.push(search);
  }

  const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

  const sortMap = {
    relevance: 'p.is_bestseller DESC, p.is_featured DESC, p.created_at DESC',
    price_asc: 'p.price ASC',
    price_desc: 'p.price DESC',
    created_at_desc: 'p.created_at DESC',
  };
  const orderBy = sortMap[sort] || sortMap.relevance;

  const countResult = await query(
    `SELECT COUNT(*) FROM products p LEFT JOIN categories c ON p.category_id = c.id ${whereClause}`,
    params
  );
  const total = parseInt(countResult.rows[0].count);

  const result = await query(
    `SELECT p.id, p.name, p.slug, p.price, p.compare_price, p.metal_type, p.gemstone,
            p.product_style, p.average_rating, p.review_count, p.stock_quantity, p.is_featured,
            p.is_new_arrival, p.is_bestseller,
            c.name as category_name, c.slug as category_slug,
            (SELECT url FROM product_images WHERE product_id = p.id AND is_primary = true LIMIT 1) as primary_image
     FROM products p
     LEFT JOIN categories c ON p.category_id = c.id
     ${whereClause}
     ORDER BY ${orderBy}
     LIMIT $${paramIdx++} OFFSET $${paramIdx++}`,
    [...params, Number(limit), offset]
  );

  res.json({
    success: true,
    data: result.rows,
    pagination: paginationMeta(total, Number(page), Number(limit)),
  });
};

const getProductBySlug = async (req, res, next) => {
  const { slug } = req.params;
  const cacheKey = `product:${slug}`;
  const cached = await cache.get(cacheKey);
  if (cached) return res.json({ success: true, data: cached });

  const { rows } = await query(
    `SELECT p.*, c.name as category_name, c.slug as category_slug
     FROM products p
     LEFT JOIN categories c ON p.category_id = c.id
     WHERE p.slug = $1 AND p.is_active = true`,
    [slug]
  );
  if (!rows[0]) return next(createError(404, 'Product not found'));

  const product = rows[0];

  const [imagesResult, variantsResult, reviewsResult] = await Promise.all([
    query('SELECT * FROM product_images WHERE product_id = $1 ORDER BY position ASC', [product.id]),
    query('SELECT * FROM product_variants WHERE product_id = $1 AND is_active = true', [product.id]),
    query(
      `SELECT r.*, u.name as reviewer_name, u.avatar_url
       FROM reviews r JOIN users u ON r.user_id = u.id
       WHERE r.product_id = $1 AND r.is_approved = true
       ORDER BY r.created_at DESC LIMIT 10`,
      [product.id]
    ),
  ]);

  product.images = imagesResult.rows;
  product.variants = variantsResult.rows;
  product.reviews = reviewsResult.rows;

  await cache.set(cacheKey, product, 300);
  res.json({ success: true, data: product });
};

const getFeaturedProducts = async (req, res) => {
  const cacheKey = 'products:featured';
  const cached = await cache.get(cacheKey);
  if (cached) return res.json({ success: true, data: cached });

  const { rows } = await query(
    `SELECT p.id, p.name, p.slug, p.price, p.compare_price, p.metal_type,
            p.average_rating, p.review_count, p.is_new_arrival, p.is_bestseller,
            (SELECT url FROM product_images WHERE product_id = p.id AND is_primary = true LIMIT 1) as primary_image
     FROM products p
     WHERE p.is_active = true AND p.is_featured = true
     ORDER BY p.created_at DESC LIMIT 12`
  );

  await cache.set(cacheKey, rows, 600);
  res.json({ success: true, data: rows });
};

const searchProducts = async (req, res) => {
  const { q, limit = 10 } = req.query;
  if (!q || q.trim().length < 2) return res.json({ success: true, data: [] });

  const { rows } = await query(
    `SELECT p.id, p.name, p.slug, p.price,
            (SELECT url FROM product_images WHERE product_id = p.id AND is_primary = true LIMIT 1) as primary_image,
            ts_rank(p.search_vector, plainto_tsquery('english', $1)) as rank
     FROM products p
     WHERE p.is_active = true AND p.search_vector @@ plainto_tsquery('english', $1)
     ORDER BY rank DESC LIMIT $2`,
    [q.trim(), Number(limit)]
  );

  res.json({ success: true, data: rows });
};

module.exports = { getProducts, getProductBySlug, getFeaturedProducts, searchProducts };
