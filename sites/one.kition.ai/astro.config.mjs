// @ts-check
import { defineConfig } from 'astro/config'
import react from '@astrojs/react'
import tailwindcss from '@tailwindcss/vite'
import kitionSite from '@kition-websites/seo/integration.mjs'

// one.kition.ai. The origin is KITION_ONE_ORIGIN when set (a bare https origin), else
// https://one.kition.ai; the kitionSite integration sets it as `site`, so canonical URLs, the
// sitemap and Open Graph URLs follow it.
export default defineConfig({
  output: 'static',
  trailingSlash: 'never',
  build: {
    format: 'directory',
    // Built assets keep the names and place they had: /assets/<name>-<hash>.<ext>.
    assets: 'assets',
  },
  integrations: [react(), kitionSite({ site: 'one' })],
  vite: {
    plugins: [tailwindcss()],
    // The same build-time variables as before: VITE_GA4_MEASUREMENT_ID, VITE_KITS_ORIGIN, ...
    envPrefix: ['VITE_', 'PUBLIC_'],
    build: {
      rollupOptions: { output: { assetFileNames: 'assets/[name]-[hash][extname]' } },
    },
  },
})
