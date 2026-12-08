import { defineConfig } from 'vitest/config';
import { resolve } from 'node:path';

const repo = resolve(__dirname);

export default defineConfig({
  resolve: {
    alias: {
      '@contracts': resolve(repo, 'packages/contracts'),
      '@core': resolve(repo, 'packages/core'),
      '@sim': resolve(repo, 'packages/sim'),
      '@render': resolve(repo, 'packages/render'),
      '@ui': resolve(repo, 'packages/ui'),
      '@scenarios': resolve(repo, 'packages/scenarios'),
      '@i18n': resolve(repo, 'packages/i18n'),
    },
  },
  test: {
    globals: true,
    environment: 'node',
    include: ['tests/**/*.test.ts', 'packages/**/*.test.ts'],
  },
});
