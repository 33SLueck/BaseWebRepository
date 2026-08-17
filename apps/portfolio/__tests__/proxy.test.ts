import { describe, it, expect } from 'vitest';
import { NextRequest } from 'next/server';
import { proxy } from '../proxy';

describe('Portfolio App Proxy Handler', () => {
  it('bypasses static assets and /_next requests', async () => {
    const req = new NextRequest('http://localhost:3000/_next/static/chunks/app.js');
    const res = await proxy(req);

    expect(res).toBeDefined();
    expect(res.headers.get('x-nonce')).toBeNull();
  });

  it('sets security headers and x-nonce header for requests', async () => {
    const req = new NextRequest('http://localhost:3000/projects');
    const res = await proxy(req);

    expect(res).toBeDefined();
    expect(res.headers.get('x-nonce')).not.toBeNull();
    expect(res.headers.get('X-Frame-Options')).toBe('DENY');
    expect(res.headers.get('X-Content-Type-Options')).toBe('nosniff');
  });
});
