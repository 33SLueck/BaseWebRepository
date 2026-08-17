import Redis from 'ioredis';

/**
 * Shared Redis Client for Next.js applications.
 * Resolves connection configuration from REDIS_URL or REDIS_HOST/REDIS_PORT/REDIS_PASSWORD.
 * Gracefully degrades to null if Redis is disabled (USE_REDIS=false) or unreachable.
 */

const isRedisEnabled = process.env.USE_REDIS !== 'false';

export const getRedisUrl = (): string | null => {
  if (!isRedisEnabled) return null;

  if (process.env.REDIS_URL) {
    return process.env.REDIS_URL;
  }

  const host = process.env.REDIS_HOST || 'localhost';
  const port = process.env.REDIS_PORT || '6379';
  const password = process.env.REDIS_PASSWORD;

  if (password) {
    return `redis://:${encodeURIComponent(password)}@${host}:${port}`;
  }

  return `redis://${host}:${port}`;
};

const redisUrl = getRedisUrl();

export let redis: Redis | null = null;

if (redisUrl) {
  try {
    redis = new Redis(redisUrl, {
      maxRetriesPerRequest: 1,
      enableOfflineQueue: false,
      connectTimeout: 2000,
      lazyConnect: true,
    });

    redis.connect().catch((err) => {
      console.warn('[Redis] Connection failed, falling back to in-memory mode:', err.message);
      redis = null;
    });

    redis.on('error', (err) => {
      console.warn('[Redis Error]:', err.message);
    });
  } catch (err) {
    console.warn('[Redis] Initialization failed:', err);
    redis = null;
  }
}
