/**
 * Stripe Payment Integration Helper for apps/shop.
 * Provides Stripe client configuration and fallback mock session generator.
 */

export interface StripeCheckoutOptions {
  items: Array<{
    name: string;
    price: number;
    quantity: number;
  }>;
  customerEmail: string;
  successUrl: string;
  cancelUrl: string;
}

export const createStripeCheckoutSession = async (options: StripeCheckoutOptions) => {
  const stripeSecretKey = process.env.STRIPE_SECRET_KEY;

  if (stripeSecretKey) {
    // Dynamically import stripe if secret key is present
    try {
      const StripeClient = (await import('stripe')).default;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const stripe = new StripeClient(stripeSecretKey, { apiVersion: '2025-01-27.acacia' as any });

      const session = await stripe.checkout.sessions.create({
        payment_method_types: ['card'],
        line_items: options.items.map((item) => ({
          price_data: {
            currency: 'usd',
            product_data: {
              name: item.name,
            },
            unit_amount: Math.round(item.price * 100),
          },
          quantity: item.quantity,
        })),
        mode: 'payment',
        customer_email: options.customerEmail,
        success_url: options.successUrl,
        cancel_url: options.cancelUrl,
      });

      return { success: true, url: session.url, sessionId: session.id };
    } catch (err: unknown) {
      console.error('Stripe API error:', err);
      return { success: false, error: 'Payment processing failed. Please try again later.' };
    }
  }

  // Fallback for development/testing when STRIPE_SECRET_KEY is not configured
  const mockSessionId = `cs_test_${Date.now()}`;
  return {
    success: true,
    url: `${options.successUrl}?session_id=${mockSessionId}&mock=true`,
    sessionId: mockSessionId,
  };
};
