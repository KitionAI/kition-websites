// The tests that render the shared .astro chrome with Astro's container (src/**/*.render.test.ts):
// Astro's own Vite setup, without a site's astro.config (no integration runs, nothing is fetched).
import { getViteConfig } from 'astro/config'

export default getViteConfig(
  { test: { name: 'astro', environment: 'node', include: ['src/**/*.render.test.ts'] } },
  { root: new URL('.', import.meta.url).pathname, configFile: false, logLevel: 'error' },
)
