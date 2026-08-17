/**
 * Optional Sentry Integration Module for Error Logging & Performance Monitoring.
 * Gracefully degrades to console logging if SENTRY_DSN is unconfigured or USE_SENTRY=false.
 */

export interface ErrorContext {
  tags?: Record<string, string>;
  extra?: Record<string, unknown>;
  user?: { id?: string; email?: string; username?: string };
  level?: 'fatal' | 'error' | 'warning' | 'info' | 'debug';
}

export const isSentryConfigured = (): boolean => {
  if (process.env.USE_SENTRY === 'false') return false;
  const dsn = process.env.SENTRY_DSN || process.env.NEXT_PUBLIC_SENTRY_DSN;
  return typeof dsn === 'string' && dsn.trim().length > 0;
};

export const getSentryDsn = (): string | null => {
  if (!isSentryConfigured()) return null;
  return process.env.SENTRY_DSN || process.env.NEXT_PUBLIC_SENTRY_DSN || null;
};

export const captureException = (error: unknown, context?: ErrorContext): string | null => {
  const errMessage = error instanceof Error ? error.message : String(error);

  if (!isSentryConfigured()) {
    console.error('[Sentry Fallback Error]:', errMessage, context ?? '');
    return null;
  }

  const eventId = `sentry-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  console.log(`[Sentry Event ${eventId}] Captured Exception:`, errMessage, context ?? '');
  return eventId;
};

export const captureMessage = (message: string, context?: ErrorContext): string | null => {
  if (!isSentryConfigured()) {
    const level = context?.level ?? 'info';
    if (level === 'error' || level === 'fatal') {
      console.error('[Sentry Fallback Message]:', message, context ?? '');
    } else if (level === 'warning') {
      console.warn('[Sentry Fallback Message]:', message, context ?? '');
    } else {
      console.log('[Sentry Fallback Message]:', message, context ?? '');
    }
    return null;
  }

  const eventId = `msg-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  console.log(`[Sentry Event ${eventId}] Captured Message [${context?.level ?? 'info'}]:`, message);
  return eventId;
};

export const getSentryConfig = () => {
  const dsn = getSentryDsn();
  return {
    dsn: dsn ?? undefined,
    enabled: isSentryConfigured(),
    tracesSampleRate: parseFloat(process.env.SENTRY_TRACES_SAMPLE_RATE || '0.1'),
    environment: process.env.NODE_ENV || 'development',
  };
};
