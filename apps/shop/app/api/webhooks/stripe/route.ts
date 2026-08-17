import { NextResponse } from 'next/server';
import { prisma, isDbConfigured } from '@repo/db';

/**
 * Next.js API Route Handler for Stripe Webhook events.
 * Handles `checkout.session.completed` to record completed orders.
 */
export const POST = async (req: Request) => {
  try {
    const body = await req.text();
    const signature = req.headers.get('stripe-signature');

    if (!process.env.STRIPE_WEBHOOK_SECRET) {
      console.log('⚠️ STRIPE_WEBHOOK_SECRET is unconfigured. Webhook received payload safely.');
      return NextResponse.json({ received: true, mode: 'mock' });
    }

    // When STRIPE_WEBHOOK_SECRET is configured:
    const StripeClient = (await import('stripe')).default;

    const stripe = new StripeClient(process.env.STRIPE_SECRET_KEY || '', {
      apiVersion: '2025-01-27.acacia' as any,
    });

    let event;
    try {
      event = stripe.webhooks.constructEvent(
        body,
        signature || '',
        process.env.STRIPE_WEBHOOK_SECRET
      );
    } catch (err: unknown) {
      console.error('Webhook Signature Verification Error:', err);
      return NextResponse.json({ error: 'Webhook signature verification failed' }, { status: 400 });
    }

    if (event.type === 'checkout.session.completed') {
      const session = event.data.object;
      console.log(`✅ Order payment succeeded for session: ${session.id}`);

      if (isDbConfigured()) {
        try {
          // Update order status if metadata orderId exists or by session ID match
          const orderId = session.metadata?.orderId;
          if (orderId) {
            await prisma.order.update({
              where: { id: orderId },
              data: { status: 'Processing' },
            });
            console.log(`✅ Order ${orderId} status updated to Processing`);
          }
        } catch (dbErr) {
          console.error('Failed to update DB order status from webhook:', dbErr);
        }
      }
    }

    return NextResponse.json({ received: true });
  } catch (err: unknown) {
    console.error('Stripe webhook processing error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
};
