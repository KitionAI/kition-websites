// The language a page component renders in, and how its links follow it (docs/i18n.md). Safe in the
// browser: it holds no copy. On the server, `Routed` provides the locale of the page's address, and
// server.ts registers the localizer that sends a link to the same page in that language when it
// exists (else to the English page). In the browser an island has no provider: it renders in English
// unless its props carry its copy, which is how a localized page hands an island its words.
import { createContext, createElement, useContext, type ReactNode } from 'react'
import { DEFAULT_LOCALE } from '@kition-websites/content/locales/locales'

export const LocaleContext = createContext<string>(DEFAULT_LOCALE)

type Localizer = (locale: string, href: string) => string
let localizer: Localizer = (_locale, href) => href

/** Server only (server.ts): how a link becomes its localized address. */
export function setLocalizer(fn: Localizer): void {
  localizer = fn
}

/** `href` for a page in `locale`: the localized page where it exists, else as it is. */
export const localizeHref = (locale: string, href: string): string => (locale === DEFAULT_LOCALE ? href : localizer(locale, href))

/** The locale the component renders in. */
export const useLocaleId = (): string => useContext(LocaleContext)

/** A link's address in the component's locale. */
export function useHref(): (href: string) => string {
  const locale = useLocaleId()
  return (href) => localizeHref(locale, href)
}

/** Renders `children` in `locale` (a page component that is not routed, such as one.kition.ai's). */
export function InLocale({ locale, children }: { locale: string; children?: ReactNode }) {
  return createElement(LocaleContext.Provider, { value: locale }, children)
}
