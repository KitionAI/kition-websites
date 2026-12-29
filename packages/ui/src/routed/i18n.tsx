// The ported page components' string table (content/i18n/en.ts, the `site` namespace) in the page's
// locale, and their links in it (docs/i18n.md). Build time only: islands take their words as props.
import { createElement, type ReactNode } from 'react'
import { DEFAULT_LOCALE, basePath } from '@kition-websites/content/locales/locales'
import type { Translation } from '@kition-websites/content/i18n/en'
import { copyOrEnglish } from '../i18n/server'
import { localizeHref, useLocaleId } from '../i18n/locale-context'
import { SeoTagsHere } from './seo-context'

export { SITE_URL } from '@kition-websites/ui/site'

export type Locale = string

/** A path of this site (or an address of one of the sites) in `locale`: the localized page where it exists, else the English one. Any other address (`mailto:…`) is itself. */
export function localizePath(locale: Locale, canonicalPath: string): string {
  const path = canonicalPath.startsWith('/') || /^[a-z][a-z0-9+.-]*:/i.test(canonicalPath) ? canonicalPath : `/${canonicalPath}`
  return localizeHref(locale, path)
}

/** The English address of a page's path (/ja-JP/pricing → /pricing). */
export function delocalizePath(pathname: string): string {
  return basePath(pathname || '/')
}

export function useLocale() {
  const locale = useLocaleId()
  return {
    locale,
    t: copyOrEnglish('site', locale) as Translation,
    path: (canonicalPath: string) => localizePath(locale, canonicalPath),
    pathIn: (target: Locale, canonicalPath: string) => localizePath(target, canonicalPath),
  }
}

export function useT(): Translation {
  return useLocale().t
}

/** Tests: the earlier site's provider; under it a page's <Seo> writes its tags in place. */
export function LocaleProvider({ children }: { children?: ReactNode; locale?: Locale }) {
  return createElement(SeoTagsHere.Provider, { value: true }, children)
}

export { DEFAULT_LOCALE }
