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
    case '.mp3':
      return 'audio/mpeg'
    default:
      return null
  }
}

/** The files a player reads in parts: some browsers play a sound only when the server answers ranges. */
const RANGED = new Set(['.mp3'])

/** A `Range` header with one range of bytes (RFC 9110 14.1: the unit's case does not matter). */
const ONE_RANGE = /^bytes=(\d*)-(\d*)$/i

/** The first and last byte of a `Range` header with one range, null when it is not one, 'none' when the file has no such bytes. */
export function byteRange(range: string, size: number): [number, number] | 'none' | null {
  const m = ONE_RANGE.exec(range.trim())
  if (!m || (!m[1] && !m[2])) return null
  // `bytes=-500`: the last 500 bytes.
  const first = m[1] ? Number(m[1]) : Math.max(0, size - Number(m[2]))
  const last = m[1] && m[2] ? Math.min(Number(m[2]), size - 1) : size - 1
  return first > last ? 'none' : [first, last]
}

/**
 * A media file's answer: Workers Static Assets gives the whole file whatever the request's `Range`,
 * so the part is cut here (206, or 416 for bytes the file does not have). The files are a few
 * megabytes at most. Any other file, and a request without `Range`, is answered as it is.
 */
export async function ranged(request: Request, name: string, file: Response): Promise<Response> {
  if (!RANGED.has(extOf(name).toLowerCase())) return file
  file.headers.set('Accept-Ranges', 'bytes')
  const range = request.headers.get('Range')
  // Several ranges, another unit, or no range at all: the whole file, passed on as it comes.
  if (!range || request.method !== 'GET' || file.status !== 200 || byteRange(range, 1) === null) return file
  // The file the first part came from has changed, or its tag is a weak one, which proves nothing
  // about its bytes (RFC 9110 13.1.5): the whole file.
  const tag = request.headers.get('If-Range')
  if (tag && (tag.startsWith('W/') || tag !== file.headers.get('ETag'))) return file
  const bytes = await file.arrayBuffer()
  const headers = new Headers(file.headers)
  const part = byteRange(range, bytes.byteLength)
  if (part === null) return new Response(bytes, { status: 200, headers })
  if (part === 'none') {
    headers.set('Content-Range', `bytes */${bytes.byteLength}`)
    headers.delete('Content-Length')
    return new Response(null, { status: 416, headers })
  }
  const [first, last] = part
  headers.set('Content-Range', `bytes ${first}-${last}/${bytes.byteLength}`)
  headers.set('Content-Length', String(last - first + 1))
  return new Response(new Uint8Array(bytes, first, last - first + 1), { status: 206, headers })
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
