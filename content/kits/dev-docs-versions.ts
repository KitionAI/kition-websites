// The docs per Kition SDK version. The latest docs version is /docs/<slug> (content/generated/sdk-docs,
// DEV_DOCS; it may be ahead of the release, DOCS_LATEST in tools/sync-sdk-docs.mjs); every other
// version is /docs/<version>/<slug> (content/generated/sdk-docs-versions/<version>, listed in its
// index.json, written by tools/sync-sdk-docs.mjs). The command reference (/docs/kits) is of the
// released kits.
import VERSIONS from '../generated/sdk-docs-versions/index.json'
import { DEV_DOCS, devDocHref, type DevDocPage } from './dev-docs'

export interface DocsVersion {
  id: string
  /** What the picker shows ("0.2.6"). */
  label: string
  released: boolean
  latest: boolean
}

type VersionEntry = DocsVersion & { source: string; pages?: DevDocPage[] }

/** The latest docs version: its pages are /docs/<slug>. */
export const DOCS_LATEST: string = VERSIONS.latest

/** Every version the docs exist in, in the index's order. */
export const DOCS_VERSIONS: DocsVersion[] = (VERSIONS.versions as VersionEntry[]).map(({ id, label, released, latest }) => ({ id, label, released, latest }))

const PAGES_OF: Record<string, DevDocPage[]> = Object.fromEntries(
  (VERSIONS.versions as VersionEntry[]).map((v) => [v.id, v.latest ? DEV_DOCS : (v.pages ?? []).slice().sort((a, b) => a.order - b.order)]),
)

/** A version other than the latest: it has its own addresses, /docs/<version>/…. */
export const isOtherDocsVersion = (id: string | undefined): boolean => !!id && id !== DOCS_LATEST && id in PAGES_OF

export const docsVersion = (id: string): DocsVersion | undefined => DOCS_VERSIONS.find((v) => v.id === id)

/** The pages of a version, in reading order. */
export const docsOf = (version: string = DOCS_LATEST): DevDocPage[] => PAGES_OF[version] ?? []

export const getDocOf = (version: string, slug: string): DevDocPage | undefined => docsOf(version).find((p) => p.slug === slug)

/** A page's address in a version (the latest: /docs/<slug>; others: /docs/<version>/<slug>). */
export function versionDocHref(version: string, slug: string, anchor?: string): string {
  if (!isOtherDocsVersion(version)) return devDocHref(slug as DevDocPage['slug'], anchor)
  return `${slug === 'overview' ? `/docs/${version}` : `/docs/${version}/${slug}`}${anchor ? `#${anchor}` : ''}`
}

/** The version and slug of a docs address (English form): /docs/<slug>, /docs/<version>, /docs/<version>/<slug>. */
export function docsAddress(path: string): { version: string; slug: string } | null {
  const m = /^\/docs(?:\/([^/]+))?(?:\/([^/]+))?$/.exec(path)
  if (!m) return null
  const [, a, b] = m
  if (a && isOtherDocsVersion(a)) return { version: a, slug: b ?? 'overview' }
  if (b || a === 'kits') return null
  return { version: DOCS_LATEST, slug: a ?? 'overview' }
}

/** Every prerendered address of the older docs versions: /docs/<version> and /docs/<version>/<slug>. */
export function docsVersionPaths(): string[] {
  return DOCS_VERSIONS.filter((v) => isOtherDocsVersion(v.id)).flatMap((v) => docsOf(v.id).map((p) => versionDocHref(v.id, p.slug)))
}
