// The translations as the sites' build reads them (Vite: import.meta.glob), and what each namespace
// says in a locale. Build time only: the browser gets copy through the pages' HTML and the islands'
// props, never this module (it holds every language). tools/i18n.mjs reads the same files with fs.
import { DEFAULT_LOCALE, LOCALE_IDS } from './locales'
import { ENGLISH, NAMESPACES, type Copy, type Namespace } from './namespaces'
import { resolveCopy, type Resolved, type Source, type Translation } from './core'

const FILES = import.meta.glob<Translation>('./*/*.json', { eager: true, import: 'default' })

/** Every translation file: TRANSLATIONS[locale][namespace]. */
export const TRANSLATIONS: Record<string, Partial<Record<Namespace, Translation>>> = {}
for (const [file, data] of Object.entries(FILES)) {
  const m = /^\.\/([^/]+)\/([^/]+)\.json$/.exec(file)
  if (!m || m[1] === DEFAULT_LOCALE) continue
  const [, locale, ns] = m
  if (!LOCALE_IDS.includes(locale)) throw new Error(`content/locales/${locale}: not a locale of locales.ts`)
  if (!NAMESPACES.includes(ns as Namespace)) throw new Error(`content/locales/${locale}/${ns}.json: no namespace ${ns} in namespaces.ts`)
  ;(TRANSLATIONS[locale] ??= {})[ns as Namespace] = data
}

const cache = new Map<string, Resolved<Source>>()

/** A namespace in a locale, with what is missing, stale or orphaned. */
export function resolved<N extends Namespace>(ns: N, locale: string): Resolved<Copy<N>> {
  const key = `${locale}/${ns}`
  let r = cache.get(key)
  if (!r) {
    r = locale === DEFAULT_LOCALE
      ? { value: ENGLISH[ns] as Source, missing: [], stale: [], orphan: [] }
      : resolveCopy(ENGLISH[ns] as Source, TRANSLATIONS[locale]?.[ns])
    cache.set(key, r)
  }
  return r as Resolved<Copy<N>>
}

/** Whether a namespace is fully translated from its current English in a locale. */
export const isCurrent = (ns: Namespace, locale: string): boolean => {
  const r = resolved(ns, locale)
  return !r.missing.length && !r.stale.length
}

/**
 * A namespace's copy in a locale. The pages of a locale exist only where every namespace they use is
 * current (pages.ts), so a page that reaches a namespace that is not fails the build: add the
 * namespace to the page's list.
 */
export function copyFor<N extends Namespace>(ns: N, locale: string): Copy<N> {
  if (locale !== DEFAULT_LOCALE && !isCurrent(ns, locale)) {
    const r = resolved(ns, locale)
    throw new Error(`copy ${ns} is not current in ${locale} (${r.missing.length} missing, ${r.stale.length} stale): list it among the page's namespaces in content/locales/pages.ts`)
  }
  return resolved(ns, locale).value
}

/** A namespace's copy in a locale when it is current there, else its English (the shared chrome on pages of a locale without it). */
export const copyOrEnglish = <N extends Namespace>(ns: N, locale: string): Copy<N> =>
  (isCurrent(ns, locale) ? resolved(ns, locale) : resolved(ns, DEFAULT_LOCALE)).value
