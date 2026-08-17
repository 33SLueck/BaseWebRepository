'use server';

import { prisma, isDbConfigured, OrderStatus } from '@repo/db';

export interface OrderRecord {
  id: string;
  customerName: string;
  email: string;
  itemsCount: number;
  total: number;
  paymentMethod: string;
  status: OrderStatus;
  createdAt: string;
}

const initialOrders: OrderRecord[] = [
  {
    id: 'ORD-892102',
    customerName: 'Alexander Wright',
    email: 'alex@example.com',
    itemsCount: 2,
    total: 88.0,
    paymentMethod: 'Credit Card',
    status: 'Completed',
    createdAt: '2026-07-19 12:40',
  },
  {
    id: 'ORD-472910',
    customerName: 'Sophia Martinez',
    email: 'sophia@tech.io',
    itemsCount: 1,
    total: 39.0,
    paymentMethod: 'PayPal',
    status: 'Processing',
    createdAt: '2026-07-19 11:15',
  },
  {
    id: 'ORD-109283',
    customerName: 'Daniel Kim',
    email: 'dan@kim.dev',
    itemsCount: 1,
    total: 29.0,
    paymentMethod: 'Credit Card',
    status: 'Shipped',
    createdAt: '2026-07-19 09:30',
  },
  {
    id: 'ORD-309182',
    customerName: 'Emma Watson',
    email: 'emma@design.co',
    itemsCount: 3,
    total: 112.0,
    paymentMethod: 'Invoice',
    status: 'Pending',
    createdAt: '2026-07-18 18:22',
  },
];

export const getOrdersAction = async (statusFilter = 'all'): Promise<OrderRecord[]> => {
  try {
    if (isDbConfigured()) {
      const dbWhere = statusFilter !== 'all' ? { status: statusFilter as OrderStatus } : {};
      const orders = await prisma.order.findMany({
        where: dbWhere,
        include: { items: true },
        orderBy: { createdAt: 'desc' },
      });

      return orders.map((o) => ({
        id: o.id,
        customerName: o.customerName,
        email: o.email,
        itemsCount: o.items.reduce((sum, item) => sum + item.quantity, 0),
        total: o.total,
        paymentMethod: o.paymentMethod,
        status: o.status,
        createdAt: o.createdAt.toISOString().replace('T', ' ').slice(0, 16),
      }));
    }
  } catch (err) {
    console.error('Error fetching admin orders from database:', err);
  }

  // Fallback static data
  if (statusFilter === 'all') return initialOrders;
  return initialOrders.filter((o) => o.status.toLowerCase() === statusFilter.toLowerCase());
};

export const updateOrderStatusAction = async (
  orderId: string,
  newStatus: OrderStatus
): Promise<{ success: boolean; error?: string }> => {
  try {
    if (isDbConfigured()) {
      await prisma.order.update({
        where: { id: orderId },
        data: { status: newStatus },
      });
      return { success: true };
    }
    return { success: true };
  } catch (err) {
    console.error('Error updating order status:', err);
    return { success: false, error: 'Failed to update order status.' };
  }
};
