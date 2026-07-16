const bcrypt = require('bcryptjs');
const { query } = require('../config/database');
const { sanitizeUser } = require('../utils/helpers');

const createError = (status, msg) => { const e = new Error(msg); e.statusCode = status; return e; };

const getProfile = async (req, res) => {
  const { rows } = await query('SELECT * FROM users WHERE id = $1', [req.user.id]);
  res.json({ success: true, data: sanitizeUser(rows[0]) });
};

const updateProfile = async (req, res, next) => {
  const { name, phone, password } = req.body;
  if (!name) return next(createError(400, 'Name required'));

  const cleanedPhone = phone ? phone.replace(/\D/g, '').slice(-10) : null;

  if (cleanedPhone) {
    const conflict = await query(
      'SELECT id FROM users WHERE phone = $1 AND id != $2',
      [cleanedPhone, req.user.id]
    );
    if (conflict.rows[0]) return next(createError(409, 'Phone number already in use by another account'));
  }

  const { rows } = await query(
    'UPDATE users SET name = $1, phone = $2, updated_at = NOW() WHERE id = $3 RETURNING *',
    [name, cleanedPhone, req.user.id]
  );

  if (password) {
    if (password.length < 8) return next(createError(400, 'Password must be at least 8 characters'));
    const hash = await bcrypt.hash(password, 10);
    await query('UPDATE users SET password_hash = $1 WHERE id = $2', [hash, req.user.id]);
  }

  res.json({ success: true, data: sanitizeUser(rows[0]) });
};

const changePassword = async (req, res, next) => {
  const { current_password, new_password } = req.body;
  if (!current_password || !new_password) return next(createError(400, 'Both passwords required'));

  const { rows } = await query('SELECT password_hash FROM users WHERE id = $1', [req.user.id]);
  if (!rows[0].password_hash) return next(createError(400, 'Password not set (Google login account)'));

  const isMatch = await bcrypt.compare(current_password, rows[0].password_hash);
  if (!isMatch) return next(createError(400, 'Current password is incorrect'));

  const hash = await bcrypt.hash(new_password, 10);
  await query('UPDATE users SET password_hash = $1 WHERE id = $2', [hash, req.user.id]);
  res.json({ success: true, message: 'Password updated successfully' });
};

const getAddresses = async (req, res) => {
  const { rows } = await query('SELECT * FROM addresses WHERE user_id = $1 ORDER BY is_default DESC', [req.user.id]);
  res.json({ success: true, data: rows });
};

const addAddress = async (req, res, next) => {
  const { label, name, phone, alternate_phone, line1, line2, city, state, pincode, country = 'India', is_default } = req.body;
  if (!name || !phone || !line1 || !city || !state || !pincode) return next(createError(400, 'Required address fields missing'));

  if (is_default) {
    await query('UPDATE addresses SET is_default = false WHERE user_id = $1', [req.user.id]);
  }

  const { rows } = await query(
    `INSERT INTO addresses (user_id, label, name, phone, alternate_phone, line1, line2, city, state, pincode, country, is_default)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12) RETURNING *`,
    [req.user.id, label || 'Home', name, phone, alternate_phone || null, line1, line2 || null, city, state, pincode, country, is_default || false]
  );
  res.status(201).json({ success: true, data: rows[0] });
};

const updateAddress = async (req, res, next) => {
  const { addressId } = req.params;
  const { label, name, phone, alternate_phone, line1, line2, city, state, pincode, country, is_default } = req.body;

  const existing = await query('SELECT id FROM addresses WHERE id = $1 AND user_id = $2', [addressId, req.user.id]);
  if (!existing.rows[0]) return next(createError(404, 'Address not found'));

  if (is_default) {
    await query('UPDATE addresses SET is_default = false WHERE user_id = $1', [req.user.id]);
  }

  const { rows } = await query(
    `UPDATE addresses SET label=$1, name=$2, phone=$3, alternate_phone=$4, line1=$5, line2=$6, city=$7, state=$8, pincode=$9, country=$10, is_default=$11
     WHERE id=$12 RETURNING *`,
    [label, name, phone, alternate_phone || null, line1, line2 || null, city, state, pincode, country, is_default || false, addressId]
  );
  res.json({ success: true, data: rows[0] });
};

const deleteAddress = async (req, res, next) => {
  const { addressId } = req.params;
  const { rowCount } = await query('DELETE FROM addresses WHERE id = $1 AND user_id = $2', [addressId, req.user.id]);
  if (!rowCount) return next(createError(404, 'Address not found'));
  res.json({ success: true, message: 'Address deleted' });
};

module.exports = { getProfile, updateProfile, changePassword, getAddresses, addAddress, updateAddress, deleteAddress };
