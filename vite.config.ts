import { defineConfig } from 'vitest/config';

export default defineConfig({
  base: './',
  build: { chunkSizeWarningLimit: 1600 },
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts'],
  },
});
