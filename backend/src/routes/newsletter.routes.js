const express = require('express');
const { query } = require('../config/database');
const transporter = require('../config/nodemailer');
const config = require('../config');

const router = express.Router();

router.post('/subscribe', async (req, res) => {
  const { email } = req.body;
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ success: false, message: 'A valid email is required.' });
  }

  const normalized = email.toLowerCase().trim();

  const { rowCount } = await query(
    `INSERT INTO newsletter_subscribers (email) VALUES ($1) ON CONFLICT (email) DO NOTHING`,
    [normalized]
  );

  if (rowCount === 0) {
    return res.json({ success: true, alreadySubscribed: true });
  }

  await transporter.sendMail({
    from: config.smtp.from,
    to: normalized,
    subject: 'Welcome to Zivara — You\'re on the list ✨',
    html: `
      <div style="font-family:Georgia,serif;max-width:560px;margin:0 auto;color:#1a1a1a;">
        <div style="background:#1a1a1a;padding:28px;text-align:center;">
          <h1 style="color:#fff;font-size:26px;letter-spacing:0.3em;margin:0;">ZIVARA</h1>
          <p style="color:#B76E79;font-size:10px;letter-spacing:0.4em;margin:6px 0 0;">PREMIUM JEWELLERY</p>
        </div>
        <div style="padding:36px 32px;background:#fff;border:1px solid #f0e0e0;border-top:none;">
          <h2 style="font-size:22px;margin:0 0 12px;">You're on the list!</h2>
          <p style="font-size:14px;color:#555;line-height:1.7;margin:0 0 20px;">
            Thank you for subscribing to Zivara. You'll be the first to know about exclusive offers,
            new arrivals, and jewellery care tips.
          </p>
          <a href="${config.urls.frontend}/collections"
            style="display:inline-block;background:#1a1a1a;color:#fff;padding:12px 28px;font-size:12px;letter-spacing:0.15em;text-decoration:none;text-transform:uppercase;">
            Shop Now
          </a>
        </div>
        <p style="text-align:center;font-size:11px;color:#aaa;padding:16px;">
          © ${new Date().getFullYear()} Zivara Jewellery
        </p>
      </div>
    `,
  });

  res.json({ success: true });
});

module.exports = router;
