#!/usr/bin/env node
/**
 * Makes the share images (Open Graph cards, 1200×630 PNG) the three sites commit: kition.ai's
 * default card and its cards for /download, /blog, /khp, /pricing, the blueprint, the showcase's
 * home and each kit's samples there (JPEGs); developer.kition.ai's and one.kition.ai's cards. The words and numbers come from the
 * repository's content (the kits, the agent-command claim, the release, the pages' headlines), the
 * kits' pictures from the kition-showcase checkout kition.ai's build reads (each kit's home-stage
 * sample's thumbnail), the design from packages/seo/src/og-cards.mjs. It records every card's
 * inputs in packages/seo/src/og-images.json; tools/og-images.test.mjs fails when they no longer
 * match the content, and the build audit checks each card's headline against its pages.
 *
 *   node tools/og-images.mjs [--showcase <checkout>] [--only <file>] [--check]
 *
 * --showcase  the checkout (default: $KITION_SHOWCASE_DIR, else ../kition-showcase)
 * --only      make only the cards whose file ends with this (the others' inputs are kept)
 * --check     write nothing; exit 1 when a card's recorded inputs differ from the content's
 *
 * Cards a build makes (a Blog post's, a showcase sample's) are packages/seo/src/og-build.mjs.
 */
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
/** The record of every committed card: its file, its pages, its alt text and its inputs. */
export const RECORD = 'packages/seo/src/og-images.json'

/** The kition-showcase checkout: --showcase, else $KITION_SHOWCASE_DIR, else ../kition-showcase. */
export const showcaseDir = (arg) => resolve(ROOT, arg ?? process.env.KITION_SHOWCASE_DIR ?? '../kition-showcase')

/**
 * The content the cards are made from. `load(path)` imports a module of the repository by its path
 * from the root (TypeScript too: the generator loads through Vite, the test through Vitest).
 */
export async function loadOgData(load, { showcase = showcaseDir() } = {}) {
  const [{ KITS }, { COMMAND_KITS }, { LIVE_KITS }, { shownOneModules }, { BLOG }, { KHP_CAPS }, { BLUEPRINT_PAGES }, release, { APP_NAMES }] = await Promise.all([
    load('content/kits/kits.ts'),
    load('content/kits/dev-commands.ts'),
    load('content/kits/kits-origin.ts'),
    load('content/pages/one/one-modules.ts'),
    load('content/pages/blog.ts'),
    load('content/pages/khp.ts'),
    load('content/blueprint/blueprint.ts'),
    load('content/site/desktop-installers.mjs'),
    load('packages/seo/src/head.mjs'),
  ])
  const name = (id) => COMMAND_KITS.find((k) => k.kit === id)?.name ?? id
  const kits = KITS.map((k) => ({ id: k.id, name: name(k.id), color: k.color }))

  // Each kit's picture: the thumbnail of the sample its home stage shows (the showcase's hero).
  const { loadShowcase } = await import(pathToFileURL(join(ROOT, 'sites/kition.ai/src/lib/showcase/showcase-data.mjs')).href)
  const data = await loadShowcase({ dir: showcase, siteDir: join(ROOT, 'sites/kition.ai') })
  const byPath = new Map(data.samples.map((s) => [s.path, s]))
  const heroes = Object.fromEntries(data.kits.map((k) => {
    const s = byPath.get(k.hero.path)
    return [k.id, { id: `${s.kit}/${s.slug}`, file: join(s.raw.dir, 'thumb.png') }]
  }))
  const sampleFile = (kit, slug) => {
    const s = data.samples.find((x) => x.kit === kit && x.slug === slug)
    if (!s) throw new Error(`no showcase sample ${kit}/${slug}`)
    return { id: `${kit}/${slug}`, file: join(s.raw.dir, 'thumb.png') }
  }
  const blueprint = BLUEPRINT_PAGES.find((p) => p.slug === '').copy.en
  return {
    kits,
    heroes,
    words: Object.fromEntries(data.kits.map((k) => [k.id, k.word])),
    samples: data.totals.samples,
    live: Object.values(LIVE_KITS).map((k) => ({ kit: k.sample.kit, name: k.name, sample: sampleFile(k.sample.kit, k.sample.slug) })),
    release: { installers: release.DESKTOP_INSTALLERS.map((i) => i.system) },
    one: shownOneModules().map((m) => ({ slug: m.slug, name: m.name, line: m.line, lede: m.lede, color: KITS.find((k) => k.id === m.colorKit)?.color ?? '#8b7cf0' })),
    blog: { title: BLOG.title, intro: BLOG.intro },
    khp: KHP_CAPS.map(([cap, text]) => ({ cap, text })),
    blueprint: { title: blueprint.title, summary: blueprint.summary, principles: blueprint.body.map((s) => s.heading).filter((h) => /^\d+\. /.test(h ?? '')) },
    names: APP_NAMES,
  }
}

/**
 * Every committed card. `file` is from the root; `url` is its path on its site; `pages` the pages
 * that use it; `h1` the H1 its pages show (the audit compares), `alt` what the image shows; `inputs`
 * everything it is made from (the pictures by sample id); `card` the design's input (og-cards.mjs).
 */
export function ogCards(d) {
  // A kit with no sample yet (content/kits/next-release.mjs) says so in its tile.
  const tiles = (kits) => kits.map((k) => ({ name: k.name, color: k.color, ...(d.heroes[k.id] ? { sample: d.heroes[k.id] } : { text: 'Soon' }) }))
  const strip = d.kits.map((k) => k.color)
  const kitNames = d.kits.map((k) => [k.name, k.color])
  const n = d.kits.length
  const facts = ['**MCP** tools to inspect, edit and check files', 'With a window or headless', '**Free** for macOS, Windows and Linux  ·  kition.ai']
  const cards = [
    {
      site: 'ai', file: 'packages/seo/assets/public/og/default.png', url: '/og/default.png',
      pages: ['/', 'every kition.ai page without a card of its own'], h1: { '/': 'The open pro suite for AI.' },
      alt: `Kition: the open pro suite for AI. ${n} professional editors, with pictures the kits made`,
      card: { headline: 'The open pro suite for **AI.**', size: 'xl', sub: `${n} professional editors, one for each kind of file.`, facts, visual: { type: 'grid', tiles: tiles(d.kits) } },
    },
    {
      site: 'ai', file: 'sites/kition.ai/public/og/download.png', url: '/og/download.png',
      pages: ['/download'], h1: { '/download': 'Download Kition Desktop' },
      alt: `Download Kition Desktop: ${d.release.installers.join('; ')}`,
      card: { eyebrow: `kition.ai/download`, headline: 'Download Kition **Desktop**', size: 'xl', sub: `The open pro suite for AI: ${n} professional kits and an agent in one free desktop app, for macOS, Windows and Linux.`, facts: ['The latest release  ·  **free**'], visual: { type: 'platforms', version: 'KITION DESKTOP', items: d.release.installers } },
    },
    {
      site: 'ai', file: 'sites/kition.ai/public/og/blog.png', url: '/og/blog.png',
      pages: ['/blog', '/blog/<n>', '/blog/type/<type>'], h1: { '/blog': d.blog.title },
      alt: `${d.blog.title}: field guides, troubleshooting checklists and tours of Kition Desktop`,
      card: { eyebrow: 'kition.ai/blog', headline: d.blog.title.replace(/^Kition /, 'Kition **') + '**', size: 'xl', sub: d.blog.intro.split('. ')[0] + '.', strip },
    },
    {
      site: 'ai', file: 'sites/kition.ai/public/og/khp.png', url: '/og/khp.png',
      pages: ['/khp'], h1: { '/khp': 'Kit Harness Protocol' },
      alt: `KHP, the Kit Harness Protocol: ${d.khp.map((c) => c.cap).join(', ')}`,
      card: { eyebrow: 'KHP', headline: 'Kit Harness **Protocol**', size: 'xl', sub: 'The open protocol for AI to use professional software.', facts: ['Every kit is an **MCP server** that follows KHP'], visual: { type: 'list', items: d.khp.map((c, i) => ({ label: String(i + 1).padStart(2, '0'), text: c.cap })) } },
    },
    {
      site: 'ai', file: 'sites/kition.ai/public/og/pricing.png', url: '/og/pricing.png',
      pages: ['/pricing'], h1: { '/pricing': 'The desktop app is free. Rent compute when you need it.' },
      alt: 'Kition pricing: the desktop app is free; rent compute when you need it',
      card: { eyebrow: 'kition.ai/pricing', headline: 'The desktop app is **free.** Rent compute when you need it.', size: 'l', sub: 'Every kit runs in Kition Desktop, which is free. For hosted AI, you rent compute by the month.', strip },
    },
    {
      site: 'ai', file: 'sites/kition.ai/public/og/blueprint.png', url: '/og/blueprint.png',
      pages: ['/blueprint', '/blueprint/<page>', '/zh-CN/blueprint and its pages'], h1: { '/blueprint': d.blueprint.title },
      alt: `The Kition blueprint: ${d.blueprint.summary}`,
      card: { eyebrow: 'Kition blueprint', headline: `A new **paradigm**`, size: 'xl', sub: d.blueprint.summary, visual: { type: 'list', items: d.blueprint.principles.map((h) => ({ label: h.split('. ')[0].padStart(2, '0'), text: h.split('. ').slice(1).join('. ') })) } },
    },
    {
      site: 'ai', file: 'sites/kition.ai/src/assets/showcase/og/og.jpg', url: '/showcase/assets/og.<hash>.jpg',
      pages: ['/showcase', 'kit pages without a card of their own'], h1: null,
      alt: `Kition Showcase: ${d.samples} sample documents built by the kits' own commands, with one of each kit that has samples`,
      card: { site: 'Showcase', eyebrow: 'kition.ai/showcase', headline: `${d.samples} sample documents built by the kits' own **commands.**`, size: 'l', sub: "Explore the build steps, download the files and watch selected samples play back.", visual: { type: 'grid', tiles: tiles(d.kits) } },
    },
    // A kit's card on the showcase, for each kit that has samples.
    ...d.kits.filter((k) => d.words[k.id]).map((k) => ({
      site: 'ai', file: `sites/kition.ai/src/assets/showcase/og/${k.id}.jpg`, url: `/showcase/assets/${k.id}.<hash>.jpg`,
      pages: [`/showcase/${k.id}`], h1: null,
      alt: `${k.name} samples in the Kition Showcase`,
      card: { headline: `${d.words[k.id]} built by commands.`, kit: { ...k, word: d.words[k.id] }, kits: d.kits.map(({ id, color }) => ({ id, color })) },
    })),
    {
      site: 'dev', file: 'sites/developer.kition.ai/public/og/dev-home.png', url: '/og/dev-home.png',
      pages: ['/', '/embed', '/viewer', '/url', '/headless', '/agents', '/kiv', '/collaboration'], h1: { '/': 'Real editors in your app. The same files for your AI agents.' },
      alt: 'Kition SDK: real editors in your app, the same files for your AI agents',
      card: { site: 'for Developers', eyebrow: 'Kition SDK', headline: 'Real editors in your app. The same files for your **AI agents.**', size: 'm', sub: 'Embed a kit’s editor in your page with one npm package or by a signed iframe link, script the same files in Node or headless, and let agents edit them over MCP: one engine per kit, free, no key.', facts: ['npm i **@kition/sdk**'], visual: { type: 'grid', tiles: tiles(d.kits) } },
    },
    {
      site: 'dev', file: 'sites/developer.kition.ai/public/og/dev-docs.png', url: '/og/dev-docs.png',
      pages: ['/docs and every guide', '/docs/kits and the command reference', '/skills and every skill'], h1: { '/docs': 'Kition SDK developer docs' },
      alt: 'Kition SDK developer docs: embed, script, headless, agents and co-editing',
      card: { site: 'for Developers', eyebrow: 'developer.kition.ai/docs', headline: 'Kition SDK developer **docs**', size: 'xl', sub: 'The Kition SDK puts real editors for docx, xlsx, pptx, PDF, PSD and more in your product: embed them, script them, run them headless, or hand them to an AI agent.', strip },
    },
    {
      site: 'dev', file: 'sites/developer.kition.ai/public/og/dev-playground.png', url: '/og/dev-playground.png',
      pages: ['/playground'], h1: { '/playground': 'The real editors, live' },
      alt: `Kition SDK playground: the real editors, live: ${d.live.map((k) => k.name).join(', ')}`,
      card: { site: 'for Developers', eyebrow: 'developer.kition.ai/playground', headline: 'The real editors, **live**', size: 'xl', sub: 'Pick a kit, open a sample or your own file, edit it and download the result.', visual: { type: 'grid', columns: 2, tiles: [...d.live.map((k) => ({ name: k.name, color: d.kits.find((x) => x.id === k.kit).color, sample: k.sample })), { name: 'Open your own file', color: '#8a76ff', text: 'Up to 20 MB · stays in your browser' }] } },
    },
    {
      site: 'dev', file: 'sites/developer.kition.ai/public/og/dev-pricing.png', url: '/og/dev-pricing.png',
      pages: ['/pricing'], h1: { '/pricing': 'Kits are free.' },
      alt: 'Kition SDK pricing: kits are free, with no key',
      card: { site: 'for Developers', eyebrow: 'developer.kition.ai/pricing', headline: 'Kits are **free.**', size: 'xl', sub: 'Every use of the Kition SDK is free, in development and in production, and needs no key.', facts: ['Real-time co-editing is part of **Kition One**'], strip },
    },
    {
      site: 'one', file: 'sites/one.kition.ai/public/og/one-home.png', url: '/og/one-home.png',
      pages: ['/', '/demo', '/partners'], h1: { '/': 'The team workspace you own' },
      alt: 'Kition One: the team workspace you own, free for up to 10 concurrent connections',
      card: { site: 'One', eyebrow: 'one.kition.ai', headline: 'The team workspace **you own**', size: 'xl', sub: `${d.one.some((m) => m.slug === 'ai') ? 'Docs, Wiki, Inbox and AI' : 'Docs, Wiki and Inbox'} in one workspace on your own servers.`, facts: ['**Free** for up to 10 concurrent connections'], strip },
    },
    ...d.one.map((m) => ({
      site: 'one', file: `sites/one.kition.ai/public/og/one-product-${m.slug}.png`, url: `/og/one-product-${m.slug}.png`,
      pages: [`/product/${m.slug}`], h1: { [`/product/${m.slug}`]: m.line },
      alt: `Kition One ${m.name}: ${m.line}`,
      card: { site: 'One', eyebrow: `Kition One · ${m.name}`, eyebrowColor: m.color, headline: m.line, size: 'xl', sub: m.lede, strip: [m.color] },
    })),
    {
      site: 'one', file: 'sites/one.kition.ai/public/og/one-security.png', url: '/og/one-security.png',
      pages: ['/security', '/self-hosting'], h1: { '/security': 'Store your files on your servers' },
      alt: 'Kition One security: store your files on your servers',
      card: { site: 'One', eyebrow: 'one.kition.ai/security', headline: 'Store your files on **your servers**', size: 'xl', sub: 'See where Kition One stores files and how you control access.', strip },
    },
    {
      site: 'one', file: 'sites/one.kition.ai/public/og/one-pricing.png', url: '/og/one-pricing.png',
      pages: ['/pricing'], h1: { '/pricing': 'Free for up to 10 concurrent connections' },
      alt: 'Kition One pricing: free for up to 10 concurrent connections',
      card: { site: 'One', eyebrow: 'one.kition.ai/pricing', headline: 'Free for up to **10 concurrent connections**', size: 'xl', sub: 'Each additional connection costs $240 per year. All plans include every feature and unlimited accounts.', strip },
    },
  ]
  return cards.map((c) => ({ ...c, inputs: { design: null, card: withSampleIds(c.card), kits: kitNames } }))
}

// The card's input as recorded: its pictures by sample id, not by file.
const withSampleIds = (card) => JSON.parse(JSON.stringify(card, (key, value) => (key === 'sample' ? value?.id ?? null : value)))

/** A card's inputs, with the design's version, as recorded in og-images.json. */
export function recordOf(cards, design) {
  return Object.fromEntries(cards.map((c) => [c.file, { site: c.site, url: c.url, pages: c.pages, h1: c.h1, sub: c.h1 ? c.card.sub ?? null : null, alt: c.alt, inputs: { ...c.inputs, design } }]))
}

const sha = (s) => createHash('sha256').update(s).digest('hex').slice(0, 16)

async function main(argv) {
  const arg = (name) => (argv.includes(name) ? argv[argv.indexOf(name) + 1] : undefined)
  const check = argv.includes('--check')
  const only = arg('--only')
  const showcase = showcaseDir(arg('--showcase'))
  if (!existsSync(showcase)) throw new Error(`no kition-showcase checkout at ${showcase}: clone it beside this repository or pass --showcase`)

  const { createViteServer } = await import('vitest/node')
  const server = await createViteServer({ root: ROOT, configFile: false, logLevel: 'error', server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } })
  let data
  try {
    data = await loadOgData((path) => server.ssrLoadModule(`/${path}`), { showcase })
  } finally {
    await server.close()
  }
  const { OG_DESIGN, cardAssets, cardHtml } = await import('../packages/seo/src/og-cards.mjs')
  const cards = ogCards(data)
  const record = recordOf(cards, OG_DESIGN)
  const recorded = existsSync(join(ROOT, RECORD)) ? JSON.parse(readFileSync(join(ROOT, RECORD), 'utf8')) : {}
  if (check) {
    const stale = Object.keys({ ...record, ...recorded }).filter((f) => JSON.stringify(record[f]) !== JSON.stringify(recorded[f]))
    if (stale.length) {
      console.error(`share images out of date (run node tools/og-images.mjs): ${stale.join(', ')}`)
      process.exit(1)
    }
    console.log(`${cards.length} share images up to date`)
    return
  }

  const { createRenderer } = await import('../packages/seo/src/og-render.mjs')
  const { createRequire } = await import('node:module')
  const sharp = createRequire(join(ROOT, 'packages/seo/package.json'))('sharp')
  const assets = cardAssets(ROOT)
  const renderer = await createRenderer()
  const out = only ? { ...recorded } : {}
  try {
    await Promise.all(cards.map(async (c) => {
      if (only && !c.file.endsWith(only)) return
      const card = JSON.parse(JSON.stringify(c.card, (key, value) => (key === 'sample' ? undefined : value)))
      if (card.visual?.tiles) card.visual.tiles = c.card.visual.tiles.map((t) => ({ name: t.name, color: t.color, text: t.text, picture: t.sample ? readFileSync(t.sample.file) : undefined }))
      // The showcase's home card stays a JPEG, the format of its kits' cards (src/assets/showcase/og).
      const jpeg = c.file.endsWith('.jpg')
      const shot = await renderer.render(cardHtml(card, assets), jpeg ? 'jpeg' : 'png')
      // A palette of 256 colours keeps a card with pictures near 80 KB instead of 600 KB.
      const small = jpeg ? shot : await sharp(shot).png({ palette: true, quality: 92, effort: 10, compressionLevel: 9, dither: 0 }).toBuffer()
      mkdirSync(dirname(join(ROOT, c.file)), { recursive: true })
      writeFileSync(join(ROOT, c.file), small)
      console.log(`${c.file}  ${(small.length / 1024).toFixed(0)} KB  ${sha(small)}`)
    }))
  } finally {
    await renderer.close()
  }
  for (const c of cards) if (!only || c.file.endsWith(only)) out[c.file] = record[c.file]
  writeFileSync(join(ROOT, RECORD), `${JSON.stringify(Object.fromEntries(cards.map((c) => [c.file, out[c.file]]).filter(([, v]) => v)), null, 2)}\n`)
  console.log(`${RECORD}: ${cards.length} cards`)
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2)).catch((error) => {
    console.error(error.message)
    process.exit(1)
  })
}
