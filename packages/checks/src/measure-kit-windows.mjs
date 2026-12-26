#!/usr/bin/env node
/**
 * Measures kition.ai's kit windows (the home page's "Watch the kits work", #live): for each window,
 * how long after it scrolls into view a document picture is visible and the replay is animating,
 * and what the six frames download (requests and bytes on the wire).
 *
 *   node packages/checks/src/measure-kit-windows.mjs                      # kition.ai's build
 *   node packages/checks/src/measure-kit-windows.mjs --dist <dir>         # another build
 *   node packages/checks/src/measure-kit-windows.mjs --url https://kition.ai
 *   ... --runs chromium-desktop,chromium-phone,webkit-phone --profiles none,fast3g,slow4g --json out.json
 *
 * A build is served over HTTPS and HTTP/2 (a self-signed certificate made with `openssl`), with the
 * edge's caching (the build's `_headers`, written by deploy/cloudflare/prepare.mjs: immutable files;
 * every other file `max-age=0, must-revalidate` with an ETag, answered 304 when it matches) and
 * compressed like Cloudflare does (Brotli or gzip for text). Each run starts with an empty cache.
 *
 * Network profiles: `none`; `fast3g` (DevTools' Fast 3G: 562.5 ms latency, 1.44 Mbit/s down,
 * 675 kbit/s up); `slow4g` (a slow 4G link: 150 ms latency, 1.6 Mbit/s down, 750 kbit/s up).
 * Chromium is throttled by DevTools' network emulation (CDP); WebKit, which has none, by the local
 * server (each response waits the latency, then all of them share the bandwidth), or with --url by a
 * route that delays each response the same way (Playwright turns WebKit's HTTP cache off then).
 *
 * The visitor: on a desktop (1440 x 900) the page loads, then #live is scrolled into view and all
 * six windows are timed from that moment. On a phone (390 x 844, iPhone) the windows are stacked:
 * #live is scrolled into view, then the next window every 2.5 s; each window is timed from the moment
 * it was scrolled into view. A window shows a picture when an image in it (its own picture, or the
 * frame's) is loaded and visible; it animates when its frame is visible and the frame's stage plays
 * (`#shot.stg-on`). Uses the browsers in the shared Playwright cache; it never installs any.
 */
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, realpathSync, statSync } from 'node:fs'
import { mkdtemp, readFile, writeFile } from 'node:fs/promises'
import { createSecureServer } from 'node:http2'
import { tmpdir } from 'node:os'
import { extname, join, resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { brotliCompressSync, constants as zc, gzipSync } from 'node:zlib'
import { createHash } from 'node:crypto'
import { TYPES, firstFile, staticCandidates } from './check-landing.mjs'

const here = dirname(fileURLToPath(import.meta.url))
const ROOT = resolve(here, '../../..')

/** Latency in ms, throughput in bytes per second. */
export const PROFILES = {
  none: null,
  fast3g: { latency: 562.5, down: (1.6 * 1e6 * 0.9) / 8, up: (750 * 1e3 * 0.9) / 8 },
  slow4g: { latency: 150, down: (1.6 * 1e6) / 8, up: (750 * 1e3) / 8 },
}

export const RUNS = {
  'chromium-desktop': { browser: 'chromium', viewport: { width: 1440, height: 900 }, phone: false },
  'chromium-phone': { browser: 'chromium', viewport: { width: 390, height: 844 }, phone: true },
  'webkit-phone': { browser: 'webkit', viewport: { width: 390, height: 844 }, phone: true },
}

const PHONE_DWELL = 2500
const CAP = { none: 20000, fast3g: 60000, slow4g: 45000 }

export function parseArgs(argv) {
  const get = (name) => {
    const i = argv.indexOf(name)
    return i >= 0 ? argv[i + 1] : undefined
  }
  const list = (v, all) => (v ? v.split(',').map((s) => s.trim()).filter(Boolean) : Object.keys(all))
  const runs = list(get('--runs'), RUNS)
  const profiles = list(get('--profiles'), PROFILES)
  for (const r of runs) if (!RUNS[r]) throw new Error(`--runs: unknown run ${r} (${Object.keys(RUNS).join(', ')})`)
  for (const p of profiles) if (!(p in PROFILES)) throw new Error(`--profiles: unknown profile ${p} (${Object.keys(PROFILES).join(', ')})`)
  const url = get('--url')
  return { runs, profiles, url: url ? url.replace(/\/$/, '') : null, dist: url ? null : resolve(get('--dist') ?? join(ROOT, 'sites/kition.ai/dist')), json: get('--json') ?? null, label: get('--label') ?? '' }
}

/** The build's `_headers` (Cloudflare's format) as [pattern, headers] pairs; `*` matches anything. */
export function parseHeaders(text) {
  const rules = []
  let cur = null
  for (const line of text.split('\n')) {
    if (!line.trim() || line.trimStart().startsWith('#')) continue
    if (!/^\s/.test(line)) {
      cur = { pattern: line.trim(), headers: {} }
      rules.push(cur)
    } else if (cur) {
      const i = line.indexOf(':')
      if (i > 0) cur.headers[line.slice(0, i).trim()] = line.slice(i + 1).trim()
    }
  }
  return rules.map((r) => [new RegExp(`^${r.pattern.split('*').map((s) => s.replace(/[.+?^${}()|[\]\\]/g, '\\$&')).join('.*')}$`), r.headers])
}

export const REVALIDATE = 'public, max-age=0, must-revalidate'

/** The Cache-Control of a path: its `_headers` rule, else revalidated on every use. */
export function cacheControlOf(rules, path) {
  for (const [re, h] of rules) if (re.test(path) && h['Cache-Control']) return h['Cache-Control']
  return REVALIDATE
}

const TEXT = new Set(['.html', '.js', '.mjs', '.css', '.json', '.svg', '.txt', '.xml', '.md'])

/**
 * A link shared by every response: each waits `latency`, then its bytes go through the one
 * `down` bytes-per-second pipe in turn, chunk by chunk, interleaved with the others.
 */
export function makeLink(profile, now = () => performance.now()) {
  let free = 0
  return {
    /** When (ms, on `now`'s clock) a chunk of `bytes` sent from `start` has passed the link. */
    slot(bytes, start) {
      const begin = Math.max(start, free, now())
      free = begin + (bytes / profile.down) * 1000
      return free
    },
  }
}

const sleepUntil = (t) => new Promise((r) => setTimeout(r, Math.max(0, t - performance.now())))

/** Serves `root` like the edge (see the file's comment), optionally throttled by `profile`. */
export async function serveBuild(root, getProfile) {
  const dir = await mkdtemp(join(tmpdir(), 'kw-cert-'))
  execFileSync('openssl', ['req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-keyout', join(dir, 'k.pem'), '-out', join(dir, 'c.pem'), '-days', '2', '-subj', '/CN=127.0.0.1'], { stdio: 'ignore' })
  const headersFile = join(root, '_headers')
  const rules = existsSync(headersFile) ? parseHeaders(readFileSync(headersFile, 'utf8')) : parseHeaders('/assets/*\n  Cache-Control: public, max-age=31536000, immutable\n')
  const etags = new Map()
  const etagOf = (file) => {
    const st = statSync(file)
    const key = `${file}:${st.mtimeMs}:${st.size}`
    if (!etags.has(key)) etags.set(key, `"${createHash('sha1').update(readFileSync(file)).digest('hex').slice(0, 16)}"`)
    return etags.get(key)
  }
  let link = null
  /** What reached the server: [path, status, bytes] for each response, for the counts. */
  const served = []
  const server = createSecureServer({ key: readFileSync(join(dir, 'k.pem')), cert: readFileSync(join(dir, 'c.pem')), allowHTTP1: true }, async (req, res) => {
    const t0 = performance.now()
    const profile = getProfile()
    if (profile && !link) link = makeLink(profile)
    if (!profile) link = null
    const url = new URL(req.url ?? '/', 'https://x')
    const file = await firstFile(staticCandidates(root, url.pathname))
    const send = async (status, headers, body) => {
      served.push([url.pathname, status, body?.length ?? 0, String(req.headers.referer ?? '')])
      if (profile) await sleepUntil(t0 + profile.latency)
      res.writeHead(status, headers)
      if (!body || req.method === 'HEAD') return res.end()
      if (!profile) return res.end(body)
      for (let at = 0; at < body.length; at += 16384) {
        const chunk = body.subarray(at, at + 16384)
        await sleepUntil(link.slot(chunk.length, performance.now()))
        if (res.destroyed) return
        res.write(chunk)
      }
      res.end()
    }
    if (!file) return send(404, { 'content-type': 'text/plain' }, Buffer.from('not found'))
    const ext = extname(file)
    const cc = cacheControlOf(rules, url.pathname)
    const headers = { 'content-type': TYPES[ext] ?? 'application/octet-stream', 'cache-control': cc }
    if (!cc.includes('immutable')) {
      headers.etag = etagOf(file)
      if (req.headers['if-none-match'] === headers.etag) return send(304, headers, null)
    }
    let body = await readFile(file)
    const ae = String(req.headers['accept-encoding'] ?? '')
    if (TEXT.has(ext)) {
      if (/\bbr\b/.test(ae)) { body = brotliCompressSync(body, { params: { [zc.BROTLI_PARAM_QUALITY]: 5 } }); headers['content-encoding'] = 'br' }
      else if (/\bgzip\b/.test(ae)) { body = gzipSync(body); headers['content-encoding'] = 'gzip' }
    }
    headers['content-length'] = String(body.length)
    return send(200, headers, body)
  })
  await new Promise((ok) => server.listen(0, '127.0.0.1', ok))
  return { server, served, origin: `https://127.0.0.1:${server.address().port}`, reset: () => { link = null } }
}

/** Installs the in-page poller: per window, when it was mounted, showed a picture and animated. */
function installPoller() {
  const wins = [...document.querySelectorAll('#live .kwin')]
  const t = () => performance.now()
  const shown = (el) => {
    for (let e = el; e && e.nodeType === 1; e = e.parentElement) {
      const cs = getComputedStyle(e)
      if (cs.visibility === 'hidden' || cs.display === 'none' || Number(cs.opacity) < 0.5) return false
    }
    return true
  }
  const loaded = (img) => img && img.complete && img.naturalWidth > 0
  const state = wins.map((w) => ({ kit: w.querySelector('.kwin-name')?.textContent?.trim() ?? '', seen: null, mount: null, pic: null, anim: null }))
  window.__kwm = state
  const tick = () => {
    const now = t()
    wins.forEach((w, i) => {
      const s = state[i]
      const frame = w.querySelector('iframe')
      if (frame && s.mount === null) s.mount = now
      let doc = null
      try { doc = frame?.contentDocument ?? null } catch { doc = null }
      const frameShown = frame && shown(frame)
      if (s.pic === null) {
        const own = [...w.querySelectorAll('img')].some((img) => loaded(img) && shown(img))
        const inFrame = frameShown && doc && (loaded(doc.querySelector('#shot-img')) || doc.querySelector('#shot .stg-cv'))
        if (own || inFrame) s.pic = now
      }
      if (s.anim === null && frameShown && doc?.querySelector('#shot.stg-on')) s.anim = now
    })
  }
  window.__kwmTimer = setInterval(tick, 25)
  tick()
}

const pct = (xs, p) => {
  const v = xs.filter((x) => x !== null).sort((a, b) => a - b)
  if (!v.length) return null
  return v[Math.min(v.length - 1, Math.floor((p / 100) * v.length))]
}

async function measureOnce(pw, base, runName, profileName, server) {
  const run = RUNS[runName]
  const profile = PROFILES[profileName]
  const engine = pw[run.browser]
  const browser = await engine.launch()
  const device = run.phone ? (run.browser === 'webkit' ? pw.devices['iPhone 13'] : { ...pw.devices['iPhone 13'], defaultBrowserType: 'chromium' }) : null
  const context = await browser.newContext({
    ...(device ? { userAgent: device.userAgent, deviceScaleFactor: device.deviceScaleFactor, isMobile: run.browser === 'chromium' ? true : device.isMobile, hasTouch: true } : {}),
    viewport: run.viewport,
    ignoreHTTPSErrors: true,
    reducedMotion: 'no-preference',
  })
  // Stay off the network beyond the measured host; the download buttons' GitHub call gets a fixture.
  const host = new URL(base).host
  await context.route((u) => u.host !== host, (route) => (route.request().url().startsWith('https://api.github.com/') ? route.fulfill({ status: 200, contentType: 'application/json', body: '{"assets":[]}' }) : route.abort()))
  const page = await context.newPage()
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  // Throttling: CDP in Chromium; WebKit by the server (a local build) or a delaying route (--url).
  let throttledBy = 'none'
  if (profile && run.browser === 'chromium') {
    const cdp = await context.newCDPSession(page)
    await cdp.send('Network.enable')
    await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: profile.latency, downloadThroughput: profile.down, uploadThroughput: profile.up })
    throttledBy = 'CDP'
  } else if (profile && server) {
    server.profile = profile
    throttledBy = 'server'
  } else if (profile) {
    const link = makeLink(profile)
    await context.route((u) => u.host === host, async (route) => {
      const t0 = performance.now()
      const resp = await route.fetch()
      const body = await resp.body()
      await sleepUntil(t0 + profile.latency)
      await sleepUntil(link.slot(body.length, performance.now()))
      await route.fulfill({ response: resp, body })
    })
    throttledBy = 'route (HTTP cache off)'
  }
  if (server && !(profile && run.browser !== 'chromium')) server.profile = null
  server?.reset()

  const frameReqs = []
  const mainReqs = []
  page.on('requestfinished', async (req) => {
    const inFrame = req.frame() !== page.mainFrame()
    let bytes = 0
    try {
      const s = await req.sizes()
      bytes = s.responseBodySize + s.responseHeadersSize
    } catch { /* gone with the page */ }
    ;(inFrame ? frameReqs : mainReqs).push({ url: req.url(), frame: inFrame ? req.frame().url() : '', bytes, at: performance.now() })
  })

  await page.goto(`${base}/`, { waitUntil: 'load', timeout: 120000 })
  await page.waitForTimeout(500)
  await page.evaluate(installPoller)
  const kits = await page.evaluate(() => window.__kwm.map((s) => s.kit))
  const scrollTo = async (i) => page.evaluate((k) => {
    const el = k < 0 ? document.getElementById('live') : document.querySelectorAll('#live .kwin')[k]
    el.scrollIntoView({ block: k < 0 ? 'start' : 'center', behavior: 'instant' })
    return performance.now()
  }, i)
  const seen = new Array(kits.length).fill(null)
  const inView = () => page.evaluate(() => [...document.querySelectorAll('#live .kwin')].map((w) => {
    const r = w.querySelector('.kwin-stage').getBoundingClientRect()
    return r.bottom > 0 && r.top < innerHeight
  }))
  const markSeen = async (at) => (await inView()).forEach((v, i) => { if (v && seen[i] === null) seen[i] = at })
  const cap = CAP[profileName]
  const start = await scrollTo(-1)
  const nodeStart = performance.now()
  await markSeen(start)
  if (run.phone) {
    for (let i = 0; i < kits.length; i++) {
      if (seen[i] !== null) continue
      await page.waitForTimeout(PHONE_DWELL)
      await markSeen(await scrollTo(i))
    }
  }
  const done = () => page.evaluate(() => window.__kwm.every((s) => s.anim !== null))
  const until = Date.now() + cap
  while (Date.now() < until && !(await done())) await page.waitForTimeout(200)
  await page.waitForTimeout(300)
  const state = await page.evaluate(() => window.__kwm)
  await browser.close()

  const windows = state.map((s, i) => ({
    kit: s.kit,
    mount: s.mount === null ? null : Math.round(s.mount - start),
    picture: s.pic === null || seen[i] === null ? null : Math.max(0, Math.round(s.pic - seen[i])),
    animating: s.anim === null || seen[i] === null ? null : Math.max(0, Math.round(s.anim - seen[i])),
  }))
  // What the frames fetched until the last window animated (or the end of the run).
  const lastAnim = state.every((x) => x.anim !== null) ? Math.max(...state.map((x) => x.anim)) : null
  const toAnim = lastAnim === null ? frameReqs : frameReqs.filter((r) => r.at <= nodeStart + (lastAnim - start) + 50)
  const perFrame = new Map()
  for (const r of toAnim) perFrame.set(r.frame, (perFrame.get(r.frame) ?? 0) + 1)
  return {
    run: runName,
    profile: profileName,
    throttledBy,
    windows,
    pictureMedian: pct(windows.map((w) => w.picture), 50),
    pictureMax: windows.some((w) => w.picture === null) ? null : pct(windows.map((w) => w.picture), 100),
    animatingMedian: pct(windows.map((w) => w.animating), 50),
    animatingMax: windows.some((w) => w.animating === null) ? null : pct(windows.map((w) => w.animating), 100),
    frameRequests: toAnim.length,
    frameBytes: toAnim.reduce((n, r) => n + r.bytes, 0),
    frameRequestsPerFrame: Math.round(toAnim.length / Math.max(1, perFrame.size)),
    frameRequestsAll: frameReqs.length,
    frameBytesAll: frameReqs.reduce((n, r) => n + r.bytes, 0),
    errors,
  }
}

const fmt = (v) => (v === null ? '—' : String(v))
const kb = (b) => `${(b / 1024).toFixed(0)} KB`

async function main() {
  const opts = parseArgs(process.argv.slice(2))
  const pw = await import('playwright')
  let server = null
  let base = opts.url
  if (!base) {
    if (!existsSync(join(opts.dist, 'index.html'))) throw new Error(`${opts.dist}/index.html is missing: run pnpm build:ai first`)
    const s = { profile: null }
    const served = await serveBuild(opts.dist, () => s.profile)
    server = Object.assign(s, served)
    base = served.origin
  }
  console.log(`# kit windows · ${opts.label || (opts.url ?? opts.dist)} · ${base}`)
  const results = []
  try {
    for (const run of opts.runs) {
      for (const profile of opts.profiles) {
        const r = await measureOnce(pw, base, run, profile, server)
        results.push(r)
        console.log(`${run.padEnd(17)} ${profile.padEnd(7)} picture median ${fmt(r.pictureMedian)} max ${fmt(r.pictureMax)} ms · animating median ${fmt(r.animatingMedian)} max ${fmt(r.animatingMax)} ms · frames until animating ${r.frameRequests} requests ${kb(r.frameBytes)} (${r.frameRequestsPerFrame} a frame; ${r.frameRequestsAll} / ${kb(r.frameBytesAll)} in the run) · throttle ${r.throttledBy}${r.errors.length ? ` · ${r.errors.length} page errors: ${r.errors[0]}` : ''}`)
        console.log(`    ${r.windows.map((w) => `${w.kit} mount ${fmt(w.mount)} pic ${fmt(w.picture)} anim ${fmt(w.animating)}`).join(' | ')}`)
      }
    }
  } finally {
    server?.server.close()
  }
  if (opts.json) await writeFile(opts.json, JSON.stringify({ label: opts.label, base: opts.url ?? opts.dist, results }, null, 2))
}

if (process.argv[1] && realpathSync(resolve(process.argv[1])) === fileURLToPath(import.meta.url)) {
  main().catch((e) => {
    console.error(`FAIL ${e?.stack ?? e}`)
    process.exit(1)
  })
}

