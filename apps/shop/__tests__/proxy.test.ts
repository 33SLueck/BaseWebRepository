import { describe, it, expect } from 'vitest';
import { NextRequest } from 'next/server';
import { proxy } from '../proxy';

describe('Shop App Proxy Handler', () => {
  it('passes through static assets and /_next requests without setting custom headers', async () => {
    const req = new NextRequest('http://localhost:3000/_next/static/chunks/main.js');
    const res = await proxy(req);

    expect(res).toBeDefined();
    expect(res.headers.get('x-nonce')).toBeNull();
  });

  it('injects security headers and x-nonce for normal page requests', async () => {
    const req = new NextRequest('http://localhost:3000/products');
    const res = await proxy(req);

    expect(res).toBeDefined();
    expect(res.headers.get('x-nonce')).not.toBeNull();
    expect(res.headers.get('X-Frame-Options')).toBe('DENY');
    expect(res.headers.get('X-Content-Type-Options')).toBe('nosniff');
    expect(res.headers.get('Referrer-Policy')).toBe('strict-origin-when-cross-origin');
  });

  it('blocks request with 429 status when rate limit threshold is hit', async () => {
    const ip = '198.51.100.42';
    process.env.RATE_LIMIT_MAX_REQUESTS = '2';

    const req = new NextRequest('http://localhost:3000/checkout', {
      headers: { 'x-forwarded-for': ip },
    });

    await proxy(req);
    await proxy(req);

    const blockedRes = await proxy(req);

    expect(blockedRes.status).toBe(429);
    delete process.env.RATE_LIMIT_MAX_REQUESTS;
  });
});
