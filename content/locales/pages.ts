// The pages that are translated, the namespaces of copy each one shows, and so which languages each
// page exists in (docs/i18n.md). A page exists in a locale only when every one of its namespaces is
// current there; else /<locale>/<page> is not built (a 404), drops out of the page's hreflang set and
// the sitemap, and links to it from translated pages go to the English page. Build time only.
import { isCurrent, resolved, TRANSLATIONS } from './copy'
import { DEFAULT_LOCALE, LOCALE_IDS, basePath, localePath } from './locales'
import type { Namespace } from './namespaces'
// developer.kition.ai: the SDK guides with a Chinese translation, and the command reference's index and kit pages, exist in zh-CN too.
import { devDocLocales } from '../kits/dev-docs-zh'

export type SiteId = 'ai' | 'one' | 'dev'

export interface TranslatedPage {
  site: SiteId
  /** The English address. */
  path: string
  /** Every namespace the page shows. The shared header and footer (`site`, `chrome`) are on every page. */
  ns: Namespace[]
}

const SHARED: Namespace[] = ['site', 'chrome']

export const TRANSLATED_PAGES: TranslatedPage[] = [
  { site: 'ai', path: '/', ns: [...SHARED, 'home', 'kits', 'claims', 'newsletter'] },
  { site: 'ai', path: '/agents', ns: [...SHARED, 'agents-hub'] },
  { site: 'ai', path: '/download', ns: [...SHARED, 'download'] },
  { site: 'ai', path: '/features', ns: [...SHARED, 'features', 'kits', 'kit-groups', 'feature-list'] },
  { site: 'ai', path: '/pricing', ns: [...SHARED, 'pricing'] },
  { site: 'ai', path: '/why-kition', ns: [...SHARED, 'why-kition'] },
  { site: 'ai', path: '/use-cases', ns: [...SHARED, 'use-cases', 'use-case-cards'] },
  { site: 'one', path: '/', ns: [...SHARED, 'one-common', 'claims-one', 'one-home', 'one-modules', 'one-compare', 'comparison-table', 'newsletter'] },
  { site: 'one', path: '/pricing', ns: [...SHARED, 'one-common', 'claims-one', 'one-pricing', 'one-compare', 'comparison-table'] },
  { site: 'one', path: '/self-hosting', ns: [...SHARED, 'one-common', 'claims-one', 'one-self-hosting', 'code-tabs'] },
  { site: 'one', path: '/security', ns: [...SHARED, 'one-common', 'claims-one', 'one-security'] },
]

const find = (site: SiteId, path: string) => TRANSLATED_PAGES.find((p) => p.site === site && p.path === path)

/** The locales other than English that have at least one translation file of the page's own namespaces. */
const attempted = (page: TranslatedPage) =>
  LOCALE_IDS.filter((l) => l !== DEFAULT_LOCALE && page.ns.some((ns) => !SHARED.includes(ns) && TRANSLATIONS[l]?.[ns]))

/** The languages a translated page exists in, English first; null for a page that is not translated. */
export function pageLocales(site: SiteId, path: string): string[] | null {
  if (site === 'dev' && devDocLocales(basePath(path)).length) return [DEFAULT_LOCALE, ...LOCALE_IDS.filter((l) => devDocLocales(basePath(path)).includes(l))]
  const page = find(site, basePath(path))
  if (!page) return null
  return [DEFAULT_LOCALE, ...LOCALE_IDS.filter((l) => l !== DEFAULT_LOCALE && page.ns.every((ns) => isCurrent(ns, l)))]
}

/** Whether a page of `site` exists in `locale` (every English page does). */
export function pageExists(site: SiteId, locale: string, path: string): boolean {
  if (locale === DEFAULT_LOCALE) return true
  return pageLocales(site, path)?.includes(locale) ?? false
}

/**
 * A link from a page in `locale` to `href`, a path of `site`: the same page in that locale when it
 * exists, else the English page. A query or hash is kept.
 */
export function localizedHref(site: SiteId, locale: string, href: string): string {
  const m = /^([^?#]*)(.*)$/.exec(href)!
  const path = m[1] || '/'
  return (pageExists(site, locale, path) ? localePath(locale, path) : basePath(path)) + m[2]
}

/** Why a page is not built in a locale that has begun translating it: its namespaces with missing or stale strings. */
export function notBuilt(site: SiteId, path: string): { locale: string; path: string; why: string[] }[] {
  const page = find(site, path)
  if (!page) return []
  return attempted(page)
    .filter((l) => !page.ns.every((ns) => isCurrent(ns, l)))
    .map((l) => ({
      locale: l,
      path: localePath(l, path),
      why: page.ns.filter((ns) => !isCurrent(ns, l)).map((ns) => {
        const r = resolved(ns, l)
        return `${ns}: ${r.missing.length} missing, ${r.stale.length} stale`
      }),
    }))
}

/**
 * The `getStaticPaths` of a translated page's localized route (/[locale]/<page>): one path per locale
 * the page exists in. It prints each locale that has begun translating the page but is not built.
 */
export function localizedStaticPaths(site: SiteId, path: string): { params: { locale: string } }[] {
  if (!find(site, path)) throw new Error(`${site} ${path} is not in TRANSLATED_PAGES (content/locales/pages.ts)`)
  for (const n of notBuilt(site, path)) console.warn(`[i18n] not built: ${n.path} (${n.why.join('; ')})`)
  return (pageLocales(site, path) ?? []).filter((l) => l !== DEFAULT_LOCALE).map((locale) => ({ params: { locale } }))
}

export { SHARED as SHARED_NAMESPACES }
