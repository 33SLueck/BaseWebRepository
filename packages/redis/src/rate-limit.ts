import { NextRequest, NextResponse } from 'next/server';
import Redis from 'ioredis';
import { isRedisRequired, nsKey } from '../config.js';

interface RateLimitOptions {
  limit?: number;
  windowMs?: number;
}

// In-memory sliding window fallback for environments without Redis
const inMemoryStore = new Map<string, { count: number; resetTime: number }>();

export const rateLimit = async (
  request: NextRequest,
  redisClient: Redis | null,
  options: RateLimitOptions = {}
): Promise<NextResponse | null> => {
  const maxRequests = options.limit ?? parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100', 10);
  const windowMs = options.windowMs ?? parseInt(process.env.RATE_LIMIT_WINDOW_MS || '60000', 10);
  const windowSeconds = Math.ceil(windowMs / 1000);

  const ip =
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    request.headers.get('x-real-ip') ||
    'global_client';

  const windowIndex = Math.floor(Date.now() / windowMs);
  const key = nsKey(`ratelimit:${ip}:${windowIndex}`);

  if (redisClient && redisClient.status === 'ready') {
    try {
      let count: number;
      if (typeof redisClient.eval === 'function') {
        // Atomic increment and TTL set via Lua script to prevent race conditions and orphaned keys
        const luaScript = `
          local current = redis.call('INCR', KEYS[1])
          if tonumber(current) == 1 then
            redis.call('EXPIRE', KEYS[1], ARGV[1])
          end
          return current
        `;
        count = (await redisClient.eval(luaScript, 1, key, windowSeconds)) as number;
      } else {
        // Fallback for mock clients in test suites
        count = await redisClient.incr(key);
        if (count === 1) {
          await redisClient.expire(key, windowSeconds);
        }
      }

      if (count > maxRequests) {
        return new NextResponse(
          JSON.stringify({ error: 'Too Many Requests', retryAfter: windowSeconds }),
          {
            status: 429,
            headers: {
              'Content-Type': 'application/json',
              'Retry-After': String(windowSeconds),
            },
          }
        );
      }
      return null;
    } catch (err) {
      console.warn('[Rate Limit] Redis error:', err);
      if (isRedisRequired()) {
        return new NextResponse(
          JSON.stringify({
            error: 'Service Unavailable',
            message: 'Redis required but encountered error during rate limiting',
          }),
          { status: 503, headers: { 'Content-Type': 'application/json' } }
        );
      }
    }
  }

  // Strict mode: if Redis is required but unavailable/not ready, return 503
  if (isRedisRequired()) {
    return new NextResponse(
      JSON.stringify({
        error: 'Service Unavailable',
        message: 'Redis is required for rate limiting but unavailable',
      }),
      { status: 503, headers: { 'Content-Type': 'application/json' } }
    );
  }

  // In-memory rate limiting fallback when REQUIRE_REDIS is false
  const now = Date.now();

  // Sweep expired entries to prevent memory leak and stale counts
  for (const [k, v] of inMemoryStore.entries()) {
    if (now > v.resetTime) {
      inMemoryStore.delete(k);
    }
  }

  // Enforce memory capacity cap of 1000 IPs (FIFO eviction)
  if (inMemoryStore.size >= 1000) {
    const oldestKey = inMemoryStore.keys().next().value;
    if (oldestKey !== undefined) {
      inMemoryStore.delete(oldestKey);
    }
  }

  const current = inMemoryStore.get(ip);

  if (!current || now > current.resetTime) {
    inMemoryStore.set(ip, { count: 1, resetTime: now + windowMs });
    return null;
  }

  current.count += 1;
  if (current.count > maxRequests) {
    return new NextResponse(
      JSON.stringify({ error: 'Too Many Requests', retryAfter: windowSeconds }),
      {
        status: 429,
        headers: {
          'Content-Type': 'application/json',
          'Retry-After': String(windowSeconds),
        },
      }
    );
  }

  return null;
};
