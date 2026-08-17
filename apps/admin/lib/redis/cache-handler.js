// cache-handler.js
const Redis = require('ioredis');

const isRedisEnabled = process.env.USE_REDIS !== 'false';

const getRedisUrl = () => {
  if (!isRedisEnabled) return null;
  if (process.env.REDIS_URL) return process.env.REDIS_URL;

  const host = process.env.REDIS_HOST || 'localhost';
  const port = process.env.REDIS_PORT || '6379';
  const password = process.env.REDIS_PASSWORD;

  if (password) {
    return `redis://:${encodeURIComponent(password)}@${host}:${port}`;
  }
  return `redis://${host}:${port}`;
};

let redis;
const redisUrl = getRedisUrl();

if (redisUrl) {
  try {
    redis = new Redis(redisUrl, {
      maxRetriesPerRequest: 1,
      enableOfflineQueue: false,
      connectTimeout: 2000,
      lazyConnect: true,
    });
    redis.connect().catch((err) => {
      console.warn('[Redis CacheHandler] Connection error, using in-memory cache:', err.message);
      redis = null;
    });
    redis.on('error', (err) => {
      console.warn('[Redis CacheHandler Error]:', err.message);
    });
  } catch (err) {
    console.warn('[Redis CacheHandler] Failed to initialize:', err);
    redis = null;
  }
}

const serialize = (obj) =>
  JSON.stringify(obj, (key, value) => {
    if (value instanceof Map) {
      return { __type: 'Map', value: Array.from(value.entries()) };
    }
    if (value instanceof Set) {
      return { __type: 'Set', value: Array.from(value.values()) };
    }
    if (value && value.type === 'Buffer' && Array.isArray(value.data)) {
      return { __type: 'Buffer', value: value.data };
    }
    return value;
  });

const deserialize = (str) =>
  JSON.parse(str, (key, value) => {
    if (typeof value === 'object' && value !== null) {
      if (value.__type === 'Map') return new Map(value.value);
      if (value.__type === 'Set') return new Set(value.value);
      if (value.__type === 'Buffer') return Buffer.from(value.data || value.value);
    }
    return value;
  });

const localCache = new Map();

module.exports = class CacheHandler {
  constructor(options) {
    this.options = options;
  }

  get = async (key) => {
    if (!redis || redis.status !== 'ready') {
      const entry = localCache.get(key);
      if (!entry || entry.value === undefined) return null;
      // Enforce TTL check for in-memory fallback
      if (Date.now() > entry.expireTime) {
        localCache.delete(key);
        return null;
      }
      return { value: entry.value, lastModified: entry.timestamp || Date.now() };
    }

    try {
      const raw = await redis.get(key);
      if (!raw) return null;

      const entry = deserialize(raw);
      if (!entry || entry.value === undefined) return null;

      // Check O(1) tag-based revalidation
      if (entry.tags && entry.tags.length > 0) {
        const tagKeys = entry.tags.map((t) => `tag:reval:${t}`);
        const revalTimes = await redis.mget(tagKeys);
        for (const time of revalTimes) {
          if (time && parseInt(time, 10) > entry.timestamp) {
            // Cache entry has been invalidated since it was cached
            await redis.del(key);
            return null;
          }
        }
      }

      return { value: entry.value, lastModified: entry.timestamp || Date.now() };
    } catch (err) {
      console.warn('[Redis CacheHandler] get error:', err.message);
      const entry = localCache.get(key);
      if (entry && entry.value !== undefined) {
        // Enforce TTL check on fallback lookup after catch
        if (Date.now() > entry.expireTime) {
          localCache.delete(key);
          return null;
        }
        return { value: entry.value, lastModified: entry.timestamp || Date.now() };
      }
      return null;
    }
  };

  set = async (key, data, ctx) => {
    const timestamp = Date.now();
    const tags = ctx?.tags || [];
    const valToStore = data !== undefined ? data : null;
    const ttl = typeof ctx?.revalidate === 'number' && ctx.revalidate > 0 ? ctx.revalidate : 86400; // default 1 day
    const expireTime = timestamp + ttl * 1000;

    if (!redis || redis.status !== 'ready') {
      // Sweep expired entries
      for (const [k, e] of localCache.entries()) {
        if (timestamp > e.expireTime) {
          localCache.delete(k);
        }
      }
      // Enforce Map capacity cap of 1000 items (FIFO eviction)
      if (localCache.size >= 1000) {
        const oldestKey = localCache.keys().next().value;
        if (oldestKey !== undefined) {
          localCache.delete(oldestKey);
        }
      }
      localCache.set(key, { value: valToStore, tags, timestamp, expireTime });
      return;
    }

    try {
      const entry = { value: valToStore, tags, timestamp };
      const valStr = serialize(entry);
      await redis.set(key, valStr, 'EX', ttl);
    } catch (err) {
      console.warn('[Redis CacheHandler] set error:', err.message);
      // Sweep expired entries
      for (const [k, e] of localCache.entries()) {
        if (timestamp > e.expireTime) {
          localCache.delete(k);
        }
      }
      // Enforce Map capacity cap of 1000 items (FIFO eviction)
      if (localCache.size >= 1000) {
        const oldestKey = localCache.keys().next().value;
        if (oldestKey !== undefined) {
          localCache.delete(oldestKey);
        }
      }
      localCache.set(key, { value: valToStore, tags, timestamp, expireTime });
    }
  };

  revalidateTag = async (tags) => {
    const now = Date.now();
    const tagArray = [tags].flat();

    if (!redis || redis.status !== 'ready') {
      for (const [key, entry] of localCache.entries()) {
        if (entry.tags && entry.tags.some((tag) => tagArray.includes(tag))) {
          localCache.delete(key);
        }
      }
      return;
    }

    try {
      const pipeline = redis.pipeline();
      for (const tag of tagArray) {
        pipeline.set(`tag:reval:${tag}`, now, 'EX', 86400 * 7); // keep revalidation markers for 7 days
      }
      await pipeline.exec();
    } catch (err) {
      console.warn('[Redis CacheHandler] revalidateTag error:', err.message);
      for (const [key, entry] of localCache.entries()) {
        if (entry.tags && entry.tags.some((tag) => tagArray.includes(tag))) {
          localCache.delete(key);
        }
      }
    }
  };

  resetRequestCache = () => {};
};
