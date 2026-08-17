import { NextResponse } from 'next/server';
import { redis } from './lib/redis';
import { rateLimit } from './lib/redis/rate-limit';
import NextAuth from 'next-auth';
import { authConfig } from './auth.config';

const { auth } = NextAuth(authConfig);

/**
 * Next.js 16 Proxy Request Handler for apps/admin.
 * Protects administrative control panel routes with NextAuth / Session checking
 * and enforces Redis rate limiting across authentication endpoints, server actions, and API routes.
 */
export const proxy = auth(async (request) => {
  const { pathname } = request.nextUrl;

  // Bypass proxy for static assets, Next.js internals, and static files
  if (
    pathname.startsWith('/_next') ||
    pathname === '/_not-found' ||
    pathname === '/_global-error' ||
    pathname.includes('.')
  ) {
    return NextResponse.next();
  }

  // Rate Limiting Guard
  const isAuthRoute =
    pathname === '/login' || pathname === '/admin/login' || pathname.startsWith('/api/auth');
  const isServerAction = request.method === 'POST' && request.headers.has('next-action');
  const isMutating = ['POST', 'PUT', 'DELETE', 'PATCH'].includes(request.method);
  const isGetThrottled =
    process.env.RATE_LIMIT_ALL === 'true' &&
    request.method === 'GET' &&
    (pathname.startsWith('/api/') || pathname.startsWith('/admin/')) &&
    pathname !== '/admin/login' &&
    pathname !== '/login';

  const isHealthRoute = pathname === '/api/health';

  if (isAuthRoute || isServerAction || isMutating || isGetThrottled || isHealthRoute) {
    const limit = isAuthRoute || isServerAction ? 5 : 100;
    const windowMs = 60000;

    const rateLimitResponse = await rateLimit(request, redis, { limit, windowMs });
    if (rateLimitResponse) {
      return rateLimitResponse;
    }
  }

  // Check authentication session via NextAuth (available on wrapped request)
  const session = request.auth;
  const isLoggedIn = !!session?.user;
  const isAdmin = session?.user?.role === 'ADMIN';

  // If strict auth mode is enabled via environment variable
  const isAuthRequired = process.env.REQUIRE_ADMIN_AUTH === 'true';

  if (isAuthRequired) {
    // 1. Unauthenticated users -> redirect to /login
    if (!isLoggedIn && pathname !== '/login') {
      const loginUrl = new URL('/login', request.url);
      loginUrl.searchParams.set('callbackUrl', pathname);
      return NextResponse.redirect(loginUrl);
    }

    // 2. Authenticated non-admins -> redirect to shop app or show access denied
    if (isLoggedIn && !isAdmin && pathname !== '/login') {
      const shopUrl = process.env.NEXT_PUBLIC_SHOP_URL || 'http://localhost:3001';
      return NextResponse.redirect(new URL(shopUrl, request.url));
    }

    // 3. Authenticated admins visiting login page -> redirect to overview (/)
    if (isLoggedIn && isAdmin && pathname === '/login') {
      return NextResponse.redirect(new URL('/', request.url));
    }
  }

  // Generate CSP nonce for inline script safety
  const nonce = crypto.randomUUID();

  const response = NextResponse.next();

  // Pass nonce to downstream layout/pages via custom header
  response.headers.set('x-nonce', nonce);

  // Hardened security headers
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('X-Frame-Options', 'DENY');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  response.headers.set('X-DNS-Prefetch-Control', 'off');
  response.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');

  return response;
});

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
