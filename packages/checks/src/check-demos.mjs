#!/usr/bin/env node
/**
 * Whether the editors a visitor tries on developer.kition.ai open. It opens the playground once a kit,
 * in headless Chromium, and waits for the page to say the kit's default sample is open. Run it after
 * the kits host is updated and after a deploy of developer.kition.ai:
 *
 *   node packages/checks/src/check-demos.mjs [--site <base URL>] [<kit> ...]
 *
 * One line a kit: `ok`, `FAIL` (the editor broke, with what went wrong) or `SLOW` (the connection
 * from this computer dropped, or was still downloading when the time was up, which says nothing about
 * the editor: run it again). It exits 1 unless every kit is ok. One kit at a time, since each downloads
 * 7 to 13 MB and the page gives up on an editor after 90 seconds.
 */
import { pathToFileURL } from 'node:url'
import { LIVE_KITS } from './check-fresh.mjs'

export const SITE = 'https://developer.kition.ai'
const LIMIT_MS = 100_000

/** `--site <base>` and the kits named (none: all of them). Throws for a kit that has no live demo. */
export function options(argv) {
  const args = [...argv]
  const at = args.indexOf('--site')
  const site = at < 0 ? SITE : args.splice(at, 2)[1]
  if (!site || !/^https?:\/\//.test(site)) throw new Error('--site needs a base URL')
  const unknown = args.filter((kit) => !LIVE_KITS.includes(kit))
  if (unknown.length) throw new Error(`no live demo of ${unknown.join(', ')}: ${LIVE_KITS.join(', ')}`)
  return { site: site.replace(/\/+$/, ''), kits: args.length ? args : LIVE_KITS }
}

/** A request that failed on the way, not because of what the servers sent (a 404, a refused frame). */
export const dropped = (error) => /ERR_(TIMED_OUT|CONNECTION_|NETWORK_|INTERNET_DISCONNECTED|NAME_NOT_RESOLVED|ADDRESS_|EMPTY_RESPONSE|HTTP2_|QUIC_|SSL_)|^page\.goto: Timeout/.test(error)

/**
 * What one visit showed. `status` is the frame's data-status, `problems` the page errors and the
 * requests the servers refused, `drops` the requests that failed on the way, `pending` how many
 * downloads had not ended. An editor that did not open while files were missing for one of the last
 * two reasons, with nothing else wrong, is not known to be broken.
 */
export function verdict({ status, problems, drops, pending }) {
  if (problems.length) return 'FAIL'
  if (drops.length) return 'SLOW'
  if (status === 'ready') return 'ok'
  return pending > 0 ? 'SLOW' : 'FAIL'
}

async function visit(browser, site, kit) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } })
  const page = await context.newPage()
  const problems = []
  const drops = []
  const failed = (error, what) => (dropped(error) ? drops : problems).push(`${error} ${what}`.trim().slice(0, 200))
  const open = new Set()
  let bytes = 0
  const start = Date.now()
  await page.route(/googletagmanager|google-analytics|cloudflareinsights/, (route) => route.abort())
  const ours = (url) => !/googletagmanager|google-analytics|cloudflareinsights/.test(url)
  page.on('pageerror', (error) => problems.push(String(error).slice(0, 200)))
  page.on('request', (request) => { if (/^https?:/.test(request.url())) open.add(request) })
  page.on('response', (response) => { if (response.status() >= 400 && ours(response.url())) problems.push(`${response.status()} ${response.url()}`) })
  page.on('requestfailed', (request) => {
    open.delete(request)
    if (ours(request.url()) && request.failure()?.errorText !== 'net::ERR_ABORTED') failed(String(request.failure()?.errorText), request.url())
  })
  page.on('requestfinished', async (request) => {
    open.delete(request)
    bytes += (await request.sizes().catch(() => null))?.responseBodySize ?? 0
  })
  let status = null
  let pending = 0
  try {
    // Not `load`: that waits for the whole editor.
    await page.goto(`${site}/playground?kit=${kit}`, { waitUntil: 'domcontentloaded', timeout: 30_000 })
    await page.waitForFunction(() => ['ready', 'error'].includes(document.querySelector('.lk')?.getAttribute('data-status')), null, { timeout: LIMIT_MS }).catch(() => {})
    pending = open.size
    status = await page.locator('.lk').first().getAttribute('data-status', { timeout: 5000 })
    if (status === 'ready') await page.waitForTimeout(1500) // an editor that breaks right after it opens
  } catch (error) {
    failed(String(error.message ?? error).split('\n')[0], '')
  }
  const seconds = Math.round((Date.now() - start) / 1000)
  await context.close()
  return { status, problems, drops, pending, seconds, megabytes: (bytes / 1e6).toFixed(1) }
}

async function main() {
  const { site, kits } = options(process.argv.slice(2))
  const { chromium } = await import('playwright')
  const browser = await chromium.launch()
  try {
    for (const kit of kits) {
      const seen = await visit(browser, site, kit)
      const result = verdict(seen)
      console.log(`${result.padEnd(4)} ${kit}: ${seen.status ?? 'no editor on the page'} after ${seen.seconds} s, ${seen.megabytes} MB`)
      for (const problem of [...seen.problems, ...seen.drops].slice(0, 5)) console.log(`       ${problem}`)
      if (result !== 'ok') process.exitCode = 1
    }
  } finally {
    await browser.close()
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main()
