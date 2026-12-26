// Which of the sites' languages a browser asks for (the language banner, packages/ui's
// lib/language-banner.ts). Pure, and safe in the browser: it imports only the locale list.
import { LOCALES, type LocaleInfo } from './locales'

/** The locale a browser language tag reads as (`ja` → ja-JP, `zh-Hant-HK` → zh-TW), or null. */
export function localeForTag(tag: string, locales: readonly LocaleInfo[] = LOCALES): string | null {
  const t = tag.trim().toLowerCase().replace(/_/g, '-')
  if (!t) return null
  let best: { id: string; len: number } | null = null
  for (const l of locales) {
    for (const m of l.match) {
      if ((t === m || t.startsWith(`${m}-`)) && (!best || m.length > best.len)) best = { id: l.id, len: m.length }
    }
  }
  return best?.id ?? null
}

/** The first of the browser's languages (`navigator.languages`, in order) that the sites have. */
export function preferredLocale(languages: readonly string[], locales: readonly LocaleInfo[] = LOCALES): string | null {
  for (const tag of languages) {
    const id = localeForTag(tag, locales)
    if (id) return id
  }
  return null
}

/**
 * The language to offer on a page: the browser's first language the sites have, when it is not the
 * page's own and the page exists in it (`available`: the page's languages, its hreflang set).
 * Null otherwise: no banner.
 */
export function offeredLocale(languages: readonly string[], pageLocale: string, available: readonly string[]): string | null {
  const want = preferredLocale(languages)
  if (!want || want === pageLocale || !available.includes(want)) return null
  return want
}
