import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    include: ['tests/**/*.test.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      include: ['src/**/*.ts'],
      exclude: ['src/index.ts', 'src/**/index.ts'],
      thresholds: {
        'src/utils/cleanUrl.ts': {
          statements: 85,
          branches: 85,
          functions: 100,
          lines: 85,
        },
      },
    },
    testTimeout: 10000,
    hookTimeout: 10000,
  },
});
