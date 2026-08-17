import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';
import { RootProviders, Header, Footer, navigationConfig } from '@repo/ui';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'Nexus Business Solutions',
  description: 'Enterprise consulting, digital product design, and operations guidance.',
};

const RootLayout = ({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) => {
  const { navItems, footerColumns } = navigationConfig.business;

  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <RootProviders>
          <Header
            logo={
              <span className="text-xl font-bold tracking-tight text-foreground">Nexus.Biz</span>
            }
            navItems={navItems}
          />
          <main className="flex-grow flex flex-col">{children}</main>
          <Footer
            logo={
              <span className="text-xl font-bold tracking-tight text-foreground">Nexus.Biz</span>
            }
            columns={footerColumns}
          />
        </RootProviders>
      </body>
    </html>
  );
};

export default RootLayout;
