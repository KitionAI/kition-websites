#!/usr/bin/env node
/**
 * Browser check of the shared site header (packages/ui/src/chrome/Header.astro) on a built site:
 * for the home page in every language the site has, at every width of WIDTHS, the header's row fits.
 *
 *   pnpm build:ai && pnpm check:header:ai       # kition.ai (sites/kition.ai/dist)
 *   pnpm build:one && pnpm check:header:one     # one.kition.ai
 *   pnpm build:dev && pnpm check:header:dev     # developer.kition.ai
 *   pnpm check:header                           # all three
 *   node packages/checks/src/check-header.mjs --site ai --widths 1280,1366 --locales en,de-DE
 *
 * The row fits when (headerProblems): no child of the row (the mark, the nav, the right-hand group)
 * nor any box inside it is narrower than its content (a squeezed flex item, a clipped label), the
 * children's content does not overlap and keeps at least the row's gap between them, and everything
 * lies inside the row's content box and the viewport. Where the nav is shown, the open Showcase (or
 * other group) menu stays inside the viewport; the open language list too; below the desktop
 * breakpoint the menu button opens the mobile menu, which lists the nav and every language, stays
 * inside the viewport and can be read to its end (the header is sticky: what hangs below the screen
 * does not scroll into view with the page).
 *
 * The page is loaded with a Windows user agent: once Kition Desktop is released the download button
 * then says "Download for Windows ↓", its longest words (lib/download.ts). Uses the browsers in the
 * shared Playwright cache; it never installs any. Prints one ok/FAIL line per site, language and
 * width and exits 1 on any failure.
 */
import { readdirSync, realpathSync, statSync } from 'node:fs'
import { join, resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { serveStatic } from './check-landing.mjs'
import { SITES } from './check-overflow.mjs'

const here = dirname(fileURLToPath(import.meta.url))
const ROOT = resolve(here, '../../..')

/** Phones, a tablet, the desktop breakpoints and the common laptop and desktop widths. */
export const WIDTHS = [320, 360, 390, 768, 1024, 1200, 1280, 1366, 1440, 1600, 1920]

const WINDOWS_UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'

/** `--site ai|one|dev|all` (default all), `--widths 1280,1366`, `--locales en,de-DE` from argv. */
export function parseArgs(argv) {
  const value = (name) => {
    const i = argv.indexOf(name)
    if (i >= 0) return argv[i + 1]
    const eq = argv.find((a) => a.startsWith(`${name}=`))
    return eq ? eq.slice(name.length + 1) : undefined
  }
  const s = value('--site') ?? 'all'
  if (s !== 'all' && !(s in SITES)) throw new Error(`--site must be all or one of ${Object.keys(SITES).join(', ')}, got ${JSON.stringify(s)}`)
  const sites = s === 'all' ? Object.keys(SITES) : [s]
  const w = value('--widths')
  const widths = w === undefined ? WIDTHS : w.split(',').map((x) => Number(x.trim()))
  if (!widths.length || widths.some((n) => !Number.isInteger(n) || n < 200 || n > 4000)) {
    throw new Error(`--widths must be comma-separated pixel widths such as 390,1440, got ${JSON.stringify(w)}`)
  }
  const l = value('--locales')
  const locales = l === undefined ? null : l.split(',').map((x) => x.trim()).filter(Boolean)
  return { sites, widths, locales }
}

/** The languages of a build: English at the root, and every language directory with a home page. */
export function localesOf(dist) {
  const dirs = readdirSync(dist).filter((d) => /^[a-z]{2}-[A-Z]{2}$/.test(d) && statSync(join(dist, d, 'index.html'), { throwIfNoEntry: false }))
  return ['en', ...dirs.sort()]
}

const px = (n) => Math.round(n)

/**
 * What is wrong with a measured header row (measureHeader), as a list of sentences; empty when it
 * fits. `m`: the viewport's width, the row's content box and gap, and each visible child of the row
 * with its box, the extent of its content (its own box and every visible box inside it) and the
 * boxes inside it that are narrower than their content.
 */
export function headerProblems(m) {
  const problems = []
  const lo = Math.max(0, m.row.left)
  const hi = Math.min(m.viewport, m.row.right)
  for (const c of m.children) {
    for (const s of c.squeezed) problems.push(`${c.name}: ${s.name} is ${px(s.client)}px wide for ${px(s.scroll)}px of content`)
    if (c.left < lo - 1 || c.right > hi + 1) problems.push(`${c.name} spans ${px(c.left)}–${px(c.right)}, outside the row's ${px(lo)}–${px(hi)}`)
  }
  const sorted = [...m.children].sort((a, b) => a.left - b.left)
  for (let i = 1; i < sorted.length; i++) {
    const a = sorted[i - 1]
    const b = sorted[i]
    const gap = b.left - a.right
    if (gap < m.gap - 1) problems.push(gap < 0 ? `${a.name} overlaps ${b.name} by ${px(-gap)}px` : `${a.name} and ${b.name} are ${px(gap)}px apart, less than the row's gap of ${px(m.gap)}px`)
  }
  return problems
}

/** A box `{left, right, top, bottom}` that reaches outside the viewport, as a sentence; null when it is inside. */
export function outsideViewport(name, box, viewport) {
  if (box.left >= -1 && box.right <= viewport + 1) return null
  return `${name} spans ${px(box.left)}–${px(box.right)}, outside the viewport's 0–${viewport}`
}

/** Measures the header's row in the page (see headerProblems for the shape). */
function measureHeader(page) {
  return page.evaluate(() => {
    const row = document.querySelector('header[data-site-header] > .container-content')
    if (!row) return null
    const rs = getComputedStyle(row)
    const rr = row.getBoundingClientRect()
    const shown = (el) => {
      const s = getComputedStyle(el)
      if (s.display === 'none' || s.visibility === 'hidden' || Number(s.opacity) === 0) return false
      const r = el.getBoundingClientRect()
      return r.width > 0 && r.height > 0
    }
    // An element inside a hidden one (the nav's closed menus are invisible and transparent).
    const inShown = (el, top) => {
      for (let a = el; a && a !== top; a = a.parentElement) if (!shown(a)) return false
      return true
    }
    const name = (el) => {
      const label = (el.getAttribute('aria-label') || el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 24)
      return `${el.tagName.toLowerCase()}${el.className && typeof el.className === 'string' ? '.' + el.className.split(/\s+/).filter((c) => !c.includes(':') && !c.includes('[')).slice(0, 2).join('.') : ''}${label ? ` "${label}"` : ''}`
    }
    // Out of the flow: the nav's menus (absolute) and the download button's sheen (a pseudo-element,
    // never listed). Their boxes say nothing about whether the row fits.
    const outOfFlow = (el, top) => {
      for (let a = el; a && a !== top; a = a.parentElement) if (['absolute', 'fixed'].includes(getComputedStyle(a).position)) return true
      return false
    }
    // The horizontal extent of what an element draws in the flow: its shown descendants' boxes and
    // its text runs (a nav link's label is a text node). null when it has none.
    const contentOf = (el) => {
      let left = Infinity
      let right = -Infinity
      const add = (r) => {
        if (r.width === 0) return
        left = Math.min(left, r.left)
        right = Math.max(right, r.right)
      }
      const walk = document.createTreeWalker(el, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT)
      for (let n = walk.nextNode(); n; n = walk.nextNode()) {
        if (n.nodeType === Node.TEXT_NODE) {
          if (!n.textContent.trim() || !inShown(n.parentElement, el.parentElement) || outOfFlow(n.parentElement, el)) continue
          const range = document.createRange()
          range.selectNodeContents(n)
          for (const r of range.getClientRects()) add(r)
        } else if (inShown(n, el.parentElement) && !outOfFlow(n, el)) add(n.getBoundingClientRect())
      }
      return left === Infinity ? null : { left, right }
    }
    const children = [...row.children].filter(shown).map((el) => {
      const r = el.getBoundingClientRect()
      const own = contentOf(el)
      const squeezed = []
      // A box narrower than what it holds: its content reaches past its content box (a flex item
      // shrunk below its words, a label clipped by its button).
      for (const d of [el, ...el.querySelectorAll('*')]) {
        if (d instanceof SVGElement || !inShown(d, el.parentElement) || (d !== el && outOfFlow(d, el))) continue
        const ds = getComputedStyle(d)
        if (ds.display === 'inline') continue
        const c = contentOf(d)
        if (!c) continue
        const dr = d.getBoundingClientRect()
        const inner = { left: dr.left + parseFloat(ds.paddingLeft) + parseFloat(ds.borderLeftWidth), right: dr.right - parseFloat(ds.paddingRight) - parseFloat(ds.borderRightWidth) }
        if (c.left < inner.left - 1 || c.right > inner.right + 1) {
          squeezed.push({ name: name(d), client: inner.right - inner.left, scroll: Math.max(c.right, inner.right) - Math.min(c.left, inner.left) })
        }
      }
      return { name: name(el), left: Math.min(r.left, own?.left ?? r.left), right: Math.max(r.right, own?.right ?? r.right), squeezed }
    })
    return {
      viewport: document.documentElement.clientWidth,
      row: { left: rr.left + parseFloat(rs.paddingLeft), right: rr.right - parseFloat(rs.paddingRight) },
      gap: parseFloat(rs.columnGap) || 0,
      children,
    }
  })
}

const isShown = (page, selector) =>
  page.evaluate((sel) => {
    const el = document.querySelector(sel)
    if (!el) return false
    const s = getComputedStyle(el)
    const r = el.getBoundingClientRect()
    return s.display !== 'none' && s.visibility !== 'hidden' && r.width > 0 && r.height > 0
  }, selector)

const boxOf = (page, selector) =>
  page.evaluate((sel) => {
    const el = document.querySelector(sel)
    if (!el) return null
    const r = el.getBoundingClientRect()
    return { left: r.left, right: r.right, top: r.top, bottom: r.bottom, width: r.width }
  }, selector)

/** The open menus: the nav's groups, the language list, the mobile menu. Problems as sentences. */
async function menuProblems(page, width) {
  const problems = []
  const navShown = await isShown(page, 'header[data-site-header] > .container-content > nav')
  const menuButton = await isShown(page, '[data-menu-button]')
  if (navShown === menuButton) problems.push(navShown ? 'both the desktop nav and the menu button are shown' : 'neither the desktop nav nor the menu button is shown')

  if (navShown) {
    const groups = await page.locator('header[data-site-header] [data-nav-group]').count()
    for (let i = 0; i < groups; i++) {
      const group = page.locator('header[data-site-header] [data-nav-group]').nth(i)
      await group.locator(':scope > a').hover()
      await page.waitForTimeout(250)
      const box = await group.locator('ul').evaluate((el) => {
        const r = el.getBoundingClientRect()
        return { left: r.left, right: r.right, visible: getComputedStyle(el).visibility !== 'hidden' }
      })
      if (!box.visible) problems.push(`nav group ${i + 1} does not open on hover`)
      const out = outsideViewport(`the open nav menu ${i + 1}`, box, width)
      if (out) problems.push(out)
    }
    await page.mouse.move(1, 400)
    await page.waitForTimeout(250)
  }

  if (await isShown(page, '[data-lang-toggle]')) {
    await page.click('[data-lang-toggle]')
    const box = await boxOf(page, '#lang-menu ul')
    if (!box || box.width === 0) problems.push('the language list does not open')
    else {
      const out = outsideViewport('the open language list', box, width)
      if (out) problems.push(out)
      const header = await boxOf(page, 'header[data-site-header]')
      if (box.top < header.bottom - 1) problems.push(`the open language list starts at ${px(box.top)}, above the header's bottom ${px(header.bottom)}`)
    }
    await page.keyboard.press('Escape')
  }

  if (menuButton) {
    await page.click('[data-menu-button]')
    const m = await page.evaluate(() => {
      const menu = document.querySelector('#mobile-menu')
      if (!menu || menu.hidden) return null
      const vw = document.documentElement.clientWidth
      const wide = [...menu.querySelectorAll('*')].filter((el) => {
        const r = el.getBoundingClientRect()
        return r.width > 0 && (r.left < -1 || r.right > vw + 1)
      }).length
      menu.scrollTop = menu.scrollHeight
      const end = Math.max(...[...menu.querySelectorAll('a, span')].map((el) => el.getBoundingClientRect().bottom))
      menu.scrollTop = 0
      return {
        below: end - window.innerHeight,
        links: menu.querySelectorAll('nav a').length,
        languages: menu.querySelectorAll('[role="group"] > *').length,
        wide,
      }
    })
    const navItems = await page.locator('header[data-site-header] > .container-content > nav > *').count()
    const languages = await page.locator('#lang-menu li').count()
    if (!m) problems.push('the menu button does not open the mobile menu')
    else {
      if (m.links < navItems) problems.push(`the mobile menu lists ${m.links} links, fewer than the nav's ${navItems} items`)
      if (m.languages !== languages) problems.push(`the mobile menu lists ${m.languages} languages, not ${languages}`)
      if (m.below > 1) problems.push(`the end of the mobile menu is ${px(m.below)}px below the screen and cannot be scrolled to`)
      if (m.wide) problems.push(`${m.wide} element(s) of the mobile menu reach outside the viewport`)
    }
    await page.click('[data-menu-button]')
  }
  return problems
}

async function main() {
  const { sites, widths, locales: only } = parseArgs(process.argv.slice(2))
  const browserName = process.env.BROWSER || 'chromium'
  const pw = await import('playwright')
  const engine = pw[browserName]
  if (!engine) throw new Error(`unknown BROWSER=${browserName}`)
  const browser = await engine.launch()
  let failed = 0
  let passed = 0
  try {
    for (const site of sites) {
      const cfg = SITES[site]
      const root = join(ROOT, cfg.dist)
      if (!statSync(join(root, 'index.html'), { throwIfNoEntry: false })) throw new Error(`${cfg.dist}/index.html is missing: run ${cfg.build} first`)
      const locales = localesOf(root).filter((l) => !only || only.includes(l))
      const server = await serveStatic(root)
      const origin = `http://127.0.0.1:${server.address().port}`
      console.log(`# header · ${site} · ${browserName} · ${locales.length} language(s) · widths ${widths.join(', ')}`)
      try {
        const context = await browser.newContext({ viewport: { width: widths[0], height: 900 }, userAgent: WINDOWS_UA })
        // Stay offline: nothing outside the served build is needed to lay the header out.
        await context.route(/^https?:\/\/(?!127\.0\.0\.1)/, (route) => route.abort())
        for (const locale of locales) {
          const page = await context.newPage()
          const path = locale === 'en' ? '/' : `/${locale}/`
          await page.setViewportSize({ width: widths[0], height: 900 })
          const res = await page.goto(origin + path, { waitUntil: 'load' })
          await page.evaluate(() => document.fonts?.ready)
          // The download button's words follow the OS once its script has run.
          await page.waitForTimeout(300)
          for (const width of widths) {
            await page.setViewportSize({ width, height: 900 })
            // Nothing hovered (a hovered download button moves its arrow) and every menu closed.
            await page.mouse.move(1, 899)
            await page.waitForTimeout(400)
            const problems = []
            if ((res?.status() ?? 0) !== 200) problems.push(`http ${res?.status()}`)
            const m = await measureHeader(page)
            if (!m) problems.push('no header row')
            else problems.push(...headerProblems(m), ...(await menuProblems(page, m.viewport)))
            if (problems.length) failed++
            else passed++
            console.log(`${problems.length ? 'FAIL' : 'ok  '} ${site} ${path} @${width} header fits${problems.length ? ` — ${problems.join('; ')}` : ''}`)
          }
          await page.close()
        }
        await context.close()
      } finally {
        server.close()
      }
    }
  } finally {
    await browser.close()
  }
  console.log(failed ? `# ${failed} of ${failed + passed} check(s) failed` : `# all ${passed} checks passed`)
  process.exit(failed ? 1 : 0)
}

if (process.argv[1] && realpathSync(resolve(process.argv[1])) === fileURLToPath(import.meta.url)) {
  main().catch((e) => {
    console.error(`FAIL ${e?.stack ?? e}`)
    process.exit(1)
  })
}
