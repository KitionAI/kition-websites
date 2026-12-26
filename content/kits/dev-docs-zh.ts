// The Chinese (zh-CN) pages of the SDK guides (content/generated/sdk-docs-zh, written by
// tools/sync-sdk-docs.mjs from the translations in content/docs-zh), per docs version:
// /zh-CN/docs/<slug> for the latest, /zh-CN/docs/<version>/<slug> for the others.
import ZH_INDEX from '../generated/sdk-docs-zh/index.json'
import type { DevDocPage } from './dev-docs'
import { DOCS_LATEST, docsAddress, versionDocHref } from './dev-docs-versions'
import { PUBLISHED_COMMAND_KITS, REFERENCE_HREF, kitReferenceHref } from './dev-commands'

export const DEV_DOCS_ZH_LOCALE = 'zh-CN'

export type ZhDocPage = DevDocPage & { stale?: boolean }

const BY_VERSION: Record<string, ZhDocPage[]> = Object.fromEntries(
  Object.entries((ZH_INDEX as { versions: Record<string, ZhDocPage[]> }).versions).map(([v, pages]) => [v, pages.slice().sort((a, b) => a.order - b.order)]),
)

/** The Chinese pages of a version. */
export const devDocsZh = (version: string = DOCS_LATEST): ZhDocPage[] => BY_VERSION[version] ?? []

/** Every version that has Chinese pages, with them. */
export const DEV_DOCS_ZH_VERSIONS: [string, ZhDocPage[]][] = Object.entries(BY_VERSION)

export function getDevDocZh(slug: string, version: string = DOCS_LATEST): ZhDocPage | undefined {
  return devDocsZh(version).find((p) => p.slug === slug)
}

/**
 * The languages the kit command reference's index and kit pages are in (/docs/kits, /docs/kits/<kit>);
 * the commands' titles and descriptions stay English. A command's own page is English only: one
 * more language of the 5,800 command pages would pass Cloudflare's limit of files per Worker.
 */
export const DEV_DOCS_REFERENCE_LOCALES: string[] = [DEV_DOCS_ZH_LOCALE]

/**
 * The languages other than English a docs address (its English form) exists in. One translated
 * group per language; zh-CN is the only one so far, so a new language is one more entry.
 */
const TRANSLATED: Record<string, (version: string, slug: string) => boolean> = {
  [DEV_DOCS_ZH_LOCALE]: (version, slug) => !!getDevDocZh(slug, version),
}
export function devDocLocales(path: string): string[] {
  if (/^\/docs\/kits(\/[^/]+)?$/.test(path)) return DEV_DOCS_REFERENCE_LOCALES
  if (path.startsWith('/docs/kits/')) return []
  const at = docsAddress(path)
  if (!at) return []
  return Object.entries(TRANSLATED).filter(([, has]) => has(at.version, at.slug)).map(([l]) => l)
}

/**
 * Every prerendered Chinese address: each version's translated guides (/zh-CN/docs/<slug>,
 * /zh-CN/docs/<version>/<slug>, an overview at /zh-CN/docs or /zh-CN/docs/<version>) and the command
 * reference's index and kit pages (/zh-CN/docs/kits, /zh-CN/docs/kits/<kit>).
 */
export function devDocZhPaths(): string[] {
  return [
    ...DEV_DOCS_ZH_VERSIONS.flatMap(([version, pages]) => pages.map((p) => `/${DEV_DOCS_ZH_LOCALE}${versionDocHref(version, p.slug)}`)),
    ...DEV_DOCS_REFERENCE_LOCALES.flatMap((l) => [`/${l}${REFERENCE_HREF}`, ...PUBLISHED_COMMAND_KITS.map((k) => `/${l}${kitReferenceHref(k.kit)}`)]),
  ]
}
