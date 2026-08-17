import { describe, it, expect } from 'vitest';
import { sanitizeInput, sanitizeFormData } from '../src/lib/utils/sanitize';
import { formatPrice } from '../src/lib/utils/format-price';
import { slugify } from '../src/lib/utils/slugify';
import { cn } from '../src/lib/utils/cn';

describe('UI General Utilities', () => {
  describe('sanitizeInput', () => {
    it('strips HTML tags and escapes dangerous characters', () => {
      const input = '<script>alert("xss")</script> Hello & Welcome!';
      const sanitized = sanitizeInput(input);
      expect(sanitized).toBe('alert(&quot;xss&quot;) Hello &amp; Welcome!');
    });

    it('enforces maximum character length limit', () => {
      const longInput = 'a'.repeat(200);
      const sanitized = sanitizeInput(longInput, { maxLength: 10 });
      expect(sanitized.length).toBe(10);
    });

    it('sanitizes string fields inside flat objects with sanitizeFormData', () => {
      const data = {
        name: '<b>John</b>',
        age: 30,
        email: 'john@example.com',
      };
      const sanitized = sanitizeFormData(data);
      expect(sanitized).toEqual({
        name: 'John',
        age: 30,
        email: 'john@example.com',
      });
    });
  });

  describe('formatPrice', () => {
    it('formats numbers to USD currency strings', () => {
      expect(formatPrice(19.99)).toBe('$19.99');
      expect(formatPrice(1000)).toBe('$1,000.00');
    });
  });

  describe('slugify', () => {
    it('converts strings into URL-safe slug strings', () => {
      expect(slugify('Hello World!')).toBe('hello-world');
      expect(slugify('E-Commerce & Storefront 2026')).toBe('ecommerce-storefront-2026');
    });
  });

  describe('cn', () => {
    it('merges class names and resolves tailwind conflicts', () => {
      const merged = cn('px-2 py-1', 'px-4', { 'bg-blue-500': true, 'bg-red-500': false });
      expect(merged).toBe('py-1 px-4 bg-blue-500');
    });
  });
});
