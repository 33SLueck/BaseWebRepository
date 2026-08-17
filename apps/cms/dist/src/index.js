'use strict';
/**
 * Strapi CMS Bootstrap & Registration
 *
 * Environment-gated bootstrap logic:
 *   - STRAPI_ENABLE_PUBLIC_READ=true  → grants Public role find/findOne on content APIs
 *   - CMS_AUTO_SEED=true             → seeds empty collections with sample data
 *
 * Both flags default to OFF. In development (NODE_ENV !== 'production'),
 * CMS_AUTO_SEED defaults to true for convenience unless explicitly set to 'false'.
 *
 * All operations are idempotent: re-running bootstrap will not duplicate
 * permissions or seed entries.
 */
// ---------------------------------------------------------------------------
// Helper: Environment flag readers
// ---------------------------------------------------------------------------
/**
 * Returns true if STRAPI_ENABLE_PUBLIC_READ is explicitly set to 'true'.
 */
const shouldEnablePublicRead = () => (process.env.STRAPI_ENABLE_PUBLIC_READ || '').toLowerCase() === 'true';
/**
 * Returns true if seeding should run.
 * - Explicit CMS_AUTO_SEED=true  → seed
 * - Explicit CMS_AUTO_SEED=false → do not seed
 * - Not set + development        → seed
 * - Not set + production          → do not seed
 */
const shouldSeedCms = () => {
    const flag = (process.env.CMS_AUTO_SEED || '').toLowerCase();
    if (flag === 'true')
        return true;
    if (flag === 'false')
        return false;
    // Default: seed in development, skip in production
    return !isProduction();
};
/**
 * Returns true if NODE_ENV === 'production'.
 */
const isProduction = () => process.env.NODE_ENV === 'production';
// ---------------------------------------------------------------------------
// Helper: Grant public read permissions (idempotent)
// ---------------------------------------------------------------------------
/**
 * Grants find and findOne permissions to the Public role for the given
 * content-type UIDs. Skips any permission that is already enabled.
 *
 * @param {object} strapi - The global Strapi instance
 * @param {string[]} contentTypeUids - e.g. ['api::product.product']
 */
const grantPublicReadPermissions = async (strapi, contentTypeUids) => {
    const publicRole = await strapi
        .query('plugin::users-permissions.role')
        .findOne({ where: { type: 'public' } });
    if (!publicRole) {
        strapi.log.warn('[Bootstrap] Public role not found — skipping permission grants.');
        return;
    }
    for (const uid of contentTypeUids) {
        for (const action of ['find', 'findOne']) {
            const actionId = `${uid}.${action}`;
            // Check if the permission already exists and is enabled
            const existing = await strapi.query('plugin::users-permissions.permission').findOne({
                where: {
                    role: publicRole.id,
                    action: actionId,
                },
            });
            if (existing) {
                strapi.log.debug(`[Bootstrap] Permission already exists: ${actionId}`);
                continue;
            }
            await strapi.query('plugin::users-permissions.permission').create({
                data: {
                    action: actionId,
                    role: publicRole.id,
                },
            });
            strapi.log.info(`[Bootstrap] ✅ Granted Public permission: ${actionId}`);
        }
    }
};
// ---------------------------------------------------------------------------
// Helper: Seed sample data (idempotent — skips if collection is non-empty)
// ---------------------------------------------------------------------------
const SEED_PRODUCTS = [
    {
        name: 'Premium Wireless Headphones',
        slug: 'premium-wireless-headphones',
        description: 'High-fidelity wireless headphones with active noise cancellation and 30-hour battery life.',
        price: 249.99,
        image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80',
        category: 'Electronics',
        rating: 4.8,
        inStock: true,
        featured: true,
    },
    {
        name: 'Ergonomic Office Chair',
        slug: 'ergonomic-office-chair',
        description: 'Adjustable lumbar support, breathable mesh back, and premium cushioning for all-day comfort.',
        price: 449.0,
        image: 'https://images.unsplash.com/photo-1592078615290-033ee584e267?w=800&auto=format&fit=crop&q=80',
        category: 'Furniture',
        rating: 4.6,
        inStock: true,
        featured: false,
    },
    {
        name: 'Minimalist Leather Backpack',
        slug: 'minimalist-leather-backpack',
        description: 'Hand-crafted full-grain leather backpack with padded laptop compartment and water-resistant lining.',
        price: 189.0,
        image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&auto=format&fit=crop&q=80',
        category: 'Accessories',
        rating: 4.7,
        inStock: true,
        featured: true,
    },
];
const SEED_ARTICLES = [
    {
        title: 'Getting Started with Headless CMS',
        slug: 'getting-started-headless-cms',
        excerpt: 'Learn how a headless CMS decouples content management from presentation for flexible, multi-channel delivery.',
        content: 'A headless CMS separates your content from your frontend, allowing you to deliver content to any device or platform via APIs. This guide walks you through the key concepts and benefits.',
        category: 'Architecture',
        author: 'CMS Team',
        date: '15 Jul 2026',
        readTime: '4 min read',
        image: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&auto=format&fit=crop&q=80',
    },
    {
        title: 'API-First Content Strategy',
        slug: 'api-first-content-strategy',
        excerpt: 'Why API-first content architecture improves team velocity and frontend flexibility.',
        content: 'An API-first approach ensures your content is structured, reusable, and accessible from any frontend framework. This article covers best practices for designing content models.',
        category: 'Strategy',
        author: 'CMS Team',
        date: '10 Jul 2026',
        readTime: '3 min read',
        image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&auto=format&fit=crop&q=80',
    },
];
const SEED_PROJECTS = [
    {
        title: 'E-Commerce Platform',
        slug: 'e-commerce-platform',
        description: 'Full-stack online shop with Next.js, Stripe checkout, and real-time admin dashboard.',
        image: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&auto=format&fit=crop&q=80',
        imageAlt: 'E-Commerce platform dashboard',
        category: 'E-Commerce',
        techStack: ['Next.js', 'TypeScript', 'Prisma', 'Stripe', 'PostgreSQL'],
        liveUrl: 'https://example.com',
        githubUrl: 'https://github.com',
        accentClass: 'bg-blue-500/10 text-blue-600 dark:text-blue-400',
    },
    {
        title: 'Analytics Dashboard',
        slug: 'analytics-dashboard',
        description: 'Real-time KPI reporting with interactive visualisations and role-based access control.',
        image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&auto=format&fit=crop&q=80',
        imageAlt: 'Analytics dashboard with charts',
        category: 'SaaS',
        techStack: ['React', 'TypeScript', 'Recharts', 'NextAuth', 'Prisma'],
        githubUrl: 'https://github.com',
        accentClass: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
    },
];
/**
 * Seeds a Strapi collection if it is currently empty.
 *
 * @param {object} strapi - The global Strapi instance
 * @param {string} uid - Content-type UID, e.g. 'api::product.product'
 * @param {object[]} seedData - Array of data objects to create
 */
const seedCollectionIfEmpty = async (strapi, uid, seedData) => {
    const existingCount = strapi.documents
        ? await strapi.documents(uid).count()
        : await strapi.entityService.count(uid);
    if (existingCount > 0) {
        strapi.log.info(`[Bootstrap] Collection "${uid}" already has ${existingCount} entries — skipping seed.`);
        return;
    }
    for (const item of seedData) {
        if (strapi.documents) {
            await strapi.documents(uid).create({ data: item });
        }
        else {
            await strapi.entityService.create(uid, { data: item });
        }
    }
    strapi.log.info(`[Bootstrap] ✅ Seeded ${seedData.length} entries into "${uid}".`);
};
// ---------------------------------------------------------------------------
// Strapi lifecycle hooks
// ---------------------------------------------------------------------------
module.exports = {
    register: () => {
        // No custom registrations needed
    },
    bootstrap: async ({ strapi }) => {
        const contentTypeUids = [
            'api::product.product',
            'api::article.article',
            'api::project.project',
        ];
        strapi.log.info('[Bootstrap] Starting CMS bootstrap…');
        strapi.log.info(`[Bootstrap]   NODE_ENV                   = ${process.env.NODE_ENV || 'development'}`);
        strapi.log.info(`[Bootstrap]   STRAPI_ENABLE_PUBLIC_READ  = ${process.env.STRAPI_ENABLE_PUBLIC_READ || '(not set)'}`);
        strapi.log.info(`[Bootstrap]   CMS_AUTO_SEED              = ${process.env.CMS_AUTO_SEED || '(not set)'}`);
        // 1. Env-gated: Grant public read permissions
        if (shouldEnablePublicRead()) {
            strapi.log.info('[Bootstrap] STRAPI_ENABLE_PUBLIC_READ=true → granting public find/findOne permissions…');
            await grantPublicReadPermissions(strapi, contentTypeUids);
        }
        else {
            strapi.log.info('[Bootstrap] STRAPI_ENABLE_PUBLIC_READ not enabled — public permissions unchanged.');
        }
        // 2. Env-gated: Seed sample data
        if (shouldSeedCms()) {
            strapi.log.info('[Bootstrap] CMS_AUTO_SEED active → seeding empty collections with sample data…');
            await seedCollectionIfEmpty(strapi, 'api::product.product', SEED_PRODUCTS);
            await seedCollectionIfEmpty(strapi, 'api::article.article', SEED_ARTICLES);
            await seedCollectionIfEmpty(strapi, 'api::project.project', SEED_PROJECTS);
        }
        else {
            strapi.log.info('[Bootstrap] CMS_AUTO_SEED not active — no automatic seeding.');
        }
        strapi.log.info('[Bootstrap] CMS bootstrap complete.');
    },
};
