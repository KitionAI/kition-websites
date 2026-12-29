// Permanent redirects, as the Go server made them (its fixed routes and the per-site moves in
// static.go), from a host's redirect groups. HEAD gets them too (the Go server's fixed routes were
// GET only).

import type { RedirectGroup } from './rules'

export interface Redirect {
  status: 301 | 302
  location: string
}

/** A locale prefix such as /zh-CN, for the retired pages. */
const LOCALE = /^\/[a-z]{2}-[A-Z]{2}(\/|$)/

const withoutSlash = (path: string) => (path.length > 1 && path.endsWith('/') ? path.slice(0, -1) : path)

/** `pattern` (`/blog/:slug`) against `path`, with an optional trailing slash: the parameters, or null. */
function matchPattern(pattern: string, path: string): Record<string, string> | null {
  const want = pattern.split('/')
  const got = withoutSlash(path).split('/')
  if (want.length !== got.length) return null
  const params: Record<string, string> = {}
  for (let i = 0; i < want.length; i++) {
    if (want[i].startsWith(':')) {
      const name = want[i].slice(1)
      // A kit id is lower-case letters only and a version three numbers; any other parameter is one
      // non-empty segment.
      if (!got[i] || (name === 'kit' && !/^[a-z]+$/.test(got[i])) || (name === 'version' && !/^\d+\.\d+\.\d+$/.test(got[i]))) return null
      params[name] = got[i]
    } else if (want[i] !== got[i]) return null
  }
  return params
}

const fill = (target: string, params: Record<string, string>) => target.replace(/:([a-z]+)/g, (_, name: string) => params[name] ?? `:${name}`)

/** The `tree` target of `path` in `group`: the path and every path below a key. */
function treeTarget(group: RedirectGroup, path: string): string | null {
  for (const [from, to] of Object.entries(group.tree ?? {})) {
    if (path === from || path.startsWith(`${from}/`)) return to
  }
  return null
}

/** Where a retired page went (Go's retiredPageRedirectTarget). */
function retiredTarget(retired: Record<string, string>, path: string): string | null {
  let locale = ''
  let rest = path
  const m = LOCALE.exec(path)
  if (m) {
    locale = m[0].replace(/\/$/, '')
    rest = `/${path.slice(m[0].length)}`
  }
  rest = rest.endsWith('/') ? rest.slice(0, -1) : rest
  for (const [from, to] of Object.entries(retired)) {
    const prefix = from.replace(/\/$/, '')
    const below = from.endsWith('/') && rest.startsWith(from)
    if (rest !== prefix && !below) continue
    // A page's Markdown copy below it (not a skill's own SKILL.md): the target's Markdown copy, where the target is a page with one.
    if (below && rest.endsWith('.md') && !rest.endsWith('/SKILL.md') && !/(?:\/|\.[a-z0-9]+)$/.test(to)) return `${to.startsWith('https://') ? to : locale + to}.md`
    return to.startsWith('https://') ? to : locale + to
  }
  return null
}

/** The target of the first of `patterns` (`/a/:kit/b/:id` to `/a/:kit`) that matches `path`, or null. */
export function patternTarget(patterns: Record<string, string>, path: string): string | null {
  for (const [pattern, to] of Object.entries(patterns)) {
    const params = matchPattern(pattern, path)
    if (params) return fill(to, params)
  }
  return null
}

/** The redirect of one group for `path` (decoded, as requested) and its `query` (with `?`, or ''). */
export function groupRedirect(group: RedirectGroup, path: string, query: string): string | null {
  const bare = withoutSlash(path)
  if (group.exact && Object.hasOwn(group.exact, bare)) return group.exact[bare]
  const tree = treeTarget(group, path)
  if (tree) return tree
  for (const [pattern, to] of Object.entries(group.pattern ?? {})) {
    const params = matchPattern(pattern, path)
    if (params) return fill(to, params)
  }
  for (const prefix of group.dropPrefix ?? []) {
    if (path !== prefix && !path.startsWith(`${prefix}/`)) continue
    const rest = path.slice(prefix.length) || '/'
    return treeTarget(group, rest) ?? rest
  }
  for (const [from, to] of Object.entries(group.move ?? {})) {
    if (path === from || path.startsWith(`${from}/`)) return to + path.slice(from.length) + query
  }
  if (group.retired) return retiredTarget(group.retired, path)
  return null
}

/** The first redirect of `groups` for `path`. */
export function redirectFor(groups: RedirectGroup[], path: string, query: string): Redirect | null {
  for (const group of groups) {
    const location = groupRedirect(group, path, query)
    if (location) return { status: 301, location }
  }
  return null
}

/**
 * A host that sends sign-in and the console to kition.ai (Go: 302 to `https://kition.ai` plus the
 * request URI): `/app`, `/app/*`, and the newsletter's unsubscribe page (its POST is the origin's).
 */
export function consoleRedirect(consoleOn: string | undefined, method: string, path: string, requestUri: string): Redirect | null {
  if (!consoleOn) return null
  const app = path === '/app' || path.startsWith('/app/')
  const unsubscribe = method !== 'POST' && (path === '/newsletter/unsubscribe' || path === '/newsletter/unsubscribe/')
  return app || unsubscribe ? { status: 302, location: consoleOn + requestUri } : null
}
