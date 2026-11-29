// vitest.config.ts — Vitest test runner configuration for unit and accessibility tests
import { defineConfig } from 'vitest/config';
import path from 'path';

export default defineConfig({
  test: {
    environment: 'jsdom',
    globals: true,
    // axe-core over the full section DOM is CPU-bound; leave headroom for slow CI runners.
    testTimeout: 60000,
    include: ['tests/**/*.test.ts', 'tests/**/*.test.tsx'],
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './'),
    },
  },
});
