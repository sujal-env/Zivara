const router = require('express').Router();
const ctrl = require('../controllers/product.controller');

router.get('/', ctrl.getProducts);
router.get('/search', ctrl.searchProducts);
router.get('/featured', ctrl.getFeaturedProducts);
router.get('/:slug', ctrl.getProductBySlug);

module.exports = router;
