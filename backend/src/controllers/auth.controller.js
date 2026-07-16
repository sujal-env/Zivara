const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { query } = require('../config/database');
const { redis } = require('../config/redis');
const config = require('../config');
const { generateOTP, generateTokens, sanitizeUser } = require('../utils/helpers');
const { sendPasswordReset, sendOTPEmail } = require('../utils/emailService');
const admin = require('../config/firebase');

const createError = (status, msg) => { const e = new Error(msg); e.statusCode = status; return e; };

const register = async (req, res, next) => {
  const { email, password, name, phone } = req.body;
  if (!email || !password || !name) return next(createError(400, 'Email, password, and name are required'));

  const normalizedEmail = email.toLowerCase();
  const existing = await query('SELECT id FROM users WHERE email = $1', [normalizedEmail]);
  if (existing.rows[0]) return next(createError(409, 'Email already registered'));

  const cleanedPhone = phone ? phone.replace(/\D/g, '').slice(-10) : null;
  if (cleanedPhone) {
    const phoneConflict = await query('SELECT id FROM users WHERE phone = $1', [cleanedPhone]);
    if (phoneConflict.rows[0]) return next(createError(409, 'Phone number already registered'));
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const { rows } = await query(
    'INSERT INTO users (email, password_hash, name, phone) VALUES ($1, $2, $3, $4) RETURNING *',
    [normalizedEmail, passwordHash, name, cleanedPhone]
  );

  const user = rows[0];
  const { accessToken, refreshToken } = generateTokens({ userId: user.id, role: user.role });

  await query('INSERT INTO refresh_tokens (user_id, token, expires_at) VALUES ($1, $2, NOW() + INTERVAL \'7 days\')', [user.id, refreshToken]);

  res.status(201).json({
    success: true,
    message: 'Account created successfully',
    data: { user: sanitizeUser(user), accessToken, refreshToken, isNewUser: true },
  });
};

const login = async (req, res, next) => {
  const { email, password } = req.body;
  if (!email || !password) return next(createError(400, 'Email and password are required'));

  const { rows } = await query('SELECT * FROM users WHERE email = $1 AND is_active = true', [email.toLowerCase()]);
  const user = rows[0];
  if (!user) return next(createError(404, 'Please sign up first.'));
  if (!user.password_hash) return next(createError(401, 'This account uses Google Sign-In. Please use "Continue with Google" to sign in.'));

  const isMatch = await bcrypt.compare(password, user.password_hash);
  if (!isMatch) return next(createError(401, 'Invalid email or password'));

  const { accessToken, refreshToken } = generateTokens({ userId: user.id, role: user.role });
  await query('INSERT INTO refresh_tokens (user_id, token, expires_at) VALUES ($1, $2, NOW() + INTERVAL \'7 days\')', [user.id, refreshToken]);
  await query('UPDATE users SET last_login_at = NOW() WHERE id = $1', [user.id]);

  res.json({
    success: true,
    data: { user: sanitizeUser(user), accessToken, refreshToken },
  });
};

const refreshToken = async (req, res, next) => {
  const { refreshToken: token } = req.body;
  if (!token) return next(createError(400, 'Refresh token required'));

  const decoded = jwt.verify(token, config.jwt.refreshSecret);
  const { rows } = await query(
    'SELECT * FROM refresh_tokens WHERE token = $1 AND user_id = $2 AND expires_at > NOW()',
    [token, decoded.userId]
  );
  if (!rows[0]) return next(createError(401, 'Invalid or expired refresh token'));

  const { rows: userRows } = await query('SELECT id, role FROM users WHERE id = $1', [decoded.userId]);
  if (!userRows[0]) return next(createError(401, 'User not found'));

  await query('DELETE FROM refresh_tokens WHERE token = $1', [token]);
  const tokens = generateTokens({ userId: userRows[0].id, role: userRows[0].role });
  await query('INSERT INTO refresh_tokens (user_id, token, expires_at) VALUES ($1, $2, NOW() + INTERVAL \'7 days\')', [userRows[0].id, tokens.refreshToken]);

  res.json({ success: true, data: tokens });
};

const logout = async (req, res) => {
  const { refreshToken: token } = req.body;
  if (token) await query('DELETE FROM refresh_tokens WHERE token = $1', [token]);
  if (req.user) await query('DELETE FROM refresh_tokens WHERE user_id = $1', [req.user.id]);
  res.json({ success: true, message: 'Logged out successfully' });
};

const sendOTP = async (req, res, next) => {
  const { email, type = 'verify' } = req.body;
  if (!email) return next(createError(400, 'Email required'));

  const otp = generateOTP(6);
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

  await query(
    'UPDATE users SET otp = $1, otp_expires_at = $2, otp_type = $3 WHERE email = $4',
    [otp, expiresAt, type, email.toLowerCase()]
  );

  await sendOTPEmail(email, otp);
  res.json({ success: true, message: 'OTP sent to your email' });
};

const verifyOTP = async (req, res, next) => {
  const { email, otp } = req.body;
  if (!email || !otp) return next(createError(400, 'Email and OTP required'));

  const { rows } = await query(
    'SELECT * FROM users WHERE email = $1 AND otp = $2 AND otp_expires_at > NOW()',
    [email.toLowerCase(), otp]
  );
  if (!rows[0]) return next(createError(400, 'Invalid or expired OTP'));

  await query('UPDATE users SET is_verified = true, otp = NULL, otp_expires_at = NULL WHERE id = $1', [rows[0].id]);

  const { accessToken, refreshToken } = generateTokens({ userId: rows[0].id, role: rows[0].role });
  res.json({ success: true, message: 'Verified successfully', data: { accessToken, refreshToken } });
};

const forgotPassword = async (req, res, next) => {
  const { email } = req.body;
  if (!email) return next(createError(400, 'Email required'));

  const { rows } = await query('SELECT id FROM users WHERE email = $1', [email.toLowerCase()]);
  if (!rows[0]) return res.json({ success: true, message: 'If that email exists, a reset link was sent.' });

  const token = crypto.randomBytes(32).toString('hex');
  const expiresAt = new Date(Date.now() + 60 * 60 * 1000);
  await query('UPDATE users SET reset_token = $1, reset_token_expires_at = $2 WHERE id = $3', [token, expiresAt, rows[0].id]);

  const resetUrl = `${config.urls.frontend}/reset-password?token=${token}`;
  await sendPasswordReset(email, resetUrl);

  res.json({ success: true, message: 'If that email exists, a reset link was sent.' });
};

const resetPassword = async (req, res, next) => {
  const { token, password } = req.body;
  if (!token || !password) return next(createError(400, 'Token and new password required'));
  if (password.length < 8) return next(createError(400, 'Password must be at least 8 characters'));

  const { rows } = await query(
    'SELECT id FROM users WHERE reset_token = $1 AND reset_token_expires_at > NOW()',
    [token]
  );
  if (!rows[0]) return next(createError(400, 'Invalid or expired reset token'));

  const hash = await bcrypt.hash(password, 10);
  await query('UPDATE users SET password_hash = $1, reset_token = NULL, reset_token_expires_at = NULL WHERE id = $2', [hash, rows[0].id]);
  await query('DELETE FROM refresh_tokens WHERE user_id = $1', [rows[0].id]);

  res.json({ success: true, message: 'Password reset successfully. Please log in.' });
};

const sendPhoneOTP = async (req, res, next) => {
  const { phone } = req.body;
  if (!phone) return next(createError(400, 'Phone number required'));

  const cleaned = phone.replace(/\D/g, '');
  if (cleaned.length < 10) return next(createError(400, 'Invalid phone number'));

  const otp = generateOTP(6);
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

  // Find or create user by phone
  let { rows } = await query('SELECT id FROM users WHERE phone = $1', [cleaned]);
  if (!rows[0]) {
    const result = await query(
      'INSERT INTO users (name, phone, email) VALUES ($1, $2, $3) RETURNING id',
      ['Customer', cleaned, `${cleaned}@phone.zivara.in`]
    );
    rows = result.rows;
  }

  await query(
    'UPDATE users SET otp = $1, otp_expires_at = $2, otp_type = $3 WHERE phone = $4',
    [otp, expiresAt, 'phone_login', cleaned]
  );

  // If Twilio configured, send SMS — else log OTP for dev
  if (config.twilio.accountSid && config.twilio.accountSid !== '') {
    const twilio = require('twilio')(config.twilio.accountSid, config.twilio.authToken);
    await twilio.messages.create({
      body: `${otp} is your Zivara login OTP. Valid for 10 minutes. Do not share this code.`,
      from: config.twilio.phone,
      to: `+91${cleaned}`,
    });
  } else {
    console.log(`[DEV] Phone OTP for ${cleaned}: ${otp}`);
  }

  res.json({ success: true, message: 'OTP sent to your phone' });
};

const verifyPhoneOTP = async (req, res, next) => {
  const { phone, otp } = req.body;
  if (!phone || !otp) return next(createError(400, 'Phone and OTP required'));

  const cleaned = phone.replace(/\D/g, '');
  const { rows } = await query(
    'SELECT * FROM users WHERE phone = $1 AND otp = $2 AND otp_expires_at > NOW()',
    [cleaned, otp]
  );
  if (!rows[0]) return next(createError(400, 'Invalid or expired OTP'));

  await query(
    'UPDATE users SET is_verified = true, otp = NULL, otp_expires_at = NULL, last_login_at = NOW() WHERE id = $1',
    [rows[0].id]
  );

  const { accessToken, refreshToken } = generateTokens({ userId: rows[0].id, role: rows[0].role });
  await query(
    'INSERT INTO refresh_tokens (user_id, token, expires_at) VALUES ($1, $2, NOW() + INTERVAL \'7 days\')',
    [rows[0].id, refreshToken]
  );

  res.json({
    success: true,
    message: 'Login successful',
    data: { user: sanitizeUser(rows[0]), accessToken, refreshToken },
  });
};

const googleCallback = async (req, res) => {
  const user = req.user;
  const { accessToken, refreshToken } = generateTokens({ userId: user.id, role: user.role });
  await query('INSERT INTO refresh_tokens (user_id, token, expires_at) VALUES ($1, $2, NOW() + INTERVAL \'7 days\')', [user.id, refreshToken]);
  res.redirect(`${config.urls.frontend}/auth/callback?token=${accessToken}&refresh=${refreshToken}`);
};

const verifyFirebasePhone = async (req, res, next) => {
  const { idToken } = req.body;
  if (!idToken) return next(createError(400, 'Firebase ID token required'));

  if (!admin.apps.length) return next(createError(503, 'Firebase phone auth is not configured'));

  let decoded;
  try {
    decoded = await admin.auth().verifyIdToken(idToken);
  } catch {
    return next(createError(401, 'Invalid Firebase token'));
  }

  if (!decoded.phone_number) return next(createError(400, 'No phone number in token'));

  const cleaned = decoded.phone_number.replace(/^\+91/, '').replace(/\D/g, '');
  const fakeEmail = `${cleaned}@phone.zivara.in`;

  let isNewUser = false;
  let { rows } = await query('SELECT * FROM users WHERE phone = $1', [cleaned]);
  if (!rows[0]) {
    // Check for email collision from a prior failed attempt
    const existing = await query('SELECT * FROM users WHERE email = $1', [fakeEmail]);
    if (existing.rows[0]) {
      rows = existing.rows;
    } else {
      const result = await query(
        'INSERT INTO users (name, phone, email, is_verified) VALUES ($1, $2, $3, true) RETURNING *',
        ['Customer', cleaned, fakeEmail]
      );
      rows = result.rows;
      isNewUser = true;
    }
  }

  if (!rows[0].is_verified) {
    await query('UPDATE users SET is_verified = true WHERE id = $1', [rows[0].id]);
    rows[0].is_verified = true;
  }

  // Ensure phone is set (may be missing if found via email)
  if (!rows[0].phone) {
    await query('UPDATE users SET phone = $1 WHERE id = $2', [cleaned, rows[0].id]);
    rows[0].phone = cleaned;
  }

  const user = rows[0];
  const { accessToken, refreshToken } = generateTokens({ userId: user.id, role: user.role });
  await query(
    'INSERT INTO refresh_tokens (user_id, token, expires_at) VALUES ($1, $2, NOW() + INTERVAL \'7 days\')',
    [user.id, refreshToken]
  );
  await query('UPDATE users SET last_login_at = NOW() WHERE id = $1', [user.id]);

  res.json({
    success: true,
    message: 'Login successful',
    data: { user: sanitizeUser(user), accessToken, refreshToken, isNewUser },
  });};

const changePassword = async (req, res, next) => {
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword) return next(createError(400, 'Current and new password required'));
  if (newPassword.length < 8) return next(createError(400, 'New password must be at least 8 characters'));

  const { rows } = await query('SELECT * FROM users WHERE id = $1', [req.user.id]);
  const user = rows[0];
  if (!user.password_hash) return next(createError(400, 'No password set. Use forgot password to set one.'));

  const isMatch = await bcrypt.compare(currentPassword, user.password_hash);
  if (!isMatch) return next(createError(401, 'Current password is incorrect'));

  const hash = await bcrypt.hash(newPassword, 10);
  await query('UPDATE users SET password_hash = $1 WHERE id = $2', [hash, user.id]);

  res.json({ success: true, message: 'Password updated successfully' });
};

module.exports = { register, login, refreshToken, logout, sendOTP, verifyOTP, sendPhoneOTP, verifyPhoneOTP, forgotPassword, resetPassword, changePassword, googleCallback, verifyFirebasePhone };
