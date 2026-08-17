import { CartItem } from '@repo/ui';

export type ActionState<T> =
  | {
      success: true;
      data: T;
      message?: string;
    }
  | {
      success: false;
      error: string;
      fieldErrors?: Record<string, string>;
    };

export interface OrderReceipt {
  orderId: string;
  customerName: string;
  email: string;
  items: CartItem[];
  subtotal: number;
  shipping: number;
  total: number;
  paymentMethod: string;
  createdAt: string;
}
