import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';

vi.mock('@sentry/nextjs', () => ({
  captureException: vi.fn(() => 'sdk-exc'),
  captureMessage: vi.fn(() => 'sdk-msg'),
}));
import {
  isSentryConfigured,
  getSentryDsn,
  captureException,
  captureMessage,
  getSentryConfig,
} from '../src/index';

describe('Sentry Integration Package', () => {
  const originalEnv = { ...process.env };

  beforeEach(() => {
    process.env = { ...originalEnv };
  });

  afterEach(() => {
    process.env = originalEnv;
    vi.restoreAllMocks();
  });

  it('returns false for isSentryConfigured when USE_SENTRY is "false"', () => {
    process.env.USE_SENTRY = 'false';
    process.env.SENTRY_DSN = 'https://key@sentry.io/123';
    expect(isSentryConfigured()).toBe(false);
  });

  it('returns false for isSentryConfigured when DSN environment variables are empty', () => {
    delete process.env.SENTRY_DSN;
    delete process.env.NEXT_PUBLIC_SENTRY_DSN;
    expect(isSentryConfigured()).toBe(false);
  });

  it('returns true when SENTRY_DSN is configured', () => {
    process.env.USE_SENTRY = 'true';
    process.env.SENTRY_DSN = 'https://key@sentry.io/123';
    expect(isSentryConfigured()).toBe(true);
    expect(getSentryDsn()).toBe('https://key@sentry.io/123');
  });

  it('returns true when NEXT_PUBLIC_SENTRY_DSN is configured', () => {
    delete process.env.SENTRY_DSN;
    process.env.NEXT_PUBLIC_SENTRY_DSN = 'https://pubkey@sentry.io/456';
    expect(isSentryConfigured()).toBe(true);
    expect(getSentryDsn()).toBe('https://pubkey@sentry.io/456');
  });

  it('falls back gracefully to console.error when Sentry is unconfigured and captureException is called', () => {
    delete process.env.SENTRY_DSN;
    delete process.env.NEXT_PUBLIC_SENTRY_DSN;

    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const res = captureException(new Error('Test error'), { tags: { section: 'unit-test' } });

    expect(res).toBeNull();
    expect(consoleSpy).toHaveBeenCalledWith('[Sentry Fallback Error]:', 'Test error', {
      tags: { section: 'unit-test' },
    });
  });

  it('captures exception and generates event ID when Sentry DSN is configured', () => {
    process.env.SENTRY_DSN = 'https://key@sentry.io/123';

    const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
    const res = captureException(new Error('Live error'), { extra: { id: 1 } });

    expect(res).not.toBeNull();
    expect(res).toContain('sentry-');
    expect(consoleSpy).toHaveBeenCalled();
  });

  it('falls back gracefully when captureMessage is called with various severity levels', () => {
    delete process.env.SENTRY_DSN;
    delete process.env.NEXT_PUBLIC_SENTRY_DSN;

    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => {});

    captureMessage('Fatal error', { level: 'fatal' });
    expect(errSpy).toHaveBeenCalledWith('[Sentry Fallback Message]:', 'Fatal error', {
      level: 'fatal',
    });

    captureMessage('Warning message', { level: 'warning' });
    expect(warnSpy).toHaveBeenCalledWith('[Sentry Fallback Message]:', 'Warning message', {
      level: 'warning',
    });

    captureMessage('Info message', { level: 'info' });
    expect(logSpy).toHaveBeenCalledWith('[Sentry Fallback Message]:', 'Info message', {
      level: 'info',
    });
  });

  it('captures message and generates event ID when Sentry DSN is configured', () => {
    process.env.SENTRY_DSN = 'https://key@sentry.io/123';

    const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
    const res = captureMessage('Live notification', { level: 'info' });

    expect(res).not.toBeNull();
    expect(res).toContain('msg-');
    expect(consoleSpy).toHaveBeenCalled();
  });

  it('returns valid Sentry config object from getSentryConfig helper', () => {
    process.env.SENTRY_DSN = 'https://key@sentry.io/123';
    process.env.SENTRY_TRACES_SAMPLE_RATE = '0.2';

    const config = getSentryConfig();
    expect(config.enabled).toBe(true);
    expect(config.dsn).toBe('https://key@sentry.io/123');
    expect(config.tracesSampleRate).toBe(0.2);
  });
});
