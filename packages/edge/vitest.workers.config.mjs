// The Workers' integration test (test/workers.test.mjs): the three Workers over the real builds, in
// Wrangler's local runtime. Run by `pnpm check:edge` after the builds.
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  root: fileURLToPath(new URL('.', import.meta.url)),
  test: { name: 'workers', environment: 'node', include: ['test/**/*.test.mjs'], testTimeout: 60_000, hookTimeout: 600_000 },
})
