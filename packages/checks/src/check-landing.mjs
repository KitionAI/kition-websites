#!/usr/bin/env node
/**
 * Browser check for the kition.ai landing pages, run against the built site.
 *
 *   pnpm build:ai && pnpm check:landing                 # chromium, motion on
 *   pnpm check:landing --reduced-motion                 # prefers-reduced-motion: reduce
 *   BROWSER=webkit pnpm check:landing                   # Safari / WKWebView engine
 *   node packages/checks/src/check-landing.mjs --dist <dir>   # another build of kition.ai
 *
 * Uses the browsers in the shared Playwright cache; it never installs any. Prints one ok/FAIL
 * line per check and exits 1 on any failure. Screenshots go to the OS temp directory.
 *
 * The kit windows (#live): each has its picture in the page as built; in Chromium, on DevTools'
 * Fast 3G, the pictures of the windows in view show within PICTURE_BUDGET_MS of the section
 * scrolling into view; the frames mount near the viewport at most FRAME_SLOTS at a time, and every
 * window ends live. The embeds are stand-ins here that say their stage shows, as an embed does
 * (check-showcase.mjs frames the real ones); measure-kit-windows.mjs measures the real thing.
 */
import { realpathSync } from 'node:fs'
import { createServer } from 'node:http'
import { createReadStream } from 'node:fs'
import { readFile, stat, mkdir } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { extname, join, normalize, resolve, sep, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { JSDOM } from 'jsdom'
import { PROFILES } from './measure-kit-windows.mjs'

const here = dirname(fileURLToPath(import.meta.url))
/** The repository root: the content the check reads, and the built site it serves. */
const ROOT = resolve(here, '../../..')
const CONTENT = join(ROOT, 'content')
/** kition.ai's build, unless `--dist <dir>` names another. */
export function distFrom(argv, root = ROOT) {
  const i = argv.indexOf('--dist')
  return i >= 0 && argv[i + 1] ? resolve(argv[i + 1]) : join(root, 'sites/kition.ai/dist')
}

const PATHS = ['/', '/khp']
const VIEWPORTS = [
  { width: 1440, height: 900 },
  { width: 390, height: 844 },
]
const NAV = ['Product', 'Showcase', 'KHP', 'Universe', 'Pricing', 'Docs']
/** The kit windows' frames that may load at once (FRAME_SLOTS in KitWindows.tsx). */
export const FRAME_SLOTS = 2
/**
 * On Fast 3G, the windows in view show their pictures within this long of the section scrolling
 * into view. Measured on 2026-12-05: here (cache off, no compression) 0.9 s at 390 px and 1.2 s at
 * 1440 px; measure-kit-windows.mjs, at most 0.7 s in every browser and profile. Before the pictures
 * were in the page, the windows showed one only with their frames: 8 to 19 s.
 */
export const PICTURE_BUDGET_MS = 3000

/**
 * The kit windows of a built home page: for each, its kit and its picture (src, width, height,
 * alt), or null when it has none. `html` is the page as built.
 */
export function kitWindowPictures(html) {
  const doc = new JSDOM(html).window.document
  return [...doc.querySelectorAll('#live .kwin')].map((w) => {
    const img = w.querySelector('.kwin-stage a.kwin-pic img')
    return {
      kit: w.querySelector('.kwin-name')?.textContent?.trim() ?? '',
      picture: img ? { src: img.getAttribute('src'), width: img.getAttribute('width'), height: img.getAttribute('height'), alt: img.getAttribute('alt') } : null,
    }
  })
}

/** A stand-in for /showcase/embed/<kit>: an embed's root, and the signal an embed sends when its stage shows. */
export const STAND_IN_EMBED = '<!doctype html><html><body style="margin:0;background:#07070c"><a id="run"></a><script>setTimeout(function(){parent.postMessage({type:"kition:embed",kit:"stand-in",state:"playing"},location.origin)},200)</script></body></html>'

export const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
}

/**
 * The candidate files for a URL path under `root`, in order: the file itself, then
 * `<path>/index.html`. Returns [] for paths that escape the root.
 */
export function staticCandidates(root, urlPath) {
  let p
  try {
    p = decodeURIComponent(urlPath.split('?')[0].split('#')[0])
  } catch {
    return []
  }
  const file = normalize(join(root, p))
  const base = normalize(root)
  if (file !== base && !file.startsWith(base.endsWith(sep) ? base : base + sep)) return []
  return p.endsWith('/') ? [join(file, 'index.html')] : [file, join(file, 'index.html')]
}

export async function firstFile(paths) {
  for (const p of paths) {
    try {
      if ((await stat(p)).isFile()) return p
    } catch { /* try the next one */ }
  }
  return null
}

/** Serves `root` on 127.0.0.1 with an OS-assigned port. */
export function serveStatic(root) {
  const server = createServer(async (req, res) => {
    const file = await firstFile(staticCandidates(root, req.url ?? '/'))
    if (!file) {
      res.writeHead(404, { 'content-type': 'text/plain' })
      res.end('not found')
      return
    }
    res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' })
    createReadStream(file).pipe(res)
  })
  return new Promise((ok) => server.listen(0, '127.0.0.1', () => ok(server)))
}

/** Verb → kit id, read from content/kits/kits.ts (each kit is one `{ id: '…', verb: '…', … }` line). */
async function verbMap() {
  const src = await readFile(join(CONTENT, 'kits/kits.ts'), 'utf8')
  const map = new Map()
  for (const m of src.matchAll(/\{\s*id:\s*'([^']+)',\s*verb:\s*'([^']+)'/g)) map.set(m[2], m[1])
  if (map.size < 2) throw new Error('could not read the kit verbs from content/kits/kits.ts')
  return map
}

/**
 * The verb the hero starts on and keeps under reduced motion: the first kit of content/kits/kits.ts
 * that is not marked 'soon' (verbCycle in sites/kition.ai/src/lib/kit-layout.ts; the hero's reel
 * starts at position 0).
 */
async function firstVerb() {
  const src = await readFile(join(CONTENT, 'kits/kits.ts'), 'utf8')
  for (const m of src.matchAll(/\{\s*id:\s*'[^']+',\s*verb:\s*'([^']+)'[^\n]*?status:\s*'([^']+)'/g)) if (m[2] !== 'soon') return m[1]
  throw new Error('could not read the first kit verb from content/kits/kits.ts')
}

/**
 * Whether the build offers Kition Desktop downloads: FLAGS.githubReleases in content/claims/flags.ts,
 * and the pre-release note of content/site/desktop-release.ts. Before the first release the download
 * finale shows one "Build from source" button and the release month; after it, both downloads.
 */
async function releaseState() {
  const flags = await readFile(join(CONTENT, 'claims/flags.ts'), 'utf8')
  const m = flags.match(/githubReleases:\s*(true|false)\b/)
  if (!m) throw new Error('could not read FLAGS.githubReleases from content/claims/flags.ts')
  const rel = await readFile(join(CONTENT, 'site/desktop-release.ts'), 'utf8')
  const month = rel.match(/FIRST_RELEASE_MONTH\s*=\s*'([^']+)'/)
  const label = rel.match(/label:\s*'([^']+)'/)
  if (!month || !label) throw new Error('could not read the pre-release note and button from content/site/desktop-release.ts')
  return { released: m[1] === 'true', note: `First release: ${month[1]}`, label: label[1] }
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

async function main() {
  const reduced = process.argv.includes('--reduced-motion')
  const browserName = process.env.BROWSER || 'chromium'
  const pw = await import('playwright')
  const engine = pw[browserName]
  if (!engine) throw new Error(`unknown BROWSER=${browserName}`)

  const root = distFrom(process.argv.slice(2))
  if (!(await firstFile([join(root, 'index.html')]))) throw new Error(`${root}/index.html is missing: run pnpm build:ai first`)
  // Each kit window has its picture in the page as built, a file of the build, sized and described.
  const windows = kitWindowPictures(await readFile(join(root, 'index.html'), 'utf8'))
  const unpictured = []
  for (const w of windows) {
    const p = w.picture
    if (!p || !p.src || !/^\d+$/.test(p.width ?? '') || !/^\d+$/.test(p.height ?? '') || !p.alt || !(await firstFile([join(root, p.src)]))) unpictured.push(w.kit || '?')
  }
  const verbs = await verbMap()
  const startVerb = await firstVerb()
  const release = await releaseState()
  const shots = join(tmpdir(), 'kition-check-landing', `${browserName}${reduced ? '-reduced' : ''}`)
  await mkdir(shots, { recursive: true })

  const server = await serveStatic(root)
  const origin = `http://127.0.0.1:${server.address().port}`
  const browser = await engine.launch()
  let failed = 0
  const report = (ok, name, detail = '') => {
    if (!ok) failed++
    console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${detail ? ` — ${detail}` : ''}`)
  }

  console.log(`# ${browserName}${reduced ? ' (reduced motion)' : ''} · ${origin} · ${release.released ? 'released' : 'before the first release'} · screenshots in ${shots}`)
  report(windows.length === 6 && unpictured.length === 0, '/ every kit window has its picture in the built page (a file of the build, width, height, alt)', unpictured.length ? `none for ${unpictured.join(', ')}` : windows.length !== 6 ? `${windows.length} windows` : '')
  try {
    for (const vp of VIEWPORTS) {
      const context = await browser.newContext({ viewport: vp, reducedMotion: reduced ? 'reduce' : 'no-preference' })
      // The download buttons ask GitHub for the latest release. Answer from a fixture so the
      // check stays offline and never trips GitHub's unauthenticated rate limit (a 403).
      await context.route('https://api.github.com/repos/*/*/releases/latest', (route) => route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ assets: [
          { name: 'Kition-arm64.dmg', browser_download_url: 'https://example.invalid/Kition-arm64.dmg' },
          { name: 'Kition-setup.exe', browser_download_url: 'https://example.invalid/Kition-setup.exe' },
        ] }),
      }))
      // The home page frames Showcase replays from /showcase/embed/<kit>. Answer with a stand-in
      // page that says its stage shows, as an embed does: this check is about the home page; the
      // embeds and the framing are check-showcase.mjs's.
      await context.route('**/showcase/embed/*', (route) => route.fulfill({
        status: 200,
        contentType: 'text/html; charset=utf-8',
        body: STAND_IN_EMBED,
      }))
      for (const path of PATHS) {
        const tag = `${path} @${vp.width}`
        const page = await context.newPage()
        const errors = []
        // Failed loads, so a resource error in the console can be traced to its URL.
        page.on('response', (r) => { if (r.status() >= 400 && !r.url().includes('/api/')) errors.push(`http ${r.status()}: ${r.url()}`) })
        page.on('requestfailed', (r) => { if (!r.url().includes('/api/')) errors.push(`request failed: ${r.url()} ${r.failure()?.errorText ?? ''}`) })
        page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`))
        page.on('console', (msg) => {
          if (msg.type() !== 'error') return
          if ((msg.location()?.url ?? '').includes('/api/') || msg.text().includes('/api/')) return
          errors.push(`console: ${msg.text()}${msg.location()?.url ? ` (${msg.location().url})` : ''}`)
        })
        await page.goto(origin + path, { waitUntil: 'load' })
        await page.evaluate(() => document.fonts?.ready)
        await sleep(300)
        const slug = (path === '/' ? 'home' : path.slice(1).replace(/\//g, '-')) + `-${vp.width}`

        const h1 = await page.locator('h1').count()
        report(h1 === 1, `${tag} exactly one h1`, h1 === 1 ? '' : `found ${h1}`)

        const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
        report(over <= 0, `${tag} no horizontal overflow`, over <= 0 ? '' : `scrollWidth exceeds innerWidth by ${over}px`)

        const labels = await navLabels(page, vp.width)
        const navOk = JSON.stringify(labels) === JSON.stringify(NAV)
        report(navOk, `${tag} nav labels`, navOk ? '' : JSON.stringify(labels))

        if (path === '/') await homeChecks(page, tag, slug, { reduced, verbs, startVerb, release, shots, report })
        if (path === '/' && browserName === 'chromium') await throttledPictures(context, origin, tag, report)

        await page.screenshot({ path: join(shots, `${slug}.png`), fullPage: true })
        report(errors.length === 0, `${tag} no page or console errors`, errors.slice(0, 3).join(' | '))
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

/** The header's nav labels, a group by its name; under the desktop breakpoint, from the opened mobile menu. */
async function navLabels(page, width) {
  if (width < 1200) {
    await page.getByRole('button', { name: 'Open menu' }).click()
    const labels = await page.locator('nav[aria-label="Mobile"] > a, nav[aria-label="Mobile"] > div > span:first-child').allTextContents()
    await page.getByRole('button', { name: 'Close menu' }).click()
    return labels.map((s) => s.trim())
  }
  return (await page.locator('nav[aria-label="Primary"] > a, nav[aria-label="Primary"] > [data-nav-group] > a').allInnerTexts()).map((s) => s.trim())
}

async function homeChecks(page, tag, slug, { reduced, verbs, startVerb, release, shots, report }) {
  const hero = page.locator('.hero').first()
  await page.evaluate(() => window.scrollTo(0, 0))

  if (reduced) {
    await sleep(6000)
    const verb = (await page.getByTestId('verb').innerText()).trim()
    report(verb === startVerb, `${tag} hero stays on "${startVerb}" under reduced motion`, verb === startVerb ? '' : `shows "${verb}"`)
    await hero.screenshot({ path: join(shots, `${slug}-hero.png`) })
  } else {
    const a = await hero.screenshot({ path: join(shots, `${slug}-hero-a.png`) })
    await sleep(2800)
    const b = await hero.screenshot({ path: join(shots, `${slug}-hero-b.png`) })
    report(!a.equals(b), `${tag} hero moves (two screenshots 2.8s apart differ)`)

    // Verb and counter must name the same kit. Read both in one frame, once the scramble has settled.
    const samples = []
    for (let i = 0; i < 3; i++) {
      if (i) await sleep(2600)
      let s = null
      for (let t = 0; t < 30 && !s; t++) {
        const got = await page.evaluate(() => ({
          verb: document.querySelector('[data-testid="verb"]')?.textContent?.trim() ?? '',
          tick: document.querySelector('[data-testid="tick"]')?.textContent?.trim() ?? '',
        }))
        if (verbs.has(got.verb)) s = got
        else await sleep(50)
      }
      samples.push(s)
    }
    const bad = samples.map((s, i) => {
      if (!s) return `sample ${i + 1}: verb never settled on a known kit verb`
      const id = verbs.get(s.verb)
      const m = /(\d+)\s*\/\s*(\d+)\s*(\S+)\s+kit/.exec(s.tick)
      if (!m) return `sample ${i + 1}: unreadable tick "${s.tick}"`
      return m[3] === id ? null : `sample ${i + 1}: verb "${s.verb}" (${id}) vs tick "${s.tick}"`
    }).filter(Boolean)
    const seen = samples.filter(Boolean).map((s) => s.verb)
    report(bad.length === 0, `${tag} hero verb and counter name the same kit (3 samples)`, bad.length ? bad.join('; ') : seen.join(' · '))
  }

  // Live kit windows: no frames on load; near the viewport they mount at most FRAME_SLOTS at a
  // time, and once scrolled through, all six are live.
  const framesAtLoad = await page.locator('#live iframe').count()
  report(framesAtLoad === 0, `${tag} kit windows mount no frames on load`, framesAtLoad ? `found ${framesAtLoad}` : '')
  await page.evaluate(() => {
    const w = window
    w.__kwLoading = 0
    w.__kwTimer = setInterval(() => { w.__kwLoading = Math.max(w.__kwLoading, document.querySelectorAll('#live .kwin-stage[data-frame="loading"]').length) }, 5)
  })
  await page.evaluate(() => document.getElementById('live')?.scrollIntoView({ block: 'start' }))
  await sleep(900)
  for (let i = 0; i < 6; i++) {
    await page.evaluate((k) => document.querySelectorAll('#live .kwin')[k]?.scrollIntoView({ block: 'center' }), i)
    await page.waitForFunction((k) => document.querySelectorAll('#live .kwin-stage')[k]?.dataset.frame === 'live', i, { timeout: 15000 }).catch(() => {})
  }
  const wins = await page.evaluate(() => {
    clearInterval(window.__kwTimer)
    return { loading: window.__kwLoading, phases: [...document.querySelectorAll('#live .kwin-stage')].map((s) => s.dataset.frame), frames: document.querySelectorAll('#live iframe').length }
  })
  report(wins.loading > 0 && wins.loading <= FRAME_SLOTS, `${tag} kit windows load at most ${FRAME_SLOTS} frames at a time`, `at most ${wins.loading} at once`)
  const allLive = wins.frames === 6 && wins.phases.every((p) => p === 'live')
  report(allLive, `${tag} kit windows mount six replay frames near the viewport, each live once its embed says its stage shows`, allLive ? '' : JSON.stringify(wins.phases))
  await page.evaluate(() => document.getElementById('live')?.scrollIntoView({ block: 'start' }))
  await sleep(600)
  await page.locator('#live').screenshot({ path: join(shots, `${slug}-kit-windows.png`) })
  await page.evaluate(() => window.scrollTo(0, 0))

  // The kits grid comes after the live windows, scrolls normally (no pinned stage) and, once in
  // view, deals its cards into the grid and settles within about a second.
  const order = await page.evaluate(() => {
    const live = document.getElementById('live')
    const kits = document.getElementById('kits')
    return !!live && !!kits && !!(live.compareDocumentPosition(kits) & Node.DOCUMENT_POSITION_FOLLOWING)
  })
  report(order, `${tag} live kit windows come before the kits grid`)
  const fan = await page.evaluate(() => {
    const s = document.querySelector('.kl .fan-stage')
    return { h: document.getElementById('kits').offsetHeight, vh: window.innerHeight, pos: s ? getComputedStyle(s).position : '' }
  })
  const unpinned = fan.pos !== 'sticky' && fan.h <= fan.vh * 1.2
  report(unpinned, `${tag} kits grid scrolls normally`, unpinned ? '' : `position=${fan.pos} height=${fan.h} vh=${fan.vh}`)
  await page.evaluate(() => document.getElementById('kits')?.scrollIntoView({ block: 'start' }))
  await sleep(1600)
  const settled = await page.evaluate(() => ({
    dealing: !!document.querySelector('.kl .fan-grid.deal'),
    num: document.querySelector('.kl .fan-meter .num')?.textContent?.trim() ?? '',
    cards: document.querySelectorAll('.kl .fan-grid .ft').length,
    moved: [...document.querySelectorAll('.kl .fan-grid .ft')].filter((t) => getComputedStyle(t).transform !== 'none' || getComputedStyle(t).opacity !== '1').length,
  }))
  const ok = !settled.dealing && settled.moved === 0 && Number(settled.num) === settled.cards
  report(ok, `${tag} kits grid settles after its entrance`, ok ? '' : JSON.stringify(settled))
  await page.locator('#kits').screenshot({ path: join(shots, `${slug}-kits.png`) })
  await page.evaluate(() => window.scrollTo(0, 0))

  // Nothing pins the page: no section taller than 1.6 screens holds a sticky child of near
  // screen height (the old scroll-scrubbed stages). A short sticky sidebar is fine.
  const pinned = await page.evaluate(() => {
    const vh = window.innerHeight
    const boxes = new Set([...document.querySelectorAll('section'), ...document.querySelectorAll('.kl > *')])
    const name = (el) => `${el.tagName.toLowerCase()}${el.id ? `#${el.id}` : ''}${[...el.classList].map((c) => `.${c}`).join('')}`
    const bad = []
    for (const box of boxes) {
      if (box.offsetHeight <= vh * 1.6) continue
      for (const el of box.querySelectorAll('*')) {
        if (getComputedStyle(el).position === 'sticky' && el.offsetHeight >= vh * 0.6) bad.push(`${name(box)} h=${box.offsetHeight} pins ${name(el)} h=${el.offsetHeight}`)
      }
    }
    return { bad, vh }
  })
  report(pinned.bad.length === 0, `${tag} no section pins the viewport`, pinned.bad.slice(0, 3).join(' | '))

  // The download finale is one screen, scrolls normally, has no scroll hint and, the first time it
  // comes into view, grows from a button to the full panel within about a second.
  const fin0 = await page.evaluate(() => {
    const d = document.getElementById('download')
    const st = d?.querySelector('.dl-stage')
    return {
      h: d?.offsetHeight ?? 0,
      vh: window.innerHeight,
      sticky: !!d && [...d.querySelectorAll('*')].some((el) => getComputedStyle(el).position === 'sticky'),
      stage: st ? getComputedStyle(st).position : '',
      hint: /keep scrolling/i.test(d?.textContent ?? ''),
      enter: !!d?.classList.contains('enter'),
    }
  })
  const finFlat = fin0.h > 0 && fin0.h <= fin0.vh * 1.6 && !fin0.sticky && !fin0.hint
  report(finFlat, `${tag} download finale scrolls normally (no pin, no scroll hint)`, finFlat ? '' : JSON.stringify(fin0))
  report(reduced ? !fin0.enter : fin0.enter, `${tag} download finale ${reduced ? 'shows the full panel under reduced motion' : 'waits below the fold for its entrance'}`, JSON.stringify({ enter: fin0.enter }))
  await page.evaluate(() => {
    const d = document.getElementById('download')
    window.scrollTo(0, d.getBoundingClientRect().top + window.scrollY - window.innerHeight * 0.1)
  })
  if (!reduced) {
    await sleep(450)
    await page.screenshot({ path: join(shots, `${slug}-finale-entering.png`) })
  }
  await sleep(1400)
  const finSettled = await page.evaluate(() => {
    const d = document.getElementById('download')
    const bg = d.querySelector('.dl-bg')
    const after = d.querySelector('.dl-after')
    const r = bg.getBoundingClientRect()
    const st = d.querySelector('.dl-stage').getBoundingClientRect()
    return {
      cls: d.className,
      full: !!d.querySelector('.dl-panel.full'),
      bg: getComputedStyle(bg).transform,
      fills: Math.abs(r.width - st.width) < 2 && Math.abs(r.height - st.height) < 2,
      after: getComputedStyle(after).opacity,
      inert: after.inert,
      buttons: [...after.querySelectorAll('button')].map((b) => b.textContent.replace(/[↓→]/g, '').trim()),
      pre: d.querySelector('.dl-pre')?.textContent ?? '',
    }
  })
  const finFull = !/\b(enter|go)\b/.test(finSettled.cls) && finSettled.full && finSettled.bg === 'none' && finSettled.fills && finSettled.after === '1' && !finSettled.inert
  // Released: two buttons, both downloads. Before: exactly the one pre-release button, no download
  // button, and the release month beside it.
  const finButtons = release.released
    ? finSettled.buttons.length === 2 && finSettled.buttons.every((t) => /^Download\b/.test(t)) && finSettled.buttons.some((t) => /^Download for /.test(t))
    : finSettled.buttons.length === 1 && finSettled.buttons[0] === release.label && finSettled.pre.includes(release.note)
  const finOk = finFull && finButtons
  const finName = release.released ? 'both downloads' : `only "${release.label}" and "${release.note}" (before the first release)`
  report(finOk, `${tag} download finale settles full with ${finName}`, finOk ? '' : JSON.stringify(finSettled))
  await page.locator('#download').screenshot({ path: join(shots, `${slug}-finale-settled.png`) })
  await page.evaluate(() => window.scrollTo(0, 0))

  // Sticky download bar: on after the hero, off at the finale.
  const barOn = () => page.evaluate(() => {
    const bar = document.querySelector('.dbar')
    if (!bar) return { on: false, why: 'no .dbar' }
    const r = bar.getBoundingClientRect()
    const cs = getComputedStyle(bar)
    const on = bar.classList.contains('on') && Number(cs.opacity) > 0.9 && r.top >= 0 && r.bottom <= window.innerHeight
    return { on, why: `class=${bar.className} opacity=${cs.opacity} top=${Math.round(r.top)} bottom=${Math.round(r.bottom)} vh=${window.innerHeight}` }
  })
  await page.evaluate(() => {
    const h = document.querySelector('.kl .hero')
    window.scrollTo(0, h.getBoundingClientRect().bottom + window.scrollY + 300)
  })
  await sleep(900)
  const after = await barOn()
  report(after.on, `${tag} sticky bar visible after the hero`, after.on ? '' : after.why)
  await page.screenshot({ path: join(shots, `${slug}-bar.png`) })

  await page.evaluate(() => {
    const d = document.getElementById('download')
    window.scrollTo(0, d.getBoundingClientRect().top + window.scrollY + 10)
  })
  await sleep(900)
  const fin = await barOn()
  report(!fin.on, `${tag} sticky bar hidden at the finale (#download)`, fin.on ? fin.why : '')
  await page.screenshot({ path: join(shots, `${slug}-finale.png`) })
  console.log(`#    ${tag} page height ${await page.evaluate(() => document.documentElement.scrollHeight)}px`)
  await page.evaluate(() => window.scrollTo(0, 0))
}

/**
 * Chromium on DevTools' Fast 3G: the kit windows in view show their pictures within
 * PICTURE_BUDGET_MS of the section scrolling into view, before any frame shows.
 */
async function throttledPictures(context, origin, tag, report) {
  const page = await context.newPage()
  const cdp = await context.newCDPSession(page)
  const { latency, down, up } = PROFILES.fast3g
  await cdp.send('Network.enable')
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true })
  await cdp.send('Network.emulateNetworkConditions', { offline: false, latency, downloadThroughput: down, uploadThroughput: up })
  await page.goto(origin + '/', { waitUntil: 'load', timeout: 120000 })
  const t = await page.evaluate(async (budget) => {
    const t0 = performance.now()
    document.getElementById('live').scrollIntoView({ block: 'start', behavior: 'instant' })
    const inView = [...document.querySelectorAll('#live .kwin')].filter((w) => {
      const r = w.querySelector('.kwin-stage').getBoundingClientRect()
      return r.bottom > 0 && r.top < innerHeight
    })
    const shown = (img) => img && img.complete && img.naturalWidth > 0
    while (performance.now() - t0 < budget * 3 && !inView.every((w) => shown(w.querySelector('.kwin-pic img')))) await new Promise((r) => setTimeout(r, 20))
    return { ms: Math.round(performance.now() - t0), n: inView.length, all: inView.every((w) => shown(w.querySelector('.kwin-pic img'))) }
  }, PICTURE_BUDGET_MS)
  const ok = t.n > 0 && t.all && t.ms <= PICTURE_BUDGET_MS
  report(ok, `${tag} on Fast 3G the kit windows in view show their pictures within ${PICTURE_BUDGET_MS} ms`, `${t.n} in view, ${t.all ? `all shown at ${t.ms} ms` : `not all shown after ${t.ms} ms`}`)
  await page.close()
}

// Run as a script, also through the package's bin link.
if (process.argv[1] && realpathSync(resolve(process.argv[1])) === fileURLToPath(import.meta.url)) {
  main().catch((e) => {
    console.error(`FAIL ${e?.stack ?? e}`)
    process.exit(1)
  })
}
