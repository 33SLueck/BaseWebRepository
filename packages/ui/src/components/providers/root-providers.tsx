'use client';

import * as React from 'react';
import { CartProvider } from './cart-provider';
import { ThemeProvider } from './theme-provider';

export const RootProviders = ({ children }: { children: React.ReactNode }) => {
  return (
    <ThemeProvider>
      <CartProvider>{children}</CartProvider>
    </ThemeProvider>
  );
};
