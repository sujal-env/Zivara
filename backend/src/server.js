const app = require('./app');
const config = require('./config');
const logger = require('./utils/logger');
const { pool } = require('./config/database');
const { redis } = require('./config/redis');
const { runMigrations } = require('./migrations/migrate');

const server = app.listen(config.port, async () => {
  logger.info(`Zivara API running on port ${config.port} [${config.env}]`);

  // Test DB connection and run migrations
  try {
    const client = await pool.connect();
    try {
      await runMigrations(client);
    } finally {
      client.release();
    }
    logger.info('PostgreSQL connected');
  } catch (err) {
    logger.error('PostgreSQL connection failed:', err.message);
  }

  // Connect Redis
  try {
    await redis.connect();
  } catch (err) {
    logger.warn('Redis connection deferred:', err.message);
  }
});

// Graceful shutdown
const shutdown = async (signal) => {
  logger.info(`${signal} received — shutting down gracefully...`);
  server.close(async () => {
    await pool.end();
    redis.disconnect();
    logger.info('Server closed');
    process.exit(0);
  });
};

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
process.on('unhandledRejection', (reason, promise) => {
  logger.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

module.exports = server;
