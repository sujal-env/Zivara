const router = require('express').Router();
const ctrl = require('../controllers/cart.controller');
const { optionalAuth } = require('../middleware/auth.middleware');

router.use(optionalAuth);
router.get('/', ctrl.getCart);
router.post('/items', ctrl.addToCart);
router.put('/items/:itemId', ctrl.updateCartItem);
router.delete('/items/:itemId', ctrl.removeCartItem);
router.delete('/clear', ctrl.clearCart);
router.post('/apply-coupon', ctrl.applyCoupon);

module.exports = router;
