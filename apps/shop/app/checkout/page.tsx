'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import {
  Header,
  CheckoutSection,
  Footer,
  PageTransition,
  useCart,
  CheckoutFormData,
} from '@repo/ui';
import { processCheckoutAction } from '../actions/checkout.actions';

const CheckoutPage = () => {
  const router = useRouter();
  const { items, clearCart } = useCart();
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const handleOrderSubmit = async (formData: CheckoutFormData) => {
    setIsSubmitting(true);
    try {
      const result = await processCheckoutAction(formData, items);
      setIsSubmitting(false);

      if (result.success) {
        clearCart();
        alert(
          `🎉 Order Placed Successfully!\n\nOrder ID: ${result.data.orderId}\nCustomer: ${result.data.customerName}\nTotal Amount: $${result.data.total.toFixed(2)}\n\nA confirmation email has been sent to ${result.data.email}.`
        );
        router.push('/');
      } else {
        alert(`❌ Checkout Error: ${result.error}`);
      }
    } catch (_err) {
      setIsSubmitting(false);
      alert('An unexpected error occurred during checkout.');
    }
  };

  return (
    <PageTransition className="min-h-screen flex flex-col justify-between bg-background">
      <Header
        logo={<span className="text-xl font-bold tracking-tight text-foreground">Nexus.Shop</span>}
        navItems={[
          { label: 'Catalog', href: '/#catalog' },
          { label: 'Checkout', href: '/checkout' },
        ]}
      />

      <main className="flex-grow">
        <CheckoutSection onSubmit={handleOrderSubmit} isSubmitting={isSubmitting} />
      </main>

      <Footer
        logo={<span className="text-xl font-bold tracking-tight text-foreground">Nexus.Shop</span>}
        columns={[
          {
            title: 'Shop Navigation',
            links: [
              { label: 'Catalog', href: '/#catalog' },
              { label: 'Home', href: '/' },
            ],
          },
        ]}
      />
    </PageTransition>
  );
};

export default CheckoutPage;
