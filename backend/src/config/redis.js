const Redis = require('ioredis');
const config = require('./index');
const logger = require('../utils/logger');

let redis = null;
let redisAvailable = false;

try {
  redis = new Redis(config.redis.url, {
    password: config.redis.password || undefined,
    retryStrategy: (times) => {
      if (times > 3) return null; // stop retrying
      return Math.min(times * 50, 2000);
    },
    maxRetriesPerRequest: 1,
    enableOfflineQueue: false,
    lazyConnect: true,
    connectTimeout: 5000,
  });

  redis.on('connect', () => { redisAvailable = true; logger.info('Redis connected'); });
  redis.on('error', () => { redisAvailable = false; });
} catch (e) {
  logger.warn('Redis not available — caching disabled');
}

const cache = {
  async get(key) {
    if (!redisAvailable || !redis) return null;
    try {
      const data = await redis.get(key);
      return data ? JSON.parse(data) : null;
    } catch { return null; }
  },
  async set(key, value, ttlSeconds = 300) {
    if (!redisAvailable || !redis) return;
    try { await redis.set(key, JSON.stringify(value), 'EX', ttlSeconds); } catch {}
  },
  async del(key) {
    if (!redisAvailable || !redis) return;
    try { await redis.del(key); } catch {}
  },
  async delPattern(pattern) {
    if (!redisAvailable || !redis) return;
    try {
      const keys = await redis.keys(pattern);
      if (keys.length > 0) await redis.del(...keys);
    } catch {}
  },
};

module.exports = { redis, cache };
