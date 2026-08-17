import { ProjectItem, isCmsConfigured, fetchStrapiCollection } from '@repo/ui';

/**
 * Demo project data for the portfolio template.
 * Replace these with real client/personal projects in the ejected project.
 */
export const portfolioProjects: ProjectItem[] = [
  {
    id: 'proj-ecommerce',
    title: 'Nexus Shop — E-Commerce Platform',
    description:
      'Full-stack online shop with Next.js 16 App Router, Stripe checkout, a real-time admin dashboard, and PostgreSQL via Prisma. Deployed on Vercel with Docker-based staging.',
    image:
      'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&auto=format&fit=crop&q=80',
    imageAlt: 'E-Commerce platform dashboard',
    category: 'E-Commerce',
    techStack: ['Next.js', 'TypeScript', 'Prisma', 'Stripe', 'PostgreSQL', 'Docker'],
    liveUrl: 'https://example.com',
    githubUrl: 'https://github.com',
    accentClass: 'bg-blue-500/10 text-blue-600 dark:text-blue-400',
  },
  {
    id: 'proj-agency',
    title: 'Creative Agency Website',
    description:
      'Premium multi-page business site with scroll-driven animations, Framer Motion page transitions, and a blog powered by static MDX content. Perfect Lighthouse scores.',
    image:
      'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?w=800&auto=format&fit=crop&q=80',
    imageAlt: 'Creative agency website homepage',
    category: 'Business',
    techStack: ['Next.js', 'Framer Motion', 'TypeScript', 'MDX', 'Tailwind CSS'],
    liveUrl: 'https://example.com',
    githubUrl: 'https://github.com',
    accentClass: 'bg-violet-500/10 text-violet-600 dark:text-violet-400',
  },
  {
    id: 'proj-saas',
    title: 'Analytics SaaS Dashboard',
    description:
      'Real-time KPI reporting with interactive Recharts visualisations, role-based access control, NextAuth session management, and a responsive dark-mode admin layout.',
    image:
      'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&auto=format&fit=crop&q=80',
    imageAlt: 'Analytics dashboard with charts',
    category: 'SaaS',
    techStack: ['React', 'TypeScript', 'Recharts', 'NextAuth', 'Prisma'],
    githubUrl: 'https://github.com',
    accentClass: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
  },
  {
    id: 'proj-portfolio',
    title: 'Developer Portfolio — Monorepo Template',
    description:
      'Fully ejectable monorepo template powering portfolio, business, and shop apps from a single shared component library. Open-source and production-ready.',
    image:
      'https://images.unsplash.com/photo-1512486130939-2c4f79935e4f?w=800&auto=format&fit=crop&q=80',
    imageAlt: 'Monorepo template structure',
    category: 'Open Source',
    techStack: ['Next.js', 'pnpm Workspaces', 'Storybook', 'Turborepo', 'Docker'],
    githubUrl: 'https://github.com',
    accentClass: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
  },
  {
    id: 'proj-web3',
    title: 'Web3 Wallet Interface',
    description:
      'Minimal crypto wallet dashboard with token balance overview, transaction history, and WalletConnect integration. Built with a mobile-first responsive layout.',
    image:
      'https://images.unsplash.com/photo-1559028012-481c04fa702d?w=800&auto=format&fit=crop&q=80',
    imageAlt: 'Web3 crypto wallet dashboard',
    category: 'Web3',
    techStack: ['React', 'ethers.js', 'WalletConnect', 'TypeScript', 'Tailwind CSS'],
    liveUrl: 'https://example.com',
    accentClass: 'bg-orange-500/10 text-orange-600 dark:text-orange-400',
  },
  {
    id: 'proj-blog',
    title: 'Minimalist Blog & CMS',
    description:
      'Content-first blog with MDX-powered posts, syntax-highlighted code blocks, estimated reading time, and RSS feed. Optimised for Core Web Vitals.',
    image:
      'https://images.unsplash.com/photo-1522542550221-31fd19575a2d?w=800&auto=format&fit=crop&q=80',
    imageAlt: 'Minimalist blog homepage',
    category: 'Content',
    techStack: ['Next.js', 'MDX', 'TypeScript', 'RSS', 'Tailwind CSS'],
    liveUrl: 'https://example.com',
    githubUrl: 'https://github.com',
    accentClass: 'bg-rose-500/10 text-rose-600 dark:text-rose-400',
  },
];

/**
 * Retrieve portfolio projects from Strapi CMS when configured, falling back to demo project items.
 * CMS fetch errors (timeout, network, etc.) are caught gracefully — the page will
 * always render with static fallback data rather than breaking.
 */
export const getPortfolioProjects = async (): Promise<ProjectItem[]> => {
  if (isCmsConfigured()) {
    try {
      const cmsProjects = await fetchStrapiCollection<ProjectItem>('projects');
      if (cmsProjects.length > 0) return cmsProjects;
    } catch (error) {
      console.error(
        '[Projects] CMS fetch failed, using static fallback:',
        error instanceof Error ? error.message : error
      );
    }
  }
  return portfolioProjects;
};
