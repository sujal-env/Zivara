const router = require('express').Router();
const ctrl = require('../controllers/order.controller');
const { authenticate } = require('../middleware/auth.middleware');

router.use(authenticate);
router.post('/', ctrl.createOrder);
router.post('/verify-payment', ctrl.verifyPayment);
router.get('/', ctrl.getUserOrders);
router.get('/:orderId', ctrl.getOrderById);
router.post('/:orderId/cancel', ctrl.cancelOrder);

module.exports = router;
