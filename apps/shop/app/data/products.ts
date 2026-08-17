import { Product } from '@repo/ui';

export const productsData: Product[] = [
  {
    id: 'p1',
    name: 'Next.js E-Commerce SaaS Template',
    slug: 'nextjs-saas-template',
    description:
      'Production-ready Next.js 16 monorepo template with Tailwind v4, Framer Motion animations, and full TypeScript support. Features pre-built micro-apps for business, portfolio, and shop.',
    price: 49,
    originalPrice: 99,
    image:
      'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&auto=format&fit=crop&q=80',
    category: 'Templates',
    rating: 4.9,
    reviewCount: 124,
    inStock: true,
    isNew: true,
    tags: ['nextjs', 'monorepo', 'tailwind', 'framer-motion'],
  },
  {
    id: 'p2',
    name: 'Tailwind CSS Component Kit',
    slug: 'tailwind-component-kit',
    description:
      'Over 100+ accessible React components with dark mode support, design tokens, and comprehensive Storybook documentation out of the box.',
    price: 39,
    originalPrice: 59,
    image:
      'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?w=800&auto=format&fit=crop&q=80',
    category: 'UI Kits',
    rating: 4.8,
    reviewCount: 89,
    inStock: true,
    tags: ['react', 'components', 'storybook', 'tailwind'],
  },
  {
    id: 'p3',
    name: 'Framer Motion Animation Suite',
    slug: 'framer-motion-suite',
    description:
      'Drop-in scroll reveals, page transitions, and micro-interactions specially wrapped with use-client directives for Next.js App Router Server Components.',
    price: 29,
    originalPrice: 49,
    image:
      'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&auto=format&fit=crop&q=80',
    category: 'Animations',
    rating: 4.7,
    reviewCount: 45,
    inStock: true,
    tags: ['framer-motion', 'animations', 'rsc'],
  },
  {
    id: 'p4',
    name: 'Full-Stack Portfolio Engine',
    slug: 'portfolio-engine',
    description:
      'Bespoke developer portfolio starter featuring a dynamic project gallery, SplitAbout sections, skill badges, and contact form validation.',
    price: 34,
    image:
      'https://images.unsplash.com/photo-1512486130939-2c4f79935e4f?w=800&auto=format&fit=crop&q=80',
    category: 'Templates',
    rating: 5.0,
    reviewCount: 32,
    inStock: true,
    isNew: true,
    tags: ['portfolio', 'mdx', 'gallery'],
  },
];

export const getProductBySlug = (slug: string): Product | undefined => {
  return productsData.find((p) => p.slug === slug);
};
