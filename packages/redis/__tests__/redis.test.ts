import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { getRedisUrl } from '../src/index';

describe('Redis Configuration Utility', () => {
  const originalEnv = { ...process.env };

  beforeEach(() => {
    process.env = { ...originalEnv };
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  it('returns null when USE_REDIS is set to "false"', () => {
    process.env.USE_REDIS = 'false';
    expect(getRedisUrl()).toBeNull();
  });

  it('prioritizes REDIS_URL when provided', () => {
    process.env.USE_REDIS = 'true';
    process.env.REDIS_URL = 'redis://custom-host:6380';
    expect(getRedisUrl()).toBe('redis://custom-host:6380');
  });

  it('constructs standard URL with default localhost and 6379 port', () => {
    process.env.USE_REDIS = 'true';
    delete process.env.REDIS_URL;
    delete process.env.REDIS_HOST;
    delete process.env.REDIS_PORT;
    delete process.env.REDIS_PASSWORD;

    expect(getRedisUrl()).toBe('redis://localhost:6379');
  });

  it('constructs URL with password credentials when provided', () => {
    process.env.USE_REDIS = 'true';
    delete process.env.REDIS_URL;
    process.env.REDIS_HOST = 'redis-server';
    process.env.REDIS_PORT = '6379';
    process.env.REDIS_PASSWORD = 'secret_password_123';

    expect(getRedisUrl()).toBe('redis://:secret_password_123@redis-server:6379');
  });
});
