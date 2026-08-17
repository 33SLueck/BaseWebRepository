import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { redis } from './lib/redis';
import { rateLimit } from './lib/redis/rate-limit';

/**
 * Next.js 16 Proxy Request Handler for apps/portfolio.
 * Sets security headers, CSP nonce, and executes Redis rate limiting.
 */
export const proxy = async (request: NextRequest) => {
  const { pathname } = request.nextUrl;

  if (
    pathname.startsWith('/_next') ||
    (pathname.startsWith('/api') && pathname !== '/api/health') ||
    pathname.includes('.')
  ) {
    return NextResponse.next();
  }

  // Rate Limiting Guard
  const rateLimitResponse = await rateLimit(request, redis);
  if (rateLimitResponse) {
    return rateLimitResponse;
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
