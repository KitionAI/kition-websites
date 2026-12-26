import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

// One test run for the whole repository: tools, cross-site tests, the packages and the sites.
// TypeScript tests (*.test.ts, *.test.tsx) run in jsdom with Testing Library; *.test.mjs run in Node.
export default defineConfig({
  plugins: [react()],
  test: {
    projects: [
      {
        extends: true,
        test: {
          name: 'node',
          environment: 'node',
          // packages/edge: the Workers' logic, on the Fetch API Node has (no DOM).
          include: ['tests/**/*.test.{mjs,ts}', 'tools/**/*.test.mjs', 'packages/*/src/**/*.test.mjs', 'sites/*/src/**/*.test.mjs', 'packages/edge/src/**/*.test.ts'],
        },
      },
      {
        extends: true,
        test: {
          name: 'dom',
          environment: 'jsdom',
          globals: true,
          setupFiles: ['./tests/setup-dom.ts'],
          include: ['packages/*/src/**/*.test.{ts,tsx}', 'sites/*/src/**/*.test.{ts,tsx}'],
          // Rendered by Astro's container in the project below.
          exclude: ['**/node_modules/**', '**/*.render.test.ts', 'packages/edge/**'],
        },
      },
      // The shared .astro chrome rendered with Astro's container (packages/ui/src/**/*.render.test.ts).
      'packages/ui/vitest.astro.config.mjs',
    ],
  },
})
