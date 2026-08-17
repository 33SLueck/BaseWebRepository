'use client';

import * as React from 'react';
import { FeatureOverview, PricingSection } from '@repo/ui';
import { Code, Settings, Layout, Search, Users, Database } from 'lucide-react';

const ServicesPage = () => {
  const serviceItems = [
    {
      title: 'Monorepo & Package Architecture',
      description:
        'We structure pnpm workspaces and turborepos to modularize your shared components and state.',
      icon: <Layout className="h-6 w-6 text-primary" />,
    },
    {
      title: 'Full-Stack Web Development',
      description:
        'Building modern web applications using Next.js, React, Node.js, and type-safe database schemas.',
      icon: <Code className="h-6 w-6 text-primary" />,
    },
    {
      title: 'Performance Optimization & Core Web Vitals',
      description:
        'We perform deep performance audits, optimizing LCP, CLS, and INP scores to increase SEO and conversion.',
      icon: <Settings className="h-6 w-6 text-primary" />,
    },
    {
      title: 'Search Engine Optimization (SEO)',
      description:
        'Rigorous application of structured metadata, sitemaps, open-graph integrations, and schema markup.',
      icon: <Search className="h-6 w-6 text-primary" />,
    },
    {
      title: 'Team Training & Guidance',
      description:
        'We train your engineering teams on TypeScript, modern React hooks, and design system workflows.',
      icon: <Users className="h-6 w-6 text-primary" />,
    },
    {
      title: 'Database & CMS Integration',
      description:
        'Connecting database endpoints, Redis caching layers, and Headless CMS integrations (Prismic, Sanity).',
      icon: <Database className="h-6 w-6 text-primary" />,
    },
  ];

  const plans = [
    {
      name: 'Startup Audit',
      price: '$1,499',
      period: 'one-time',
      description: 'Perfect for small teams seeking code review and performance diagnostics.',
      features: [
        { label: 'Complete Monorepo Code Review', included: true },
        { label: 'Core Web Vitals Audit Report', included: true },
        { label: '1-Hour Consulting Call', included: true },
        { label: 'Follow-up code modifications', included: false },
      ],
      actionLabel: 'Book Audit',
      actionHref: '/contact',
      featured: false,
    },
    {
      name: 'Architecture & Migration',
      price: '$4,999',
      period: 'per month',
      badge: 'Most Popular',
      description: 'Active engineering partnership to rebuild, migrate, and optimize your systems.',
      features: [
        { label: 'Everything in Startup Audit', included: true },
        { label: 'Modular pnpm/Turborepo migration', included: true },
        { label: 'Dedicated Slack support channel', included: true },
        { label: '40 Hours of Solutions Engineering', included: true },
      ],
      actionLabel: 'Partner with Us',
      actionHref: '/contact',
      featured: true,
    },
    {
      name: 'Enterprise Consulting',
      price: 'Custom',
      description: 'Bespoke integration, developer relations training, and custom architecture.',
      features: [
        { label: 'Bespoke custom SLAs and guarantees', included: true },
        { label: 'On-site developer training workshops', included: true },
        { label: 'Unlimited solutions engineering', included: true },
        { label: '24/7 dedicated support phone line', included: true },
      ],
      actionLabel: 'Inquire Now',
      actionHref: '/contact',
      featured: false,
    },
  ];

  return (
    <div className="w-full py-8 space-y-16">
      <FeatureOverview
        eyebrow="Our Offerings"
        title="Bespoke engineering services for modern companies"
        description="We combine advanced development practices with high-fidelity visual UI architecture to ship secure, scalable applications."
        items={serviceItems}
        columns={3}
      />

      <div id="pricing" className="scroll-mt-16">
        <PricingSection
          eyebrow="Simple Consulting Packages"
          title="Transparent, flat-rate pricing models"
          description="Choose a roadmap that aligns with your engineering goals. No hidden fees, cancel anytime."
          plans={plans}
        />
      </div>
    </div>
  );
};

export default ServicesPage;
