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

/**
 * What a version's pages were read from: `source` names kition-sdk's tag, or its commit when the docs
 * are ahead of the release (`kition-sdk@sdk-v0.2.6 (b6981ae)`); `base` is the kition-base commit that
 * revision has as its submodule, when it has one.
 */
export interface DocsRead {
  source: string
  base?: string
}

type VersionEntry = DocsVersion & DocsRead & { pages?: DevDocPage[] }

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

const REPOSITORIES: Record<string, string> = { 'kition-sdk': 'https://github.com/KitionAI/kition-sdk', 'kition-base': 'https://github.com/KitionPkg/kition-base' }

/**
 * Where a page was synced from (`page.source`: "kition-sdk docs/sdk/embed.md", "kition-base
 * docs/platform/sets/model.md"): the file on GitHub at the revision it was read at, which keeps it when
 * main moves it. Null for a page written for the site.
 */
export function docSource(
  page: Pick<DevDocPage, 'source'>,
  version: string = DOCS_LATEST,
  read: DocsRead | undefined = (VERSIONS.versions as VersionEntry[]).find((v) => v.id === version),
): { revision: string; url: string } | null {
  const [, name, path] = /^(kition-sdk|kition-base) (docs\/\S+)$/.exec(page.source ?? '') ?? []
  if (!name || !read) return null
  const revision = name === 'kition-base' ? read.base : /^kition-sdk@(\S+) /.exec(read.source)?.[1]
  return revision ? { revision, url: `${REPOSITORIES[name]}/blob/${revision}/${path}` } : null
}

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
