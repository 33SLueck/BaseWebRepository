// cache-handler.js
const Redis = require('ioredis');
const { getRedisUrl, nsKey, isRedisRequired } = require('./config.js');

let redis;
const redisUrl = getRedisUrl();

if (redisUrl) {
  try {
    redis = new Redis(redisUrl, {
      maxRetriesPerRequest: 1,
      enableOfflineQueue: true,
      connectTimeout: 5000,
      lazyConnect: true,
    });
    redis.connect().catch((err) => {
      if (isRedisRequired()) {
        console.error('[Redis CacheHandler] REQUIRED but failed to connect:', err.message);
      } else {
        console.warn('[Redis CacheHandler] Connection error, using in-memory cache:', err.message);
        redis = null;
      }
    });
    redis.on('error', (err) => {
      console.warn('[Redis CacheHandler Error]:', err.message);
    });
  } catch (err) {
    console.warn('[Redis CacheHandler] Failed to initialize:', err);
    redis = null;
  }
}

const ensureConnected = async () => {
  if (!redis) return false;
  if (redis.status === 'ready') return true;
  try {
    await redis.connect();
  } catch {
    // ignore
  }
  return redis.status === 'ready';
};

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
      if (value.__type === 'Buffer') return Buffer.from(value.value);
    }
    return value;
  });

const localCache = new Map();

module.exports = class CacheHandler {
  constructor(options) {
    this.options = options;
  }

  get = async (key) => {
    key = nsKey(key);
    const isReady = await ensureConnected();

    if (!isReady) {
      if (isRedisRequired()) {
        throw new Error('[Redis CacheHandler] Redis required but not ready');
      }
      const entry = localCache.get(key);
      if (!entry || entry.value === undefined) return null;
      return { value: entry.value, lastModified: entry.timestamp || Date.now() };
    }

    try {
      const raw = await redis.get(key);
      if (!raw) return null;

      const entry = deserialize(raw);
      if (!entry || entry.value === undefined) return null;

      // Check O(1) tag-based revalidation
      if (entry.tags && entry.tags.length > 0) {
        const tagKeys = entry.tags.map((t) => nsKey(`tag:reval:${t}`));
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
      if (isRedisRequired()) {
        throw err;
      }
      console.warn('[Redis CacheHandler] get error:', err.message);
      const entry = localCache.get(key);
      return entry && entry.value !== undefined
        ? { value: entry.value, lastModified: entry.timestamp || Date.now() }
        : null;
    }
  };

  set = async (key, data, ctx) => {
    key = nsKey(key);
    const timestamp = Date.now();
    const tags = ctx?.tags || [];
    const valToStore = data !== undefined ? data : null;
    const isReady = await ensureConnected();

    if (!isReady) {
      if (isRedisRequired()) {
        throw new Error('[Redis CacheHandler] Redis required but not ready');
      }
      localCache.set(key, { value: valToStore, tags, timestamp });
      return;
    }

    try {
      const entry = { value: valToStore, tags, timestamp };
      let ttl = 86400; // default 1 day
      if (typeof ctx?.revalidate === 'number' && ctx.revalidate > 0) {
        ttl = ctx.revalidate;
      }

      const valStr = serialize(entry);
      await redis.set(key, valStr, 'EX', ttl);
    } catch (err) {
      if (isRedisRequired()) {
        throw err;
      }
      console.warn('[Redis CacheHandler] set error:', err.message);
      localCache.set(key, { value: valToStore, tags, timestamp });
    }
  };

  revalidateTag = async (tags) => {
    const now = Date.now();
    const tagArray = [tags].flat();
    const isReady = await ensureConnected();

    if (!isReady) {
      if (isRedisRequired()) {
        throw new Error('[Redis CacheHandler] Redis required but not ready');
      }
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
        const tagKey = nsKey(`tag:reval:${tag}`);
        pipeline.set(tagKey, now, 'EX', 86400 * 7); // keep revalidation markers for 7 days
      }
      await pipeline.exec();
    } catch (err) {
      if (isRedisRequired()) {
        throw err;
      }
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
