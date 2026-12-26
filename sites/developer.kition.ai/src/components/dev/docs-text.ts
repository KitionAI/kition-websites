// The docs' own words (headings, labels,
// table headers) in the page's language. Pairs, English first; only zh-CN is written so far.
// Command titles and descriptions come from the kits and stay English.
import { useLocaleId } from '@kition-websites/ui/i18n/locale-context'
import { localePath } from '@kition-websites/content/locales/locales'

export type T = (en: string, zh: string) => string

/** `t('Parameters', '参数')`: the words of the page's language. */
export function useDocsText(): T {
  const zh = useLocaleId() === 'zh-CN'
  return (en, zhText) => (zh ? zhText : en)
}

/** A docs address in the page's language (for canonical and breadcrumb data). */
export function useDocsPath(): (path: string) => string {
  const locale = useLocaleId()
  return (path) => localePath(locale, path)
}
