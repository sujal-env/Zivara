const { query } = require('../config/database');
const transporter = require('../config/nodemailer');
const config = require('../config');

const createError = (status, msg) => { const e = new Error(msg); e.statusCode = status; return e; };

const registerStockNotification = async (req, res, next) => {
  const { productId } = req.params;
  const { email, name } = req.body;

  if (!email) return next(createError(400, 'Email is required'));

  const product = await query('SELECT id, name, slug FROM products WHERE id = $1', [productId]);
  if (!product.rows[0]) return next(createError(404, 'Product not found'));

  await query(
    `INSERT INTO stock_notifications (product_id, email, name)
     VALUES ($1, $2, $3)
     ON CONFLICT (product_id, email) DO NOTHING`,
    [productId, email.toLowerCase().trim(), name || null]
  );

  res.json({ success: true, message: 'We will notify you when this product is back in stock!' });
};

const sendRestockEmails = async (productId) => {
  const product = await query('SELECT id, name, slug FROM products WHERE id = $1', [productId]);
  if (!product.rows[0]) return;

  const { rows: subscribers } = await query(
    `SELECT id, email, name FROM stock_notifications
     WHERE product_id = $1 AND notified_at IS NULL`,
    [productId]
  );

  if (!subscribers.length) return;

  const productUrl = `${config.urls.frontend}/product/${product.rows[0].slug}`;

  for (const sub of subscribers) {
    try {
      await transporter.sendMail({
        from: config.smtp.from,
        to: sub.email,
        subject: `✨ Back in Stock: ${product.rows[0].name} — Zivara`,
        html: `
          <div style="font-family: Georgia, serif; max-width: 560px; margin: 0 auto; color: #1a1a1a;">
            <div style="background: #1a1a1a; padding: 24px; text-align: center;">
              <h1 style="color: #fff; font-size: 28px; letter-spacing: 0.3em; margin: 0;">ZIVARA</h1>
              <p style="color: #B76E79; font-size: 10px; letter-spacing: 0.4em; margin: 4px 0 0;">PREMIUM JEWELLERY</p>
            </div>
            <div style="padding: 40px 32px;">
              <p style="color: #B76E79; font-size: 11px; letter-spacing: 0.4em; text-transform: uppercase; margin-bottom: 8px;">Great News${sub.name ? `, ${sub.name}` : ''}!</p>
              <h2 style="font-size: 24px; margin: 0 0 16px;">Your wishlist item is back in stock</h2>
              <p style="color: #6b6b6b; line-height: 1.7; margin-bottom: 24px;">
                <strong>${product.rows[0].name}</strong> is now available again.
                Hurry — popular items sell out fast!
              </p>
              <a href="${productUrl}" style="display: inline-block; background: #1a1a1a; color: #fff; padding: 14px 36px; text-decoration: none; font-size: 12px; letter-spacing: 0.2em; text-transform: uppercase;">
                Shop Now
              </a>
              <p style="color: #aaa; font-size: 11px; margin-top: 32px;">
                You requested to be notified when this item was back in stock.<br>
                <a href="${config.urls.frontend}" style="color: #B76E79;">Visit Zivara</a>
              </p>
            </div>
            <div style="background: #f9f5f1; padding: 16px; text-align: center;">
              <p style="color: #aaa; font-size: 10px; margin: 0;">© 2025 Zivara Jewellery. All rights reserved.</p>
            </div>
          </div>
        `,
      });

      await query(
        'UPDATE stock_notifications SET notified_at = NOW() WHERE id = $1',
        [sub.id]
      );
    } catch (err) {
      console.error(`Failed to send restock email to ${sub.email}:`, err.message);
    }
  }
};

module.exports = { registerStockNotification, sendRestockEmails };
