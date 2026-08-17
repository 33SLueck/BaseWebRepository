import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { defineConfig } from 'vitest/config';

import { storybookTest } from '@storybook/addon-vitest/vitest-plugin';

import { playwright } from '@vitest/browser-playwright';

const dirname =
  typeof __dirname !== 'undefined' ? __dirname : path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  resolve: {
    alias: [
      { find: '@repo/redis', replacement: path.resolve(dirname, 'packages/redis/src') },
      { find: '@repo/sentry', replacement: path.resolve(dirname, 'packages/sentry/src') },
      { find: '@repo/ui', replacement: path.resolve(dirname, 'packages/ui/src') },
      { find: '@repo/db', replacement: path.resolve(dirname, 'packages/db/src') },
      { find: /^@\/(.*)$/, replacement: path.resolve(dirname, 'packages/ui/src/$1') },
    ],
  },
  test: {
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      include: [
        'packages/redis/src/**/*.ts',
        'packages/redis/cache-handler.js',
        'packages/sentry/src/**/*.ts',
        'packages/ui/src/lib/**/*.ts',
        'apps/*/proxy.ts',
      ],
      exclude: [
        '**/node_modules/**',
        '**/*.stories.tsx',
        'packages/db/src/generated/**',
        'packages/ui/src/lib/constants/**',
        'packages/ui/src/lib/config/**',
        'eject.js',
      ],
      thresholds: {
        lines: 80,
        functions: 80,
        statements: 80,
        branches: 65,
      },
    },
    projects: [
      {
        test: {
          name: 'unit',
          environment: 'node',
          include: ['**/__tests__/**/*.test.{ts,js}', '**/*.test.{ts,js}'],
        },
      },
      {
        extends: true,
        plugins: [storybookTest({ configDir: path.join(dirname, '.storybook') })],
        test: {
          name: 'storybook',
          browser: {
            enabled: true,
            headless: true,
            provider: playwright({}),
            instances: [{ browser: 'chromium' }],
          },
        },
      },
    ],
  },
});
