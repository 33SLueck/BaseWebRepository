/**
 * Optional Sentry Integration Module for Error Logging & Performance Monitoring.
 * Dynamically loads `@sentry/nextjs` when a DSN is configured; otherwise logs to console.
 */

export interface ErrorContext {
  tags?: Record<string, string>;
  extra?: Record<string, unknown>;
  user?: { id?: string; email?: string; username?: string };
  level?: 'fatal' | 'error' | 'warning' | 'info' | 'debug';
}

type SentrySdk = {
  captureException: (error: unknown, hint?: Record<string, unknown>) => string;
  captureMessage: (message: string, captureContext?: Record<string, unknown>) => string;
};

const loadSentrySdk = (): Promise<SentrySdk | null> =>
  import('@sentry/nextjs').then((mod) => mod as unknown as SentrySdk).catch(() => null);

/**
 * Returns true if Sentry error tracking is enabled and configured with a DSN.
 */
export const isSentryConfigured = (): boolean => {
  if (process.env.USE_SENTRY === 'false') return false;
  const dsn = process.env.SENTRY_DSN || process.env.NEXT_PUBLIC_SENTRY_DSN;
  return typeof dsn === 'string' && dsn.trim().length > 0;
};

/**
 * Resolves active Sentry DSN string from environment variables.
 */
export const getSentryDsn = (): string | null => {
  if (!isSentryConfigured()) return null;
  return process.env.SENTRY_DSN || process.env.NEXT_PUBLIC_SENTRY_DSN || null;
};

/**
 * Capture an exception with optional tags, user info, and extra metadata.
 * Gracefully falls back to console.error when Sentry is unconfigured.
 */
export const captureException = (error: unknown, context?: ErrorContext): string | null => {
  const errMessage = error instanceof Error ? error.message : String(error);

  if (!isSentryConfigured()) {
    console.error('[Sentry Fallback Error]:', errMessage, context ?? '');
    return null;
  }

  const eventId = `sentry-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  console.log(`[Sentry Event ${eventId}] Captured Exception:`, errMessage, context ?? '');

  void loadSentrySdk().then((Sentry) => {
    if (!Sentry) return;
    Sentry.captureException(error, {
      tags: context?.tags,
      extra: context?.extra,
      user: context?.user,
      level: context?.level,
    });
  });

  return eventId;
};

/**
 * Capture a message string with optional severity level and metadata.
 * Gracefully falls back to console logging when Sentry is unconfigured.
 */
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

  void loadSentrySdk().then((Sentry) => {
    if (!Sentry) return;
    Sentry.captureMessage(message, {
      tags: context?.tags,
      extra: context?.extra,
      user: context?.user,
      level: context?.level,
    });
  });

  return eventId;
};

/**
 * Initialize Sentry SDK options object.
 */
export const getSentryConfig = () => {
  const dsn = getSentryDsn();
  return {
    dsn: dsn ?? undefined,
    enabled: isSentryConfigured(),
    tracesSampleRate: parseFloat(process.env.SENTRY_TRACES_SAMPLE_RATE || '0.1'),
    environment: process.env.NODE_ENV || 'development',
  };
};
