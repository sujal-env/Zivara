const router = require('express').Router();
const ctrl = require('../controllers/user.controller');
const { authenticate } = require('../middleware/auth.middleware');

router.use(authenticate);
router.get('/me', ctrl.getProfile);
router.put('/me', ctrl.updateProfile);
router.put('/me/password', ctrl.changePassword);
router.get('/me/addresses', ctrl.getAddresses);
router.post('/me/addresses', ctrl.addAddress);
router.put('/me/addresses/:addressId', ctrl.updateAddress);
router.delete('/me/addresses/:addressId', ctrl.deleteAddress);

module.exports = router;
