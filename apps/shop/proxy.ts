import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { redis } from './lib/redis';
import { rateLimit } from './lib/redis/rate-limit';

/**
 * Next.js 16 Proxy Request Handler for apps/shop.
 * Sets security headers, CSP nonce, and executes Redis rate limiting.
 */
export const proxy = async (request: NextRequest) => {
  const { pathname } = request.nextUrl;

  if (
    pathname.startsWith('/_next') ||
    pathname === '/_not-found' ||
    pathname === '/_global-error' ||
    pathname.includes('.')
  ) {
    return NextResponse.next();
  }

  // Rate Limiting Guard
  const isAuthRoute = pathname.startsWith('/api/auth');
  const isServerAction = request.method === 'POST' && request.headers.has('next-action');
  const isMutating = ['POST', 'PUT', 'DELETE', 'PATCH'].includes(request.method);
  const isProtectedPath = pathname === '/checkout' || pathname.startsWith('/api/');
  const isGetThrottled = process.env.RATE_LIMIT_ALL === 'true';

  if (isAuthRoute || isServerAction || isMutating || isProtectedPath || isGetThrottled) {
    const limit = isAuthRoute || isServerAction ? 5 : undefined;
    const windowMs = 60000;

    const rateLimitResponse = await rateLimit(request, redis, { limit, windowMs });
    if (rateLimitResponse) {
      return rateLimitResponse;
    }
  }

  const nonce = crypto.randomUUID();
  const response = NextResponse.next();

  response.headers.set('x-nonce', nonce);
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('X-Frame-Options', 'DENY');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  response.headers.set('X-DNS-Prefetch-Control', 'off');
  response.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');

  return response;
};

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
