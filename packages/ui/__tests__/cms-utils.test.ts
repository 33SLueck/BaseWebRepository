import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import {
  isCmsConfigured,
  fetchStrapiCollection,
  fetchStrapiSingleBySlug,
} from '../src/lib/utils/cms';

describe('Strapi CMS Integration Utilities', () => {
  const originalEnv = { ...process.env };

  beforeEach(() => {
    process.env = { ...originalEnv };
  });

  afterEach(() => {
    process.env = originalEnv;
    vi.restoreAllMocks();
  });

  it('returns false for isCmsConfigured when STRAPI_URL is missing', () => {
    delete process.env.STRAPI_URL;
    expect(isCmsConfigured()).toBe(false);
  });

  it('returns true for isCmsConfigured when STRAPI_URL is set', () => {
    process.env.STRAPI_URL = 'http://localhost:1337';
    expect(isCmsConfigured()).toBe(true);
  });

  it('returns empty array from fetchStrapiCollection when CMS is not configured', async () => {
    delete process.env.STRAPI_URL;
    const items = await fetchStrapiCollection('articles');
    expect(items).toEqual([]);
  });

  it('fetches and normalizes collection data from Strapi API', async () => {
    process.env.STRAPI_URL = 'http://cms.example.com';
    process.env.STRAPI_API_TOKEN = 'test_token';

    const mockResponse = {
      data: [
        {
          id: 1,
          attributes: {
            title: 'First Article',
            slug: 'first-article',
            image: { data: { attributes: { url: '/uploads/img1.jpg' } } },
          },
        },
      ],
    };

    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => mockResponse,
    } as unknown as Response);

    const items = await fetchStrapiCollection<{ id: string; title: string; image: string }>(
      'articles'
    );

    expect(items.length).toBe(1);
    expect(items[0].id).toBe('1');
    expect(items[0].title).toBe('First Article');
    expect(items[0].image).toBe('/uploads/img1.jpg');
  });

  it('returns null from fetchStrapiSingleBySlug when no matching item is found', async () => {
    process.env.STRAPI_URL = 'http://cms.example.com';

    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ data: [] }),
    } as unknown as Response);

    const item = await fetchStrapiSingleBySlug('articles', 'non-existent-slug');
    expect(item).toBeNull();
  });
});
