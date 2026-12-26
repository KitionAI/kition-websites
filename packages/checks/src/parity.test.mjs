import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import { APPROVED_DIFFERENCES, compareBuilds, covers, formatReport, lastmodAdded } from './parity.mjs'
import { ROBOTS_INDEX } from '@kition-websites/seo/head.mjs'

const ORIGIN = 'https://one.example.test'

/** One page with every compared part; `o` replaces any of them. */
function page(o = {}) {
  const p = {
    lang: 'en',
    title: 'Pricing — Kition',
    description: 'Free for up to 8 people.',
    canonical: `${ORIGIN}/pricing`,
    robots: '',
    hreflang: `<link rel="alternate" hreflang="en" href="${ORIGIN}/pricing"/><link rel="alternate" hreflang="x-default" href="${ORIGIN}/pricing"/>`,
    og: `<meta property="og:title" content="Pricing — Kition"/><meta property="og:url" content="${ORIGIN}/pricing"/>`,
    twitter: '<meta name="twitter:card" content="summary_large_image"/>',
    jsonLd: { '@type': 'Organization', name: 'Kition', logo: `${ORIGIN}/assets/logo-mark-AAAA1111.png` },
    h1: 'Free for up to 8 people',
    body: '<p>Then <b>$120</b> per person per year.</p>',
    links: '<a href="/demo">Book a demo</a><a href="https://kition.ai/">Kition</a>',
    script: '<script type="module" src="/assets/index-OLD1.js"></script><link rel="stylesheet" href="/assets/root-OLD1.css"/>',
    ...o,
  }
  return `<!DOCTYPE html><html lang="${p.lang}"><head><meta charset="utf-8"/><title>${p.title}</title>`
    + `<meta name="description" content="${p.description}"/><link rel="canonical" href="${p.canonical}"/>${p.robots}${p.hreflang}${p.og}${p.twitter}${p.script}`
    + `<script type="application/ld+json">${JSON.stringify(p.jsonLd)}</script></head>`
    + `<body><header>${p.links}</header><main><h1>${p.h1}</h1>${p.body}</main></body></html>`
}

/** A small built site: pages, their Markdown copies, the text files, and files outside the comparison. */
function site(overrides = {}) {
  return {
    'index.html': page({ canonical: `${ORIGIN}/`, h1: 'Home' }),
    'pricing/index.html': page(),
    '__spa-fallback.html': '<!DOCTYPE html><html lang="en"><head></head><body></body></html>',
    'index.md': '# Home\n',
    'pricing.md': '# Pricing\n\nThen **$120** per person per year.\n',
    'sitemap.xml': `<urlset><url><loc>${ORIGIN}/</loc></url><url><loc>${ORIGIN}/pricing</loc></url></urlset>\n`,
    'robots.txt': 'User-agent: *\nAllow: /\n',
    'llms.txt': '# Kition One\n',
    '.well-known/security.txt': 'Contact: mailto:security@kition.ai\n',
    'assets/index-OLD1.js': 'console.log(1)',
    'pricing.data': 'react router data',
    ...overrides,
  }
}

let dirs = []
async function build(files) {
  const dir = await mkdtemp(join(tmpdir(), 'kw-parity-'))
  dirs.push(dir)
  for (const [name, text] of Object.entries(files)) {
    if (text === undefined) continue
    await mkdir(dirname(join(dir, name)), { recursive: true })
    await writeFile(join(dir, name), text)
  }
  return dir
}

async function compare(oldFiles, newFiles, options) {
  return compareBuilds(await build(oldFiles), await build(newFiles), options)
}

afterEach(async () => {
  await Promise.all(dirs.map((d) => rm(d, { recursive: true, force: true })))
  dirs = []
})

describe('parity', () => {
  it('reports nothing for two builds that match', async () => {
    const report = await compare(site(), site())
    expect(report.differences).toEqual([])
    expect(report.pages).toBe(2)
    expect(formatReport(report)).toMatch(/2 pages compared; 0 differences/)
  })

  it('ignores asset names, .data files, markup that does not change the text, and the logo hash in JSON-LD', async () => {
    const newSite = site({
      'pricing/index.html': page({
        script: '<script type="module" src="/_astro/client.NEW2.js"></script><link rel="stylesheet" href="/assets/one-NEW2.css"/>',
        jsonLd: { '@type': 'Organization', name: 'Kition', logo: `${ORIGIN}/assets/logo-mark-BbBb2222.png` },
        body: '<p>Then <!-- --><b>$120</b>  per person\n per year.</p>',
        links: '<a href="https://kition.ai/" class="x">Kition</a><a data-discover="true" href="/demo">Book a demo</a>',
      }),
      'assets/index-OLD1.js': undefined,
      'assets/client-NEW2.js': 'console.log(2)',
      'pricing.data': undefined,
    })
    expect((await compare(site(), newSite)).differences).toEqual([])
  })

  it('reports an address only one build has', async () => {
    const report = await compare(site(), site({ 'pricing/index.html': undefined, 'about.md': '# About\n' }))
    expect(report.differences.map((d) => [d.file, d.kind])).toEqual([
      ['pricing/index.html', 'address'],
      ['about.md', 'address'],
    ])
  })

  it.each([
    ['pricing.md', '# Pricing\n\nThen **$121** per person per year.\n'],
    ['sitemap.xml', `<urlset><url><loc>${ORIGIN}/</loc></url></urlset>\n`],
    ['robots.txt', 'User-agent: *\nAllow: /\nDisallow: /app\n'],
    ['llms.txt', '# Kition One \n'],
    ['.well-known/security.txt', 'Contact: mailto:support@kition.ai\n'],
  ])('compares %s byte for byte', async (file, text) => {
    const report = await compare(site(), site({ [file]: text }))
    expect(report.differences.map((d) => [d.file, d.kind])).toEqual([[file, 'bytes']])
  })

  it.each([
    ['title', { title: 'Pricing for One — Kition' }],
    ['description', { description: 'Free for up to 9 people.' }],
    ['canonical', { canonical: `${ORIGIN}/pricing/` }],
    ['robots', { robots: '<meta name="robots" content="noindex, follow"/>' }],
    ['hreflang', { hreflang: `<link rel="alternate" hreflang="en" href="${ORIGIN}/pricing"/>` }],
    ['lang', { lang: 'en-US' }],
    ['openGraph', { og: `<meta property="og:title" content="Pricing"/><meta property="og:url" content="${ORIGIN}/pricing"/>` }],
    ['twitter', { twitter: '<meta name="twitter:card" content="summary"/>' }],
    ['jsonLd', { jsonLd: { '@type': 'Organization', name: 'Kition One', logo: `${ORIGIN}/assets/logo-mark-AAAA1111.png` } }],
    ['jsonLd', { jsonLd: { '@type': 'Organization', name: 'Kition', logo: `${ORIGIN}/assets/logo-AAAA1111.png` } }],
    ['mainText', { body: '<p>Then <b>$120</b>per person per year.</p>' }],
    ['mainText', { body: '<p>Then <b>$120</b> per person per year.</p><p hidden>More</p>' }],
    ['links', { links: '<a href="/demo?kind=early-access">Book a demo</a><a href="https://kition.ai/">Kition</a>' }],
  ])('reports a page that differs in its %s', async (kind, change) => {
    const report = await compare(site(), site({ 'pricing/index.html': page(change) }))
    expect(report.differences.map((d) => [d.file, d.kind])).toEqual([['pricing/index.html', kind]])
    expect(formatReport(report)).toContain(`pricing/index.html: ${kind}: `)
  })

  it('reports a page whose H1 differs (and so the text of its <main>)', async () => {
    const report = await compare(site(), site({ 'pricing/index.html': page({ h1: 'Free for up to eight people' }) }))
    expect(report.differences.map((d) => [d.file, d.kind])).toEqual([['pricing/index.html', 'h1'], ['pricing/index.html', 'mainText']])
    const outside = page().replace('<main><h1>Free for up to 8 people</h1>', '<h1>Free for up to 8 people</h1><main>')
    const moved = await compare(site({ 'pricing/index.html': outside }), site({ 'pricing/index.html': outside.replace('<h1>Free for up to 8 people', '<h1>Free for 8') }))
    expect(moved.differences.map((d) => d.kind)).toEqual(['h1'])
  })

  it('reports a page whose <main> is gone', async () => {
    const noMain = page().replace('<main>', '<div>').replace('</main>', '</div>')
    const report = await compare(site(), site({ 'pricing/index.html': noMain }))
    expect(report.differences.map((d) => d.kind)).toEqual(['mainText'])
  })

  it('compares the 404 shell by address only, as its named exclusion says', async () => {
    const shell = '<!DOCTYPE html><html lang="en"><head><title>Page not found — Kition</title></head><body><main><h1>Page not found</h1></main></body></html>'
    expect((await compare(site(), site({ '__spa-fallback.html': shell }))).differences).toEqual([])
    const gone = await compare(site(), site({ '__spa-fallback.html': undefined }))
    expect(gone.differences.map((d) => [d.file, d.kind])).toEqual([['__spa-fallback.html', 'address']])
  })

  it('rewords nothing: a changed footnote is a difference in the page and in its Markdown copy', async () => {
    const footnote = (who) => `<p>Figures from ${who}, read in December.</p>`
    const home = (who) => page({ canonical: `${ORIGIN}/`, h1: 'Home', body: footnote(who) })
    const md = (who) => `# Home\n\nFigures from ${who}, read in December.\n`
    const before = site({ 'index.html': home('the first survey'), 'index.md': md('the first survey') })
    expect((await compare(before, site({ 'index.html': home('the first survey'), 'index.md': md('the first survey') }))).differences).toEqual([])
    const other = await compare(before, site({ 'index.html': home('the second survey'), 'index.md': md('the second survey') }))
    expect(other.differences.map((d) => [d.file, d.kind])).toEqual([['index.md', 'bytes'], ['index.html', 'mainText']])
    // In any other file too.
    const elsewhere = await compare(site({ 'pricing.md': md('the first survey') }), site({ 'pricing.md': md('the second survey') }))
    expect(elsewhere.differences.map((d) => [d.file, d.kind])).toEqual([['pricing.md', 'bytes']])
  })

  describe('owner-approved differences (one-top-navigation: the header\'s KHP item)', () => {
    const header = (khp, more = '') => page({ links: `<a href="/demo">Book a demo</a><a href="${khp}">KHP</a>`, body: `<p>Then <b>$120</b> per person per year.</p>${more}` })
    const before = site({ 'pricing/index.html': header('https://kition.ai/khp') })

    it('reads the header\'s KHP link moving from kition.ai/khp to kitharness.org as no difference, and names it in the report', async () => {
      const report = await compare(before, site({ 'pricing/index.html': header('https://kitharness.org/') }))
      expect(report.differences).toEqual([])
      expect(report.approvedPages).toEqual({ 'one-top-navigation': 1, 'showcase-in-kition-ai': 0, 'showcase-sitemap-in-kition-ai': 0, 'robots-index-follow': 0, 'og-image-size-and-alt': 0, 'no-hreflang-on-single-language-pages': 0, 'json-ld-one-graph': 0, 'visible-breadcrumbs': 0, 'favicon-ico': 0, 'sitemap-lastmod': 0, 'blog-restored': 0 })
      expect(formatReport(report)).toMatch(/11 owner-approved differences \(one-top-navigation, owner 2026-12-04: one top navigation for kition\.ai and the showcase: KHP https:\/\/kition\.ai\/khp -> https:\/\/kitharness\.org\/, on 1 pages; /)
    })

    it('still reports the KHP item opening anything else, or gone', async () => {
      const other = await compare(before, site({ 'pricing/index.html': header('https://kition.ai/protocol') }))
      expect(other.differences.map((d) => [d.file, d.kind, d.detail])).toEqual([
        ['pricing/index.html', 'links', 'only in the old page: ["https://kition.ai/khp"]; only in the new page: ["https://kition.ai/protocol"]'],
      ])
      const gone = await compare(before, site({ 'pricing/index.html': page() }))
      expect(gone.differences.map((d) => [d.file, d.kind])).toEqual([['pricing/index.html', 'links']])
    })

    it('covers the header only: the same move in <main>, or under another label, is a difference', async () => {
      const inMain = await compare(
        site({ 'pricing/index.html': header('https://kition.ai/khp', '<a href="https://kition.ai/khp">How KHP works</a>') }),
        site({ 'pricing/index.html': header('https://kitharness.org/', '<a href="https://kitharness.org/">How KHP works</a>') }),
      )
      expect(inMain.differences.map((d) => [d.file, d.kind, d.detail])).toEqual([
        ['pricing/index.html', 'links', 'only in the old page: ["https://kition.ai/khp"]; only in the new page: ["https://kitharness.org/"]'],
      ])
      const relabelled = await compare(before, site({ 'pricing/index.html': header('https://kitharness.org/').replace('>KHP<', '>Protocol<') }))
      expect(relabelled.differences.map((d) => [d.file, d.kind])).toEqual([['pricing/index.html', 'links']])
    })

    it('does not apply where the old header already had the new target (kition.ai)', async () => {
      const ai = site({ 'pricing/index.html': header('https://kitharness.org/') })
      const report = await compare(ai, site({ 'pricing/index.html': header('https://kitharness.org/') }))
      expect(report.differences).toEqual([])
      expect(report.approvedPages).toEqual({ 'one-top-navigation': 0, 'showcase-in-kition-ai': 0, 'showcase-sitemap-in-kition-ai': 0, 'robots-index-follow': 0, 'og-image-size-and-alt': 0, 'no-hreflang-on-single-language-pages': 0, 'json-ld-one-graph': 0, 'visible-breadcrumbs': 0, 'favicon-ico': 0, 'sitemap-lastmod': 0, 'blog-restored': 0 })
    })
  })

  describe('--files (the showcase: every file is an address)', () => {
    /** A showcase-like build: pages, a sample's own files beside its page, fonts, images and built code. */
    const showcase = (overrides = {}) => ({
      'index.html': page({ canonical: `${ORIGIN}/`, h1: 'Home' }),
      'doc/memo/index.html': page(),
      '404.html': page({ canonical: '', h1: 'Nothing here.' }),
      'doc/memo/thumb.png': 'PNG one',
      'doc/memo/showcase.yaml': 'steps: []\n',
      'doc/memo/memo.docx': 'DOCX one',
      'html/card/card.html': '<!doctype html><html><body><main><h1>Card</h1></main></body></html>',
      'fonts/inter.woff2': 'WOFF2',
      'assets/og.0dbfcc9f29.jpg': 'JPG',
      'sitemap.xml': `<urlset><url><loc>${ORIGIN}/</loc></url></urlset>\n`,
      'llms.txt': '# Kition Showcase\n',
      'assets/site.4c1d8c3c8d.css': 'body{}',
      ...overrides,
    })

    it('reports nothing for two builds that match, whatever their built JavaScript and CSS are called', async () => {
      const report = await compare(showcase(), showcase({ 'assets/site.4c1d8c3c8d.css': undefined, 'assets/showcase-Ab12.css': 'main{}', 'assets/page-Cd34.js': 'x()' }), { files: true })
      expect(report.differences).toEqual([])
      expect(report.addresses).toBe(11)
      expect(formatReport(report)).toMatch(/11 addresses \(every file but the built JavaScript and CSS\), 4 pages compared; 0 differences/)
    })

    it.each([
      ['doc/memo/thumb.png', 'PNG two'],
      ['doc/memo/memo.docx', 'DOCX two'],
      ['doc/memo/showcase.yaml', 'steps: [] \n'],
      ['fonts/inter.woff2', 'WOFF3'],
      ['assets/og.0dbfcc9f29.jpg', 'JPG!'],
    ])('compares %s by its sha256', async (file, bytes) => {
      const report = await compare(showcase(), showcase({ [file]: bytes }), { files: true })
      expect(report.differences.map((d) => [d.file, d.kind])).toEqual([[file, 'sha256']])
    })

    it('compares a sample\'s HTML document as a page and byte for byte', async () => {
      const report = await compare(showcase(), showcase({ 'html/card/card.html': '<!doctype html><html><body><main><h1>Card</h1> </main></body></html>' }), { files: true })
      expect(report.differences.map((d) => [d.file, d.kind])).toEqual([['html/card/card.html', 'sha256']])
    })

    it('reports a sample file or an image only one build has', async () => {
      const report = await compare(showcase(), showcase({ 'doc/memo/memo.docx': undefined, 'assets/og.1111111111.jpg': 'JPG' }), { files: true })
      expect(report.differences.map((d) => [d.file, d.kind])).toEqual([['doc/memo/memo.docx', 'address'], ['assets/og.1111111111.jpg', 'address']])
    })

    it('without --files, compares only pages, Markdown and the text files', async () => {
      const report = await compare(showcase(), showcase({ 'doc/memo/memo.docx': 'DOCX two' }))
      expect(report.differences).toEqual([])
    })
  })

  describe("kition.ai's build with its showcase (--skip, --mount; showcase-in-kition-ai, showcase-sitemap-in-kition-ai)", () => {
    const AI = 'https://kition.ai'
    const chrome = APPROVED_DIFFERENCES.find((d) => d.id === 'showcase-in-kition-ai').chrome
    const anchors = (hrefs) => hrefs.map((h) => `<a href="${h}">x</a>`).join('')
    /** A page with `outside` links in its header and footer and `inside` links in <main>. */
    const shell = (outside, inside = '<a href="/showcase/doc/memo">Memo</a>') =>
      `<!DOCTYPE html><html lang="en"><head><title>Memo</title><link rel="canonical" href="${AI}/showcase/doc/memo"/></head><body><header>${anchors(outside.slice(0, 2))}</header><main><h1>Memo</h1><p>A memo.</p>${inside}</main><footer>${anchors(outside.slice(2))}</footer></body></html>`
    const MEMO = `<url>\n    <loc>${AI}/showcase/doc/memo</loc>\n    <image:image><image:loc>${AI}/showcase/doc/memo/thumb.png</image:loc></image:image>\n  </url>`
    const KITION_CHROME = ['/', '/about', '/pricing', 'https://kition.ai/showcase', 'https://kitharness.org/']
    const newChrome = [...KITION_CHROME, ...chrome.plus]
    const oldShowcase = (overrides = {}) => ({
      'doc/memo/index.html': shell(chrome.old),
      'doc/memo.md': '# Memo\n',
      'doc/memo/thumb.png': 'PNG',
      'assets/icon.0b4cb901f7.svg': '<svg/>',
      'assets/icon-180.376bd8eb5c.png': 'PNG',
      'sitemap.xml': `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n  ${MEMO}\n</urlset>\n`,
      ...overrides,
    })
    const oldAi = (overrides = {}) => ({
      'about/index.html': page({ canonical: `${AI}/about`, links: anchors(KITION_CHROME) }),
      'about.md': '# About\n',
      'sitemap.xml': `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url>\n    <loc>${AI}/about</loc>\n  </url>\n</urlset>\n`,
      'robots.txt': 'User-agent: *\nAllow: /\n',
      ...overrides,
    })
    /** kition.ai's merged build: its own files, and the showcase's under showcase/ (no icons). */
    const merged = (showcaseOverrides = {}, aiOverrides = {}) => {
      const showcase = oldShowcase({ 'doc/memo/index.html': shell(newChrome), 'assets/icon.0b4cb901f7.svg': undefined, 'assets/icon-180.376bd8eb5c.png': undefined, ...showcaseOverrides })
      const files = { ...oldAi(), ...Object.fromEntries(Object.entries(showcase).map(([k, v]) => [`showcase/${k}`, v])) }
      files['sitemap.xml'] = files['sitemap.xml'].replace('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">').replace('\n</urlset>\n', `\n  ${MEMO}\n</urlset>\n`)
      return { ...files, ...aiOverrides }
    }

    it('--mount: the showcase pages with kition.ai\'s chrome, the icons gone, compare as the same', async () => {
      const report = await compare(oldShowcase(), merged(), { files: true, mount: 'showcase' })
      expect(report.differences).toEqual([])
      expect(report.approvedPages['showcase-in-kition-ai']).toBe(3)
    })

    it('--mount: still compares the links inside <main>, the text of <main>, and every other file', async () => {
      const inMain = await compare(oldShowcase(), merged({ 'doc/memo/index.html': shell(newChrome, '<a href="/showcase/doc/other">Memo</a>') }), { files: true, mount: 'showcase' })
      expect(inMain.differences.map((d) => [d.file, d.kind])).toEqual([['doc/memo/index.html', 'links']])
      const text = await compare(oldShowcase(), merged({ 'doc/memo/index.html': shell(newChrome).replace('A memo.', 'A note.') }), { files: true, mount: 'showcase' })
      expect(text.differences.map((d) => [d.file, d.kind])).toEqual([['doc/memo/index.html', 'mainText']])
      const thumb = await compare(oldShowcase(), merged({ 'doc/memo/thumb.png': 'PNG2' }), { files: true, mount: 'showcase' })
      expect(thumb.differences.map((d) => [d.file, d.kind])).toEqual([['doc/memo/thumb.png', 'sha256']])
      const yaml = await compare(oldShowcase(), merged({ 'doc/memo.md': undefined }), { files: true, mount: 'showcase' })
      expect(yaml.differences.map((d) => [d.file, d.kind])).toEqual([['doc/memo.md', 'address']])
    })

    it('--mount: chrome that is not exactly the shared one is still a difference', async () => {
      const extra = await compare(oldShowcase(), merged({ 'doc/memo/index.html': shell([...newChrome, 'https://example.com/']) }), { files: true, mount: 'showcase' })
      expect(extra.differences.map((d) => [d.file, d.kind])).toEqual([['doc/memo/index.html', 'links']])
      expect(extra.approvedPages['showcase-in-kition-ai']).toBe(2)
      const oldOther = await compare(oldShowcase({ 'doc/memo/index.html': shell([...chrome.old, 'https://example.com/']) }), merged(), { files: true, mount: 'showcase' })
      expect(oldOther.differences.map((d) => [d.file, d.kind])).toEqual([['doc/memo/index.html', 'links']])
    })

    it('--mount: only the two named icons may be gone', async () => {
      const report = await compare(oldShowcase({ 'assets/icon.1111111111.svg': '<svg/>' }), merged(), { files: true, mount: 'showcase' })
      expect(report.differences.map((d) => [d.file, d.kind])).toEqual([['assets/icon.1111111111.svg', 'address']])
    })

    it("--skip: kition.ai's pages against its earlier build, its sitemap taking in the showcase's entries", async () => {
      const report = await compare(oldAi(), merged(), { skip: 'showcase' })
      expect(report.differences).toEqual([])
      expect(report.approvedPages['showcase-sitemap-in-kition-ai']).toBe(1)
      expect(report.addresses).toBe(4)
    })

    it('--skip: any other change to the sitemap is a difference', async () => {
      const files = merged()
      const report = await compare(oldAi(), { ...files, 'sitemap.xml': files['sitemap.xml'].replace(`${AI}/about`, `${AI}/about-us`) }, { skip: 'showcase' })
      expect(report.differences.map((d) => [d.file, d.kind])).toEqual([['sitemap.xml', 'bytes']])
    })
  })
})

describe('the SEO standard (owner 2026-12-04): head tags, breadcrumbs and sitemap lastmod', () => {
  const ORG = { '@type': 'Organization', name: 'Kition', url: ORIGIN, logo: `${ORIGIN}/assets/logo-mark-AAAA1111.png` }
  const crumbsLd = { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Kition', item: `${ORIGIN}/` }, { '@type': 'ListItem', position: 2, name: 'Pricing', item: `${ORIGIN}/pricing` }] }
  const article = { '@context': 'https://schema.org', '@type': 'Article', headline: 'Pricing', publisher: { '@type': 'Organization', name: 'Kition', logo: { '@type': 'ImageObject', url: `${ORIGIN}/assets/logo-mark-AAAA1111.png` } } }
  const og = `<meta property="og:title" content="Pricing — Kition"/><meta property="og:url" content="${ORIGIN}/pricing"/><meta property="og:image" content="${ORIGIN}/og/one-pricing.png"/>`
  const tw = `<meta name="twitter:card" content="summary_large_image"/><meta name="twitter:image" content="${ORIGIN}/og/one-pricing.png"/>`
  const oldPricing = (o = {}) => page({ og, twitter: tw, jsonLd: article, script: `<script type="application/ld+json">${JSON.stringify(crumbsLd)}</script>`, ...o })
  const graph = (nodes) => ({ '@context': 'https://schema.org', '@graph': nodes })
  // The old page's scripts in order: the breadcrumb (`script`), then the article (`jsonLd`).
  const newGraph = graph([
    { '@type': 'BreadcrumbList', itemListElement: crumbsLd.itemListElement },
    { '@type': 'Article', headline: 'Pricing', publisher: { '@id': `${ORIGIN}/#organization` } },
  ])
  const newPricing = (o = {}) => page({
    robots: `<meta name="robots" content="${ROBOTS_INDEX}"/>`,
    hreflang: '',
    og: `${og}<meta property="og:image:width" content="1200"/><meta property="og:image:height" content="630"/><meta property="og:image:alt" content="Kition One: free for up to 8 people"/>`,
    twitter: `${tw}<meta name="twitter:image:alt" content="Kition One: free for up to 8 people"/>`,
    jsonLd: newGraph,
    script: '',
    ...o,
  })
  const homeOld = page({ canonical: `${ORIGIN}/`, h1: 'Home', jsonLd: ORG, hreflang: `<link rel="alternate" hreflang="en" href="${ORIGIN}/"/><link rel="alternate" hreflang="x-default" href="${ORIGIN}/"/>` })
  const homeNew = page({ canonical: `${ORIGIN}/`, h1: 'Home', robots: `<meta name="robots" content="${ROBOTS_INDEX}"/>`, hreflang: '', jsonLd: graph([{ '@type': 'Organization', '@id': `${ORIGIN}/#organization`, name: 'Kition', url: ORIGIN, logo: `${ORIGIN}/assets/logo-mark-BBBB2222.png` }]) })

  it('reads robots, og:image size and alt, no hreflang on one language and one JSON-LD @graph as no difference, and counts each', async () => {
    const report = await compare(site({ 'index.html': homeOld, 'pricing/index.html': oldPricing() }), site({ 'index.html': homeNew, 'pricing/index.html': newPricing() }))
    expect(report.differences).toEqual([])
    expect(report.approvedPages['robots-index-follow']).toBe(2)
    expect(report.approvedPages['og-image-size-and-alt']).toBe(1)
    expect(report.approvedPages['no-hreflang-on-single-language-pages']).toBe(2)
    expect(report.approvedPages['json-ld-one-graph']).toBe(2)
    expect(formatReport(report)).toMatch(/json-ld-one-graph, owner 2026-12-04: SEO standard: head tags: .* on 2 pages/)
  })

  it('still reports each head fact that changed in any other way', async () => {
    const old = site({ 'index.html': homeOld, 'pricing/index.html': oldPricing() })
    const kinds = async (o) => (await compare(old, site({ 'index.html': homeNew, 'pricing/index.html': newPricing(o) }))).differences.map((d) => `${d.file} ${d.kind}`)
    expect(await kinds({ robots: '<meta name="robots" content="index, follow"/>' })).toEqual(['pricing/index.html robots'])
    expect(await kinds({ twitter: tw })).toEqual(['pricing/index.html openGraph'])
    expect(await kinds({ og: `${og}<meta property="og:image:width" content="1200"/><meta property="og:image:height" content="630"/>` })).toEqual(['pricing/index.html openGraph', 'pricing/index.html twitter'])
    expect(await kinds({ jsonLd: graph([newGraph['@graph'][0], { '@type': 'Article', headline: 'Pricing!', publisher: { '@id': `${ORIGIN}/#organization` } }]) })).toEqual(['pricing/index.html jsonLd'])
    expect(await kinds({ jsonLd: graph([newGraph['@graph'][1]]) })).toEqual(['pricing/index.html jsonLd'])
    expect(await kinds({ jsonLd: graph([...newGraph['@graph']].reverse()) })).toEqual(['pricing/index.html jsonLd'])
    expect(await kinds({ script: `<script type="application/ld+json">${JSON.stringify(crumbsLd)}</script>`, jsonLd: graph(newGraph['@graph']) })).toEqual(['pricing/index.html jsonLd'])
    // A translated page keeps its hreflang set.
    const zh = `<link rel="alternate" hreflang="en" href="${ORIGIN}/pricing"/><link rel="alternate" hreflang="zh-CN" href="${ORIGIN}/zh-CN/pricing"/>`
    const translated = await compare(site({ 'index.html': homeOld, 'pricing/index.html': oldPricing({ hreflang: zh }) }), site({ 'index.html': homeNew, 'pricing/index.html': newPricing() }))
    expect(translated.differences.map((d) => d.kind)).toEqual(['hreflang'])
  })

  it('covers: a reference reads as the entity it names; another value is not covered', () => {
    const index = new Map([[`${ORIGIN}/#organization`, { '@type': 'Organization', '@id': `${ORIGIN}/#organization`, name: 'Kition', url: ORIGIN, logo: 'L' }]])
    expect(covers({ '@type': 'Organization', name: 'Kition', url: ORIGIN }, { '@id': `${ORIGIN}/#organization` }, index)).toBe(true)
    expect(covers({ '@type': 'Organization', name: 'Kition', logo: { '@type': 'ImageObject', url: 'L' } }, { '@id': `${ORIGIN}/#organization` }, index)).toBe(true)
    expect(covers({ '@type': 'Organization', name: 'Kition Team' }, { '@id': `${ORIGIN}/#organization` }, index)).toBe(false)
    expect(covers({ a: 1 }, { a: 1, b: 2 }, index)).toBe(false)
    expect(covers({ a: 1 }, { a: 1, '@id': 'x' }, index)).toBe(true)
  })

  it('reads a visible breadcrumb trail equal to the BreadcrumbList as no difference; any other trail is one', async () => {
    const trail = (last = 'Pricing', home = '/') => `<nav aria-label="Breadcrumb" data-breadcrumbs><ol><li><a href="${home}">Kition</a></li><li><span aria-hidden="true">/</span><span aria-current="page">${last}</span></li></ol></nav>`
    const old = site({ 'index.html': homeOld, 'pricing/index.html': oldPricing() })
    const ok = await compare(old, site({ 'index.html': homeNew, 'pricing/index.html': newPricing({ body: `${trail()}<p>Then <b>$120</b> per person per year.</p>` }) }))
    expect(ok.differences).toEqual([])
    expect(ok.approvedPages['visible-breadcrumbs']).toBe(1)
    const wrong = await compare(old, site({ 'index.html': homeNew, 'pricing/index.html': newPricing({ body: `${trail('Prices')}<p>Then <b>$120</b> per person per year.</p>` }) }))
    expect(wrong.differences.map((d) => d.kind)).toEqual(['mainText', 'links'])
    const elsewhere = await compare(old, site({ 'index.html': homeNew, 'pricing/index.html': newPricing({ body: `${trail('Pricing', '/about')}<p>Then <b>$120</b> per person per year.</p>` }) }))
    expect(elsewhere.differences.map((d) => d.kind)).toEqual(['mainText', 'links'])
  })

  it('sitemap.xml may add a lastmod date to an entry; nothing else', () => {
    const old = `<urlset>\n  <url>\n    <loc>${ORIGIN}/</loc>\n  </url>\n  <url>\n    <loc>${ORIGIN}/pricing</loc>\n    <lastmod>2026-01-01</lastmod>\n  </url>\n</urlset>\n`
    const added = old.replace(`<loc>${ORIGIN}/</loc>\n`, `<loc>${ORIGIN}/</loc>\n    <lastmod>2026-09-02</lastmod>\n`)
    expect(lastmodAdded(old, added)).toBe(1)
    expect(lastmodAdded(old, old.replace('2026-01-01', '2026-02-02'))).toBeNull()
    expect(lastmodAdded(old, added.replace('2026-09-02', '2026-12-04T10:00:00Z'))).toBeNull()
    expect(lastmodAdded(old, added.replace('/pricing', '/prices'))).toBeNull()
  })

  it('/favicon.ico may be only in the new build; another new file is still a difference', async () => {
    const report = await compare(site(), site({ 'favicon.ico': 'ico', 'favicon2.ico': 'ico' }), { files: true })
    expect(report.differences.map((d) => d.file)).toEqual(['favicon2.ico'])
    expect(report.approvedPages['favicon-ico']).toBe(1)
  })

  it('names every approval with the owner and the date', () => {
    for (const d of APPROVED_DIFFERENCES) expect(d.approved, d.id).toMatch(/^owner 2026-12-04: /)
  })
})

describe('blog-restored (owner 2026-12-04: the Blog is restored)', () => {
  const AI = 'https://kition.ai'
  const head = (path, title, robots = '') => `<title>${title}</title><meta name="description" content="d"/><link rel="canonical" href="${AI}${path}"/>${robots}`
  const footer = (blog) => `<footer><ul><li><a href="/docs">Docs</a></li>${blog ? '<li><a href="/blog">Blog</a></li>' : ''}</ul></footer>`
  const sidebar = (blog) => `<nav aria-label="Docs navigation"><a href="/docs">Docs home</a><ul><li><p>Get started</p><ul><li><a href="/docs/install">Install</a></li></ul></li>${blog
    ? '<li><p>Blog</p><ul><li><a href="/blog">Kition Blog</a></li></ul></li>'
    : '<li><p>Articles</p><ul><li><a href="/docs/articles/tour">A tour</a></li></ul></li>'}</ul></nav>`
  const html = (path, title, main, blog, robots = '') => `<!DOCTYPE html><html lang="en"><head>${head(path, title, robots)}</head><body><main>${main}</main>${footer(blog)}</body></html>`
  const post = (path, blog) => html(path, 'A tour — Kition', `<article><h1>A tour</h1><p>${blog ? 'Kition Blog' : 'Articles'}</p><section id="section-0"><h2>One</h2><p>Text.</p></section></article>`, blog)
  const old = {
    'index.html': html('/', 'Kition', '<h1>Home</h1><a href="/docs/articles/tour">Tour</a>', false),
    'docs/index.html': html('/docs', 'Docs — Kition', `${sidebar(false)}<h1>Docs</h1><section id="articles"><h2>Articles</h2><a href="/docs/articles/tour">A tour</a></section>`, false),
    'docs/articles/tour/index.html': post('/docs/articles/tour', false),
    'docs/articles/tour.md': '---\ntitle: "A tour — Kition"\ndescription: "d"\ncanonical: "https://kition.ai/docs/articles/tour"\n---\n\nA tour\n',
    'index.md': '# Home\n\n[Tour](https://kition.ai/docs/articles/tour)\n',
    'llms.txt': '# Kition\n\n- [Articles](https://kition.ai/docs.md#articles)\n',
    'sitemap.xml': `<urlset>\n  <url>\n    <loc>${AI}/</loc>\n  </url>\n  <url>\n    <loc>${AI}/docs</loc>\n  </url>\n  <url>\n    <loc>${AI}/docs/articles/tour</loc>\n  </url>\n</urlset>\n`,
  }
  const fresh = {
    'index.html': html('/', 'Kition', '<h1>Home</h1><a href="/blog/tour">Tour</a>', true),
    'docs/index.html': html('/docs', 'Docs — Kition', `${sidebar(true)}<h1>Docs</h1><section id="articles"><h2>Articles</h2><p>On the <a href="/blog">Kition Blog</a>.</p></section>`, true),
    'blog/tour/index.html': post('/blog/tour', true),
    'blog/tour.md': '---\ntitle: "A tour — Kition"\ndescription: "d"\ncanonical: "https://kition.ai/blog/tour"\n---\n\nA tour\n',
    'blog/index.html': html('/blog', 'Kition Blog', '<h1>Kition Blog</h1><a href="/blog/tour">A tour</a>', true),
    'blog.md': '# Kition Blog\n',
    'index.md': '# Home\n\n[Tour](https://kition.ai/blog/tour)\n',
    'llms.txt': '# Kition\n\n- [Blog](https://kition.ai/blog.md)\n',
    'sitemap.xml': `<urlset>\n  <url>\n    <loc>${AI}/</loc>\n  </url>\n  <url>\n    <loc>${AI}/blog</loc>\n  </url>\n  <url>\n    <loc>${AI}/blog/tour</loc>\n  </url>\n  <url>\n    <loc>${AI}/docs</loc>\n  </url>\n</urlset>\n`,
  }

  it('reads the move to the Blog as no difference and counts it', async () => {
    const report = await compare(old, fresh)
    expect(report.differences).toEqual([])
    expect(report.approvedPages['blog-restored']).toBeGreaterThanOrEqual(8)
  })

  it('still reports an article whose text changed, a sitemap with another page, and a footer link that is not the Blog', async () => {
    const changed = await compare(old, { ...fresh, 'blog/tour/index.html': fresh['blog/tour/index.html'].replace('Text.', 'Other text.') })
    expect(changed.differences.map((d) => `${d.file} ${d.kind}`)).toEqual(['blog/tour/index.html moved sections'])
    const extra = await compare(old, { ...fresh, 'sitemap.xml': fresh['sitemap.xml'].replace(`${AI}/docs<`, `${AI}/docs/extra<`) })
    expect(extra.differences.map((d) => `${d.file} ${d.kind}`)).toEqual(['sitemap.xml bytes'])
    const other = await compare(old, { ...fresh, 'index.html': fresh['index.html'].replace('<li><a href="/blog">Blog</a></li>', '<li><a href="/news">News</a></li>') })
    expect(other.differences.map((d) => `${d.file} ${d.kind}`)).toEqual(['index.html links'])
    const gone = await compare(old, { ...fresh, 'blog/tour.md': undefined })
    expect(gone.differences.map((d) => `${d.file} ${d.kind}`)).toEqual(['docs/articles/tour.md address'])
  })
})
