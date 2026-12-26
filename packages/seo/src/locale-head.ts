// A page's language in its head (docs/i18n.md): `<html lang>` and the Seo's `lang` from the address
// (/ja-JP/pricing is ja-JP), and for a translated page (content/locales/pages.ts) its hreflang set:
// every language the page exists in, itself among them, and x-default for the English page. A page
// that states its own alternates (the scenario docs, the blueprint) keeps them.
import { DEFAULT_LOCALE, LOCALES, basePath, localeOfPath, localePath } from '@kition-websites/content/locales/locales'
import { pageLocales, type SiteId } from '@kition-websites/content/locales/pages'
import { KITS } from '@kition-websites/content/kits/kits'
import { SITE_URL } from '@kition-websites/ui/site'
import type { SeoProps } from './seo-props'

/** Open Graph's form of a locale id (ja-JP → ja_JP); an unknown id as it is, with `_`. */
export const ogLocaleOf = (id: string): string => LOCALES.find((l) => l.id === id)?.ogLocale ?? id.replace('-', '_')

/** The hreflang set of a translated page of `site` at `pathname`, or undefined for a page in one language. */
export function pageAlternates(site: SiteId, pathname: string, origin = SITE_URL): SeoProps['alternates'] {
  const base = basePath(pathname)
  const locales = pageLocales(site, base)
  if (!locales || locales.length < 2) return undefined
  return [
    ...locales.map((l) => ({ hrefLang: l, href: origin + localePath(l, base) })),
    { hrefLang: 'x-default', href: origin + localePath(DEFAULT_LOCALE, base) },
  ]
}

/**
 * The share card of a page in another language, when it states none: its title and description in
 * its language, on the cards' design (packages/seo/src/og-cards.mjs), at /og/<locale>/<page>.jpg.
 * The English page keeps its own card.
 */
export function localeCard(lang: string, pathname: string, seo: SeoProps, origin = SITE_URL): SeoProps['ogCard'] {
  const base = basePath(pathname)
  const title = seo.title.replace(/ — Kition$/, '')
  return {
    path: `/og/${lang.toLowerCase()}${base === '/' ? '/home' : base}.jpg`,
    alt: title,
    card: { lang, eyebrow: new URL(origin).host + (pathname === '/' ? '' : pathname), headline: title, size: 'l', sub: seo.description, strip: KITS.map((k) => k.color) },
  }
}

/**
 * The page's head with its language and, for a translated page, its hreflang set; a page in
 * another language gets a share card in its language (localeCard).
 */
export function localeHead(site: SiteId, pathname: string, seo: SeoProps): SeoProps & { lang: string } {
  const lang = localeOfPath(pathname)
  const translated = (pageLocales(site, basePath(pathname))?.length ?? 0) > 1
  const ogCard = seo.ogCard ?? (lang !== DEFAULT_LOCALE && translated ? localeCard(lang, pathname, seo) : undefined)
  return { ...seo, lang, alternates: seo.alternates ?? pageAlternates(site, pathname), ogCard }
}
