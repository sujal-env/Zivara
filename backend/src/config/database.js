const { Pool } = require('pg');
const config = require('./index');
const logger = require('../utils/logger');

const pool = new Pool({
  connectionString: config.db.url || undefined,
  host: config.db.url ? undefined : config.db.host,
  port: config.db.url ? undefined : config.db.port,
  database: config.db.url ? undefined : config.db.name,
  user: config.db.url ? undefined : config.db.user,
  password: config.db.url ? undefined : config.db.password,
  min: config.db.poolMin,
  max: config.db.poolMax,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

pool.on('error', (err) => {
  logger.error('PostgreSQL pool error:', err);
});

const query = async (text, params) => {
  const start = Date.now();
  const res = await pool.query(text, params);
  const duration = Date.now() - start;
  if (config.env === 'development' && duration > 100) {
    logger.debug('Slow query', { text: text.substring(0, 100), duration, rows: res.rowCount });
  }
  return res;
};

const getClient = () => pool.connect();

module.exports = { query, getClient, pool };
