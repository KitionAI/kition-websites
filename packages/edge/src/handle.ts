// One request to a host's Worker: what the Go server did for the public sites (static.go,
// static_cache.go, security_probes.go, public_request_analytics.go), in its order:
//
//   1. a security probe: a JSON 404, never cached;
//   2. an origin path (the API, the console, ...): the request goes to the origin as it is; and, for
//      the interim (`originWhenMissing`), a GET or HEAD of a file the build does not have;
//   3. a host that sends sign-in to kition.ai: a 302 there;
//   4. a redirect (GET and HEAD);
//   5. the build: a page (with its Markdown copy for an agent that asks), a file, or a 404.
//
// After answering, a public GET or HEAD is recorded (pageviews.ts). The build is read through
// `Assets` (the Worker's ASSETS binding; a map in the tests).

import { BASELINE, addVary, cacheControlFor, contentTypeFor, extraHeaders, ranged } from './headers'
import { stateLatest, statesLatest, type DesktopRelease } from './latest'
import { acceptsMarkdown, markdownPathFor, pageFileFor, pageForMarkdown } from './markdown'
import { pageViewRequest, recordedPath, shouldRecord, type PageViewSink } from './pageviews'
import { cleanPath, decodedPath, extOf, matchesPattern, normalizeHost } from './paths'
import { isSecurityProbe } from './probes'
import { consoleRedirect, patternTarget, redirectFor } from './redirects'
import type { HostRules } from './rules'

/** The build's files. `get` answers a file's response (a GET or HEAD of it), or null if there is none. */
export interface Assets {
  get(path: string, request: Request): Promise<Response | null>
  has(path: string): Promise<boolean>
}

export interface EdgeEnv {
  /** More origin paths, comma-separated (the admin console's path): set at deploy time, not in this repository. */
  ORIGIN_PATHS?: string
  /** The page-view endpoint's path on the origin. */
  PAGEVIEW_PATH?: string
  /** The page-view endpoint's shared secret (a Worker secret). */
  PAGEVIEW_SECRET?: string
}

export interface EdgeContext {
  waitUntil(promise: Promise<unknown>): void
}

/** The origin: `fetch(request)` in the Worker (a same-zone request goes to the origin, not to a Worker). */
export type OriginFetch = (request: Request) => Promise<Response>

/** The extra origin paths of ORIGIN_PATHS. */
export const extraOriginPaths = (env: EdgeEnv): string[] =>
  (env.ORIGIN_PATHS ?? '').split(',').map((p) => p.trim()).filter(Boolean)

/** Whether `method path` goes to the origin: a pattern, `METHOD pattern`, or a base path from ORIGIN_PATHS (it and below). */
export function goesToOrigin(rules: HostRules, extra: string[], method: string, path: string): boolean {
  for (const entry of rules.origin) {
    const space = entry.indexOf(' ')
    const [want, pattern] = space > 0 ? [entry.slice(0, space), entry.slice(space + 1)] : [null, entry]
    if (want && want !== method) continue
    if (matchesPattern(pattern, path)) return true
  }
  return isExtraOriginPath(extra, path)
}

/** Whether ORIGIN_PATHS names `path` (a base path: it and below; or a pattern). */
export const isExtraOriginPath = (extra: string[], path: string): boolean =>
  extra.some((base) => (base.endsWith('/*') ? matchesPattern(base, path) : path === base || path.startsWith(`${base}/`)))

/**
 * Interim (kition.ai until the origin serves its console under its own asset prefix): a GET or HEAD
 * of `originWhenMissing` (the console shell's `/assets/*` and React Router's `*.data`) that the build
 * has neither as a file nor as a page goes to the origin unchanged, and its answer (a 404 too) is
 * returned as it is. A file the build has is always the build's.
 */
export async function originWhenMissing(rules: HostRules, assets: Assets, method: string, path: string): Promise<boolean> {
  if (method !== 'GET' && method !== 'HEAD') return false
  if (!rules.originWhenMissing.some((pattern) => matchesPattern(pattern, path))) return false
  const cleaned = cleanPath(path)
  return !(await assets.has(cleaned)) && !(await assets.has(pageFileFor(cleaned)))
}

function requestId(request: Request): string {
  return request.headers.get('X-Request-Id') || crypto.randomUUID()
}

/** A JSON error as the Go server wrote them (`{"error": ..., "request_id": ...}`). */
function jsonError(request: Request, status: number, message: string, headers: Record<string, string>): Response {
  const id = requestId(request)
  const body = request.method === 'HEAD' ? null : JSON.stringify({ error: message, request_id: id })
  return new Response(body, { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'X-Request-Id': id, ...headers } })
}

function redirect(location: string, status: number, cache: string): Response {
  return new Response(null, { status, headers: { Location: location, 'Cache-Control': cache } })
}

/** The longest `notFound` prefix of `path`: the page that answers an unknown address there. */
function notFoundPage(rules: HostRules, path: string): string {
  let best = '/'
  for (const prefix of Object.keys(rules.notFound)) {
    const base = prefix.replace(/\/$/, '')
    if ((path === base || path.startsWith(prefix)) && prefix.length > best.length) best = prefix
  }
  return rules.notFound[best] ?? '/__spa-fallback.html'
}

/** A file of the build as the response, with the Go server's Content-Type for its name. */
function fileResponse(file: Response, name: string, status = file.status): Response {
  const headers = new Headers(file.headers)
  // The path's own rule decides (cacheControlFor), as the Go server's did, not the assets' default.
  headers.delete('Cache-Control')
  const type = contentTypeFor(name)
  if (type) headers.set('Content-Type', type)
  return new Response(file.body, { status, headers })
}

/** Everything after the origin and the redirects: the build. */
async function serveBuild(request: Request, rules: HostRules, assets: Assets, path: string, query: string): Promise<Response> {
  const cleaned = cleanPath(path)
  // An address written another way than its page's (a trailing slash, `//`, `/./`): one 301 to the
  // page's own address, which its canonical names (the Go server answered the page itself).
  if (cleaned !== path && cleaned !== '.') {
    if ((await assets.has(pageFileFor(cleaned))) || (extOf(cleaned) && (await assets.has(cleaned)))) {
      return redirect(encodeURI(cleaned) + query, 301, cacheControlFor(path, rules))
    }
  }
  /** A page: its HTML, or its Markdown copy for a request that asks for Markdown; Vary: Accept when it has a copy. */
  const page = async (pagePath: string, file: string, html: Response): Promise<Response> => {
    const md = markdownPathFor(pagePath, rules.markdown)
    if (!(await assets.has(md))) return fileResponse(html, file)
    if (acceptsMarkdown(request.headers.get('Accept'))) {
      const copy = await assets.get(md, request)
      if (copy) {
        await html.body?.cancel()
        return markdownResponse(copy, md, pagePath, true)
      }
    }
    const res = fileResponse(html, file)
    addVary(res.headers, 'Accept')
    return res
  }

  if (cleaned === '/') {
    const html = await assets.get('/index.html', request)
    return html ? page('/', '/index.html', html) : notFound(request, rules, assets, cleaned)
  }
  if (extOf(cleaned)) {
    // A file, by its name: the Markdown copy of a page carries the page's address.
    const file = await assets.get(cleaned, request)
    if (file) {
      const pagePath = pageForMarkdown(cleaned, rules.markdown)
      if (pagePath && (await assets.has(pageFileFor(pagePath)))) return markdownResponse(file, cleaned, pagePath, false)
      return ranged(request, cleaned, fileResponse(file, cleaned))
    }
  }
  // A page; its last segment may have a dot (/docs/kits/slide/commands/chart.data).
  const html = await assets.get(pageFileFor(cleaned), request)
  if (html) return page(cleaned, pageFileFor(cleaned), html)
  if (extOf(cleaned)) {
    if (Object.hasOwn(rules.whenMissing, cleaned)) return redirect(rules.whenMissing[cleaned], 301, cacheControlFor(path, rules))
    // A file that moved with its page (an article's Markdown copy, /docs/articles/<slug>.md).
    if (Object.hasOwn(rules.notFoundRedirects, cleaned)) return redirect(rules.notFoundRedirects[cleaned], 301, 'no-cache')
    // A page whose last segment has a dot (a command id) that the build no longer has.
    const parent = await missingParent(rules, assets, cleaned)
    if (parent) return redirect(parent, 301, 'no-cache')
    return jsonError(request, 404, 'not found', { 'Cache-Control': 'no-cache', 'X-Robots-Tag': 'noindex, nofollow' })
  }
  return notFound(request, rules, assets, cleaned)
}

/** A Markdown copy: Vary, Content-Location, the canonical page; `noindex` when asked for by its own address. */
function markdownResponse(file: Response, md: string, pagePath: string, negotiated: boolean): Response {
  const res = fileResponse(file, md)
  addVary(res.headers, 'Accept')
  res.headers.set('Content-Location', md)
  res.headers.set('Link', `<${pagePath}>; rel="canonical"`)
  if (!negotiated) res.headers.set('X-Robots-Tag', 'noindex, follow')
  return res
}

/**
 * The page or file `missingPattern` sends an address the build lacks to, when the build has it; else
 * where the patterns send that one (a command of a renamed kit that is gone too: its kit's list), so
 * the answer is one redirect; null when none of them exists.
 */
async function missingParent(rules: HostRules, assets: Assets, cleaned: string): Promise<string | null> {
  let at = cleaned
  for (let step = 0; step < 3; step++) {
    const parent = patternTarget(rules.missingPattern, at)
    if (!parent || parent === at) return null
    if ((await assets.has(pageFileFor(parent))) || (extOf(parent) && (await assets.has(parent)))) return parent
    at = parent
  }
  return null
}

/** An address the build has no page for: an earlier address that moved (301), else the 404 page. */
async function notFound(request: Request, rules: HostRules, assets: Assets, cleaned: string): Promise<Response> {
  if (Object.hasOwn(rules.notFoundRedirects, cleaned)) return redirect(rules.notFoundRedirects[cleaned], 301, 'no-cache')
  const parent = await missingParent(rules, assets, cleaned)
  if (parent) return redirect(parent, 301, 'no-cache')
  // A language directory's 404 page (/ja-JP/404.html) is built only where the language has a home
  // page; elsewhere the site's own 404 page answers.
  const get = (n: string) => assets.get(n, new Request(new URL(n, request.url), { method: request.method === 'HEAD' ? 'HEAD' : 'GET' }))
  let name = notFoundPage(rules, cleaned)
  let file = await get(name)
  const fallback = rules.notFound['/'] ?? '/__spa-fallback.html'
  if (!file && name !== fallback) file = await get((name = fallback))
  const headers = { 'Cache-Control': 'no-cache', 'X-Robots-Tag': 'noindex, nofollow' }
  if (!file) return new Response(request.method === 'HEAD' ? null : 'not found', { status: 404, headers: { 'Content-Type': 'text/plain; charset=utf-8', ...headers } })
  const res = fileResponse(file, name, 404)
  for (const [k, v] of Object.entries(headers)) res.headers.set(k, v)
  res.headers.delete('ETag')
  return res
}

/** Sets a header unless the response has it. */
const setDefault = (headers: Headers, name: string, value: string) => {
  if (!headers.has(name)) headers.set(name, value)
}

export interface HandleOptions {
  rules: HostRules
  assets: Assets
  env: EdgeEnv
  ctx: EdgeContext
  origin: OriginFetch
  /** Kition Desktop's latest published release (latest.ts); null when it cannot be read. */
  latest?: () => Promise<DesktopRelease | null>
  /** Now, in milliseconds (the record's time). */
  now?: () => number
}

/** Answers one request to a host's Worker. */
export async function handle(request: Request, { rules, assets, env, ctx, origin, latest, now = Date.now }: HandleOptions): Promise<Response> {
  const url = new URL(request.url)
  const path = decodedPath(url)
  const rawQuery = url.search.slice(1)
  const extra = extraOriginPaths(env)

  if (!isSecurityProbe(path, rawQuery)) {
    if (goesToOrigin(rules, extra, request.method, path)) {
      const res = await origin(request)
      // An address of ORIGIN_PATHS that the origin does not give this visitor is an unknown address
      // like any other, whatever the method: the host's own 404 answers, not the origin's.
      const unknown = res.status === 404 && isExtraOriginPath(extra, path)
      if (!unknown) return res
      await res.body?.cancel()
    }
    if (await originWhenMissing(rules, assets, request.method, path)) return origin(request)
  }

  const response = await answer(request, rules, assets, path, url, latest)
  if (shouldRecord(request.method, path, rawQuery, extra)) {
    const send = pageViewRequest(
      {
        host: normalizeHost(url.host),
        site: rules.site,
        path: recordedPath(path),
        rawQuery,
        method: request.method,
        statusCode: response.status,
        userAgent: request.headers.get('User-Agent') ?? '',
        occurredAt: now(),
      },
      url.origin,
      { path: env.PAGEVIEW_PATH, secret: env.PAGEVIEW_SECRET } satisfies PageViewSink,
    )
    // A record that cannot be sent is dropped: the page has been answered.
    if (send) ctx.waitUntil(origin(send).then((r) => r.body?.cancel(), () => undefined))
  }
  return response
}

async function answer(request: Request, rules: HostRules, assets: Assets, path: string, url: URL, latest: HandleOptions['latest']): Promise<Response> {
  const method = request.method
  const query = url.search
  const respond = (res: Response, cache?: string) => {
    const headers = new Headers(res.headers)
    if (cache) setDefault(headers, 'Cache-Control', cache)
    for (const [k, v] of Object.entries(BASELINE)) headers.set(k, v)
    for (const [k, v] of Object.entries(extraHeaders(rules.headers, path))) headers.set(k, v)
    return new Response(res.body, { status: res.status, statusText: res.statusText, headers })
  }

  if (isSecurityProbe(path, url.search.slice(1))) {
    return respond(jsonError(request, 404, 'not found', { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow' }))
  }
  const cache = cacheControlFor(path, rules)
  const toConsole = consoleRedirect(rules.consoleOn, method, path, url.pathname + url.search)
  if (toConsole) return respond(redirect(toConsole.location, toConsole.status, cache))
  // The build answers GET and HEAD; any other method on its addresses is a 404 with no body.
  if (method !== 'GET' && method !== 'HEAD') {
    return respond(new Response(null, { status: 404, headers: { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow' } }))
  }
  const moved = redirectFor(rules.redirects, path, query)
  if (moved) return respond(redirect(moved.location, moved.status, cache))
  if (rules.desktop && latest && statesLatest(rules.latestDesktop, path)) return respond(await serveLatest(request, rules, assets, path, query, rules.desktop, latest), cache)
  return respond(await serveBuild(request, rules, assets, path, query), cache)
}

/**
 * A page that states Kition Desktop's version, with the latest release's. Its ETag is the file's,
 * which does not change with the release: the page is served without it, and a request's own is not asked about.
 */
async function serveLatest(request: Request, rules: HostRules, assets: Assets, path: string, query: string, built: DesktopRelease, latest: () => Promise<DesktopRelease | null>): Promise<Response> {
  const headers = new Headers(request.headers)
  headers.delete('If-None-Match')
  const [page, release] = await Promise.all([serveBuild(new Request(request.url, { method: request.method, headers }), rules, assets, path, query), latest()])
  if (page.status !== 200) return page
  page.headers.delete('ETag')
  if (!release || !page.body) return page
  page.headers.delete('Content-Length')
  return new Response(stateLatest(await page.text(), path, built, release), { status: 200, headers: page.headers })
}
