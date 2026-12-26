// The three Workers, run locally by Wrangler's test harness (createTestHarness, which Cloudflare's
// docs recommend for integration tests) over the sites' real builds, with a stand-in for the origin:
// every request a Worker sends out reaches this process's `fetch` (the harness's outbound service),
// which answers for the three hosts and records what it got. Nothing is deployed and no Cloudflare
// account is used.
//
//   pnpm build:ai && pnpm build:one && pnpm build:dev && pnpm check:edge
//
// (check:edge runs deploy/cloudflare/prepare.mjs first, which writes the Workers' rules.)
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createTestHarness } from 'wrangler'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { DESKTOP_RELEASE_DATE, DESKTOP_VERSION } from '@kition-websites/content/site/desktop-installers.mjs'
import { intlLocale, localeOfPath } from '@kition-websites/content/locales/locales.ts'
import { LATEST_RELEASE } from '../src/latest.ts'

const ROOT = fileURLToPath(new URL('../../..', import.meta.url))
const HOSTS = ['kition.ai', 'one.kition.ai', 'developer.kition.ai']
const SECRET = 'test-secret'
/** Kition Desktop's latest release as GitHub answers it here: later than any the sites are built at. */
const RELEASE = { version: '0.2.2099013109', pub_date: '2099-01-31T09:00:00.000Z' }
const ADMIN = '/ops/console'

/**
 * The stand-in origin's console build (kition.ai): the shell under /app, its hashed asset and a
 * page's React Router data. Any other /assets/ or .data path is its JSON 404; every other path its 200.
 */
const ORIGIN_SHELL = '<!doctype html><script type="module" src="/assets/entry.client-ORIGIN.js"></script>'
const ORIGIN_FILES = { '/assets/entry.client-ORIGIN.js': 'console entry', '/blueprint.data': 'turbo-stream' }

/** What reached the stand-in origin: page-view records apart. */
const origin = []
const views = []
const realFetch = globalThis.fetch
let server

beforeAll(async () => {
  for (const host of HOSTS) {
    if (!existsSync(join(ROOT, 'deploy/cloudflare', host, '.generated/rules.json'))) throw new Error(`no rules for ${host}: run node deploy/cloudflare/prepare.mjs after the builds`)
  }
  globalThis.fetch = async (input, init) => {
    const request = new Request(input, init)
    const url = new URL(request.url)
    if (request.url === LATEST_RELEASE) return Response.json(RELEASE)
    if (!HOSTS.includes(url.hostname)) return realFetch(input, init)
    if (url.pathname === '/edge/pageviews') {
      views.push({ auth: request.headers.get('Authorization'), body: await request.json() })
      return new Response(null, { status: 204 })
    }
    const body = ['GET', 'HEAD'].includes(request.method) ? '' : await request.text()
    // The harness serves the Workers over http, so a request it hands on is http; on Cloudflare it
    // is the visitor's https URL. The test compares the rest.
    origin.push({ method: request.method, url: `${url.host}${url.pathname}${url.search}`, cookie: request.headers.get('Cookie'), body })
    if (url.pathname.startsWith('/assets/') || url.pathname.endsWith('.data')) {
      if (Object.hasOwn(ORIGIN_FILES, url.pathname)) return new Response(ORIGIN_FILES[url.pathname], { status: 200, headers: { 'X-From': 'origin', 'Cache-Control': 'public, max-age=31536000, immutable' } })
      return new Response('{"error":"not found"}', { status: 404, headers: { 'X-From': 'origin', 'Content-Type': 'application/json' } })
    }
    if (url.pathname === '/__manifest') return new Response(null, { status: 204, headers: { 'X-From': 'origin', 'X-Remix-Reload-Document': 'true' } })
    if (url.pathname === '/app' || url.pathname.startsWith('/app/')) return new Response(ORIGIN_SHELL, { status: 200, headers: { 'X-From': 'origin', 'Content-Type': 'text/html' } })
    return new Response(`origin ${request.method} ${url.pathname}`, { status: 200, headers: { 'X-From': 'origin', 'Set-Cookie': 'session=new; Path=/' } })
  }
  server = createTestHarness({
    root: ROOT,
    workers: HOSTS.map((host) => ({
      configPath: `deploy/cloudflare/${host}/wrangler.jsonc`,
      secrets: { ORIGIN_PATHS: ADMIN, PAGEVIEW_PATH: '/edge/pageviews', PAGEVIEW_SECRET: SECRET },
    })),
  })
  await server.listen()
}, 600_000)

afterAll(async () => {
  await server?.close()
  globalThis.fetch = realFetch
})

const get = (url, init) => server.fetch(url, { redirect: 'manual', ...init })
const file = (site, rel) => readFileSync(join(ROOT, 'sites', site, 'dist', rel))

describe('kition.ai', () => {
  it('serves a page, with Vary: Accept and its headers', async () => {
    const res = await get('https://kition.ai/pricing')
    expect(res.status).toBe(200)
    expect(res.headers.get('Content-Type')).toBe('text/html; charset=utf-8')
    expect(res.headers.get('Vary')).toContain('Accept')
    expect(res.headers.get('Cache-Control')).toBe('no-cache')
    expect(res.headers.get('X-Content-Type-Options')).toBe('nosniff')
    expect(await res.text()).toBe(file('kition.ai', 'pricing/index.html').toString())
  })
  it("serves the page's Markdown copy by address (noindex) and by negotiation", async () => {
    const direct = await get('https://kition.ai/pricing.md')
    expect([direct.status, direct.headers.get('X-Robots-Tag'), direct.headers.get('Link')]).toEqual([200, 'noindex, follow', '</pricing>; rel="canonical"'])
    expect(direct.headers.get('Content-Type')).toBe('text/markdown; charset=utf-8')
    const negotiated = await get('https://kition.ai/pricing', { headers: { Accept: 'text/markdown' } })
    expect([negotiated.status, negotiated.headers.get('Content-Location'), negotiated.headers.get('X-Robots-Tag')]).toEqual([200, '/pricing.md', null])
    expect(await negotiated.text()).toBe(file('kition.ai', 'pricing.md').toString())
  })
  it("states the latest release's version and day, in every language and Markdown copy, without a new build", async () => {
    const dist = join(ROOT, 'sites/kition.ai/dist')
    const languages = ['', ...readdirSync(dist).filter((name) => /^[a-z]{2}-[A-Z]{2}$/.test(name)).map((name) => `/${name}`)]
    // A day as the page writes it (Download.tsx), formatted here by Node, as the build did.
    const day = (date, path) => {
      const locale = localeOfPath(path.replace(/\.md$/, ''))
      return new Date(`${date}T00:00:00Z`).toLocaleDateString(locale === 'en' ? 'en-GB' : intlLocale(locale), { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
    }
    for (const path of languages.flatMap((l) => [`${l}/download`, `${l}/download.md`, `${l}/features`, `${l}/features.md`]).filter((p) => existsSync(join(dist, p.endsWith('.md') ? p : `${p}/index.html`)))) {
      // A Markdown copy escapes the point of `21. Dezember 2026`.
      const text = (await (await get(`https://kition.ai${path}`)).text()).replaceAll('\\.', '.')
      expect(text, path).toContain(`Kition Desktop ${RELEASE.version}`)
      expect(text.includes(DESKTOP_VERSION), `${path} still says ${DESKTOP_VERSION}`).toBe(false)
      if (!path.includes('/download')) continue
      expect(text, path).toContain(day(RELEASE.pub_date.slice(0, 10), path))
      for (const built of [DESKTOP_RELEASE_DATE, day(DESKTOP_RELEASE_DATE, path)]) expect(text.includes(built), `${path} still says ${built}`).toBe(false)
    }
    const llms = await (await get('https://kition.ai/llms.txt')).text()
    expect(llms).toContain(`Kition Desktop ${RELEASE.version}, the latest release`)
    expect(llms).toContain(`/releases/tag/v${RELEASE.version}). The installers:`)
    for (const host of HOSTS) expect((await (await get(`https://${host}/version.json`)).json()).desktop).toBe(RELEASE.version)
  })
  it('sends /pricing/ to /pricing (301)', async () => {
    const res = await get('https://kition.ai/pricing/')
    expect([res.status, res.headers.get('Location')]).toEqual([301, '/pricing'])
  })
  it('makes each kind of redirect, for HEAD too', async () => {
    for (const [from, to] of [
      ['/help/x', '/docs'],
      ['/zh/pricing', '/pricing'],
      ['/docs/articles/what-is-kition', '/blog/what-is-kition'],
      ['/docs/articles/what-is-kition.md', '/blog/what-is-kition.md'],
      ['/blog/category/data-tables', '/blog/type/data-tables'],
      ['/sdk', 'https://developer.kition.ai/'],
      ['/templates/tables?ref=old', '/skills/tables?ref=old'],
      ['/kits/cad', 'https://kition.ai/showcase/cad/info'],
      ['/de-DE/docs/email/sync-inbox', '/de-DE/docs/what-is-kition'],
      ['/docs/articles/open-kitable-template-in-kition', '/blog/open-ktable-template-in-kition'],
      ['/blog/open-kitable-template-in-kition', '/blog/open-ktable-template-in-kition'],
    ]) {
      for (const method of ['GET', 'HEAD']) {
        const res = await get(`https://kition.ai${from}`, { method })
        expect([res.status, res.headers.get('Location')], `${method} ${from}`).toEqual([301, to])
      }
    }
  })
  it('serves the Blog: its feed, a post, a type page and the RSS feed', async () => {
    for (const path of ['/blog', '/blog/what-is-kition', '/blog/type/data-tables']) {
      const res = await get(`https://kition.ai${path}`)
      expect([res.status, res.headers.get('Location')], path).toEqual([200, null])
      expect(await res.text(), path).toBe(file('kition.ai', `${path.slice(1)}/index.html`).toString())
    }
    const rss = await get('https://kition.ai/rss.xml')
    expect(rss.status).toBe(200)
    expect(await rss.text()).toBe(file('kition.ai', 'rss.xml').toString())
    for (const host of ['one.kition.ai', 'developer.kition.ai']) {
      const res = await get(`https://${host}/blog/what-is-kition`)
      expect([res.status, res.headers.get('Location')], host).toEqual([301, 'https://kition.ai/blog/what-is-kition'])
    }
  })
  it("sends every address of kition.ai's redirect list straight to a page or file of the build (no chain)", async () => {
    const list = JSON.parse(readFileSync(join(ROOT, 'sites/kition.ai/.edge/not-found-redirects.json'), 'utf8'))
    expect(Object.keys(list).filter((from) => from.startsWith('/docs/articles/')).length).toBeGreaterThan(80)
    for (const [from, to] of Object.entries(list)) {
      const moved = await get(`https://kition.ai${from}`, { method: 'HEAD' })
      expect(moved.status, from).toBe(301)
      // An address edge.yaml's rules also name goes where they say (they come first); either way one hop.
      const location = moved.headers.get('Location')
      if (location !== to) expect(from, `${from}: ${location}, not ${to}`).toMatch(/^\/(use-cases|examples|skills|features|docs)\//)
      const target = await get(new URL(location, 'https://kition.ai').href, { method: 'HEAD' })
      expect(target.status, `${from} -> ${location}`).toBe(200)
    }
    for (const from of Object.keys(list).filter((f) => f.startsWith('/docs/articles/') || f.startsWith('/blog/'))) {
      const moved = await get(`https://kition.ai${from}`, { method: 'HEAD' })
      expect(moved.headers.get('Location'), from).toBe(list[from])
    }
  })
  it("redirects no address its build has a page or a file for", () => {
    for (const [host, site] of [['kition.ai', 'kition.ai'], ['one.kition.ai', 'one.kition.ai'], ['developer.kition.ai', 'developer.kition.ai']]) {
      const rules = JSON.parse(readFileSync(join(ROOT, 'deploy/cloudflare', host, '.generated/rules.json'), 'utf8'))
      for (const group of rules.redirects) {
        for (const from of [...Object.keys(group.exact ?? {}), ...Object.keys(group.tree ?? {})]) {
          for (const rel of [from.slice(1), `${from.slice(1)}/index.html`]) expect(existsSync(join(ROOT, 'sites', site, 'dist', rel)) && statSync(join(ROOT, 'sites', site, 'dist', rel)).isFile(), `${host}${from}`).toBe(false)
        }
      }
    }
  })
  it('serves /favicon.ico from the build on every host (a file that exists is not redirected)', async () => {
    for (const [host, site] of [['kition.ai', 'kition.ai'], ['one.kition.ai', 'one.kition.ai'], ['developer.kition.ai', 'developer.kition.ai']]) {
      const res = await get(`https://${host}/favicon.ico`)
      expect([res.status, res.headers.get('Location')], host).toEqual([200, null])
      expect(Buffer.from(await res.arrayBuffer()).equals(file(site, 'favicon.ico')), host).toBe(true)
    }
  })
  it('answers an unknown address with the 404 page, and an unknown showcase address with its own', async () => {
    const site = await get('https://kition.ai/no-such-page')
    expect([site.status, site.headers.get('X-Robots-Tag'), site.headers.get('Cache-Control')]).toEqual([404, 'noindex, nofollow', 'no-cache'])
    expect(await site.text()).toBe(file('kition.ai', '__spa-fallback.html').toString())
    const showcase = await get('https://kition.ai/showcase/no-such-kit')
    expect(showcase.status).toBe(404)
    expect(await showcase.text()).toBe(file('kition.ai', 'showcase/404.html').toString())
  })
  it('answers a probe with a JSON 404, before the origin', async () => {
    const before = origin.length
    const res = await get('https://kition.ai/api/.env')
    expect([res.status, res.headers.get('Cache-Control'), res.headers.get('Content-Type')]).toEqual([404, 'no-store', 'application/json; charset=utf-8'])
    expect(origin.length).toBe(before)
  })
  it('passes the API, the console and the admin path to the origin with cookies and bodies, its answer untouched', async () => {
    const res = await get('https://kition.ai/api/public/contact?x=1', { method: 'POST', headers: { Cookie: 'session=abc', 'Content-Type': 'application/json' }, body: '{"kind":"demo"}' })
    expect([res.status, res.headers.get('X-From'), res.headers.get('Set-Cookie'), res.headers.get('X-Content-Type-Options')]).toEqual([200, 'origin', 'session=new; Path=/', null])
    expect(origin.at(-1)).toEqual({ method: 'POST', url: 'kition.ai/api/public/contact?x=1', cookie: 'session=abc', body: '{"kind":"demo"}' })
    for (const path of ['/app/billing', `${ADMIN}/users`, '/healthz', '/mxdp/v1/x']) {
      expect((await get(`https://kition.ai${path}`)).headers.get('X-From'), path).toBe('origin')
    }
  })
  it("serves the showcase: a page, its home page's copy, a large sample file, and the embeds' frame rules", async () => {
    const page = await get('https://kition.ai/showcase/doc/academic-cv')
    expect(page.status).toBe(200)
    const home = await get('https://kition.ai/showcase', { headers: { Accept: 'text/markdown' } })
    expect([home.status, home.headers.get('Content-Location')]).toEqual([200, '/showcase/index.md'])
    const psd = '/showcase/photo/painted-lavender-postcard/painted-lavender-postcard.psd'
    const big = await get(`https://kition.ai${psd}`)
    expect([big.status, big.headers.get('Cache-Control')]).toEqual([200, 'public, max-age=0, must-revalidate'])
    expect((await big.arrayBuffer()).byteLength).toBe(statSync(join(ROOT, 'sites/kition.ai/dist', psd)).size)
    // A sample's files keep their names when it is regenerated: revalidated on every use, with an ETag.
    for (const name of ['thumb.png', 'showcase.yaml', 'academic-cv.docx']) {
      const sample = await get(`https://kition.ai/showcase/doc/academic-cv/${name}`)
      expect([sample.status, sample.headers.get('Cache-Control')], name).toEqual([200, 'public, max-age=0, must-revalidate'])
      expect(sample.headers.get('ETag'), name).toBeTruthy()
      await sample.arrayBuffer()
    }
    // The hashed share images and the fonts stay immutable: `_headers` on Cloudflare, and the same
    // rule from the Worker when one reaches it (as here, in the local runtime).
    const og = /\/showcase\/assets\/og\.[0-9a-f]+\.jpg/.exec(file('kition.ai', 'showcase/index.html').toString())[0]
    const font = `/showcase/fonts/${readdirSync(join(ROOT, 'sites/kition.ai/dist/showcase/fonts')).find((f) => f.endsWith('.woff2'))}`
    for (const path of [og, font]) {
      const res = await get(`https://kition.ai${path}`)
      expect([res.status, res.headers.get('Cache-Control')], path).toEqual([200, 'public, max-age=31536000, immutable'])
      await res.arrayBuffer()
    }
    const embed = await get('https://kition.ai/showcase/embed/doc')
    expect([embed.status, embed.headers.get('X-Frame-Options'), embed.headers.get('Content-Security-Policy')]).toEqual([200, 'SAMEORIGIN', "frame-ancestors 'self'"])
  })
  it('serves the built assets without the Worker, immutable; a missing one is a JSON 404 where no fallback applies', async () => {
    const html = file('kition.ai', 'pricing/index.html').toString()
    const asset = /"(\/site\/assets\/[^"]+\.css)"/.exec(html)[1]
    const before = origin.length
    const res = await get(`https://kition.ai${asset}`)
    expect([res.status, res.headers.get('Cache-Control')]).toEqual([200, 'public, max-age=31536000, immutable'])
    expect(origin.length).toBe(before)
    // kition.ai passes a missing /assets/ file to the origin for now (the next test); one.kition.ai
    // and developer.kition.ai answer it themselves.
    for (const host of ['one.kition.ai', 'developer.kition.ai']) {
      const missing = await get(`https://${host}/assets/gone-DEADBEEF.js`)
      expect([missing.status, missing.headers.get('Cache-Control'), missing.headers.get('X-Robots-Tag'), missing.headers.get('X-From')], host).toEqual([404, 'no-cache', 'noindex, nofollow', null])
    }
    expect(origin.length).toBe(before)
  })
  it("interim: passes an /assets/ file or .data the build lacks to the origin, and returns the origin's answer, its 404 too", async () => {
    const shell = await get('https://kition.ai/app/login')
    expect([shell.status, shell.headers.get('X-From')]).toEqual([200, 'origin'])
    const entry = /src="(\/assets\/[^"]+)"/.exec(await shell.text())[1]
    const js = await get(`https://kition.ai${entry}`, { headers: { Cookie: 'session=abc' } })
    expect([js.status, js.headers.get('X-From'), js.headers.get('Cache-Control'), await js.text()]).toEqual([200, 'origin', 'public, max-age=31536000, immutable', 'console entry'])
    expect(origin.at(-1)).toEqual({ method: 'GET', url: `kition.ai${entry}`, cookie: 'session=abc', body: '' })
    const gone = await get('https://kition.ai/assets/gone-DEADBEEF.js')
    expect([gone.status, gone.headers.get('X-From'), gone.headers.get('X-Content-Type-Options'), await gone.text()]).toEqual([404, 'origin', null, '{"error":"not found"}'])
    const data = await get('https://kition.ai/blueprint.data?_routes=routes%2Fblueprint')
    expect([data.status, data.headers.get('X-From'), await data.text()]).toEqual([200, 'origin', 'turbo-stream'])
    expect(origin.at(-1).url).toBe('kition.ai/blueprint.data?_routes=routes%2Fblueprint')
    expect((await get('https://kition.ai/app.data')).headers.get('X-From')).toBe('origin')
    const manifest = await get('https://kition.ai/__manifest?p=%2Fapp&version=abc')
    expect([manifest.status, manifest.headers.get('X-Remix-Reload-Document'), manifest.headers.get('X-From')]).toEqual([204, 'true', 'origin'])
    // Not a GET or HEAD, or a probe: the Worker's.
    const before = origin.length
    const post = await get(`https://kition.ai${entry}`, { method: 'POST', body: 'x' })
    expect([post.status, post.headers.get('X-From')]).toEqual([404, null])
    expect((await get('https://kition.ai/assets/.env')).status).toBe(404)
    expect(origin.length).toBe(before)
  })
  it('signs in: /login is the build\'s page and its scripts the build\'s; its link opens the console on the origin', async () => {
    const before = origin.length
    const login = await get('https://kition.ai/login')
    expect([login.status, login.headers.get('X-From')]).toEqual([200, null])
    const html = await login.text()
    expect(html).toBe(file('kition.ai', 'login/index.html').toString())
    expect(html).toContain('href="/app/login"')
    const scripts = [...html.matchAll(/(?:src|href)="(\/site\/assets\/[^"]+)"/g)].map((m) => m[1])
    expect(scripts.length).toBeGreaterThan(0)
    for (const src of scripts) {
      const res = await get(`https://kition.ai${src}`)
      expect([res.status, res.headers.get('X-From')], src).toEqual([200, null])
      await res.arrayBuffer()
    }
    expect(origin.length).toBe(before)
    const me = await get('https://kition.ai/api/auth/me', { headers: { Cookie: 'session=abc' } })
    expect([me.headers.get('X-From'), origin.at(-1).cookie]).toEqual(['origin', 'session=abc'])
    expect((await get('https://kition.ai/app')).headers.get('X-From')).toBe('origin')
  })
  it('serves llms-full.txt, and records page views on the origin with the shared secret', async () => {
    const llms = await get('https://kition.ai/llms-full.txt', { headers: { 'User-Agent': 'ClaudeBot/1.0' } })
    expect([llms.status, llms.headers.get('Content-Type')]).toEqual([200, 'text/plain; charset=utf-8'])
    await expect.poll(() => views.some((v) => v.body.views.some((x) => x.path === '/llms-full.txt' && x.userAgent === 'ClaudeBot/1.0')), { timeout: 10_000 }).toBe(true)
    expect(views.every((v) => v.auth === `Bearer ${SECRET}`)).toBe(true)
    const record = views.flatMap((v) => v.body.views).find((x) => x.path === '/llms-full.txt')
    expect(record).toMatchObject({ host: 'kition.ai', site: 'ai', method: 'GET', statusCode: 200 })
  })
})

describe('developer.kition.ai', () => {
  it('serves the command page whose name has a dot, and its copy', async () => {
    const page = await get('https://developer.kition.ai/docs/kits/slide/commands/chart.data')
    expect([page.status, page.headers.get('Content-Type')]).toEqual([200, 'text/html; charset=utf-8'])
    const md = await get('https://developer.kition.ai/docs/kits/slide/commands/chart.data', { headers: { Accept: 'text/markdown' } })
    expect([md.status, md.headers.get('Content-Location')]).toEqual([200, '/docs/kits/slide/commands/chart.data.md'])
  })
  it('serves commands.jsonl and llms-full.txt with their types', async () => {
    const jsonl = await get('https://developer.kition.ai/commands.jsonl')
    expect([jsonl.status, jsonl.headers.get('Content-Type'), jsonl.headers.get('Cache-Control')]).toEqual([200, 'application/jsonl; charset=utf-8', 'no-cache'])
    expect((await jsonl.arrayBuffer()).byteLength).toBe(statSync(join(ROOT, 'sites/developer.kition.ai/dist/commands.jsonl')).size)
    expect((await get('https://developer.kition.ai/llms-full.txt')).status).toBe(200)
  })
  it('sends the console to kition.ai (302) and the API to the origin', async () => {
    const app = await get('https://developer.kition.ai/app/billing?plan=pro')
    expect([app.status, app.headers.get('Location')]).toEqual([302, 'https://kition.ai/app/billing?plan=pro'])
    expect((await get('https://developer.kition.ai/api/auth/me')).headers.get('X-From')).toBe('origin')
  })
})

describe('one.kition.ai', () => {
  it('sends llms-full.txt to llms.txt, the Drive page to Docs, and the install script to the origin', async () => {
    const llms = await get('https://one.kition.ai/llms-full.txt')
    expect([llms.status, llms.headers.get('Location')]).toEqual([301, '/llms.txt'])
    const drive = await get('https://one.kition.ai/product/drive')
    expect([drive.status, drive.headers.get('Location')]).toEqual([301, '/product/docs'])
    expect((await get('https://one.kition.ai/install.sh')).headers.get('X-From')).toBe('origin')
  })
  it('passes the unsubscribe POST to the origin, and sends the page to kition.ai', async () => {
    const post = await get('https://one.kition.ai/newsletter/unsubscribe?token=t', { method: 'POST', body: 'List-Unsubscribe=One-Click', headers: { 'Content-Type': 'application/x-www-form-urlencoded' } })
    expect(post.headers.get('X-From')).toBe('origin')
    expect(origin.at(-1)).toMatchObject({ method: 'POST', body: 'List-Unsubscribe=One-Click' })
    const page = await get('https://one.kition.ai/newsletter/unsubscribe?token=t')
    expect([page.status, page.headers.get('Location')]).toEqual([302, 'https://kition.ai/newsletter/unsubscribe?token=t'])
  })
})
