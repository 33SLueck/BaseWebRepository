import { describe, it, expect } from 'vitest';
import { NextRequest } from 'next/server';
import { rateLimit } from '../src/rate-limit';

describe('Rate Limiter Module', () => {
  it('allows requests within limit using in-memory store', async () => {
    const req = new NextRequest('http://localhost:3000/api/test', {
      headers: { 'x-forwarded-for': '192.168.1.1' },
    });

    const res = await rateLimit(req, null, { limit: 5, windowMs: 60000 });
    expect(res).toBeNull();
  });

  it('returns HTTP 429 when in-memory request count exceeds limit', async () => {
    const ip = '10.0.0.99';
    const options = { limit: 2, windowMs: 60000 };

    const req1 = new NextRequest('http://localhost:3000/api/test', {
      headers: { 'x-forwarded-for': ip },
    });

    // 1st request -> ok
    await rateLimit(req1, null, options);
    // 2nd request -> ok
    await rateLimit(req1, null, options);

    // 3rd request -> 429
    const res = await rateLimit(req1, null, options);
    expect(res).not.toBeNull();
    expect(res?.status).toBe(429);

    const body = await res?.json();
    expect(body).toEqual({ error: 'Too Many Requests', retryAfter: 60 });
  });

  it('extracts IP address from x-real-ip header when x-forwarded-for is missing', async () => {
    const req = new NextRequest('http://localhost:3000/api/test', {
      headers: { 'x-real-ip': '172.16.0.5' },
    });

    const res = await rateLimit(req, null, { limit: 10, windowMs: 60000 });
    expect(res).toBeNull();
  });

  it('uses redis client when client is ready and increments key', async () => {
    let mockIncrCount = 0;
    const mockRedis = {
      status: 'ready',
      incr: async () => {
        mockIncrCount += 1;
        return mockIncrCount;
      },
      expire: async () => 1,
    } as unknown as import('ioredis').default;

    const req = new NextRequest('http://localhost:3000/api/test', {
      headers: { 'x-forwarded-for': '203.0.113.1' },
    });

    const res = await rateLimit(req, mockRedis, { limit: 2, windowMs: 60000 });
    expect(res).toBeNull();
    expect(mockIncrCount).toBe(1);
  });

  it('returns 429 when redis client count exceeds max limit', async () => {
    const mockRedis = {
      status: 'ready',
      incr: async () => 10,
      expire: async () => 1,
    } as unknown as import('ioredis').default;

    const req = new NextRequest('http://localhost:3000/api/test', {
      headers: { 'x-forwarded-for': '203.0.113.2' },
    });

    const res = await rateLimit(req, mockRedis, { limit: 5, windowMs: 60000 });
    expect(res).not.toBeNull();
    expect(res?.status).toBe(429);
  });
});
