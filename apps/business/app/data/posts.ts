import { isCmsConfigured, fetchStrapiCollection, fetchStrapiSingleBySlug } from '@repo/ui';

export interface BlogPost {
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  category: string;
  author: string;
  date: string;
  readTime: string;
  image: string;
}

export const blogPosts: BlogPost[] = [
  {
    slug: 'scaling-monorepos-nextjs-16',
    title: 'Scaling Enterprise Frontends with Next.js 16 Monorepos',
    excerpt:
      'Learn how pnpm workspaces, shared UI component packages, and Next.js 16 App Router enable large teams to ship features faster.',
    content: `
Monorepo architectures have evolved from a niche setup into the standard for modern frontend teams. By grouping multiple micro-applications—such as customer-facing storefronts, admin control panels, and client portals—under a single repository, engineering teams unlock unparalleled code reusability.

## Key Advantages of Monorepos

1. **Shared UI Component Libraries**: Maintain a single design system package (\`@repo/ui\`) enforcing brand consistency across every app.
2. **Unified Tooling**: Share ESLint, TypeScript, and Prettier configurations monorepo-wide.
3. **Atomic Deployments**: Changes to shared modules trigger automated CI/CD pipeline checks before deployment.

### Best Practices for Next.js 16 App Router

With Next.js 16, utilizing \`transpilePackages\` inside each app's \`next.config.ts\` allows direct compilation of shared React components without pre-bundling steps. Combined with Turborepo or pnpm filtering, builds remain lightning fast.
    `.trim(),
    category: 'Architecture',
    author: 'Alexander Wright',
    date: '18 Jul 2026',
    readTime: '5 min read',
    image:
      'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&auto=format&fit=crop&q=80',
  },
  {
    slug: 'optimizing-core-web-vitals-2026',
    title: 'Optimizing Core Web Vitals: LCP, INP, and CLS in Practice',
    excerpt:
      'A practical guide to passing Google Core Web Vitals audits with font optimization, server component streaming, and layout stability.',
    content: `
User experience and SEO performance are inextricably linked to web performance metrics. In 2026, Interaction to Next Paint (INP) and Largest Contentful Paint (LCP) remain critical signals.

## Three Steps to Perfect Scores

- **LCP (Largest Contentful Paint)**: Use Next.js \`<Image priority />\` for above-the-fold hero assets to preload high-priority images.
- **INP (Interaction to Next Paint)**: Keep main thread execution lightweight by deferring heavy client-side JavaScript calculations into Server Actions or Web Workers.
- **CLS (Cumulative Layout Shift)**: Always specify explicit width and height constraints or aspect ratios on layout containers.
    `.trim(),
    category: 'Performance',
    author: 'Sophia Martinez',
    date: '12 Jul 2026',
    readTime: '4 min read',
    image:
      'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&auto=format&fit=crop&q=80',
  },
  {
    slug: 'security-hardening-nextjs-server-actions',
    title: 'Security Hardening Guide for Next.js Server Actions',
    excerpt:
      'Protect your Server Actions against XSS, automated brute-force attacks, and data tampering using server-side validation and rate limiting.',
    content: `
Server Actions provide a seamless RPC mechanism for full-stack Next.js applications, but security must be enforced on every endpoint.

## Essential Security Controls

1. **Input Sanitization**: Strip dangerous HTML tags and escape input strings on the server.
2. **Rate Limiting**: Apply sliding window limiters using IP detection to prevent spam submission on contact and checkout forms.
3. **Internal Error Suppression**: Never leak internal database stack traces or raw error messages directly to the client.
    `.trim(),
    category: 'Security',
    author: 'Daniel Kim',
    date: '05 Jul 2026',
    readTime: '6 min read',
    image:
      'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=800&auto=format&fit=crop&q=80',
  },
];

/**
 * Retrieve all blog posts from Strapi CMS when configured, falling back to static posts.
 * CMS fetch errors (timeout, network, etc.) are caught gracefully — the page will
 * always render with static fallback data rather than breaking.
 */
export const getBlogPosts = async (): Promise<BlogPost[]> => {
  if (isCmsConfigured()) {
    try {
      const cmsPosts = await fetchStrapiCollection<BlogPost>('articles');
      if (cmsPosts.length > 0) return cmsPosts;
    } catch (error) {
      console.error(
        '[Posts] CMS fetch failed, using static fallback:',
        error instanceof Error ? error.message : error
      );
    }
  }
  return blogPosts;
};

/**
 * Retrieve a single blog post by slug from Strapi CMS when configured, falling back to static lookup.
 * CMS fetch errors are caught gracefully — the page will always render.
 */
export const getBlogPostBySlug = async (slug: string): Promise<BlogPost | undefined> => {
  if (isCmsConfigured()) {
    try {
      const cmsPost = await fetchStrapiSingleBySlug<BlogPost>('articles', slug);
      if (cmsPost) return cmsPost;
    } catch (error) {
      console.error(
        `[Posts] CMS fetch for slug "${slug}" failed, using static fallback:`,
        error instanceof Error ? error.message : error
      );
    }
  }
  return blogPosts.find((p) => p.slug === slug);
};
