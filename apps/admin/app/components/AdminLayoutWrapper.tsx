'use client';

import * as React from 'react';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  MessageSquare,
  Sun,
  Moon,
  LogOut,
} from 'lucide-react';
import { AdminSidebar, useTheme, PageTransition } from '@repo/ui';
import { adminSignOutAction } from '../actions/auth.actions';

interface AdminLayoutWrapperProps {
  children: React.ReactNode;
}

export const AdminLayoutWrapper: React.FC<AdminLayoutWrapperProps> = ({ children }) => {
  const pathname = usePathname();
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const navItems = [
    { label: 'Overview', href: '/admin', icon: <LayoutDashboard className="h-4 w-4" /> },
    {
      label: 'Products CMS',
      href: '/admin/products',
      icon: <Package className="h-4 w-4" />,
      badge: 4,
    },
    {
      label: 'Orders',
      href: '/admin/orders',
      icon: <ShoppingCart className="h-4 w-4" />,
      badge: 12,
    },
    {
      label: 'Inquiries',
      href: '/admin/messages',
      icon: <MessageSquare className="h-4 w-4" />,
      badge: 3,
    },
  ];

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      {/* Fixed Admin Sidebar */}
      <AdminSidebar
        brandName="Nexus CMS"
        navItems={navItems}
        activeHref={pathname}
        user={{
          name: 'Admin Manager',
          email: 'admin@nexus.dev',
        }}
        className="min-h-screen border-r border-border shrink-0 hidden md:flex"
      />

      {/* Main Content Area */}
      <div className="flex flex-1 flex-col min-w-0">
        {/* Top Admin Header Bar */}
        <header className="flex h-16 items-center justify-between border-b border-border/60 px-6 bg-card/50 backdrop-blur-xs">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Dashboard Control Panel
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-card text-foreground transition-colors hover:bg-muted cursor-pointer"
              aria-label="Toggle Theme"
            >
              {mounted ? (
                theme === 'dark' ? (
                  <Sun className="h-4 w-4 text-amber-400" />
                ) : (
                  <Moon className="h-4 w-4 text-slate-700" />
                )
              ) : (
                <div className="h-4 w-4" />
              )}
            </button>

            <form action={adminSignOutAction}>
              <button
                type="submit"
                className="flex h-9 items-center gap-1.5 px-3 rounded-lg border border-border bg-card text-xs font-medium text-foreground transition-colors hover:bg-destructive/10 hover:text-destructive cursor-pointer"
                aria-label="Log Out"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Log Out</span>
              </button>
            </form>
          </div>
        </header>

        {/* Page Content View */}
        <main className="flex-1 p-6 md:p-8 overflow-y-auto">
          <PageTransition>{children}</PageTransition>
        </main>
      </div>
    </div>
  );
};
