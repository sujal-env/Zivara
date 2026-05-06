const router = require('express').Router();
const { registerStockNotification } = require('../controllers/notification.controller');

router.post('/stock/:productId', registerStockNotification);

module.exports = router;
