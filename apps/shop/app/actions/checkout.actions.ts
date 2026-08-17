'use server';

import { headers } from 'next/headers';
import {
  CheckoutFormData,
  CartItem,
  validateCheckout,
  createRateLimiter,
  sendOrderConfirmation,
} from '@repo/ui';
import { prisma, isDbConfigured } from '@repo/db';
import { ActionState, OrderReceipt } from './action-types';

// Rate limit: 10 checkout attempts per minute per IP
const checkoutLimiter = createRateLimiter({ maxRequests: 10, windowMs: 60_000 });

/**
 * Server Action: Process checkout order, validate form fields, calculate server total, and return Order Receipt
 */
export const processCheckoutAction = async (
  formData: Partial<CheckoutFormData>,
  cartItems: CartItem[]
): Promise<ActionState<OrderReceipt>> => {
  try {
    // Rate limiting
    const headersList = await headers();
    const clientIp = headersList.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
    const { allowed } = checkoutLimiter.check(clientIp);
    if (!allowed) {
      return {
        success: false,
        error: 'Too many requests. Please wait a moment before trying again.',
      };
    }

    // 1. Server-side Form Validation
    const validation = validateCheckout(formData);
    if (!validation.isValid) {
      return {
        success: false,
        error: 'Please fix the validation errors in your form.',
        fieldErrors: validation.errors as Record<string, string>,
      };
    }

    // 2. Validate Cart Items
    if (!cartItems || cartItems.length === 0) {
      return {
        success: false,
        error: 'Your shopping cart is empty. Please add items before checking out.',
      };
    }

    // 3. Calculate Server-Side Pricing Totals
    const subtotal = cartItems.reduce((acc, item) => acc + item.product.price * item.quantity, 0);
    const shipping = subtotal > 100 ? 0 : 9.99;
    const total = subtotal + shipping;

    // 4. Generate Unique Order ID & Customer Info
    const orderId = `ORD-${Math.floor(100000 + Math.random() * 900000)}`;
    const fullData = formData as CheckoutFormData;
    const customerName = `${fullData.firstName} ${fullData.lastName}`;

    // 5. Persist to Database if configured
    if (isDbConfigured()) {
      try {
        await prisma.order.create({
          data: {
            id: orderId,
            customerName,
            email: fullData.email,
            total,
            paymentMethod: fullData.paymentMethod,
            status: 'Pending',
            items: {
              create: cartItems.map((item) => ({
                productId: item.product.id,
                quantity: item.quantity,
                price: item.product.price,
              })),
            },
          },
        });
      } catch (dbErr) {
        console.error('Failed to persist order to database:', dbErr);
        // Continue to return receipt even if DB write fails gracefully
      }
    }

    // 6. Send Order Confirmation Email (Mock)
    await sendOrderConfirmation({
      to: fullData.email,
      customerName,
      orderId,
      total,
      items: cartItems.map((i) => ({
        name: i.product.name,
        quantity: i.quantity,
        price: i.product.price,
      })),
    });

    const receipt: OrderReceipt = {
      orderId,
      customerName,
      email: fullData.email,
      items: cartItems,
      subtotal,
      shipping,
      total,
      paymentMethod: fullData.paymentMethod,
      createdAt: new Date().toISOString(),
    };

    return {
      success: true,
      data: receipt,
      message: `Order ${orderId} successfully placed! Thank you for your purchase.`,
    };
  } catch (_err) {
    return {
      success: false,
      error: 'An unexpected server error occurred while processing your order.',
    };
  }
};
