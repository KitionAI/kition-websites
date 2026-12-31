import DOCS_INDEX from '../generated/sdk-docs/index.json'
import { PUBLISHED_COMMAND_KITS, REFERENCE_HREF, kitReferenceHref } from './dev-commands'

export const DOCS_READY = true

export type DocGuide = 'architecture' | 'quick-start' | 'embed' | 'viewer' | 'comments' | 'document-data' | 'script' | 'headless' | 'agent' | 'collab' | 'distribution' | 'url'

export interface DevDocHeading {
  depth: number
  text: string
  id: string
}

/** The groups of kition-sdk's layered docs, after the guides (DOC_GROUPS in tools/sync-sdk-docs.mjs). */
export type DocGroupId = 'architecture' | 'standards' | 'platform'

export interface DevDocPage {
  /** The page's address under /docs: a guide's (`embed`), or a group page's (`platform/sets/model`). */
  slug: 'overview' | DocGuide | (string & {})
  order: number
  title: string
  /** The sidebar label. */
  nav: string
  description: string
  /** The file the page comes from, with its repository ("kition-sdk docs/sdk/embed.md"); null when written for the site. */
  source: string | null
  headings: DevDocHeading[]
  /** The images the page shows (synced SVGs under /docs/images/), with their size. */
  images?: DevDocImage[]
  /** The group of a page of kition-sdk's layered docs (docs/architecture, docs/standards, docs/platform); none for a guide. */
  group?: DocGroupId
}

export interface DevDocImage {
  src: string
  width: number
  height: number
}

/** The kition-sdk commit the guides were synced from: the release's, or a later text of its docs (`text`). */
export const DEV_DOCS_SOURCE: string = (DOCS_INDEX as { text?: string }).text ?? DOCS_INDEX.source

/** Every docs page in reading order; the first is the overview at `/docs`. */
export const DEV_DOCS: DevDocPage[] = (DOCS_INDEX.pages as DevDocPage[]).slice().sort((a, b) => a.order - b.order)

/**
 * The groups in the sidebar's and llms.txt's order (the pages to read first, then the reference), each
 * with its name in each language and its root page (its README or index). The groups' pages are in
 * English only (docs/i18n.md): a Chinese page links them in English.
 */
export const DOC_GROUPS: { id: DocGroupId; en: string; zh: string; root: string }[] = [
  { id: 'architecture', en: 'Architecture', zh: '架构', root: 'architecture/map' },
  { id: 'standards', en: 'Standards', zh: '规范', root: 'standards' },
  { id: 'platform', en: 'Platform reference', zh: '平台参考', root: 'platform' },
]

/** The guides (the pages of no group), in reading order. */
export const devDocGuides = (pages: DevDocPage[] = DEV_DOCS): DevDocPage[] => pages.filter((p) => !p.group)

/** A group's pages, its root first, in reading order. */
export const devDocGroup = (id: DocGroupId, pages: DevDocPage[] = DEV_DOCS): DevDocPage[] => pages.filter((p) => p.group === id)

/** The site path of a docs page. */
export function devDocHref(slug: DevDocPage['slug'], anchor?: string): string {
  return `${slug === 'overview' ? '/docs' : `/docs/${slug}`}${anchor ? `#${anchor}` : ''}`
}

/** Every prerendered docs path (`/docs`, each guide's `/docs/<slug>` and each group page's `/docs/<group>/…`). */
export function devDocPaths(): string[] {
  return DEV_DOCS.map((p) => devDocHref(p.slug))
}

export function getDevDoc(slug: string): DevDocPage | undefined {
  return DEV_DOCS.find((p) => p.slug === slug)
}

/** The page after this one in reading order, for the "Next" link at the end of each page. */
export function nextDevDoc(slug: string): DevDocPage | undefined {
  const i = DEV_DOCS.findIndex((p) => p.slug === slug)
  return i >= 0 ? DEV_DOCS[i + 1] : undefined
}

/** The docs path for a guide (with an anchor the guide has), or null while the docs are not built. */
export function docPath(guide: DocGuide, anchor?: string): string | null {
  if (!DOCS_READY) return null
  const page = getDevDoc(guide)
  if (!page) return null
  const known = anchor && page.headings.some((h) => h.id === anchor)
  return devDocHref(guide, known ? anchor : undefined)
}

export interface DevDocLink {
  label: string
  href: string
}

/**
 * The docs sidebar's "Reference" group, after the guides: the kit command reference
 * (`/docs/kits`, content/kits/dev-commands.ts) and one entry per published kit. Router links.
 */
export const DEV_DOCS_REFERENCE: DevDocLink[] = [
  { label: 'Kit commands', href: REFERENCE_HREF },
  ...PUBLISHED_COMMAND_KITS.map((k) => ({ label: `${k.name} kit`, href: kitReferenceHref(k.kit) })),
]
