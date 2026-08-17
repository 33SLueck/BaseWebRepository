import Redis from 'ioredis';
import { getRedisUrl, isRedisRequired } from '../config.js';

export { getRedisUrl, isRedisRequired, nsKey, getCacheNamespace } from '../config.js';

/**
 * Shared Redis Client for Next.js applications.
 * Resolves connection configuration from REDIS_URL or REDIS_HOST/REDIS_PORT/REDIS_PASSWORD.
 * Uses a global singleton to prevent duplicate connections in development / HMR.
 * Logs connection success and enforces strict mode (REQUIRE_REDIS=true).
 */

const globalForRedis = globalThis as unknown as {
  redisSingleton: Redis | null | undefined;
};

const redisUrl = getRedisUrl();

export let redis: Redis | null = globalForRedis.redisSingleton ?? null;

if (!redis && redisUrl) {
  try {
    const client = new Redis(redisUrl, {
      maxRetriesPerRequest: 1,
      enableOfflineQueue: false,
      connectTimeout: 2000,
      lazyConnect: true,
    });

    client.on('connect', () => {
      console.log('[Redis] Connected');
    });

    client.on('error', (err) => {
      console.warn('[Redis Error]:', err.message);
    });

    client
      .connect()
      .then(() => {
        redis = client;
        if (process.env.NODE_ENV !== 'production') {
          globalForRedis.redisSingleton = client;
        }
      })
      .catch((err) => {
        console.warn('[Redis] Connection failed:', err.message);
        if (isRedisRequired()) {
          throw new Error(
            `[Redis Strict Mode] Failed to connect to Redis at ${redisUrl}: ${err.message}`
          );
        }
        redis = null;
      });

    redis = client;
    if (process.env.NODE_ENV !== 'production') {
      globalForRedis.redisSingleton = client;
    }
  } catch (err) {
    console.warn('[Redis] Initialization failed:', err);
    if (isRedisRequired()) {
      throw new Error(
        `[Redis Strict Mode] Failed to initialize Redis client: ${(err as Error).message}`,
        { cause: err }
      );
    }
    redis = null;
  }
}

export * from './rate-limit';
