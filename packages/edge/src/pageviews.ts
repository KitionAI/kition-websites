// Page-view records: the Go server recorded each public request (its host, site, path, query,
// status and user agent) for its dashboards. Once the Worker serves the pages, it sends the same
// record to an origin endpoint after it has answered (docs/edge-pageviews.md is the contract). The
// skip rules are the Go server's (public_request_analytics.go).

import { isSecurityProbe } from './probes'
import { cleanPath, extOf, isUnder } from './paths'

const IGNORED_EXTENSIONS = new Set(['.avif', '.css', '.gif', '.ico', '.jpeg', '.jpg', '.js', '.map', '.mp3', '.png', '.svg', '.webmanifest', '.webp', '.woff', '.woff2'])

/**
 * Whether a request is recorded: GET and HEAD of public content. Security probes are recorded;
 * the API, the console, MXDP, the admin console (`skipPaths`, from ORIGIN_PATHS), the built assets
 * and images, scripts, styles and fonts are not.
 */
export function shouldRecord(method: string, path: string, rawQuery: string, skipPaths: string[] = []): boolean {
  if (method !== 'GET' && method !== 'HEAD') return false
  if (isSecurityProbe(path, rawQuery)) return true
  const p = cleanPath(path)
  if (p === '/healthz' || p === '/__manifest' || isUnder(p, '/api') || isUnder(p, '/app') || isUnder(p, '/mxdp') || p.startsWith('/assets/')) return false
  if (skipPaths.some((base) => base && isUnder(p, base))) return false
  return !IGNORED_EXTENSIONS.has(extOf(p).toLowerCase())
}

/** The path as recorded: rooted, cleaned, at most 512 characters (Go's normalizePublicRequestPath). */
export function recordedPath(value: string): string {
  let p = cleanPath(`/${value.replace(/^\/+/, '')}`)
  if (p === '.' || p === '') p = '/'
  const chars = [...p]
  return chars.length > 512 ? chars.slice(0, 512).join('') : p
}

/** One record, as the endpoint takes it (docs/edge-pageviews.md). */
export interface PageView {
  host: string
  site: string
  path: string
  rawQuery: string
  method: string
  statusCode: number
  userAgent: string
  occurredAt: number
}

export interface PageViewSink {
  /** The endpoint's path on the origin (PAGEVIEW_PATH); unset: nothing is sent. */
  path?: string
  /** The shared secret (PAGEVIEW_SECRET); unset: nothing is sent. */
  secret?: string
}

/** The request that sends `view` to the origin's endpoint, or null when the Worker has no endpoint. */
export function pageViewRequest(view: PageView, origin: string, sink: PageViewSink): Request | null {
  if (!sink.path || !sink.secret || !sink.path.startsWith('/')) return null
  return new Request(new URL(sink.path, origin).href, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${sink.secret}`, 'User-Agent': 'kition-edge' },
    body: JSON.stringify({ views: [view] }),
  })
}
