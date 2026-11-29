import path from 'node:path';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
    },
  },
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json-summary'],
      include: ['server/**/*.ts', 'src/lib/**/*.ts'],
      exclude: [
        'server/index.ts',
        'server/services/openMeteo.ts',
        'server/services/routeAdapter.ts',
        'src/lib/api.ts',
        'src/lib/apiCore.ts',
        'src/lib/apiModules.ts',
        'src/lib/firebase.ts',
        'src/lib/fcm.ts',
      ],
      thresholds: {
        statements: 85,
        branches: 75,
        functions: 85,
        lines: 87,
      },
    },
  },
});
