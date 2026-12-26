import { existsSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { imageFileSize } from '../packages/seo/src/image-size.mjs'
import { OG_DESIGN } from '../packages/seo/src/og-cards.mjs'
import { RECORD, ROOT, loadOgData, ogCards, recordOf, showcaseDir } from './og-images.mjs'

const recorded = JSON.parse(readFileSync(join(ROOT, RECORD), 'utf8'))

describe('the committed share images (tools/og-images.mjs)', () => {
  it('are 1200×630 PNG files (the showcase home a JPEG), each under 200 KB', () => {
    for (const file of Object.keys(recorded)) {
      expect(imageFileSize(join(ROOT, file)), file).toEqual({ width: 1200, height: 630, type: file.endsWith('.jpg') ? 'image/jpeg' : 'image/png' })
      expect(statSync(join(ROOT, file)).size, file).toBeLessThan(200 * 1024)
    }
  })
  it('list every page family of og.ts and nothing else', async () => {
    const { OG_FAMILIES } = await import('../packages/seo/src/og.ts')
    const urls = Object.values(recorded).map((c) => c.url).filter((u) => /^\/og\/(?!default\.png$|one-product-)/.test(u)).sort()
    expect(urls).toEqual(OG_FAMILIES.map((f) => `/og/${f}.png`).sort())
  })
  // kition.ai's build needs the checkout too (docs/development.md), so `pnpm check` always has one.
  it('were made from the current content: kit names and colours, the command count, the release, the headlines, the samples', async () => {
    const showcase = showcaseDir()
    expect(existsSync(showcase), `no kition-showcase checkout at ${showcase}`).toBe(true)
    const data = await loadOgData((path) => import(join(ROOT, path)), { showcase })
    const current = recordOf(ogCards(data), OG_DESIGN)
    for (const file of new Set([...Object.keys(current), ...Object.keys(recorded)])) {
      expect(recorded[file], `${file} is out of date: run node tools/og-images.mjs and commit the images with ${RECORD}`).toEqual(current[file])
    }
  }, 60_000)
})
