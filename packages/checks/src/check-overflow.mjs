#!/usr/bin/env node
/**
 * Browser check that no page of a built site scrolls sideways, run against the built site.
 *
 *   pnpm build:ai && pnpm check:overflow:ai             # kition.ai (sites/kition.ai/dist)
 *   pnpm build:one && pnpm check:overflow:one           # one.kition.ai (sites/one.kition.ai/dist)
 *   pnpm build:dev && pnpm check:overflow:dev           # developer.kition.ai (sites/developer.kition.ai/dist)
 *   pnpm check:overflow:one --widths 360,390,414,768    # other viewport widths
 *   BROWSER=webkit pnpm check:overflow:one              # Safari / WKWebView engine
 *
 * kition.ai's home and /khp are also checked by check-landing.mjs. Uses the browsers in the shared
 * Playwright cache; it never installs any. Prints one ok/FAIL line per page and width (a failure
 * names the elements that reach past the viewport) and exits 1 on any failure.
 */
import { realpathSync } from 'node:fs'
import { join, resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { stat } from 'node:fs/promises'
import { serveStatic } from './check-landing.mjs'

const here = dirname(fileURLToPath(import.meta.url))
/** The repository root: each site's build is under it. */
const ROOT = resolve(here, '../../..')

/**
 * The pages checked on each site: the home page, and pages with their own layout (docs, the Blog's
 * feed, a post and a type page, a localized page, a command page), and translated pages in the
 * languages with the longest words (German, French, Russian, Portuguese, Turkish), in Japanese, and
 * in Thai and Vietnamese, whose lines break and stack differently (docs/i18n.md).
 */
export const SITES = {
  ai: {
    dist: 'sites/kition.ai/dist',
    build: 'pnpm build:ai',
    paths: ['/', '/khp', '/pricing', '/docs', '/docs/what-is-kition', '/blog', '/blog/what-is-kition', '/blog/type/data-tables', '/blueprint/commands', '/zh-CN/docs/scenarios', '/features', '/skills', '/use-cases/note/research-to-report', '/compare', '/download/thanks', '/de-DE', '/de-DE/pricing', '/de-DE/download', '/de-DE/features', '/de-DE/use-cases', '/fr-FR', '/fr-FR/why-kition', '/fr-FR/agents', '/ja-JP', '/ja-JP/pricing', '/pt-BR', '/ru-RU/pricing', '/ru-RU/download', '/vi-VN', '/th-TH', '/th-TH/download', '/tr-TR/features'],
  },
  dev: {
    dist: 'sites/developer.kition.ai/dist',
    build: 'pnpm build:dev',
    paths: ['/', '/docs/agent', '/skills', '/docs/kits/photo', '/docs/kits/photo/commands/edit.selectAll'],
  },
  one: {
    dist: 'sites/one.kition.ai/dist',
    build: 'pnpm build:one',
    paths: ['/', '/product/docs', '/security', '/self-hosting', '/pricing', '/de-DE', '/de-DE/pricing', '/de-DE/self-hosting', '/fr-FR/security', '/es-ES/pricing', '/ja-JP', '/pt-BR', '/ru-RU', '/ru-RU/pricing', '/vi-VN/self-hosting', '/th-TH', '/th-TH/security', '/tr-TR/pricing'],
  },
}

export const DEFAULT_WIDTHS = [390, 1440]

/** `--site dev|one` (required) and `--widths 360,390` (optional) from argv. */
export function parseArgs(argv) {
  const value = (name) => {
    const i = argv.indexOf(name)
    if (i >= 0) return argv[i + 1]
    const eq = argv.find((a) => a.startsWith(`${name}=`))
    return eq ? eq.slice(name.length + 1) : undefined
  }
  const site = value('--site')
  if (!site || !(site in SITES)) throw new Error(`--site must be one of ${Object.keys(SITES).join(', ')}, got ${JSON.stringify(site)}`)
  const w = value('--widths')
  const widths = w === undefined ? DEFAULT_WIDTHS : w.split(',').map((s) => Number(s.trim()))
  if (!widths.length || widths.some((n) => !Number.isInteger(n) || n < 200 || n > 4000)) {
    throw new Error(`--widths must be comma-separated pixel widths such as 390,1440, got ${JSON.stringify(w)}`)
  }
  return { site, widths }
}

/**
 * How far a loaded page reaches past the viewport's right edge: the document's scroll and client
 * widths, and the outermost elements whose box reaches past the edge (their children are not listed
 * again), leaving out those inside a box that clips or scrolls its own overflow.
 */
export function overflowOf(page) {
  return page.evaluate(() => {
    const de = document.documentElement
    const vw = de.clientWidth
    // The outermost elements whose box reaches past the right edge (their children are not
    // listed again), leaving out those inside a box that clips or scrolls its own overflow.
    const name = (el) => `${el.tagName.toLowerCase()}${el.id ? `#${el.id}` : ''}${[...el.classList].slice(0, 3).map((c) => `.${c}`).join('')}`
    const clipped = (el) => {
      for (let a = el.parentElement; a && a !== document.body; a = a.parentElement) {
        if (getComputedStyle(a).overflowX !== 'visible') return true
      }
      return false
    }
    const wide = []
    for (const el of document.body.querySelectorAll('*')) {
      const r = el.getBoundingClientRect()
      if (r.width === 0 || r.right <= vw + 0.5) continue
      if (wide.some((w) => w.el.contains(el)) || clipped(el)) continue
      wide.push({ el, right: Math.round(r.right) })
    }
    return { scroll: de.scrollWidth, client: vw, wide: wide.slice(0, 4).map((w) => `${name(w.el)} right=${w.right}`) }
  })
}

async function main() {
  const { site, widths } = parseArgs(process.argv.slice(2))
  const cfg = SITES[site]
  const browserName = process.env.BROWSER || 'chromium'
  const pw = await import('playwright')
  const engine = pw[browserName]
  if (!engine) throw new Error(`unknown BROWSER=${browserName}`)

  const root = join(ROOT, cfg.dist)
  try {
    await stat(join(root, 'index.html'))
  } catch {
    throw new Error(`${cfg.dist}/index.html is missing: run ${cfg.build} first`)
  }

  const server = await serveStatic(root)
  const origin = `http://127.0.0.1:${server.address().port}`
  const browser = await engine.launch()
  let failed = 0
  console.log(`# ${site} · ${browserName} · ${origin} · widths ${widths.join(', ')}`)
  try {
    for (const width of widths) {
      const context = await browser.newContext({ viewport: { width, height: 844 } })
      // Stay offline: nothing outside the served build is needed to lay a page out.
      await context.route(/^https?:\/\/(?!127\.0\.0\.1)/, (route) => route.abort())
      for (const path of cfg.paths) {
        const page = await context.newPage()
        const res = await page.goto(origin + path, { waitUntil: 'load' })
        await page.evaluate(() => document.fonts?.ready)
        await page.waitForTimeout(200)
        const status = res?.status() ?? 0
        const m = await overflowOf(page)
        const over = m.scroll - m.client
        const ok = status === 200 && over <= 0
        if (!ok) failed++
        const detail = status !== 200 ? `http ${status}` : over > 0 ? `scrollWidth ${m.scroll} > clientWidth ${m.client} by ${over}px: ${m.wide.join(' | ')}` : ''
        console.log(`${ok ? 'ok  ' : 'FAIL'} ${path} @${width} no horizontal overflow${detail ? ` — ${detail}` : ''}`)
        await page.close()
      }
      await context.close()
    }
  } finally {
    await browser.close()
    server.close()
  }
  console.log(failed ? `# ${failed} check(s) failed` : '# all checks passed')
  process.exit(failed ? 1 : 0)
}

// Run as a script, also through the package's bin link.
if (process.argv[1] && realpathSync(resolve(process.argv[1])) === fileURLToPath(import.meta.url)) {
  main().catch((e) => {
    console.error(`FAIL ${e?.stack ?? e}`)
    process.exit(1)
  })
}
