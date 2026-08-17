import { NextRequest, NextResponse } from 'next/server';
import Redis from 'ioredis';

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
  const key = `ratelimit:${ip}:${windowIndex}`;

  if (redisClient && redisClient.status === 'ready') {
    try {
      const count = await redisClient.incr(key);
      if (count === 1) {
        await redisClient.expire(key, windowSeconds);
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
      console.warn('[Rate Limit] Redis error, switching to in-memory check:', err);
    }
  }

  // In-memory rate limiting fallback
  const now = Date.now();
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
