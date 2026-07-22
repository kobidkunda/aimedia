import { fileURLToPath } from 'node:url';

import { defineConfig } from 'vitest/config';

const path = (value: string) => fileURLToPath(new URL(value, import.meta.url));

export default defineConfig({
  esbuild: {
    jsx: 'automatic',
  },
  resolve: {
    alias: {
      '@iss/ai-gateway': path('./packages/ai-gateway/src/index.ts'),
      '@iss/auth': path('./packages/auth/src/index.ts'),
      '@iss/billing': path('./packages/billing/src/index.ts'),
      '@iss/config': path('./packages/config/src/index.ts'),
      '@iss/contracts': path('./packages/contracts/src/index.ts'),
      '@iss/contracts/watermark-browser-protocol': path('./packages/contracts/src/watermark-browser-protocol.ts'),
      '@iss/credits': path('./packages/credits/src/index.ts'),
      '@iss/db': path('./packages/db/src/index.ts'),
      '@iss/invoices': path('./packages/invoices/src/index.ts'),
      '@iss/media': path('./packages/media/src/index.ts'),
      '@iss/observability': path('./packages/observability/src/index.ts'),
      '@iss/providers': path('./packages/providers/src/index.ts'),
      '@iss/queue': path('./packages/queue/src/index.ts'),
      '@iss/security': path('./packages/security/src/index.ts'),
      '@iss/shared': path('./packages/shared/src/index.ts'),
      '@iss/storage': path('./packages/storage/src/index.ts'),
      '@iss/watermark-engine/image': path('./packages/watermark-engine/src/image.ts'),
      '@iss/watermark-engine/browser': path('./packages/watermark-engine/src/browser/index.ts'),
      '@iss/watermark-engine': path('./packages/watermark-engine/src/index.ts'),
      '@iss/ui/styles': path('./tests/stubs/style.ts'),
      '@iss/ui': path('./packages/ui/src/index.ts'),
      'server-only': path('./tests/stubs/server-only.ts'),
      '@': path('./applications/web/src'),
    },
  },
  test: {
    setupFiles: ['tests/setup-env.ts'],
   include: ['tests/**/*.test.ts', 'packages/**/*.test.ts'],
    exclude: ['tests/e2e/**', '**/node_modules/**', '.next/**', 'dist/**'],
   environment: 'node',
  },
});
