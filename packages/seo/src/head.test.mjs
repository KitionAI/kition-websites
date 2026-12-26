import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { APP_NAMES, ROBOTS_INDEX, THEME_COLOR, hslToHex, isNoindex } from './head.mjs'
import { imageSize } from './image-size.mjs'
import { OG_ALTS, ogImageMeta, publicImageFile, repoRoot } from './og-image.mjs'
import { graphNodes, jsonLdGraph, organizationId, websiteId } from './jsonld-graph.mjs'
import { ICO_SOURCES, icoFromPngs } from './install-static-icons.mjs'
import { pageLastmod } from './generate-sitemap.mjs'

const root = repoRoot(fileURLToPath(new URL('.', import.meta.url)))
const asset = (rel) => readFileSync(fileURLToPath(new URL(`../assets/${rel}`, import.meta.url)))

describe('head constants', () => {
  it('robots of an indexable page, and what counts as noindex', () => {
    expect(ROBOTS_INDEX).toBe('index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1')
    expect([isNoindex('noindex, follow'), isNoindex('NOINDEX'), isNoindex(ROBOTS_INDEX), isNoindex(undefined)]).toEqual([true, true, false, false])
  })
  it('the theme colour is the dark canvas token of packages/ui/src/styles/tokens.css', () => {
    const tokens = readFileSync(`${root}/packages/ui/src/styles/tokens.css`, 'utf8')
    const dark = tokens.slice(tokens.indexOf('Editorial palette — dark mode'))
    const [, h, s, l] = /--color-canvas:\s*hsl\((\d+)\s+(\d+)%\s+(\d+)%\)/.exec(dark)
    expect(THEME_COLOR).toBe(hslToHex(Number(h), Number(s), Number(l)))
    expect(hslToHex(0, 0, 100)).toBe('#ffffff')
  })
  it("each site's name is the one its header shows", async () => {
    const nav = readFileSync(`${root}/packages/ui/src/lib/site-nav.ts`, 'utf8')
    for (const name of Object.values(APP_NAMES)) expect(nav).toContain(`name: '${name}'`)
  })
})

describe('imageSize', () => {
  it('reads PNG, JPEG and WebP headers', () => {
    expect(imageSize(asset('public/og/default.png'))).toEqual({ width: 1200, height: 630, type: 'image/png' })
    expect(imageSize(asset('favicon-32.png'))).toEqual({ width: 32, height: 32, type: 'image/png' })
    const webp = readFileSync(`${root}/sites/kition.ai/public/media/scenarios/covers/receipt-ocr.webp`)
    expect(imageSize(webp)?.type).toBe('image/webp')
    // A minimal baseline JPEG header: SOI, an APP0 segment, then SOF0 with 480 x 640.
    const jpeg = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x04, 0x00, 0x00, 0xff, 0xc0, 0x00, 0x11, 0x08, 0x01, 0xe0, 0x02, 0x80, 0x03])
    expect(imageSize(jpeg)).toEqual({ width: 640, height: 480, type: 'image/jpeg' })
    expect(imageSize(Buffer.from('not an image at all, just some text'))).toBeNull()
  })
})

describe('og:image', () => {
  it('finds the file in the site public folder or the shared one, and reads its size', () => {
    expect(publicImageFile('https://kition.ai/og/default.png', { origin: 'https://kition.ai', site: 'ai', root })).toMatch(/packages\/seo\/assets\/public\/og\/default\.png$/)
    expect(publicImageFile('https://one.kition.ai/og/one-home.png', { origin: 'https://one.kition.ai', site: 'one', root })).toMatch(/sites\/one\.kition\.ai\/public\/og\/one-home\.png$/)
    expect(publicImageFile('https://example.com/x.png', { origin: 'https://kition.ai', site: 'ai', root })).toBeNull()
    expect(ogImageMeta('https://developer.kition.ai/og/dev-docs.png', { origin: 'https://developer.kition.ai', site: 'dev', title: 'T', root })).toEqual({ width: 1200, height: 630, type: 'image/png', alt: OG_ALTS['/og/dev-docs.png'] })
    expect(ogImageMeta('https://kition.ai/media/scenarios/covers/receipt-ocr.webp', { origin: 'https://kition.ai', site: 'ai', title: 'Receipt OCR — Kition', root }).alt).toBe('Receipt OCR — Kition')
    expect(() => ogImageMeta('https://kition.ai/og/nope.png', { origin: 'https://kition.ai', site: 'ai', title: 'T', root })).toThrow(/no such file/)
  })
  it('every shared Open Graph image with an alt text exists', () => {
    for (const path of Object.keys(OG_ALTS)) {
      const site = path.startsWith('/og/dev-') ? 'dev' : path.startsWith('/og/one-') ? 'one' : 'ai'
      const origin = { ai: 'https://kition.ai', one: 'https://one.kition.ai', dev: 'https://developer.kition.ai' }[site]
      expect(publicImageFile(origin + path, { origin, site, root }), path).toBeTruthy()
    }
  })
})

describe('jsonLdGraph', () => {
  const origin = 'https://kition.ai'
  const org = { '@context': 'https://schema.org', '@type': 'Organization', name: 'Kition', url: origin, logo: `${origin}/assets/logo.png`, sameAs: ['https://github.com/KitionAI'] }
  const website = { '@context': 'https://schema.org', '@type': 'WebSite', name: 'Kition', url: origin, publisher: { '@type': 'Organization', name: 'Kition', url: origin } }
  const article = { '@context': 'https://schema.org', '@type': 'Article', headline: 'H', author: { '@type': 'Organization', name: 'Kition Team' }, publisher: { '@type': 'Organization', name: 'Kition', logo: { '@type': 'ImageObject', url: `${origin}/assets/logo.png` } } }
  it('one @graph; the Organization and WebSite get their ids, repeats of the Organization become references', () => {
    const home = jsonLdGraph([org, website], { origin })
    expect(home['@context']).toBe('https://schema.org')
    expect(home['@graph']).toEqual([
      { '@type': 'Organization', '@id': organizationId(origin), name: 'Kition', url: origin, logo: `${origin}/assets/logo.png`, sameAs: ['https://github.com/KitionAI'] },
      { '@type': 'WebSite', '@id': websiteId(origin), name: 'Kition', url: origin, publisher: { '@id': 'https://kition.ai/#organization' } },
    ])
    const inner = jsonLdGraph([article, { '@type': 'BreadcrumbList', itemListElement: [] }], { origin })
    expect(inner['@graph']).toEqual([
      { '@type': 'Article', headline: 'H', author: { '@type': 'Organization', name: 'Kition Team' }, publisher: { '@id': 'https://kition.ai/#organization' } },
      { '@type': 'BreadcrumbList', itemListElement: [] },
    ])
  })
  it('splices a block that is already a graph, and takes a single block', () => {
    expect(graphNodes({ '@context': 'https://schema.org', '@graph': [{ '@type': 'A' }, { '@type': 'B' }] })).toEqual([{ '@type': 'A' }, { '@type': 'B' }])
    expect(jsonLdGraph({ '@type': 'FAQPage' }, { origin })['@graph']).toEqual([{ '@type': 'FAQPage' }])
    // Another organization, or Kition at another origin, is not a repeat of this site's.
    const other = { '@type': 'Thing', creator: { '@type': 'Organization', name: 'Kition', url: 'https://kition.ai' } }
    expect(jsonLdGraph(other, { origin: 'https://developer.kition.ai' })['@graph'][0].creator).toEqual(other.creator)
  })
})

describe('favicon.ico', () => {
  it('holds the 16, 32 and 48 pixel PNG icons as they are', () => {
    const pngs = ICO_SOURCES.map((name) => asset(name))
    const ico = icoFromPngs(pngs)
    expect([ico.readUInt16LE(0), ico.readUInt16LE(2), ico.readUInt16LE(4)]).toEqual([0, 1, 3])
    const entries = [0, 1, 2].map((i) => ({ w: ico[6 + 16 * i], h: ico[7 + 16 * i], bytes: ico.readUInt32LE(14 + 16 * i), at: ico.readUInt32LE(18 + 16 * i) }))
    expect(entries.map((e) => [e.w, e.h])).toEqual([[16, 16], [32, 32], [48, 48]])
    entries.forEach((e, i) => expect(ico.subarray(e.at, e.at + e.bytes).equals(pngs[i])).toBe(true))
    expect(() => icoFromPngs([Buffer.from('nope')])).toThrow(/PNG/)
  })
})

describe('pageLastmod', () => {
  const ld = (v) => `<script type="application/ld+json">${JSON.stringify(v)}</script>`
  it("is the newest date an article on the page states, else nothing", () => {
    expect(pageLastmod(ld({ '@graph': [{ '@type': 'BlogPosting', datePublished: '2026-09-02', dateModified: '2026-11-06' }] }))).toBe('2026-11-06')
    expect(pageLastmod(ld({ '@type': 'Article', datePublished: '2026-07-21' }))).toBe('2026-07-21')
    expect(pageLastmod(ld({ '@graph': [{ '@type': 'WebPage', dateModified: '2026-01-01' }, { '@type': 'BreadcrumbList' }] }))).toBeNull()
    expect(pageLastmod('<html></html>')).toBeNull()
  })
})

describe('the sitemap leaves out the Blog feeds\' later pages', async () => {
  const { outOfSitemap } = await import('./site.mjs')
  it('on kition.ai only', () => {
    expect(['/blog/2', '/blog/type/data-tables/3'].map((p) => outOfSitemap(p, 'ai'))).toEqual([true, true])
    expect(['/blog', '/blog/type/data-tables', '/blog/what-is-kition', '/blog/2-steps'].map((p) => outOfSitemap(p, 'ai'))).toEqual([false, false, false, false])
    expect(outOfSitemap('/blog/2', 'dev')).toBe(false)
  })
})
