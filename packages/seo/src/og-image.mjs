// The Open Graph image of a page as its head states it: `og:image:width` and `og:image:height` read
// from the image file at build time, and `og:image:alt`. Seo.astro calls it for every page; an
// og:image the build cannot find fails the build.
import { existsSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { imageFileSize } from './image-size.mjs'
import OG_RECORD from './og-images.json' with { type: 'json' }

/** Each site's folder, from the repository's root. */
export const SITE_DIRS = { ai: 'sites/kition.ai', one: 'sites/one.kition.ai', dev: 'sites/developer.kition.ai' }

/**
 * The repository's root: the nearest folder holding pnpm-workspace.yaml, from the folder the build
 * runs in (a site's folder). Not from this module's URL: the build bundles this module.
 */
export function repoRoot(from = process.cwd()) {
  let dir = from
  while (!existsSync(join(dir, 'pnpm-workspace.yaml'))) {
    const up = dirname(dir)
    if (up === dir) throw new Error(`no pnpm-workspace.yaml above ${from}`)
    dir = up
  }
  return dir
}

/**
 * What each committed share card shows, by its address (`/og/<name>.png`), from the record the
 * generator writes (tools/og-images.mjs). A page whose image is not listed has its title as the
 * image's alt text, or the alt text its card states (og-build.mjs).
 */
export const OG_ALTS = Object.fromEntries(Object.values(OG_RECORD).filter((c) => c.url.startsWith('/og/')).map((c) => [c.url, c.alt]))

/**
 * @param {string} url
 * @param {{ origin: string, site: 'ai' | 'one' | 'dev', root?: string }} options
 * The file an image URL of this site is served from: the site's own public/ folder, else the shared
 * files every site publishes (packages/seo/assets/public). Null for another origin.
 */
export function publicImageFile(url, { origin, site, root = repoRoot() }) {
  let u
  try { u = new URL(url) } catch { return null }
  if (u.origin !== origin) return null
  const path = decodeURIComponent(u.pathname)
  for (const dir of [join(root, SITE_DIRS[site], 'public'), join(root, 'packages/seo/assets/public')]) {
    if (existsSync(join(dir, path))) return join(dir, path)
  }
  return null
}

/**
 * `{ width, height, type, alt }` of a page's og:image; throws when the build cannot read its file.
 * @param {string} url
 * @param {{ origin: string, site: 'ai' | 'one' | 'dev', title: string, alt?: string, root?: string }} options
 */
export function ogImageMeta(url, { origin, site, title, alt, root }) {
  const file = publicImageFile(url, { origin, site, root })
  if (!file) throw new Error(`og:image ${url}: no such file in the site's public/ folder or packages/seo/assets/public`)
  const size = imageFileSize(file)
  if (!size) throw new Error(`og:image ${url}: not a PNG, JPEG, WebP or GIF file`)
  const path = new URL(url).pathname
  return { ...size, alt: alt ?? OG_ALTS[path] ?? title }
}
