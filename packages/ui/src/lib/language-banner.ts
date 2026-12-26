// The language banner (docs/i18n.md): after the page has loaded, the browser's languages
// (navigator.languages) pick the first language the sites have; when it is not the page's and the
// page exists in it, a bar under the header offers it, in that language. Nothing redirects, and the
// HTML is the same for every visitor (pages are cached by address). The visitor's choice, following
// the offer, closing it or picking a language in the header's switch, is kept in localStorage and
// the bar never shows again.
import { offeredLocale } from '@kition-websites/content/locales/language-match'
import { CHOICE_KEY } from './language-choice'

interface Offer { href: string; text: string; link: string; close: string }

interface Store { get(): string | null; set(value: string): void }

function localStore(): Store {
  try {
    const s = window.localStorage
    return { get: () => s.getItem(CHOICE_KEY), set: (v) => s.setItem(CHOICE_KEY, v) }
  } catch {
    // Storage blocked: the offer still works, it is just not remembered.
    let v: string | null = null
    return { get: () => v, set: (x) => { v = x } }
  }
}

export function initLanguageBanner(
  doc: Document = document,
  languages: readonly string[] = navigator.languages?.length ? navigator.languages : [navigator.language],
  store: Store = localStore(),
): string | null {
  const box = doc.querySelector<HTMLElement>('[data-lang-offer]')
  const data = doc.querySelector('[data-lang-offers]')
  if (!box || !data || store.get()) return null
  const offers = JSON.parse(data.textContent || '{}') as Record<string, Offer>
  const want = offeredLocale(languages, doc.documentElement.lang, Object.keys(offers))
  if (!want) return null
  const offer = offers[want]
  const text = box.querySelector<HTMLElement>('[data-lang-offer-text]')!
  const link = box.querySelector<HTMLAnchorElement>('[data-lang-offer-link]')!
  const close = box.querySelector<HTMLButtonElement>('[data-lang-offer-close]')!
  box.lang = want
  box.setAttribute('aria-label', offer.text)
  text.textContent = offer.text
  link.textContent = offer.link
  link.href = offer.href
  link.hreflang = want
  close.setAttribute('aria-label', offer.close)
  close.title = offer.close
  const hide = () => {
    box.classList.remove('on')
    box.hidden = true
  }
  link.addEventListener('click', () => store.set(want))
  close.addEventListener('click', () => {
    store.set('dismissed')
    hide()
  })
  box.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      store.set('dismissed')
      hide()
    }
  })
  box.hidden = false
  requestAnimationFrame(() => box.classList.add('on'))
  return want
}
