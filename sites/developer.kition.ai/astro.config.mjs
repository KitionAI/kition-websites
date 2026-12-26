// @ts-check
import { defineConfig } from 'astro/config'
import react from '@astrojs/react'
import tailwindcss from '@tailwindcss/vite'
import kitionSite from '@kition-websites/seo/integration.mjs'

// developer.kition.ai. The kitionSite integration sets the origin (https://developer.kition.ai) as
// `site`, so canonical URLs, the sitemap and Open Graph URLs follow it; after the build it writes the
// Markdown copies (the docs and the command reference from their sources), llms.txt,
// llms-full.txt, commands.jsonl and every skill's SKILL.md.
export default defineConfig({
  output: 'static',
  trailingSlash: 'never',
  build: {
    format: 'directory',
    // Built assets keep the names and place they had: /assets/<name>-<hash>.<ext>.
    assets: 'assets',
  },
  integrations: [react(), kitionSite({ site: 'dev' })],
  vite: {
    plugins: [tailwindcss()],
    envPrefix: ['VITE_', 'PUBLIC_'],
    build: {
      rollupOptions: { output: { assetFileNames: 'assets/[name]-[hash][extname]' } },
    },
  },
})
