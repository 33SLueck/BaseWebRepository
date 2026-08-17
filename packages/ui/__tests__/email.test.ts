import { describe, it, expect } from 'vitest';
import {
  sendContactNotification,
  sendContactConfirmation,
  sendOrderConfirmation,
} from '../src/lib/utils/email';

describe('Email Helper Utilities', () => {
  it('sends contact notification email to admin', async () => {
    const res = await sendContactNotification({
      adminEmail: 'admin@example.com',
      senderName: 'Jane Doe',
      senderEmail: 'jane@example.com',
      subject: 'Inquiry',
      message: 'Hello Admin',
    });

    expect(res.success).toBe(true);
    expect(res.messageId).toContain('mock-');
  });

  it('sends contact confirmation email to customer', async () => {
    const res = await sendContactConfirmation({
      to: 'jane@example.com',
      name: 'Jane',
      subject: 'Inquiry',
    });

    expect(res.success).toBe(true);
  });

  it('sends order confirmation email with formatted item list', async () => {
    const res = await sendOrderConfirmation({
      to: 'customer@example.com',
      customerName: 'Customer',
      orderId: 'ORD-12345',
      total: 99.99,
      items: [{ name: 'Premium Widget', quantity: 2, price: 49.995 }],
    });

    expect(res.success).toBe(true);
  });
});
