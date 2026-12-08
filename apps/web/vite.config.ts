import { defineConfig } from 'vitest/config';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const repo = resolve(here, '../..');

export default defineConfig({
  root: here,
  publicDir: resolve(repo, 'public'),
  build: {
    outDir: resolve(repo, 'dist'),
    emptyOutDir: true,
  },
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
    root: repo,
  },
});
