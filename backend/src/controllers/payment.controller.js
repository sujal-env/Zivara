const crypto = require('crypto');
const { query } = require('../config/database');
const config = require('../config');
const logger = require('../utils/logger');

const handleWebhook = async (req, res) => {
  const signature = req.headers['x-razorpay-signature'];
  const body = req.body;

  const expectedSig = crypto
    .createHmac('sha256', config.razorpay.webhookSecret)
    .update(body)
    .digest('hex');

  if (expectedSig !== signature) {
    logger.warn('Razorpay webhook signature mismatch');
    return res.status(400).json({ success: false });
  }

  const event = JSON.parse(body.toString());
  logger.info('Razorpay webhook:', event.event);

  if (event.event === 'payment.captured') {
    const payment = event.payload.payment.entity;
    await query(
      `UPDATE orders SET payment_status = 'paid', status = 'confirmed',
       razorpay_payment_id = $1, updated_at = NOW()
       WHERE razorpay_order_id = $2 AND payment_status = 'pending'`,
      [payment.id, payment.order_id]
    );
  }

  if (event.event === 'payment.failed') {
    const payment = event.payload.payment.entity;
    await query(
      `UPDATE orders SET payment_status = 'failed', status = 'cancelled', updated_at = NOW()
       WHERE razorpay_order_id = $1`,
      [payment.order_id]
    );
  }

  if (event.event === 'refund.created') {
    const refund = event.payload.refund.entity;
    await query(
      `UPDATE orders SET payment_status = 'refunded', status = 'refunded', updated_at = NOW()
       WHERE razorpay_payment_id = $1`,
      [refund.payment_id]
    );
  }

  res.json({ success: true });
};

module.exports = { handleWebhook };
