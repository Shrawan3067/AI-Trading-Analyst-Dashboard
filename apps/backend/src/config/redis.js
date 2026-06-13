import Redis from 'ioredis';
import { logger } from '../utils/logger.js';

let redisClient = null;

export async function connectRedis() {
  if (redisClient) {
    return redisClient;
  }

  try {
    redisClient = new Redis(process.env.REDIS_URL || 'redis://localhost:6379', {
      maxRetriesPerRequest: 3,
      retryStrategy: (times) => {
        const delay = Math.min(times * 50, 2000);
        return delay;
      },
    });

    redisClient.on('connect', () => {
      logger.info('Redis connected');
    });

    redisClient.on('error', (err) => {
      logger.error('Redis connection error:', err);
    });

    await redisClient.ping();
    return redisClient;
  } catch (error) {
    logger.error('Failed to connect to Redis:', error);
    throw error;
  }
}

export function getRedisClient() {
  if (!redisClient) {
    throw new Error('Redis client not initialized. Call connectRedis() first.');
  }
  return redisClient;
}

export async function disconnectRedis() {
  if (redisClient) {
    await redisClient.quit();
    redisClient = null;
    logger.info('Redis disconnected');
  }
}

// Cache helper functions
export async function cacheGet(key) {
  const client = getRedisClient();
  return await client.get(key);
}

export async function cacheSet(key, value, ttl) {
  const client = getRedisClient();
  if (ttl) {
    await client.setex(key, ttl, value);
  } else {
    await client.set(key, value);
  }
}

export async function cacheDelete(key) {
  const client = getRedisClient();
  await client.del(key);
}

export async function cacheDeletePattern(pattern) {
  const client = getRedisClient();
  const keys = await client.keys(pattern);
  if (keys.length > 0) {
    await client.del(...keys);
  }
}
