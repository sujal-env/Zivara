const router = require('express').Router();
const ctrl = require('../controllers/payment.controller');

router.post('/webhook', ctrl.handleWebhook);

module.exports = router;
