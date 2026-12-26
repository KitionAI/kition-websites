// The header's language switch and the language banner's offers (docs/i18n.md). Build time only.
//
// The switch lists every language the site has a home page in: the same page in that language where
// the page has it (its hreflang set), else that language's home page. A site with one language (the
// developer site) has no switch. The banner may offer each other language the page exists in, in
// that language's own words (its `chrome` copy); the browser picks one (language-banner.ts).
import { copyOrEnglish, isCurrent } from '@kition-websites/content/locales/copy'
import { DEFAULT_LOCALE, LOCALES, localePath } from '@kition-websites/content/locales/locales'
import { pageLocales, type SiteId } from '@kition-websites/content/locales/pages'
import { SITE_URL } from '../site'

type Alternates = Array<{ hrefLang: string; href: string }> | undefined

export interface LanguageLink {
  id: string
  name: string
  href: string
  /** The page's own language. */
  current: boolean
  /** The link is this page in that language (else that language's home page). */
  samePage: boolean
}

/** An address of this site as a path; another site's as it is. */
const local = (href: string) => (href.startsWith(`${SITE_URL}/`) || href === SITE_URL ? href.slice(SITE_URL.length) || '/' : href)

const sameLanguages = (alternates: Alternates) =>
  new Map((alternates ?? []).filter((a) => a.hrefLang !== 'x-default').map((a) => [a.hrefLang, local(a.href)]))

export function languageLinks(site: SiteId, lang: string, alternates: Alternates): LanguageLink[] {
  const homes = pageLocales(site, '/') ?? [DEFAULT_LOCALE]
  const same = sameLanguages(alternates)
  const shown = LOCALES.filter((l) => homes.includes(l.id) || same.has(l.id) || l.id === lang)
  if (shown.length < 2) return []
  return shown.map((l) => ({
    id: l.id,
    name: l.nativeName,
    href: same.get(l.id) ?? localePath(l.id, '/'),
    current: l.id === lang,
    samePage: same.has(l.id),
  }))
}

export interface LanguageOffer {
  href: string
  /** "This page is also available in 日本語", in that language. */
  text: string
  link: string
  close: string
}

/** What the banner may offer on this page: each other language it exists in whose own words the site has. */
export function languageOffers(lang: string, alternates: Alternates): Record<string, LanguageOffer> {
  const offers: Record<string, LanguageOffer> = {}
  for (const [id, href] of sameLanguages(alternates)) {
    if (id === lang || !LOCALES.some((l) => l.id === id) || (id !== DEFAULT_LOCALE && !isCurrent('chrome', id))) continue
    const c = copyOrEnglish('chrome', id).language
    offers[id] = { href, text: c.offer, link: c.offerLink, close: c.dismiss }
  }
  return offers
}
