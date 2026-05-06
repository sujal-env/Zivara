const jwt = require('jsonwebtoken');
const config = require('../config');
const { query } = require('../config/database');

const createError = (status, message) => {
  const err = new Error(message);
  err.statusCode = status;
  return err;
};

const authenticate = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next(createError(401, 'No token provided'));
  }

  const token = authHeader.split(' ')[1];
  const decoded = jwt.verify(token, config.jwt.secret);

  const { rows } = await query('SELECT id, email, name, role, is_active FROM users WHERE id = $1', [decoded.userId]);
  if (!rows[0] || !rows[0].is_active) {
    return next(createError(401, 'User not found or inactive'));
  }

  req.user = rows[0];
  next();
};

const optionalAuth = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) return next();
  try {
    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, config.jwt.secret);
    const { rows } = await query('SELECT id, email, name, role FROM users WHERE id = $1', [decoded.userId]);
    if (rows[0]) req.user = rows[0];
  } catch {
    // silent — user just isn't authenticated
  }
  next();
};

const requireAdmin = (req, res, next) => {
  if (!req.user || !['admin', 'superadmin'].includes(req.user.role)) {
    return next(createError(403, 'Admin access required'));
  }
  next();
};

module.exports = { authenticate, optionalAuth, requireAdmin };
