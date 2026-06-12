const express = require('express');
const nodemailer = require('nodemailer');
const router = express.Router();

router.post('/', async (req, res) => {
  const { name, email, phone, subject, message } = req.body;

  if (!name || !email || !message) {
    return res.status(400).json({ success: false, message: 'Name, email and message are required.' });
  }

  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.GMAIL_USER,
      pass: process.env.GMAIL_APP_PASSWORD,
    },
  });

  const subjectLine = subject ? `[Zivara Contact] ${subject} — from ${name}` : `[Zivara Contact] New message from ${name}`;

  await transporter.sendMail({
    from: `"Zivara Contact Form" <${process.env.GMAIL_USER}>`,
    to: process.env.GMAIL_USER,
    replyTo: email,
    subject: subjectLine,
    html: `
      <div style="font-family:sans-serif;max-width:600px;margin:auto;padding:24px;border:1px solid #eee;">
        <h2 style="color:#c0787a;margin-bottom:4px;">New Contact Form Submission</h2>
        <hr style="border:none;border-top:1px solid #f0e0e0;margin-bottom:20px"/>
        <table style="width:100%;font-size:14px;color:#444;border-collapse:collapse;">
          <tr><td style="padding:6px 0;font-weight:600;width:100px;">Name</td><td>${name}</td></tr>
          <tr><td style="padding:6px 0;font-weight:600;">Email</td><td><a href="mailto:${email}">${email}</a></td></tr>
          ${phone ? `<tr><td style="padding:6px 0;font-weight:600;">Phone</td><td>${phone}</td></tr>` : ''}
          ${subject ? `<tr><td style="padding:6px 0;font-weight:600;">Subject</td><td>${subject}</td></tr>` : ''}
        </table>
        <div style="margin-top:16px;padding:16px;background:#fdf6f6;border-left:3px solid #c0787a;">
          <p style="margin:0;font-size:14px;color:#333;white-space:pre-wrap;">${message}</p>
        </div>
        <p style="font-size:12px;color:#aaa;margin-top:20px;">Sent via Zivara contact form</p>
      </div>
    `,
  });

  res.json({ success: true });
});

module.exports = router;
