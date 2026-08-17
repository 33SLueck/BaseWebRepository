'use client';

import * as React from 'react';
import { ShoppingBag } from 'lucide-react';
import {
  Header,
  Hero,
  ProductCatalogSection,
  CartDrawer,
  Footer,
  FadeIn,
  PageTransition,
  useCart,
  navigationConfig,
} from '@repo/ui';
import { productsData } from './data/products';
import { getProductsAction } from './actions/product.actions';
import { captureMessage } from '@repo/sentry';

const ShopHome = () => {
  const { addItem, totalItems, isCartOpen, setIsCartOpen, toggleCart } = useCart();
  const { navItems, footerColumns } = navigationConfig.shop;
  const [products, setProducts] = React.useState(productsData);

  React.useEffect(() => {
    captureMessage('Storefront landing page opened', {
      level: 'info',
      tags: { page: 'home', app: 'shop' },
    });
    getProductsAction().then((res) => {
      if (res.success && res.data && res.data.length > 0) {
        setProducts(res.data);
      }
    });
  }, []);

  return (
    <PageTransition className="min-h-screen flex flex-col justify-between bg-background">
      <Header
        logo={<span className="text-xl font-bold tracking-tight text-foreground">Nexus.Shop</span>}
        navItems={navItems}
        actions={
          <button
            type="button"
            onClick={toggleCart}
            className="relative flex items-center justify-center rounded-lg border border-border p-2 text-foreground transition-colors hover:bg-muted cursor-pointer"
            aria-label="Shopping Cart"
          >
            <ShoppingBag className="h-5 w-5" />
            {totalItems > 0 && (
              <span className="absolute -top-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">
                {totalItems}
              </span>
            )}
          </button>
        }
      />

      <main className="flex-grow">
        <FadeIn direction="down" duration={0.6}>
          <Hero
            title="Premium Quality Software Starters"
            subtitle="Accelerate your workflow with pre-built Next.js e-commerce modules, design tokens, and components."
            primaryAction={{ label: 'Browse Catalog', href: '#catalog' }}
            secondaryAction={{ label: 'Checkout', href: '/checkout' }}
          />
        </FadeIn>

        <div id="catalog">
          <ProductCatalogSection products={products} onAddToCart={(product) => addItem(product)} />
        </div>
      </main>

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        onCheckout={() => {
          setIsCartOpen(false);
          window.location.href = '/checkout';
        }}
      />

      <Footer
        logo={<span className="text-xl font-bold tracking-tight text-foreground">Nexus.Shop</span>}
        columns={footerColumns}
      />
    </PageTransition>
  );
};

export default ShopHome;
