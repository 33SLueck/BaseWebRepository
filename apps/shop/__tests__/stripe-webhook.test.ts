import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { POST } from '../app/api/webhooks/stripe/route';

describe('Stripe Webhook Route Handler', () => {
  const originalEnv = { ...process.env };

  beforeEach(() => {
    process.env = { ...originalEnv };
  });

  afterEach(() => {
    process.env = originalEnv;
    vi.restoreAllMocks();
  });

  it('returns mock response when STRIPE_WEBHOOK_SECRET is unconfigured', async () => {
    delete process.env.STRIPE_WEBHOOK_SECRET;

    const req = new Request('http://localhost:3000/api/webhooks/stripe', {
      method: 'POST',
      body: JSON.stringify({ type: 'test' }),
    });

    const res = await POST(req);
    expect(res.status).toBe(200);

    const body = await res.json();
    expect(body).toEqual({ received: true, mode: 'mock' });
  });

  it('returns HTTP 400 status when signature verification fails', async () => {
    process.env.STRIPE_WEBHOOK_SECRET = 'whsec_test123';
    process.env.STRIPE_SECRET_KEY = 'sk_test_123';

    const req = new Request('http://localhost:3000/api/webhooks/stripe', {
      method: 'POST',
      headers: { 'stripe-signature': 'invalid_signature' },
      body: JSON.stringify({ id: 'evt_123' }),
    });

    const res = await POST(req);
    expect(res.status).toBe(400);

    const body = await res.json();
    expect(body.error).toBe('Webhook signature verification failed');
  });
});
