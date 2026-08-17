import { vi, describe, it, expect, beforeEach, afterEach } from 'vitest';
import { NextRequest, NextResponse } from 'next/server';

vi.mock('next-auth', () => {
  return {
    default: () => ({
      auth: (arg: any) => {
        if (typeof arg === 'function') {
          return (req: any, ctx: any) => {
            const sessionToken =
              req.cookies?.get('admin_token') ||
              req.cookies?.get('next-auth.session-token') ||
              req.cookies?.get('__Secure-next-auth.session-token');
            req.auth = sessionToken
              ? { user: { name: 'Admin Manager', email: 'admin@nexus.dev', role: 'ADMIN' } }
              : null;
            return arg(req, ctx);
          };
        }
        const sessionToken =
          arg?.cookies?.get('next-auth.session-token') ||
          arg?.cookies?.get('__Secure-next-auth.session-token') ||
          arg?.cookies?.get('admin_token');
        if (sessionToken) {
          return {
            user: {
              name: 'Admin Manager',
              email: 'admin@nexus.dev',
              role: 'ADMIN',
            },
          };
        }
        return null;
      },
    }),
  };
});

import { proxy } from '../proxy';

const callProxy = async (req: NextRequest): Promise<NextResponse> => {
  return (await (proxy as any)(req, { params: {} })) as NextResponse;
};

describe('Admin App Proxy Handler', () => {
  const originalEnv = { ...process.env };

  beforeEach(() => {
    process.env = { ...originalEnv };
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  it('bypasses static assets and /_next requests', async () => {
    const req = new NextRequest('http://localhost:3000/_next/static/chunks/app.js');
    const res = await callProxy(req);

    expect(res).toBeDefined();
    expect(res.headers.get('x-nonce')).toBeNull();
  });

  it('sets security headers and x-nonce for normal page requests', async () => {
    process.env.REQUIRE_ADMIN_AUTH = 'false';
    const req = new NextRequest('http://localhost:3000/dashboard');
    const res = await callProxy(req);

    expect(res).toBeDefined();
    expect(res.headers.get('x-nonce')).not.toBeNull();
    expect(res.headers.get('X-Frame-Options')).toBe('DENY');
  });

  it('redirects to /login when REQUIRE_ADMIN_AUTH is true and no session cookie exists', async () => {
    process.env.REQUIRE_ADMIN_AUTH = 'true';
    const req = new NextRequest('http://localhost:3000/settings');
    const res = await callProxy(req);

    expect(res.status).toBe(307);
    expect(res.headers.get('location')).toContain('/login?callbackUrl=%2Fsettings');
  });

  it('allows authenticated users with admin_token cookie when REQUIRE_ADMIN_AUTH is true', async () => {
    process.env.REQUIRE_ADMIN_AUTH = 'true';
    const req = new NextRequest('http://localhost:3000/settings', {
      headers: { cookie: 'admin_token=secret_token_123' },
    });
    const res = await callProxy(req);

    expect(res.status).toBe(200);
    expect(res.headers.get('x-nonce')).not.toBeNull();
  });
});
