// Renders the share cards the pages of a build stated (og-build.mjs) into the build: the
// integration's side (packages/seo/src/integration.mjs, after the pages).
import { createHash } from 'node:crypto'
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { takeOgBuildCards } from './og-build.mjs'
import { OG_DESIGN, cardAssets, cardHtml } from './og-cards.mjs'
import { repoRoot } from './og-image.mjs'

/**
 * Renders every stated card into `dist` (the cache first). Returns `{ cards, rendered, ms }`.
 * @param {{ dist: string, root?: string, concurrency?: number }} options
 */
export async function renderOgBuildCards({ dist, root = repoRoot(), concurrency = 6 }) {
  const started = Date.now()
  const cards = takeOgBuildCards()
  if (!cards.length) return { cards: 0, rendered: 0, ms: 0 }
  const cache = join(root, 'node_modules/.cache/kition-og')
  mkdirSync(cache, { recursive: true })
  const jobs = cards.map(([path, { card, picture }]) => {
    const bytes = picture ? readFileSync(picture) : null
    const key = createHash('sha256').update(JSON.stringify({ design: OG_DESIGN, card, picture: bytes ? createHash('sha256').update(bytes).digest('hex') : null })).digest('hex').slice(0, 24)
    return { path, card, bytes, file: join(cache, `${key}.jpg`) }
  })
  const missing = jobs.filter((j) => !existsSync(j.file))
  if (missing.length) {
    const { createRenderer } = await import('./og-render.mjs')
    const assets = cardAssets(root)
    const renderer = await createRenderer({ concurrency })
    try {
      await Promise.all(missing.map(async (j) => {
        const card = j.bytes ? { ...j.card, visual: { ...j.card.visual, picture: j.bytes } } : j.card
        writeFileSync(j.file, await renderer.render(cardHtml(card, assets), 'jpeg'))
      }))
    } finally {
      await renderer.close()
    }
  }
  for (const j of jobs) {
    const out = join(dist, j.path)
    mkdirSync(dirname(out), { recursive: true })
    copyFileSync(j.file, out)
  }
  return { cards: jobs.length, rendered: missing.length, ms: Date.now() - started }
}
