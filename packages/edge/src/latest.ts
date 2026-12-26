// The version of Kition Desktop the pages state is the latest published release's, not the one the
// site was built at: a release needs no new copy and no deploy. The build states the version of
// content/site/desktop-installers.mjs; on the pages `latestDesktop` names (content/site/edge.yaml)
// the Worker puts the latest one in its place, with its day and the address of its release. When
// GitHub does not answer, the page states the release last read, or without one the built version.

import { basePath, intlLocale, localeOfPath } from '@kition-websites/content/locales/locales'
import { cleanPath } from './paths'

export interface DesktopRelease {
  version: string
  /** The day it was published (YYYY-MM-DD). */
  date: string
}

/** The updater's manifest of the latest published release; a draft is not one. */
export const LATEST_RELEASE = 'https://github.com/KitionAI/kition/releases/latest/download/latest.json'

/** A release's manifest as the version and its day, or null when it is not one. */
export function releaseOf(manifest: unknown): DesktopRelease | null {
  const { version, pub_date: published } = (manifest ?? {}) as { version?: unknown; pub_date?: unknown }
  if (typeof version !== 'string' || !/^\d+\.\d+\.\d+$/.test(version)) return null
  const date = typeof published === 'string' ? published.slice(0, 10) : ''
  return /^\d{4}-\d{2}-\d{2}$/.test(date) ? { version, date } : null
}

/** Whether the page at `path` is one of `pages`, in any language, or its Markdown copy. */
export const statesLatest = (pages: string[], path: string): boolean => pages.includes(basePath(cleanPath(path).replace(/\.md$/, '')))

const day = (date: string, locale: string) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString(locale === 'en' ? 'en-GB' : intlLocale(locale), { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })

/** A day that starts as a numbered list would (`21. Dezember 2026`), as the Markdown copies escape it. */
const escaped = (written: string) => written.replace(/^(\d+)\. /, '$1\\. ')

/** `text`, a page at `path` that was built at the release `built`, stating the release `latest`. */
export function stateLatest(text: string, path: string, built: DesktopRelease, latest: DesktopRelease): string {
  const version = built.version.replaceAll('.', '\\.')
  // The llms files also hold the guides, whose "Kition Desktop <version>" is the one they were
  // checked against, and version.json the versions of other packages.
  const stated = path.endsWith('.txt') ? `(?<=Kition Desktop )${version}(?=, the latest release)|(?<=/releases/tag/v)${version}(?=\\). The installers)`
    : path.endsWith('.json') ? `(?<="desktop": ")${version}(?=")`
      : `(?<![\\d.])${version}(?!\\.?\\d)`
  const locale = localeOfPath(path.replace(/\.md$/, ''))
  const [was, is] = [day(built.date, locale), day(latest.date, locale)]
  return text
    .replace(new RegExp(stated, 'g'), latest.version)
    .replaceAll(`"${built.date}"`, `"${latest.date}"`)
    .replaceAll(was, is)
    .replaceAll(escaped(was), escaped(is))
}

/**
 * How long a release read from GitHub is served as it is, how long while a new one is read, and how
 * long it is kept for when GitHub does not answer, in milliseconds.
 */
const FRESH = 5 * 60_000
const USABLE = 60 * 60_000
const KEPT = 30 * 24 * 60 * 60_000

/** How long GitHub may take to answer. */
const PATIENCE = 4_000

/** Where the Worker keeps what it read between requests: Cloudflare's cache (`caches.default`). */
export interface ReleaseStore {
  match(key: string): Promise<Response | undefined>
  put(key: string, response: Response): Promise<void>
}

export interface ReleaseReader {
  store: ReleaseStore
  fetch: (url: string, init: RequestInit) => Promise<Response>
  waitUntil: (promise: Promise<unknown>) => void
  now?: () => number
}

/**
 * The latest published release: the one read in the last five minutes; an older one, up to an hour,
 * while the next is read after answering; else read now. When GitHub does not answer, the one last
 * read; null when there is none.
 */
export async function latestRelease({ store, fetch, waitUntil, now = Date.now }: ReleaseReader): Promise<DesktopRelease | null> {
  const read = async (): Promise<DesktopRelease | null> => {
    const answer = await fetch(LATEST_RELEASE, { signal: AbortSignal.timeout(PATIENCE) })
    if (!answer.ok) return null
    const release = releaseOf(await answer.json())
    if (release) await store.put(LATEST_RELEASE, Response.json({ ...release, read: now() }, { headers: { 'Cache-Control': `max-age=${KEPT / 1000}` } }))
    return release
  }
  const tried = () => read().catch(() => null)
  const kept = await store.match(LATEST_RELEASE).catch(() => undefined)
  if (!kept) return tried()
  const { version, date, read: at } = (await kept.json()) as DesktopRelease & { read: number }
  const age = now() - at
  if (age > USABLE) return (await tried()) ?? { version, date }
  if (age > FRESH) waitUntil(tried())
  return { version, date }
}
