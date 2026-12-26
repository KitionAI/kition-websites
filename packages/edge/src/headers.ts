// Response headers by path, as the Go server set them (static_cache.go, static.go), and the
// conservative baseline every response the Worker makes carries.

import { extOf, matchesPattern } from './paths'

export const IMMUTABLE = 'public, max-age=31536000, immutable'
export const ONE_DAY = 'public, max-age=86400'
/** Cached, but checked with the server (ETag) on every use: Workers Static Assets' own default. */
export const REVALIDATE = 'public, max-age=0, must-revalidate'

/** Files whose address stays the same from release to release: revalidated, like the pages. */
const DISCOVERY = new Set(['/robots.txt', '/sitemap.xml', '/llms.txt', '/llms-full.txt', '/commands.jsonl', '/version.json', '/.well-known/security.txt'])

/** The parts of a host's rules that choose a Cache-Control (HostRules). */
export interface CacheRules {
  /** Files Cloudflare serves without the Worker, with their headers. */
  direct?: Record<string, Record<string, string>>
  /** Path prefixes whose files keep their name when they change. */
  revalidate?: string[]
}

/**
 * Cache-Control for a path (Go's cacheControlForPath, on the path as requested). A `direct` file keeps
 * its own Cache-Control when it reaches the Worker. A file that is not a page, a Markdown copy, a
 * discovery file or a hashed asset is cached for a day, unless it is under one of the host's
 * `revalidate` prefixes (files that keep their name when they change).
 */
export function cacheControlFor(path: string, rules: CacheRules = {}): string {
  const ext = extOf(path).toLowerCase()
  if (DISCOVERY.has(path) || ext === '.md') return 'no-cache'
  for (const [pattern, headers] of Object.entries(rules.direct ?? {})) {
    if (headers['Cache-Control'] && matchesPattern(pattern, path)) return headers['Cache-Control']
  }
  if (path.includes('/assets/')) return IMMUTABLE
  if (ext === '' || ext === '.html') return 'no-cache'
  if ((rules.revalidate ?? []).some((prefix) => path.startsWith(prefix))) return REVALIDATE
  return ONE_DAY
}

/** The Content-Type the Go server set for a file name, where it chose one itself; else null. */
export function contentTypeFor(name: string): string | null {
  switch (extOf(name).toLowerCase()) {
    case '.md':
      return 'text/markdown; charset=utf-8'
    case '.txt':
      return 'text/plain; charset=utf-8'
    case '.jsonl':
      return 'application/jsonl; charset=utf-8'
    case '.webmanifest':
      return 'application/manifest+json'
    case '.html':
      return 'text/html; charset=utf-8'
    default:
      return null
  }
}

export { BASELINE } from './baseline'

/** Adds `value` to the Vary header once (Go's addVaryHeader). */
export function addVary(headers: Headers, value: string): void {
  const current = headers.get('Vary')
  if (!current) {
    headers.set('Vary', value)
    return
  }
  if (current.split(',').some((v) => v.trim().toLowerCase() === value.toLowerCase())) return
  headers.set('Vary', `${current}, ${value}`)
}

/** The headers of a host's `headers` rules that apply to `path` (every matching prefix, in order). */
export function extraHeaders(rules: Record<string, Record<string, string>>, path: string): Record<string, string> {
  const out: Record<string, string> = {}
  for (const [prefix, headers] of Object.entries(rules)) {
    if (path === prefix.replace(/\/$/, '') || path.startsWith(prefix)) Object.assign(out, headers)
  }
  return out
}
