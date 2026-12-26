// @ts-check
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'astro/config'
import react from '@astrojs/react'
import tailwindcss from '@tailwindcss/vite'
import kitionSite from '@kition-websites/seo/integration.mjs'
import { githubStarsAtBuild } from '@kition-websites/ui/lib/github-stars-build.mjs'
import { checkoutDir } from './src/lib/showcase/showcase-data.mjs'
import showcaseFiles from './src/lib/showcase/integration.mjs'
import edgeFiles from './src/lib/edge-files.mjs'

// kition.ai, with its showcase at /showcase. The kitionSite integration sets the origin
// (https://kition.ai) as `site`, so canonical URLs, the sitemap and Open Graph URLs follow it. The
// header's GitHub badge starts from the star count asked of GitHub once per build
// (KITION_GITHUB_STARS=<n> pins it).
//
// The showcase's pages are made from the samples of a kition-showcase checkout: KITION_SHOWCASE_DIR,
// else ../kition-showcase beside this repository (src/lib/showcase/integration.mjs: the build stops,
// saying what to do, when there is none). Its integration writes the samples' files, its sitemap and
// llms.txt under dist/showcase before kitionSite writes the Markdown copies and the site's sitemap,
// which takes in the showcase's entries: the order of the two matters. edgeFiles moves the list of
// redirects the site's Cloudflare Worker makes for addresses with no page out of dist.
const siteDir = fileURLToPath(new URL('.', import.meta.url))
const showcaseDir = checkoutDir({ repoRoot: fileURLToPath(new URL('../..', import.meta.url)) })

export default defineConfig({
  output: 'static',
  trailingSlash: 'never',
  build: {
    format: 'directory',
    // Built assets under /site/assets/<name>-<hash>.<ext>, not /assets/: the console on the origin
    // still uses /assets/*, which kition.ai's Worker passes to the origin (content/site/edge.yaml
    // `originWhenMissing`). This build's own files keep a prefix of their own, which Cloudflare
    // serves without the Worker (edge.yaml `direct`), so they are not billed as Worker requests.
    assets: 'site/assets',
  },
  // Whitespace between elements collapses to one space (not JSX's rule, which drops it): the
  // showcase's pages read as they always did ("Weather Icon Set vector", not "Setvector").
  compressHTML: true,
  integrations: [react(), edgeFiles(), showcaseFiles({ showcaseDir, siteDir }), kitionSite({ site: 'ai', sections: ['/showcase'] })],
  vite: {
    plugins: [tailwindcss()],
    envPrefix: ['VITE_', 'PUBLIC_'],
    define: {
      __KITION_GITHUB_STARS__: JSON.stringify(await githubStarsAtBuild()),
    },
    build: {
      rollupOptions: { output: { assetFileNames: 'site/assets/[name]-[hash][extname]' } },
    },
  },
})
