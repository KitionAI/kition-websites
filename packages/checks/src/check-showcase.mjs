#!/usr/bin/env node
/**
 * Browser check for kition.ai's showcase (/showcase), run against kition.ai's build, which holds it.
 *
 *   pnpm build:ai && pnpm check:ai:showcase                     # widths 360, 390 and 1440
 *   pnpm check:ai:showcase --widths 360,390,414,768             # other widths
 *   BROWSER=webkit pnpm check:ai:showcase                       # Safari / WKWebView engine
 *   node packages/checks/src/check-showcase.mjs --dist <dir>    # another build of kition.ai
 *
 * It checks: that no checked page scrolls sideways at each width (the home page, a kit page, a
 * kit's Info page, a sample page with an animated preview, a sample page with a replay), with
 * kition.ai's footer and the strip about the showcase above it; and, at 1440 px, the search, the
 * tag and category filters, the stage's effect tabs, a card's and a sample page's animated preview,
 * the copy button, the header's mobile menu (at 390 px), every embed page, and that kition.ai's home
 * page frames the embeds (each window shown when its embed says its stage shows, also under reduced
 * motion). Any page or console error fails it, apart from the calls to kition.ai's
 * /api/, which a static server cannot answer. Uses the browsers in the shared Playwright cache; it
 * never installs any. Prints one ok/FAIL line per check and exits 1 on any failure.
 */
import { realpathSync } from 'node:fs'
import { readdir, stat } from 'node:fs/promises'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { serveStatic } from './check-landing.mjs'
import { overflowOf, parseArgs } from './check-overflow.mjs'

const here = dirname(fileURLToPath(import.meta.url))
const ROOT = resolve(here, '../../..')
export const KITION_AI_DIST = 'sites/kition.ai/dist'
export const BASE = '/showcase'

const exists = async (p) => stat(p).then(() => true, () => false)

/** `--widths` as check-overflow reads it (default 360, 390 and 1440). */
export function widthsFrom(argv) {
  const has = argv.some((a) => a === '--widths' || a.startsWith('--widths='))
  return has ? parseArgs(['--site', 'one', ...argv]).widths : [360, 390, 1440]
}

async function main() {
  const widths = widthsFrom(process.argv.slice(2).filter((a, i, all) => a !== '--dist' && all[i - 1] !== '--dist'))
  const argv = process.argv.slice(2)
  const at = argv.indexOf('--dist')
  const ai = at >= 0 && argv[at + 1] ? resolve(argv[at + 1]) : join(ROOT, KITION_AI_DIST)
  const showcase = join(ai, BASE.slice(1))
  if (!(await exists(join(showcase, 'index.html')))) throw new Error(`${showcase}/index.html is missing: run pnpm build:ai first`)
  const browserName = process.env.BROWSER || 'chromium'
  const pw = await import('playwright')
  const engine = pw[browserName]
  if (!engine) throw new Error(`unknown BROWSER=${browserName}`)

  // The pages: a sample with an animated preview, and one with a replay, found in the build.
  const kits = (await readdir(join(showcase, 'embed'))).sort()
  let animated = null
  let replayed = null
  for (const kit of kits) {
    for (const slug of (await readdir(join(showcase, kit))).sort()) {
      if (!animated && (await exists(join(showcase, kit, slug, 'preview.webp')))) animated = `${BASE}/${kit}/${slug}`
      if (!replayed && (await exists(join(showcase, kit, slug, 'replay')))) replayed = `${BASE}/${kit}/${slug}`
    }
  }
  const paths = [BASE, `${BASE}/doc`, `${BASE}/doc/info`, animated, replayed].filter(Boolean)

  const server = await serveStatic(ai)
  const origin = `http://127.0.0.1:${server.address().port}`
  const browser = await engine.launch()
  let failed = 0
  const report = (ok, name, detail = '') => {
    if (!ok) failed++
    console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${detail ? ` — ${detail}` : ''}`)
  }
  const open = async (context, path) => {
    const page = await context.newPage()
    const errors = []
    page.on('response', (r) => { if (r.status() >= 400 && !r.url().includes('/api/')) errors.push(`http ${r.status()}: ${r.url()}`) })
    page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`))
    page.on('console', (msg) => {
      if (msg.type() !== 'error') return
      if ((msg.location()?.url ?? '').includes('/api/') || msg.text().includes('/api/')) return
      errors.push(`console: ${msg.text()}`)
    })
    const res = await page.goto(origin + path, { waitUntil: 'load' })
    await page.evaluate(() => document.fonts?.ready)
    return { page, errors, status: res?.status() ?? 0 }
  }
  const newContext = async (width) => {
    const context = await browser.newContext({ viewport: { width, height: 900 } })
    // Stay offline: the pages need nothing outside the served builds.
    await context.route(/^https?:\/\/(?!127\.0\.0\.1)/, (route) => route.abort())
    // kition.ai's home page asks GitHub for Kition Desktop's latest release (its download buttons;
    // without an answer they download the build's release). Answer from a fixture, as
    // check-landing.mjs does, so the check stays offline; the buttons are check-landing's.
    await context.route('https://api.github.com/repos/*/*/releases/latest', (route) => route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ assets: [{ name: 'Kition-arm64.dmg', browser_download_url: 'https://example.invalid/Kition-arm64.dmg' }] }),
    }))
    return context
  }

  console.log(`# kition.ai showcase · ${browserName} · ${origin} · widths ${widths.join(', ')}`)
  try {
    for (const width of widths) {
      const context = await newContext(width)
      for (const path of paths) {
        const { page, errors, status } = await open(context, path)
        await page.waitForTimeout(200)
        const m = await overflowOf(page)
        const over = m.scroll - m.client
        report(status === 200 && over <= 0, `${path} @${width} no horizontal overflow`, status !== 200 ? `http ${status}` : over > 0 ? `by ${over}px: ${m.wide.join(' | ')}` : '')
        report(errors.length === 0, `${path} @${width} no page or console errors`, errors.slice(0, 3).join(' | '))
        if (width === widths[0]) {
          // kition.ai's chrome: its footer, with the strip about the showcase between the page and it.
          const chrome = await page.evaluate(() => {
            const about = document.querySelector('aside.sc-about')
            const footer = document.querySelector('footer')
            return { about: Boolean(about && !about.closest('main') && about.querySelector('a[href*="kition-showcase"]')), footer: Boolean(footer?.querySelector('[data-cookie-settings]') && footer.querySelector('a[href="/privacy"]')), order: Boolean(about && footer && about.compareDocumentPosition(footer) & Node.DOCUMENT_POSITION_FOLLOWING) }
          })
          report(chrome.about && chrome.footer && chrome.order, `${path}: kition.ai's footer, the strip about the showcase above it`)
        }
        await page.close()
      }
      await context.close()
    }

    const context = await newContext(1440)
    // Home: the search filters the cards and keeps the query in the address; the stage steps aside.
    {
      const { page, errors } = await open(context, BASE)
      const total = await page.locator('#grid .card').count()
      await page.locator('#q').fill('invoice')
      const shown = await page.locator('#grid .card:not([hidden])').count()
      report(shown > 0 && shown < total && (await page.locator('#count').textContent()) === String(shown), 'home: the search filters the cards and counts them', `${shown} of ${total}`)
      report(new URL(page.url()).search === '?q=invoice' && (await page.evaluate(() => document.documentElement.classList.contains('filtered'))), 'home: the search is in the address and the stage steps aside')
      await page.locator('#q').press('Escape')
      report((await page.locator('#grid .card:not([hidden])').count()) === total, 'home: Escape clears the search')
      const tag = await page.locator('#grid .card button[data-tag]').first().getAttribute('data-tag')
      await page.locator('#grid .card button[data-tag]').first().click()
      const tagged = await page.locator('#grid .card:not([hidden])').evaluateAll((cards, t) => cards.every((c) => c.dataset.tags.split('|').includes(t)), tag)
      report(tagged && (await page.locator('#bar-q').textContent()).includes(tag), `home: a tag filters by it (${tag})`)
      await page.locator('#clear').click()
      // The stage: with replays, the effect tabs sit over it.
      const replays = await page.evaluate(() => JSON.parse(document.querySelector('#hero-data').textContent).kits.some((k) => k.hero.replay))
      if (replays) report((await page.locator('#hs-top .fx [role=tab]').count()) === 4, 'home: the stage has its four effect tabs')
      report((await page.locator('#reel span').count()) > 1, 'home: the headline has every kit\'s word')
      // A card with an animated preview plays it on hover.
      const card = page.locator('#grid .card[data-preview]').first()
      await card.scrollIntoViewIfNeeded()
      await card.hover()
      report(((await card.locator('.fit img').getAttribute('src')) ?? '').endsWith('preview.webp'), 'home: an animated card plays its preview on hover')
      report(errors.length === 0, 'home: no page or console errors', errors.slice(0, 3).join(' | '))
      await page.close()
    }
    // A kit page: a category chip filters by it.
    {
      const { page, errors } = await open(context, `${BASE}/doc`)
      const chip = page.locator('.chips .chip[data-cat]:not([data-cat=""])').first()
      const cat = await chip.getAttribute('data-cat')
      await chip.click()
      const inCat = await page.locator('#samples .card:not([hidden])').evaluateAll((cards, c) => cards.length > 0 && cards.every((x) => x.dataset.cat === c), cat)
      report(inCat && new URL(page.url()).searchParams.get('cat') === cat, `kit page: a category filters by it (${cat})`)
      report(errors.length === 0, 'kit page: no page or console errors', errors.slice(0, 3).join(' | '))
      await page.close()
    }
    // A sample page: the preview button, and the copy button.
    if (animated) {
      const { page, errors } = await open(context, animated)
      await page.locator('#playbtn').click()
      report((await page.locator('#playbtn').getAttribute('aria-pressed')) === 'true' && ((await page.locator('#view img').getAttribute('src')) ?? '').endsWith('preview.webp'), 'sample page: Play preview shows the animation')
      report((await page.locator('#copy').count()) === 1 && (await page.locator('.code pre code').textContent()).startsWith('steps:'), 'sample page: the steps and their copy button')
      report(errors.length === 0, 'sample page: no page or console errors', errors.slice(0, 3).join(' | '))
      await page.close()
    }
    // A sample page with a replay: "Watch it build" and the effect tabs.
    if (replayed) {
      const { page, errors } = await open(context, replayed)
      report((await page.locator('#vbar .watchbtn').count()) === 1 && (await page.locator('#vbar .fx [role=tab]').count()) === 4, 'replay page: Watch it build and the effect tabs')
      await page.locator('#vbar .watchbtn').click()
      await page.waitForFunction(() => document.querySelector('#view')?.classList.contains('replaying'))
      await page.waitForTimeout(600)
      report((await page.locator('#vbar .watchbtn').getAttribute('aria-pressed')) === 'true', 'replay page: the replay plays')
      // The result, then the replay again: its Pause button still pauses (one handler, not two).
      await page.locator('#vbar .watchbtn').click()
      await page.locator('#vbar .watchbtn').click()
      await page.locator('#vdock [data-a="play"]').click()
      report((await page.locator('#vdock .stg-state').textContent()) === 'paused', 'replay page: Pause pauses the replay started a second time')
      report(errors.length === 0, 'replay page: no page or console errors', errors.slice(0, 3).join(' | '))
      await page.close()
    }
    // Every embed: its picture, its commands, a link to the kit page in the top window.
    {
      const bad = []
      for (const kit of kits) {
        const { page, errors, status } = await open(context, `${BASE}/embed/${kit}`)
        const ok = status === 200
          && (await page.locator('a.emb[target="_top"]').getAttribute('href')) === `${BASE}/${kit}`
          && (await page.locator('#shot-img').evaluate((img) => img.complete && img.naturalWidth > 0))
          && (await page.locator('#calls li').count()) > 0
          && errors.length === 0
        if (!ok) bad.push(`${kit}${errors.length ? ` (${errors[0]})` : ''}`)
        await page.close()
      }
      report(bad.length === 0, `embeds: all ${kits.length} show their picture and commands and open the kit page`, bad.join(', '))
    }
    await context.close()

    // The header's mobile menu opens at a phone's width.
    {
      const phone = await newContext(390)
      const { page } = await open(phone, BASE)
      await page.locator('[data-menu-button]').click()
      const shown = await page.locator('#mobile-menu').isVisible()
      const links = await page.locator('#mobile-menu nav a').allTextContents()
      report(shown && links.join(',') === 'Kition Desktop,In your agent,Kition One,Kition SDK,Showcase,Use cases,Skills,Compare,KHP,Universe,Pricing,User guides,Developer docs,Changelog', 'header: the mobile menu opens with the nav')
      await phone.close()
    }

    // kition.ai's home page frames the embeds, same-origin: each window's frame shows once its
    // embed says its stage shows (playing; still under reduced motion), over the window's picture.
    for (const reduced of [false, true]) {
      const ctx = await newContext(1440)
      const { page, errors } = await open(ctx, '/')
      if (reduced) await page.emulateMedia({ reducedMotion: 'reduce' })
      if (reduced) await page.reload({ waitUntil: 'load' })
      const n = await page.locator('.kwin').count()
      const framed = []
      const bad = []
      for (let i = 0; i < n; i++) {
        const win = page.locator('.kwin').nth(i)
        await win.scrollIntoViewIfNeeded()
        const live = await page.waitForFunction((k) => document.querySelectorAll('.kwin-stage')[k]?.dataset.frame === 'live', i, { timeout: 20000 }).then(() => true, () => false)
        const got = await win.evaluate((w) => {
          const f = w.querySelector('iframe')
          const d = f?.contentDocument
          const img = d?.querySelector('a.emb #shot-img')
          return { src: f?.getAttribute('src') ?? '', said: d?.documentElement.dataset.embed ?? '', picture: Boolean(img && img.complete && img.naturalWidth > 0), own: Boolean(w.querySelector('.kwin-pic img')) }
        })
        const want = reduced ? 'still' : 'playing'
        if (live && got.src.startsWith(`${BASE}/embed/`) && got.said === want && got.picture && got.own) framed.push(got.src)
        else bad.push(`${i}: ${JSON.stringify({ live, ...got })}`)
      }
      report(n === 6 && framed.length === n, `kition.ai home${reduced ? ' (reduced motion)' : ''}: frames ${framed.length} of ${n} embeds, each shown when its embed says its stage ${reduced ? 'shows its still picture' : 'plays'}`, bad.join(' | ') || framed.join(', '))
      report(errors.length === 0, `kition.ai home${reduced ? ' (reduced motion)' : ''}: no page or console errors`, errors.slice(0, 3).join(' | '))
      await ctx.close()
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
