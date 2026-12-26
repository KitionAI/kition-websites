// The languages of the public sites (docs/i18n.md). English is the default, at the root path
// (/pricing); every other language has its own directory (/ja-JP/pricing). A language is listed here
// once; its pages exist only where content/locales/<id>/ holds a current translation of every
// namespace the page uses (pages.ts). This module has no imports: the browser's language banner,
// the build and the tools all read it.

export interface LocaleInfo {
  /** The directory and the hreflang value: ja-JP. */
  id: string
  /** Open Graph's form: ja_JP. */
  ogLocale: string
  /** The language's name in itself, for the language switch and the banner: 日本語. */
  nativeName: string
  /** Kition Desktop has an interface in this language (kition's src/i18n/locales). */
  desktopUi: boolean
  /**
   * The browser language tags this locale answers, lower case, matched as the tag or its prefix
   * followed by `-` (`ja` matches ja, ja-JP). The longest match wins (language-match.ts): zh-Hant-HK is
   * zh-TW's (`zh-hant`), a bare zh is zh-CN's (`zh`).
   */
  match: string[]
  /**
   * The header switch's short label for the language, when its first two letters do not tell it
   * from another language of the sites (both Chinese scripts read "ZH"): 简, 繁.
   */
  badge?: string
}

export const DEFAULT_LOCALE = 'en'

export const LOCALES: LocaleInfo[] = [
  { id: 'en', ogLocale: 'en_US', nativeName: 'English', desktopUi: true, match: ['en'] },
  { id: 'zh-CN', ogLocale: 'zh_CN', nativeName: '简体中文', desktopUi: true, match: ['zh', 'zh-hans', 'zh-cn', 'zh-sg'], badge: '简' },
  { id: 'zh-TW', ogLocale: 'zh_TW', nativeName: '繁體中文', desktopUi: false, match: ['zh-hant', 'zh-tw', 'zh-hk', 'zh-mo'], badge: '繁' },
  { id: 'ja-JP', ogLocale: 'ja_JP', nativeName: '日本語', desktopUi: false, match: ['ja'] },
  { id: 'ko-KR', ogLocale: 'ko_KR', nativeName: '한국어', desktopUi: false, match: ['ko'] },
  { id: 'de-DE', ogLocale: 'de_DE', nativeName: 'Deutsch', desktopUi: false, match: ['de'] },
  { id: 'fr-FR', ogLocale: 'fr_FR', nativeName: 'Français', desktopUi: true, match: ['fr'] },
  { id: 'es-ES', ogLocale: 'es_ES', nativeName: 'Español', desktopUi: true, match: ['es'] },
  { id: 'pt-BR', ogLocale: 'pt_BR', nativeName: 'Português (Brasil)', desktopUi: true, match: ['pt'] },
  { id: 'ru-RU', ogLocale: 'ru_RU', nativeName: 'Русский', desktopUi: true, match: ['ru'] },
  { id: 'vi-VN', ogLocale: 'vi_VN', nativeName: 'Tiếng Việt', desktopUi: false, match: ['vi'] },
  { id: 'th-TH', ogLocale: 'th_TH', nativeName: 'ไทย', desktopUi: false, match: ['th'] },
  { id: 'tr-TR', ogLocale: 'tr_TR', nativeName: 'Türkçe', desktopUi: false, match: ['tr'] },
]

export const LOCALE_IDS = LOCALES.map((l) => l.id)

/** Kition Desktop's interface languages, in the order the download page names them. */
export const DESKTOP_UI_LOCALES = LOCALES.filter((l) => l.desktopUi).map((l) => l.id)

export const localeInfo = (id: string): LocaleInfo => {
  const info = LOCALES.find((l) => l.id === id)
  if (!info) throw new Error(`unknown locale ${id}`)
  return info
}

/** The header switch's label for a language: its badge, else its first two letters (JA, DE). */
export const localeBadge = (id: string): string => LOCALES.find((l) => l.id === id)?.badge ?? id.slice(0, 2).toUpperCase()

/**
 * The locale `Intl` formats a page's dates and lists in. Thai pages count years as their copy does,
 * in the Gregorian calendar (2026, not the Buddhist 2569).
 */
export const intlLocale = (id: string): string => (id === 'th-TH' ? 'th-TH-u-ca-gregory' : id)

export const isLocale = (id: string | undefined): boolean => !!id && id !== DEFAULT_LOCALE && LOCALE_IDS.includes(id)

/** The locale an address is in: its first segment when that is a locale (/ja-JP/pricing), else English. */
export function localeOfPath(pathname: string): string {
  const first = pathname.split('/')[1]
  return isLocale(first) ? first : DEFAULT_LOCALE
}

/** The English address of a page: the address without its locale directory (/ja-JP/pricing → /pricing). */
export function basePath(pathname: string): string {
  const locale = localeOfPath(pathname)
  if (locale === DEFAULT_LOCALE) return pathname || '/'
  return pathname.slice(locale.length + 1) || '/'
}

/** A page's address in a locale: /pricing → /ja-JP/pricing; the root → /ja-JP. */
export function localePath(locale: string, path: string): string {
  const base = basePath(path)
  if (locale === DEFAULT_LOCALE) return base
  return base === '/' ? `/${locale}` : `/${locale}${base}`
}
