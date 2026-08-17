import { describe, it, expect } from 'vitest';
import { createRateLimiter } from '../src/lib/utils/rate-limiter';

describe('In-Memory Sliding Window Rate Limiter', () => {
  it('allows requests within max limit', () => {
    const limiter = createRateLimiter({ maxRequests: 3, windowMs: 60000 });

    const r1 = limiter.check('user_1');
    expect(r1.allowed).toBe(true);
    expect(r1.remaining).toBe(2);

    const r2 = limiter.check('user_1');
    expect(r2.allowed).toBe(true);
    expect(r2.remaining).toBe(1);

    const r3 = limiter.check('user_1');
    expect(r3.allowed).toBe(true);
    expect(r3.remaining).toBe(0);
  });

  it('blocks requests when threshold is exceeded', () => {
    const limiter = createRateLimiter({ maxRequests: 2, windowMs: 60000 });

    limiter.check('user_2');
    limiter.check('user_2');

    const blocked = limiter.check('user_2');
    expect(blocked.allowed).toBe(false);
    expect(blocked.remaining).toBe(0);
    expect(blocked.retryAfterMs).toBeGreaterThan(0);
  });

  it('resets rate limit store for identifier using reset method', () => {
    const limiter = createRateLimiter({ maxRequests: 1, windowMs: 60000 });

    limiter.check('user_3');
    expect(limiter.check('user_3').allowed).toBe(false);

    limiter.reset('user_3');
    expect(limiter.check('user_3').allowed).toBe(true);
  });
});
