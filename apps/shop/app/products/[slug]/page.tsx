'use client';

import * as React from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ShoppingBag, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { Header, ProductDetailView, CartDrawer, Footer, PageTransition, useCart } from '@repo/ui';
import { getProductBySlug, productsData } from '../../data/products';
import { getProductBySlugAction } from '../../actions/product.actions';
import { Product } from '@repo/ui';

const ProductDetailPage = () => {
  const params = useParams();
  const router = useRouter();
  const { addItem, totalItems, isCartOpen, setIsCartOpen, toggleCart } = useCart();

  const slugString = (Array.isArray(params?.slug) ? params.slug[0] : params?.slug) || '';
  const [product, setProduct] = React.useState<Product>(
    () => getProductBySlug(slugString) || productsData[0]
  );

  React.useEffect(() => {
    if (slugString) {
      getProductBySlugAction(slugString).then((res) => {
        if (res.success && res.data) {
          setProduct(res.data);
        }
      });
    }
  }, [slugString]);

  return (
    <PageTransition className="min-h-screen flex flex-col justify-between bg-background">
      <Header
        logo={<span className="text-xl font-bold tracking-tight text-foreground">Nexus.Shop</span>}
        navItems={[
          { label: 'Catalog', href: '/#catalog' },
          { label: 'Checkout', href: '/checkout' },
        ]}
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
        <div className="max-w-7xl mx-auto pt-6 px-4 sm:px-6 lg:px-8">
          <Link
            href="/#catalog"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-primary transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Catalog
          </Link>
        </div>

        <ProductDetailView
          product={product}
          onAddToCart={(p, qty) => {
            addItem(p, qty);
            setIsCartOpen(true);
          }}
        />
      </main>

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        onCheckout={() => {
          setIsCartOpen(false);
          router.push('/checkout');
        }}
      />

      <Footer
        logo={<span className="text-xl font-bold tracking-tight text-foreground">Nexus.Shop</span>}
        columns={[
          {
            title: 'Shop Navigation',
            links: [
              { label: 'Catalog', href: '/#catalog' },
              { label: 'Checkout', href: '/checkout' },
            ],
          },
        ]}
      />
    </PageTransition>
  );
};

export default ProductDetailPage;
