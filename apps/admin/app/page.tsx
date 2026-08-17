'use client';

import * as React from 'react';
import { DollarSign, ShoppingCart, Package, MessageSquare } from 'lucide-react';
import { StatCard, AdminChart, DataTable, Badge } from '@repo/ui';
import { AdminLayoutWrapper } from './components/AdminLayoutWrapper';
import { getOrdersAction, OrderRecord } from './actions/orders.actions';

const revenueDiagramData = [
  { label: 'Jan', value: 12400 },
  { label: 'Feb', value: 18900 },
  { label: 'Mar', value: 24500 },
  { label: 'Apr', value: 21200 },
  { label: 'May', value: 32800 },
  { label: 'Jun', value: 48290 },
  { label: 'Jul', value: 54100 },
];

const AdminDashboardOverview = () => {
  const [orders, setOrders] = React.useState<OrderRecord[]>([]);

  React.useEffect(() => {
    getOrdersAction('all').then((data: OrderRecord[]) => setOrders(data.slice(0, 5)));
  }, []);

  return (
    <AdminLayoutWrapper>
      <div className="space-y-8">
        {/* Page Title */}
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Dashboard Overview</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Real-time analytics, revenue performance, and recent order status across your store
            apps.
          </p>
        </div>

        {/* 4 Stat Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <StatCard
            title="Total Store Revenue"
            value="$48,290.00"
            change="+18.4%"
            trend="up"
            description="+$7,200 this month"
            icon={<DollarSign className="h-5 w-5 text-primary" />}
          />
          <StatCard
            title="Total Active Orders"
            value={orders.length ? String(orders.length) : '142'}
            change="+12.1%"
            trend="up"
            description="Awaiting fulfillment"
            icon={<ShoppingCart className="h-5 w-5 text-primary" />}
          />
          <StatCard
            title="Catalog Items"
            value="4"
            change="Active"
            trend="neutral"
            description="4 digital products live"
            icon={<Package className="h-5 w-5 text-primary" />}
          />
          <StatCard
            title="Unread Inquiries"
            value="3"
            change="-2"
            trend="down"
            description="Average response time: 2.4 hrs"
            icon={<MessageSquare className="h-5 w-5 text-primary" />}
          />
        </div>

        {/* Revenue SVG/CSS Bar Diagram Chart */}
        <AdminChart
          title="Monthly Revenue Performance"
          subtitle="Monthly breakdown of revenue generated across Nexus.Shop starters"
          data={revenueDiagramData}
          valuePrefix="$"
          height={240}
        />

        {/* Recent Orders Data Table */}
        <DataTable
          title="Recent Store Orders"
          description="Latest orders placed via Checkout server actions"
          data={orders}
          columns={[
            { key: 'id', header: 'Order ID' },
            { key: 'customerName', header: 'Customer' },
            { key: 'email', header: 'Email' },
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
              key: 'total',
              header: 'Amount',
              render: (row) => <span>${row.total.toFixed(2)}</span>,
            },
            { key: 'createdAt', header: 'Date' },
          ]}
        />
      </div>
    </AdminLayoutWrapper>
  );
};

export default AdminDashboardOverview;
