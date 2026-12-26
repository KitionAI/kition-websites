// A host's rules: what its Worker does besides serving the build. They come from
// content/site/edge.yaml (rulesFor), with kition.ai's build adding the redirects its 404 page used to
// make in the browser (deploy/cloudflare/prepare.mjs); the Worker gets them as JSON.

import type { DesktopRelease } from './latest'

export type SiteId = 'ai' | 'one' | 'dev'

/** A group of redirects, each kind tried in this order (content/site/edge.yaml says what each does). */
export interface RedirectGroup {
  exact?: Record<string, string>
  tree?: Record<string, string>
  pattern?: Record<string, string>
  dropPrefix?: string[]
  move?: Record<string, string>
  retired?: Record<string, string>
}

export interface HostRules {
  host: string
  site: SiteId
  /** The build's folder, from the repository's root (deploy only). */
  dist: string
  /** Path patterns passed to the origin unchanged; `POST /x` for one method only. */
  origin: string[]
  /** Redirect groups, in order: every host's, then this host's. */
  redirects: RedirectGroup[]
  /** A file's address to the address that answers when the build has no such file. */
  whenMissing: Record<string, string>
  /** Where an address the build has no page for goes (kition.ai's earlier in-browser redirects). */
  notFoundRedirects: Record<string, string>
  /**
   * Patterns (`/docs/kits/:kit/commands/:id`) of addresses the build has no page for, to a page
   * (`/docs/kits/:kit`): a 301 when the build has that page, else the 404 page. A command a kit no
   * longer has goes to its kit's command list.
   */
  missingPattern: Record<string, string>
  /** The origin sign-in and the console live on, for a host that sends /app there (302). */
  consoleOn?: string
  /** A section's home page to its Markdown copy (`/showcase` to `/showcase/index.md`). */
  markdown: Record<string, string>
  /** The page an unknown address answers with, by the longest matching prefix. */
  notFound: Record<string, string>
  /** Files Cloudflare serves without the Worker, with their headers (written to `_headers`). */
  direct: Record<string, Record<string, string>>
  /** More headers on the Worker's own responses, by path prefix. */
  headers: Record<string, Record<string, string>>
  /** Path prefixes whose files keep their name when they change: revalidated on every use, not kept a day. */
  revalidate: string[]
  /**
   * Interim: patterns (`/x/*`, `*.ext`) of GET and HEAD requests that go to the origin unchanged when
   * the build has no such file (the origin's console shell asks for its own build's files).
   */
  originWhenMissing: string[]
  /** The pages that state Kition Desktop's version: the Worker serves them with the latest release's (latest.ts). */
  latestDesktop: string[]
  /** The release those pages were built at (content/site/desktop-installers.mjs). */
  desktop?: DesktopRelease
}

interface EdgeFile {
  origin?: string[]
  latestDesktop?: string[]
  redirects?: RedirectGroup & { whenMissing?: Record<string, string> }
  hosts: Record<string, Partial<Omit<HostRules, 'redirects' | 'whenMissing'>> & { redirects?: RedirectGroup & { whenMissing?: Record<string, string> } }>
}

const strip = ({ whenMissing: _w, ...group }: RedirectGroup & { whenMissing?: Record<string, string> } = {}): RedirectGroup => group

/** The rules of `host` from the parsed content/site/edge.yaml. */
export function rulesFor(file: EdgeFile, host: string, extra: { notFoundRedirects?: Record<string, string>; desktop?: DesktopRelease } = {}): HostRules {
  const h = file.hosts[host]
  if (!h) throw new Error(`content/site/edge.yaml has no host ${host}`)
  if (h.site !== 'ai' && h.site !== 'one' && h.site !== 'dev') throw new Error(`${host}: site must be ai, one or dev`)
  return {
    host,
    site: h.site,
    dist: h.dist ?? '',
    origin: [...(file.origin ?? []), ...(h.origin ?? [])],
    redirects: [strip(file.redirects), strip(h.redirects)],
    whenMissing: { ...(file.redirects?.whenMissing ?? {}), ...(h.redirects?.whenMissing ?? {}) },
    notFoundRedirects: { ...(h.notFoundRedirects ?? {}), ...(extra.notFoundRedirects ?? {}) },
    missingPattern: h.missingPattern ?? {},
    consoleOn: h.consoleOn,
    markdown: h.markdown ?? {},
    notFound: h.notFound ?? { '/': '/__spa-fallback.html' },
    direct: h.direct ?? {},
    headers: h.headers ?? {},
    revalidate: h.revalidate ?? [],
    originWhenMissing: h.originWhenMissing ?? [],
    latestDesktop: [...(file.latestDesktop ?? []), ...(h.latestDesktop ?? [])],
    desktop: extra.desktop,
  }
}

/** The hosts content/site/edge.yaml has. */
export const hostsOf = (file: EdgeFile): string[] => Object.keys(file.hosts)
