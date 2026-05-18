const router = require('express').Router();
const passport = require('passport');
const ctrl = require('../controllers/auth.controller');
const { authenticate } = require('../middleware/auth.middleware');

router.post('/register', ctrl.register);
router.post('/login', ctrl.login);
router.post('/refresh-token', ctrl.refreshToken);
router.post('/logout', authenticate, ctrl.logout);
router.post('/send-otp', ctrl.sendOTP);
router.post('/verify-otp', ctrl.verifyOTP);
router.post('/send-phone-otp', ctrl.sendPhoneOTP);
router.post('/verify-phone-otp', ctrl.verifyPhoneOTP);
router.post('/forgot-password', ctrl.forgotPassword);
router.post('/reset-password', ctrl.resetPassword);
router.post('/change-password', authenticate, ctrl.changePassword);

router.post('/verify-firebase-phone', ctrl.verifyFirebasePhone);

// Google OAuth
router.get('/google', passport.authenticate('google', { scope: ['profile', 'email'], session: false }));
router.get('/google/callback',
  passport.authenticate('google', { failureRedirect: `${process.env.FRONTEND_URL}/auth/callback?error=oauth_failed`, session: false }),
  ctrl.googleCallback
);

module.exports = router;
