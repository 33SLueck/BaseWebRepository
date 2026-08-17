'use server';

import {
  Product,
  sanitizeInput,
  isCmsConfigured,
  fetchStrapiCollection,
  fetchStrapiSingleBySlug,
} from '@repo/ui';
import { prisma, isDbConfigured } from '@repo/db';
import { productsData } from '../data/products';
import { ActionState } from './action-types';

/**
 * Server Action: Fetch products with optional filtering and sorting on the server
 */
export const getProductsAction = async (params?: {
  category?: string;
  query?: string;
  sortBy?: 'featured' | 'price-asc' | 'price-desc' | 'rating';
}): Promise<ActionState<Product[]>> => {
  try {
    const category = params?.category
      ? sanitizeInput(params.category, { maxLength: 100 }).toLowerCase()
      : 'all';
    const query = params?.query
      ? sanitizeInput(params.query, { maxLength: 200 }).toLowerCase()
      : '';
    const sortBy = params?.sortBy || 'featured';

    // 1. Check Strapi Headless CMS first
    if (isCmsConfigured()) {
      const cmsProducts = await fetchStrapiCollection<Product>('products');
      if (cmsProducts.length > 0) {
        let result = cmsProducts.filter((product) => {
          const matchesCategory = category === 'all' || product.category.toLowerCase() === category;
          const matchesQuery =
            !query ||
            product.name.toLowerCase().includes(query) ||
            product.description.toLowerCase().includes(query);
          return matchesCategory && matchesQuery;
        });

        result = result.sort((a, b) => {
          if (sortBy === 'price-asc') return a.price - b.price;
          if (sortBy === 'price-desc') return b.price - a.price;
          if (sortBy === 'rating') return (b.rating || 0) - (a.rating || 0);
          return 0;
        });

        return { success: true, data: result };
      }
    }

    // 2. Check Prisma PostgreSQL Database second
    if (isDbConfigured()) {
      const dbWhere: Record<string, unknown> = {};
      if (category !== 'all') {
        dbWhere.category = { slug: category };
      }
      if (query) {
        dbWhere.OR = [
          { name: { contains: query, mode: 'insensitive' } },
          { description: { contains: query, mode: 'insensitive' } },
        ];
      }

      let orderBy: Record<string, string> = { createdAt: 'desc' };
      if (sortBy === 'price-asc') orderBy = { price: 'asc' };
      if (sortBy === 'price-desc') orderBy = { price: 'desc' };
      if (sortBy === 'rating') orderBy = { rating: 'desc' };

      const dbProducts = await prisma.product.findMany({
        where: dbWhere,
        include: { category: true },
        orderBy,
      });

      const formattedProducts: Product[] = dbProducts.map((p) => ({
        id: p.id,
        name: p.name,
        slug: p.slug,
        description: p.description || '',
        price: p.price,
        image:
          p.image ||
          'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&auto=format&fit=crop&q=80',
        category: p.category?.name || 'General',
        rating: p.rating,
        inStock: p.inStock,
      }));

      return {
        success: true,
        data: formattedProducts,
      };
    }

    // 3. Static fallback when neither CMS nor Database is set
    let result = productsData.filter((product) => {
      const matchesCategory = category === 'all' || product.category.toLowerCase() === category;
      const matchesQuery =
        !query ||
        product.name.toLowerCase().includes(query) ||
        product.description.toLowerCase().includes(query);
      return matchesCategory && matchesQuery;
    });

    result = result.sort((a, b) => {
      if (sortBy === 'price-asc') return a.price - b.price;
      if (sortBy === 'price-desc') return b.price - a.price;
      if (sortBy === 'rating') return (b.rating || 0) - (a.rating || 0);
      return 0;
    });

    return {
      success: true,
      data: result,
    };
  } catch (_err) {
    return {
      success: false,
      error: 'Failed to fetch products on the server.',
    };
  }
};

/**
 * Server Action: Retrieve a single product by slug on the server
 */
export const getProductBySlugAction = async (slug: string): Promise<ActionState<Product>> => {
  try {
    const sanitizedSlug = sanitizeInput(slug, { maxLength: 200 });

    if (isCmsConfigured()) {
      const cmsProduct = await fetchStrapiSingleBySlug<Product>('products', sanitizedSlug);
      if (cmsProduct) {
        return { success: true, data: cmsProduct };
      }
    }

    if (isDbConfigured()) {
      const dbProduct = await prisma.product.findUnique({
        where: { slug: sanitizedSlug },
        include: { category: true },
      });

      if (!dbProduct) {
        return {
          success: false,
          error: `Product with slug "${slug}" not found.`,
        };
      }

      const product: Product = {
        id: dbProduct.id,
        name: dbProduct.name,
        slug: dbProduct.slug,
        description: dbProduct.description || '',
        price: dbProduct.price,
        image:
          dbProduct.image ||
          'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&auto=format&fit=crop&q=80',
        category: dbProduct.category?.name || 'General',
        rating: dbProduct.rating,
        inStock: dbProduct.inStock,
      };

      return {
        success: true,
        data: product,
      };
    }

    // Static fallback
    const product = productsData.find((p) => p.slug === sanitizedSlug);
    if (!product) {
      return {
        success: false,
        error: `Product with slug "${slug}" not found.`,
      };
    }
    return {
      success: true,
      data: product,
    };
  } catch (_err) {
    return {
      success: false,
      error: 'Error retrieving product from server.',
    };
  }
};
