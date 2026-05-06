const router = require('express').Router();
const ctrl = require('../controllers/review.controller');
const { authenticate } = require('../middleware/auth.middleware');

router.get('/product/:productId', ctrl.getProductReviews);
router.post('/', authenticate, ctrl.createReview);

module.exports = router;
