'use client';

import * as React from 'react';
import { DataTable, Badge } from '@repo/ui';
import { AdminLayoutWrapper } from '../components/AdminLayoutWrapper';
import { getOrdersAction, updateOrderStatusAction, OrderRecord } from '../actions/orders.actions';

const OrdersManagementPage = () => {
  const [ordersList, setOrdersList] = React.useState<OrderRecord[]>([]);
  const [statusFilter, setStatusFilter] = React.useState<string>('all');
  const [isLoading, setIsLoading] = React.useState<boolean>(true);

  const loadOrders = React.useCallback(async (filter: string) => {
    setIsLoading(true);
    const data = await getOrdersAction(filter);
    setOrdersList(data);
    setIsLoading(false);
  }, []);

  React.useEffect(() => {
    loadOrders(statusFilter);
  }, [statusFilter, loadOrders]);

  const updateOrderStatus = async (id: string, newStatus: OrderRecord['status']) => {
    setOrdersList((prev) =>
      prev.map((order) => (order.id === id ? { ...order, status: newStatus } : order))
    );
    await updateOrderStatusAction(id, newStatus);
  };

  return (
    <AdminLayoutWrapper>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Order Management</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Track and fulfill customer orders placed through Nexus.Shop checkout Server Actions.
          </p>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-border/60">
          {['all', 'Pending', 'Processing', 'Shipped', 'Completed'].map((status) => {
            const isActive = statusFilter.toLowerCase() === status.toLowerCase();
            return (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className="cursor-pointer focus:outline-none"
              >
                <Badge variant={isActive ? 'default' : 'secondary'} size="md">
                  {status === 'all' ? 'All Orders' : status}
                </Badge>
              </button>
            );
          })}
        </div>

        {/* Orders Table */}
        <DataTable
          title="Customer Orders"
          description={isLoading ? 'Loading orders…' : `Showing ${ordersList.length} orders`}
          data={ordersList}
          columns={[
            { key: 'id', header: 'Order ID' },
            { key: 'customerName', header: 'Customer' },
            { key: 'email', header: 'Email' },
            { key: 'itemsCount', header: 'Items' },
            {
              key: 'total',
              header: 'Total',
              render: (row) => <span className="font-semibold">${row.total.toFixed(2)}</span>,
            },
            {
              key: 'status',
              header: 'Status',
              render: (row) => (
                <Badge
                  variant={
                    row.status === 'Completed'
                      ? 'default'
                      : row.status === 'Shipped'
                        ? 'secondary'
                        : 'destructive'
                  }
                >
                  {row.status}
                </Badge>
              ),
            },
            {
              key: 'actions',
              header: 'Update Status',
              render: (row) => (
                <select
                  value={row.status}
                  onChange={(e) =>
                    updateOrderStatus(row.id, e.target.value as OrderRecord['status'])
                  }
                  className="h-8 rounded border border-border bg-background px-2 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-ring cursor-pointer"
                >
                  <option value="Pending">Pending</option>
                  <option value="Processing">Processing</option>
                  <option value="Shipped">Shipped</option>
                  <option value="Completed">Completed</option>
                </select>
              ),
            },
          ]}
        />
      </div>
    </AdminLayoutWrapper>
  );
};

export default OrdersManagementPage;
