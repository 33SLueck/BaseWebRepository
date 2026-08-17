import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { prisma } from '../src/index';

const main = async (): Promise<void> => {
  console.log('🌱 Seeding database...');

  // Seed Categories
  const templatesCat = await prisma.category.upsert({
    where: { slug: 'templates' },
    update: {},
    create: { name: 'Templates', slug: 'templates' },
  });

  const uiKitsCat = await prisma.category.upsert({
    where: { slug: 'ui-kits' },
    update: {},
    create: { name: 'UI Kits', slug: 'ui-kits' },
  });

  const animationsCat = await prisma.category.upsert({
    where: { slug: 'animations' },
    update: {},
    create: { name: 'Animations', slug: 'animations' },
  });

  // Seed Products
  await prisma.product.upsert({
    where: { slug: 'nextjs-saas-template' },
    update: {},
    create: {
      name: 'Next.js E-Commerce SaaS Template',
      slug: 'nextjs-saas-template',
      description:
        'Production-ready Next.js 16 monorepo template with Tailwind CSS v4 and Framer Motion.',
      price: 49.0,
      inStock: true,
      rating: 4.9,
      categoryId: templatesCat.id,
    },
  });

  await prisma.product.upsert({
    where: { slug: 'tailwind-component-kit' },
    update: {},
    create: {
      name: 'Tailwind CSS Component Kit',
      slug: 'tailwind-component-kit',
      description: 'Over 50+ beautiful UI primitives and layout patterns.',
      price: 39.0,
      inStock: true,
      rating: 4.8,
      categoryId: uiKitsCat.id,
    },
  });

  await prisma.product.upsert({
    where: { slug: 'framer-motion-suite' },
    update: {},
    create: {
      name: 'Framer Motion Animation Suite',
      slug: 'framer-motion-suite',
      description: 'Smooth scroll transitions, page reveals, and modal animations.',
      price: 29.0,
      inStock: true,
      rating: 4.7,
      categoryId: animationsCat.id,
    },
  });

  // Seed Admin User
  const adminPassword = process.env.ADMIN_PASSWORD || 'admin123';
  const passwordHash = await bcrypt.hash(adminPassword, 10);

  await prisma.user.upsert({
    where: { email: 'admin@nexus.dev' },
    update: {
      passwordHash,
    },
    create: {
      name: 'Admin Manager',
      email: 'admin@nexus.dev',
      role: 'ADMIN',
      passwordHash,
    },
  });

  console.log('✅ Database seeding finished!');
};

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error('❌ Seeding error:', e);
    await prisma.$disconnect();
    process.exit(1);
  });
