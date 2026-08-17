import * as React from 'react';
import type { Metadata } from 'next';
import { RootProviders } from '@repo/ui';
import './globals.css';

export const metadata: Metadata = {
  title: 'Nexus CMS & Admin Dashboard',
  description: 'Administrative content management system and store analytics dashboard.',
};

const RootLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <html lang="en" suppressHydrationWarning className="dark">
      <body className="min-h-screen bg-background text-foreground antialiased selection:bg-primary selection:text-primary-foreground">
        <RootProviders>{children}</RootProviders>
      </body>
    </html>
  );
};

export default RootLayout;
