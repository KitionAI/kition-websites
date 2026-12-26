// Path helpers with the Go server's meaning (its `path.Clean`, `path.Ext`, base paths), so the
// rules below match the same addresses it matched.

/** `path.Clean` of Go for a URL path: one slash between segments, no `.` or `..`, no trailing slash. */
export function cleanPath(value: string): string {
  const rooted = value.startsWith('/')
  const out: string[] = []
  for (const part of value.split('/')) {
    if (part === '' || part === '.') continue
    if (part === '..') {
      if (out.length && out[out.length - 1] !== '..') out.pop()
      else if (!rooted) out.push('..')
      continue
    }
    out.push(part)
  }
  const joined = out.join('/')
  if (rooted) return `/${joined}`
  return joined || '.'
}

/** `path.Ext` of Go: the extension of the last segment, with its dot, or ''. */
export function extOf(value: string): string {
  for (let i = value.length - 1; i >= 0 && value[i] !== '/'; i--) {
    if (value[i] === '.') return value.slice(i)
  }
  return ''
}

/** Whether `path` is `base` itself or a path below it (`/app`, `/app/x`; not `/apps`). */
export const isUnder = (path: string, base: string): boolean => path === base || path.startsWith(`${base}/`)

/** The decoded path of a URL (Go's `URL.Path`), or the raw one when it does not decode. */
export function decodedPath(url: URL): string {
  try {
    return decodeURIComponent(url.pathname)
  } catch {
    return url.pathname
  }
}

/**
 * Whether a path pattern matches: `/x` is that path only, `/x/*` every path below /x (not /x
 * itself), `*.ext` every path whose last segment has that extension, `*` alone every path.
 */
export function matchesPattern(pattern: string, path: string): boolean {
  if (pattern === '*' || pattern === '/*') return true
  if (pattern.startsWith('*.')) return extOf(path) === pattern.slice(1)
  if (pattern.endsWith('/*')) return path.startsWith(pattern.slice(0, -1))
  return path === pattern
}

/** A request host as the Go server read it: lower case, no port, no trailing dot. */
export function normalizeHost(host: string): string {
  let h = host.trim()
  const colon = h.lastIndexOf(':')
  if (colon > 0 && !h.slice(colon).includes(']')) h = h.slice(0, colon)
  return h.replace(/\.$/, '').toLowerCase()
}
