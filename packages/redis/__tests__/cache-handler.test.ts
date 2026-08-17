import { describe, it, expect } from 'vitest';
import CacheHandler from '../cache-handler.js';

describe('Custom Next.js CacheHandler', () => {
  it('stores and retrieves cached values in local memory when Redis is offline', async () => {
    const handler = new CacheHandler({});

    await handler.set('page:home', { title: 'Home Page' }, { tags: ['page'], revalidate: 3600 });
    const cached = await handler.get('page:home');

    expect(cached).toEqual({
      value: { title: 'Home Page' },
      lastModified: expect.any(Number),
    });
  });

  it('returns null for missing cache keys', async () => {
    const handler = new CacheHandler({});
    const cached = await handler.get('nonexistent:key');
    expect(cached).toBeNull();
  });

  it('invalidates tagged entries using revalidateTag with array of tags in local memory', async () => {
    const handler = new CacheHandler({});

    await handler.set('prod:1', { name: 'Product 1' }, { tags: ['products', 'store'] });
    await handler.set('prod:2', { name: 'Product 2' }, { tags: ['products'] });
    await handler.set('blog:1', { title: 'Post 1' }, { tags: ['blog'] });

    expect(await handler.get('prod:1')).toEqual({
      value: { name: 'Product 1' },
      lastModified: expect.any(Number),
    });

    await handler.revalidateTag(['products', 'store']);

    expect(await handler.get('prod:1')).toBeNull();
    expect(await handler.get('prod:2')).toBeNull();
    expect(await handler.get('blog:1')).toEqual({
      value: { title: 'Post 1' },
      lastModified: expect.any(Number),
    });
  });

  it('provides a resetRequestCache no-op handler', () => {
    const handler = new CacheHandler({});
    expect(() => handler.resetRequestCache()).not.toThrow();
  });
});
