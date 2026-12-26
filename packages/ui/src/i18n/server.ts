// Build time only: a page component's copy in its locale, and the links that follow the locale
// (registered for locale-context.ts's localizeHref). Never import this from an island: it holds
// every language (content/locales/copy.ts).
import { copyFor, copyOrEnglish } from '@kition-websites/content/locales/copy'
import type { Copy, Namespace } from '@kition-websites/content/locales/namespaces'
import { SHARED_NAMESPACES, localizedHref, type SiteId } from '@kition-websites/content/locales/pages'
import { SITE } from '../site'
import { SITE_ORIGINS } from '../site-ids'
import { setLocalizer, useLocaleId } from './locale-context'

/** A path of this site, or an absolute address of one of the three sites, in `locale`. */
export function localizedAddress(locale: string, href: string): string {
  if (href.startsWith('/') && !href.startsWith('//')) return localizedHref(SITE as SiteId, locale, href)
  for (const [site, origin] of Object.entries(SITE_ORIGINS)) {
    if (href === origin) return origin + localizedHref(site as SiteId, locale, '/')
    if (href.startsWith(`${origin}/`)) return origin + localizedHref(site as SiteId, locale, href.slice(origin.length))
  }
  return href
}

setLocalizer(localizedAddress)

/**
 * A namespace's copy in the component's locale. The shared header and footer namespaces (`site`,
 * `chrome`) fall back to English on a page whose locale lacks them (the scenario docs of a language
 * the site is not translated into yet); a page's own namespaces never do (copyFor).
 */
export function useCopy<N extends Namespace>(ns: N): Copy<N> {
  const locale = useLocaleId()
  return SHARED_NAMESPACES.includes(ns) ? copyOrEnglish(ns, locale) : copyFor(ns, locale)
}

export { copyFor, copyOrEnglish }
