const transporter = require('../config/nodemailer');
const config = require('../config');

const sendOrderConfirmation = async (to, order) => {
  await transporter.sendMail({
    from: config.smtp.from,
    to,
    subject: `Order Confirmed – #${order.order_number} | Zivara`,
    html: `
      <div style="font-family: Georgia, serif; max-width: 600px; margin: 0 auto; background: #FAF6F1; padding: 30px;">
        <div style="text-align: center; margin-bottom: 30px;">
          <h1 style="color: #B76E79; letter-spacing: 3px; font-size: 28px;">ZIVARA</h1>
          <p style="color: #6B6B6B; font-style: italic;">Premium Luxury Jewellery</p>
        </div>
        <div style="background: white; padding: 30px; border-radius: 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.05);">
          <h2 style="color: #1A1A1A;">Your order is confirmed!</h2>
          <p style="color: #6B6B6B;">Order Number: <strong style="color: #B76E79;">${order.order_number}</strong></p>
          <p style="color: #6B6B6B;">Total: <strong>₹${order.total}</strong></p>
          <div style="border-top: 1px solid #F4C2C2; margin: 20px 0; padding-top: 20px;">
            ${order.items.map(item => `
              <div style="display: flex; justify-content: space-between; margin-bottom: 10px;">
                <span style="color: #1A1A1A;">${item.product_name} × ${item.quantity}</span>
                <span style="color: #B76E79;">₹${item.total_price}</span>
              </div>
            `).join('')}
          </div>
        </div>
        <p style="text-align: center; color: #6B6B6B; margin-top: 20px; font-size: 14px;">
          Track your order at <a href="${config.urls.frontend}/account/orders/${order.id}" style="color: #B76E79;">zivara.in</a>
        </p>
      </div>
    `,
  });
};

const sendPasswordReset = async (to, resetUrl) => {
  await transporter.sendMail({
    from: config.smtp.from,
    to,
    subject: 'Reset Your Zivara Password',
    html: `
      <div style="font-family: Georgia, serif; max-width: 600px; margin: 0 auto; background: #FAF6F1; padding: 30px;">
        <h1 style="color: #B76E79; text-align: center; letter-spacing: 3px;">ZIVARA</h1>
        <div style="background: white; padding: 30px; border-radius: 8px;">
          <h2 style="color: #1A1A1A;">Password Reset Request</h2>
          <p style="color: #6B6B6B;">Click the button below to reset your password. This link expires in 1 hour.</p>
          <div style="text-align: center; margin: 30px 0;">
            <a href="${resetUrl}" style="background: #B76E79; color: white; padding: 14px 30px; text-decoration: none; border-radius: 4px; font-size: 16px;">Reset Password</a>
          </div>
          <p style="color: #6B6B6B; font-size: 13px;">If you didn't request this, ignore this email.</p>
        </div>
      </div>
    `,
  });
};

const sendOTPEmail = async (to, otp) => {
  await transporter.sendMail({
    from: config.smtp.from,
    to,
    subject: `${otp} — Your Zivara Verification Code`,
    html: `
      <div style="font-family: Georgia, serif; max-width: 600px; margin: 0 auto; background: #FAF6F1; padding: 30px;">
        <h1 style="color: #B76E79; text-align: center; letter-spacing: 3px;">ZIVARA</h1>
        <div style="background: white; padding: 30px; border-radius: 8px; text-align: center;">
          <h2 style="color: #1A1A1A;">Verification Code</h2>
          <div style="font-size: 42px; font-weight: bold; color: #B76E79; letter-spacing: 12px; margin: 20px 0;">${otp}</div>
          <p style="color: #6B6B6B;">This code expires in 10 minutes.</p>
        </div>
      </div>
    `,
  });
};

module.exports = { sendOrderConfirmation, sendPasswordReset, sendOTPEmail };
