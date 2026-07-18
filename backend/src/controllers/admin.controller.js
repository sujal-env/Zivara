const { query, getClient } = require('../config/database');
const { cache } = require('../config/redis');
const cloudinary = require('../config/cloudinary');
const { slugify, paginationMeta } = require('../utils/helpers');
const csv = require('csv-parser');
const { Readable } = require('stream');
const { sendRestockEmails } = require('./notification.controller');

const createError = (status, msg) => { const e = new Error(msg); e.statusCode = status; return e; };

// ===================== DASHBOARD ANALYTICS =====================
const getAnalyticsOverview = async (req, res) => {
  const [revenue, orders, customers, products] = await Promise.all([
    query(`SELECT COALESCE(SUM(total),0) as total_revenue,
                  COALESCE(SUM(CASE WHEN created_at >= NOW() - INTERVAL '30 days' THEN total ELSE 0 END),0) as monthly_revenue
           FROM orders WHERE payment_status = 'paid'`),
    query(`SELECT COUNT(*) as total,
                  COUNT(CASE WHEN created_at >= NOW() - INTERVAL '30 days' THEN 1 END) as monthly
           FROM orders`),
    query(`SELECT COUNT(*) as total FROM users WHERE role = 'customer'`),
    query(`SELECT COUNT(*) as total, COUNT(CASE WHEN stock_quantity <= low_stock_threshold THEN 1 END) as low_stock FROM products WHERE is_active = true`),
  ]);

  res.json({
    success: true,
    data: {
      revenue: {
        total: parseFloat(revenue.rows[0].total_revenue),
        monthly: parseFloat(revenue.rows[0].monthly_revenue),
      },
      orders: { total: parseInt(orders.rows[0].total), monthly: parseInt(orders.rows[0].monthly) },
      customers: parseInt(customers.rows[0].total),
      products: { total: parseInt(products.rows[0].total), low_stock: parseInt(products.rows[0].low_stock) },
    },
  });
};

const getSalesChart = async (req, res) => {
  const { period = '30' } = req.query;
  const { rows } = await query(
    `SELECT DATE(created_at) as date,
            COUNT(*) as orders,
            COALESCE(SUM(total),0) as revenue
     FROM orders
     WHERE created_at >= NOW() - ($1 || ' days')::INTERVAL
     GROUP BY DATE(created_at) ORDER BY date ASC`,
    [period]
  );
  res.json({ success: true, data: rows });
};

const getTopProducts = async (req, res) => {
  const { rows } = await query(
    `SELECT p.name, p.slug, SUM(oi.quantity) as units_sold, SUM(oi.total_price) as revenue
     FROM order_items oi JOIN products p ON oi.product_id = p.id
     JOIN orders o ON oi.order_id = o.id WHERE o.payment_status = 'paid'
     GROUP BY p.id, p.name, p.slug ORDER BY revenue DESC LIMIT 10`
  );
  res.json({ success: true, data: rows });
};

const getOrdersByStatus = async (req, res) => {
  const { rows } = await query(
    `SELECT status, COUNT(*) as count FROM orders GROUP BY status ORDER BY count DESC`
  );
  res.json({ success: true, data: rows });
};

const getRevenueByCategory = async (req, res) => {
  const { rows } = await query(
    `SELECT c.name as category, COALESCE(SUM(oi.total_price),0) as revenue, COALESCE(SUM(oi.quantity),0) as units_sold
     FROM categories c
     LEFT JOIN products p ON p.category_id = c.id
     LEFT JOIN order_items oi ON oi.product_id = p.id
     LEFT JOIN orders o ON oi.order_id = o.id AND o.payment_status = 'paid'
     WHERE c.is_active = true
     GROUP BY c.id, c.name ORDER BY revenue DESC`
  );
  res.json({ success: true, data: rows });
};

const getInventoryHealth = async (req, res) => {
  const [counts, atRisk] = await Promise.all([
    query(`SELECT
      COUNT(CASE WHEN stock_quantity = 0 THEN 1 END) as out_of_stock,
      COUNT(CASE WHEN stock_quantity > 0 AND stock_quantity <= low_stock_threshold THEN 1 END) as low_stock,
      COUNT(CASE WHEN stock_quantity > low_stock_threshold THEN 1 END) as healthy
     FROM products WHERE is_active = true`),
    query(`SELECT name, stock_quantity, low_stock_threshold,
      CASE WHEN stock_quantity = 0 THEN 'out' ELSE 'low' END as status
     FROM products WHERE is_active = true AND stock_quantity <= low_stock_threshold
     ORDER BY stock_quantity ASC LIMIT 10`),
  ]);
  res.json({ success: true, data: { counts: counts.rows[0], products: atRisk.rows } });
};

// ===================== PRODUCTS =====================
const adminGetProduct = async (req, res, next) => {
  const { productId } = req.params;
  const { rows } = await query(
    `SELECT p.*, c.name as category_name, c.slug as category_slug
     FROM products p LEFT JOIN categories c ON p.category_id = c.id
     WHERE p.id = $1`,
    [productId]
  );
  if (!rows[0]) return next(createError(404, 'Product not found'));
  const product = rows[0];
  const imagesResult = await query('SELECT * FROM product_images WHERE product_id = $1 ORDER BY position ASC', [product.id]);
  product.images = imagesResult.rows;
  const variantsResult = await query('SELECT * FROM product_variants WHERE product_id = $1 ORDER BY created_at ASC', [product.id]);
  product.variants = variantsResult.rows;
  res.json({ success: true, data: product });
};

const adminListProducts = async (req, res) => {
  const { page = 1, limit = 20, search, category, is_active } = req.query;
  const offset = (Number(page) - 1) * Number(limit);
  const conditions = [];
  const params = [];
  let idx = 1;

  if (search) { conditions.push(`p.name ILIKE $${idx++}`); params.push(`%${search}%`); }
  if (category) { conditions.push(`c.slug = $${idx++}`); params.push(category); }
  if (is_active !== undefined) { conditions.push(`p.is_active = $${idx++}`); params.push(is_active === 'true'); }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const countResult = await query(`SELECT COUNT(*) FROM products p LEFT JOIN categories c ON p.category_id = c.id ${where}`, params);
  const total = parseInt(countResult.rows[0].count);

  const { rows } = await query(
    `SELECT p.*, c.name as category_name,
            (SELECT url FROM product_images WHERE product_id = p.id AND is_primary = true LIMIT 1) as primary_image
     FROM products p LEFT JOIN categories c ON p.category_id = c.id
     ${where} ORDER BY p.created_at DESC LIMIT $${idx++} OFFSET $${idx++}`,
    [...params, Number(limit), offset]
  );
  res.json({ success: true, data: rows, pagination: paginationMeta(total, Number(page), Number(limit)) });
};

const adminCreateProduct = async (req, res, next) => {
  const {
    name, description, short_description, additional_details, price, compare_price, cost_price,
    metal_type, metal_purity, gemstone, gemstone_carat, weight_grams,
    finish, plating, closure_type, chain_length_cm, packaging, care_instructions,
    custom_fields,
    category_id, is_active = true, is_featured = false, is_new_arrival = false, is_bestseller = false,
    tags, occasion, stock_quantity, low_stock_threshold = 5, meta_title, meta_description, product_style,
  } = req.body;

  if (!name || !price) return next(createError(400, 'Name and price required'));

  const slug = slugify(`${name}-${Date.now()}`);
  const sku = `ZIV-${Date.now().toString(36).toUpperCase()}`;

  const { rows } = await query(
    `INSERT INTO products (sku, name, slug, description, short_description, additional_details, price, compare_price, cost_price,
      metal_type, metal_purity, gemstone, gemstone_carat, weight_grams,
      finish, plating, closure_type, chain_length_cm, packaging, care_instructions,
      custom_fields,
      category_id, is_active, is_featured,
      is_new_arrival, is_bestseller, tags, occasion, stock_quantity, low_stock_threshold, meta_title, meta_description, product_style)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22,$23,$24,$25,$26,$27,$28,$29,$30,$31,$32,$33) RETURNING *`,
    [sku, name, slug, description || null, short_description || null, additional_details || null, price, compare_price || null, cost_price || null,
     metal_type || null, metal_purity || null, gemstone || null, gemstone_carat || null, weight_grams || null,
     finish || null, plating || null, closure_type || null, chain_length_cm || null, packaging || null, care_instructions || null,
     JSON.stringify(Array.isArray(custom_fields) ? custom_fields : []),
     category_id || null, is_active, is_featured, is_new_arrival, is_bestseller,
     Array.isArray(tags) ? tags : [], Array.isArray(occasion) ? occasion : [],
     stock_quantity || 0, low_stock_threshold || 5, meta_title || null, meta_description || null, product_style || null]
  );

  await cache.delPattern('products:*');
  res.status(201).json({ success: true, data: rows[0] });
};

const adminUpdateProduct = async (req, res, next) => {
  const { productId } = req.params;
  const existing = await query('SELECT id, stock_quantity FROM products WHERE id = $1', [productId]);
  if (!existing.rows[0]) return next(createError(404, 'Product not found'));

  const fields = ['name','description','short_description','additional_details','price','compare_price','cost_price',
    'metal_type','metal_purity','gemstone','weight_grams',
    'finish','plating','closure_type','chain_length_cm','packaging','care_instructions',
    'category_id','is_active','is_featured',
    'is_new_arrival','is_bestseller','stock_quantity','low_stock_threshold','meta_title','meta_description','product_style'];

  const nullableIntFields = new Set(['category_id']);
  const nullableNumFields = new Set(['compare_price','cost_price','weight_grams','chain_length_cm']);

  const updates = [];
  const params = [];
  let idx = 1;

  fields.forEach(field => {
    if (req.body[field] !== undefined) {
      updates.push(`${field} = $${idx++}`);
      let val = req.body[field];
      if ((nullableIntFields.has(field) || nullableNumFields.has(field)) && val === '') val = null;
      params.push(val);
    }
  });

  // Handle array fields explicitly
  if (req.body.occasion !== undefined) {
    const occ = Array.isArray(req.body.occasion) ? req.body.occasion : [];
    updates.push(`occasion = $${idx++}`);
    params.push(occ);
  }
  if (req.body.tags !== undefined) {
    const t = Array.isArray(req.body.tags) ? req.body.tags : [];
    updates.push(`tags = $${idx++}`);
    params.push(t);
  }
  if (req.body.custom_fields !== undefined) {
    const cf = Array.isArray(req.body.custom_fields) ? req.body.custom_fields : [];
    updates.push(`custom_fields = $${idx++}`);
    params.push(JSON.stringify(cf));
  }

  if (!updates.length) return next(createError(400, 'No fields to update'));
  params.push(productId);

  const { rows } = await query(`UPDATE products SET ${updates.join(', ')}, updated_at = NOW() WHERE id = $${idx} RETURNING *`, params);
  await cache.del(`product:${rows[0].slug}`);
  await cache.delPattern('products:*');

  // Send restock emails if stock was just updated from 0
  const wasOutOfStock = existing.rows[0].stock_quantity === 0;
  const isNowInStock = rows[0].stock_quantity > 0;
  if (wasOutOfStock && isNowInStock) {
    sendRestockEmails(productId).catch(err => console.error('Restock email error:', err));
  }

  res.json({ success: true, data: rows[0] });
};

const adminDeleteProduct = async (req, res, next) => {
  const { productId } = req.params;
  const { rowCount } = await query('UPDATE products SET is_active = false WHERE id = $1', [productId]);
  if (!rowCount) return next(createError(404, 'Product not found'));
  await cache.delPattern('products:*');
  res.json({ success: true, message: 'Product deactivated' });
};

const saveProductVariants = async (req, res, next) => {
  const { productId } = req.params;
  const { variants } = req.body;
  if (!Array.isArray(variants)) return next(createError(400, 'variants must be an array'));

  const client = await getClient();
  try {
    await client.query('BEGIN');
    await client.query('DELETE FROM product_variants WHERE product_id = $1', [productId]);
    for (const v of variants) {
      if (!v.size && !v.color) continue;
      const sku = v.sku || `ZIV-VAR-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2,5).toUpperCase()}`;
      await client.query(
        `INSERT INTO product_variants (product_id, size, color, sku, price_adjustment, stock_quantity)
         VALUES ($1,$2,$3,$4,$5,$6)`,
        [productId, v.size || null, v.color || null, sku, parseFloat(v.price_adjustment) || 0, parseInt(v.stock_quantity) || 0]
      );
    }
    await client.query('COMMIT');
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }

  await cache.del(`product:${productId}`);
  res.json({ success: true, message: 'Variants saved' });
};

const uploadProductImages = async (req, res, next) => {
  const { productId } = req.params;
  if (!req.files || !req.files.length) return next(createError(400, 'No images uploaded'));

  const { rows: existing } = await query(
    'SELECT COUNT(*) as count FROM product_images WHERE product_id = $1',
    [productId]
  );
  let nextPosition = parseInt(existing[0].count, 10);
  const hasExisting = nextPosition > 0;

  const uploadedImages = [];
  for (const file of req.files) {
    const result = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        { folder: 'zivara/products', transformation: [{ width: 800, height: 800, crop: 'limit', quality: 'auto:good', fetch_format: 'auto' }] },
        (error, result) => error ? reject(error) : resolve(result)
      );
      stream.end(file.buffer);
    });
    const isPrimary = !hasExisting && uploadedImages.length === 0;
    const { rows } = await query(
      'INSERT INTO product_images (product_id, url, alt_text, is_primary, color, position) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
      [productId, result.secure_url, req.body.alt_text || null, isPrimary, req.body.color || null, nextPosition++]
    );
    uploadedImages.push(rows[0]);
  }

  await cache.del(`product:${productId}`);
  res.json({ success: true, data: uploadedImages });
};

const bulkImportProducts = async (req, res, next) => {
  if (!req.file) return next(createError(400, 'CSV file required'));

  const products = [];
  const readable = Readable.from(req.file.buffer.toString());
  await new Promise((resolve, reject) => {
    readable.pipe(csv())
      .on('data', row => products.push(row))
      .on('end', resolve)
      .on('error', reject);
  });

  const client = await getClient();
  let imported = 0;
  try {
    await client.query('BEGIN');
    for (const row of products) {
      if (!row.name || !row.price) continue;
      const slug = slugify(`${row.name}-${Date.now()}-${Math.random()}`);
      const sku = row.sku || `ZIV-${Date.now().toString(36).toUpperCase()}-${imported}`;
      await client.query(
        `INSERT INTO products (sku, name, slug, price, compare_price, metal_type, gemstone, stock_quantity, is_active)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,true) ON CONFLICT (sku) DO UPDATE SET price = EXCLUDED.price`,
        [sku, row.name, slug, row.price, row.compare_price || null, row.metal_type || null, row.gemstone || null, row.stock_quantity || 0]
      );
      imported++;
    }
    await client.query('COMMIT');
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }

  await cache.delPattern('products:*');
  res.json({ success: true, message: `Imported ${imported} products` });
};

// ===================== ORDERS =====================
const adminListOrders = async (req, res) => {
  const { page = 1, limit = 20, status, payment_status, search, date, min_price, max_price } = req.query;
  const offset = (Number(page) - 1) * Number(limit);
  const conditions = [];
  const params = [];
  let idx = 1;

  if (status) { conditions.push(`o.status = $${idx++}`); params.push(status); }
  if (payment_status) { conditions.push(`o.payment_status = $${idx++}`); params.push(payment_status); }
  if (search) { conditions.push(`(o.order_number ILIKE $${idx} OR u.email ILIKE $${idx} OR u.name ILIKE $${idx})`); params.push(`%${search}%`); idx++; }
  if (min_price) { conditions.push(`o.total >= $${idx++}`); params.push(Number(min_price)); }
  if (max_price) { conditions.push(`o.total <= $${idx++}`); params.push(Number(max_price)); }
  if (date === 'today') { conditions.push(`o.created_at >= DATE_TRUNC('day', NOW() AT TIME ZONE 'Asia/Kolkata') AT TIME ZONE 'Asia/Kolkata'`); }
  else if (date === 'week') { conditions.push(`o.created_at >= NOW() - INTERVAL '7 days'`); }
  else if (date === 'month') { conditions.push(`o.created_at >= NOW() - INTERVAL '1 month'`); }
  else if (date === '3months') { conditions.push(`o.created_at >= NOW() - INTERVAL '3 months'`); }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const countResult = await query(`SELECT COUNT(*) FROM orders o JOIN users u ON o.user_id = u.id ${where}`, params);
  const total = parseInt(countResult.rows[0].count);

  const { rows } = await query(
    `SELECT o.*, u.name as customer_name, u.email as customer_email,
            (SELECT COUNT(*) FROM order_items WHERE order_id = o.id) as item_count
     FROM orders o JOIN users u ON o.user_id = u.id
     ${where} ORDER BY o.created_at DESC LIMIT $${idx++} OFFSET $${idx++}`,
    [...params, Number(limit), offset]
  );
  res.json({ success: true, data: rows, pagination: paginationMeta(total, Number(page), Number(limit)) });
};

const adminGetOrderItems = async (req, res) => {
  const { orderId } = req.params;
  const { rows: items } = await query(
    `SELECT oi.*, pi.url as product_image
     FROM order_items oi
     LEFT JOIN product_images pi ON pi.product_id = oi.product_id AND pi.is_primary = true
     WHERE oi.order_id = $1
     ORDER BY oi.id`,
    [orderId]
  );
  const { rows: history } = await query(
    `SELECT osh.*, u.name as updated_by_name
     FROM order_status_history osh
     LEFT JOIN users u ON u.id = osh.created_by
     WHERE osh.order_id = $1 ORDER BY osh.created_at DESC`,
    [orderId]
  );
  res.json({ success: true, data: { items, history } });
};

const adminUpdateOrderStatus = async (req, res, next) => {
  const { orderId } = req.params;
  const { status, note, tracking_number, tracking_url } = req.body;
  if (!status) return next(createError(400, 'Status required'));

  const validStatuses = ['pending','confirmed','processing','shipped','out_for_delivery','delivered','cancelled','refunded'];
  if (!validStatuses.includes(status)) return next(createError(400, 'Invalid status'));

  await query(
    'UPDATE orders SET status = $1, tracking_number = COALESCE($2, tracking_number), tracking_url = COALESCE($3, tracking_url), updated_at = NOW() WHERE id = $4',
    [status, tracking_number || null, tracking_url || null, orderId]
  );
  await query('INSERT INTO order_status_history (order_id, status, note, created_by) VALUES ($1,$2,$3,$4)', [orderId, status, note || null, req.user.id]);

  res.json({ success: true, message: 'Order status updated' });
};

// ===================== CUSTOMERS =====================
const adminListCustomers = async (req, res) => {
  const { page = 1, limit = 20, search } = req.query;
  const offset = (Number(page) - 1) * Number(limit);
  const where = search ? `WHERE (email ILIKE $1 OR name ILIKE $1)` : '';
  const params = search ? [`%${search}%`] : [];
  let idx = params.length + 1;

  const countResult = await query(`SELECT COUNT(*) FROM users WHERE role = 'customer' ${search ? `AND (email ILIKE $1 OR name ILIKE $1)` : ''}`, params);
  const total = parseInt(countResult.rows[0].count);

  const { rows } = await query(
    `SELECT u.id, u.email, u.name, u.phone, u.is_verified, u.is_active, u.created_at,
            COUNT(o.id) as order_count, COALESCE(SUM(o.total),0) as total_spent
     FROM users u LEFT JOIN orders o ON u.id = o.user_id
     WHERE u.role = 'customer' ${search ? `AND (u.email ILIKE $1 OR u.name ILIKE $1)` : ''}
     GROUP BY u.id ORDER BY u.created_at DESC LIMIT $${idx++} OFFSET $${idx++}`,
    [...params, Number(limit), offset]
  );
  res.json({ success: true, data: rows, pagination: paginationMeta(total, Number(page), Number(limit)) });
};

// ===================== COUPONS =====================
const adminListCoupons = async (req, res) => {
  const { rows } = await query('SELECT * FROM coupons ORDER BY created_at DESC');
  res.json({ success: true, data: rows });
};

const adminCreateCoupon = async (req, res, next) => {
  const { code, description, type, value, min_order_amount = 0, max_discount, usage_limit, user_limit = 1, valid_from, valid_until } = req.body;
  if (!code || !type || !value || !valid_from || !valid_until) return next(createError(400, 'Required coupon fields missing'));

  const { rows } = await query(
    `INSERT INTO coupons (code, description, type, value, min_order_amount, max_discount, usage_limit, user_limit, valid_from, valid_until)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) RETURNING *`,
    [code.toUpperCase(), description || null, type, value, min_order_amount, max_discount || null, usage_limit || null, user_limit, valid_from, valid_until]
  );
  res.status(201).json({ success: true, data: rows[0] });
};

const adminDeleteCoupon = async (req, res) => {
  await query('UPDATE coupons SET is_active = false WHERE id = $1', [req.params.couponId]);
  res.json({ success: true, message: 'Coupon deactivated' });
};

// ===================== CATEGORIES =====================
const adminListCategories = async (req, res) => {
  const { rows } = await query('SELECT * FROM categories ORDER BY position ASC, name ASC');
  res.json({ success: true, data: rows });
};

const adminCreateCategory = async (req, res, next) => {
  const { name, parent_id, image_url, position = 0, is_active = true } = req.body;
  if (!name) return next(createError(400, 'Name is required'));
  const slug = slugify(name);

  const existing = await query('SELECT id FROM categories WHERE slug = $1', [slug]);
  if (existing.rows[0]) return next(createError(409, 'A category with this name already exists'));

  const { rows } = await query(
    'INSERT INTO categories (name, slug, parent_id, image_url, position, is_active) VALUES ($1,$2,$3,$4,$5,$6) RETURNING *',
    [name.trim(), slug, parent_id || null, image_url || null, Number(position), is_active]
  );
  await cache.del('categories:tree');
  res.status(201).json({ success: true, data: rows[0] });
};

const adminUpdateCategory = async (req, res, next) => {
  const { categoryId } = req.params;
  const { name, parent_id, image_url, position, is_active } = req.body;
  if (!name) return next(createError(400, 'Name is required'));

  const slug = slugify(name);
  const { rows } = await query(
    `UPDATE categories SET name=$1, slug=$2, parent_id=$3, image_url=$4, position=$5, is_active=$6
     WHERE id=$7 RETURNING *`,
    [name.trim(), slug, parent_id || null, image_url || null, Number(position) || 0, is_active !== false, categoryId]
  );
  if (!rows[0]) return next(createError(404, 'Category not found'));
  await cache.del('categories:tree');
  res.json({ success: true, data: rows[0] });
};

const adminDeleteCategory = async (req, res, next) => {
  const { categoryId } = req.params;
  const { rows: children } = await query('SELECT id FROM categories WHERE parent_id = $1', [categoryId]);
  if (children.length > 0) return next(createError(400, 'Cannot delete a category that has subcategories. Delete or reassign them first.'));

  const { rows: products } = await query('SELECT id FROM products WHERE category_id = $1 LIMIT 1', [categoryId]);
  if (products.length > 0) return next(createError(400, 'Cannot delete a category that has products. Reassign products first.'));

  await query('DELETE FROM categories WHERE id = $1', [categoryId]);
  await cache.del('categories:tree');
  res.json({ success: true, message: 'Category deleted' });
};

// ===================== BANNERS =====================
const adminListBanners = async (req, res) => {
  const { rows } = await query('SELECT * FROM banners ORDER BY position ASC');
  res.json({ success: true, data: rows });
};

const adminSaveBanner = async (req, res, next) => {
  const { id, title, subtitle, image_url, mobile_image_url, cta_text, cta_link, position, is_active } = req.body;
  if (!image_url) return next(createError(400, 'image_url required'));

  if (id) {
    const { rows } = await query(
      'UPDATE banners SET title=$1,subtitle=$2,image_url=$3,mobile_image_url=$4,cta_text=$5,cta_link=$6,position=$7,is_active=$8 WHERE id=$9 RETURNING *',
      [title, subtitle, image_url, mobile_image_url, cta_text, cta_link, position || 0, is_active !== false, id]
    );
    return res.json({ success: true, data: rows[0] });
  }

  const { rows } = await query(
    'INSERT INTO banners (title,subtitle,image_url,mobile_image_url,cta_text,cta_link,position,is_active) VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *',
    [title, subtitle, image_url, mobile_image_url, cta_text, cta_link, position || 0, is_active !== false]
  );
  await cache.del('banners:active');
  res.status(201).json({ success: true, data: rows[0] });
};

module.exports = {
  getAnalyticsOverview, getSalesChart, getTopProducts, getOrdersByStatus, getRevenueByCategory, getInventoryHealth,
  adminGetProduct, adminListProducts, adminCreateProduct, adminUpdateProduct, adminDeleteProduct, uploadProductImages, saveProductVariants, bulkImportProducts,
  adminListOrders, adminGetOrderItems, adminUpdateOrderStatus,
  adminListCustomers,
  adminListCoupons, adminCreateCoupon, adminDeleteCoupon,
  adminListCategories, adminCreateCategory, adminUpdateCategory, adminDeleteCategory,
  adminListBanners, adminSaveBanner,
};
