import { beforeEach, describe, expect, it } from 'vitest'
import { initLanguageBanner } from './language-banner'
import { wireLanguageSwitch } from '../chrome/header-script'

const OFFERS = {
  en: { href: '/pricing', text: 'This page is also available in English.', link: 'View in English', close: 'Close' },
  'ja-JP': { href: '/ja-JP/pricing', text: 'このページは日本語でもご覧いただけます。', link: '日本語で見る', close: '閉じる' },
}

function page(lang: string, offers: Record<string, unknown> = OFFERS) {
  document.documentElement.lang = lang
  document.body.innerHTML = `<div data-lang-offer hidden><p><span data-lang-offer-text></span> <a data-lang-offer-link href="/"></a></p><button data-lang-offer-close aria-label="Close"></button></div>
  <script type="application/json" data-lang-offers>${JSON.stringify(offers)}</script>`
  return document.querySelector<HTMLElement>('[data-lang-offer]')!
}

const memory = () => {
  let v: string | null = null
  return { get: () => v, set: (x: string) => { v = x }, peek: () => v }
}

describe('the language banner', () => {
  beforeEach(() => { document.body.innerHTML = '' })

  it('offers the page in the browser’s language, in that language, with a link and a close button', () => {
    const box = page('en')
    expect(initLanguageBanner(document, ['ja-JP', 'en'], memory())).toBe('ja-JP')
    expect(box.hidden).toBe(false)
    expect(box.lang).toBe('ja-JP')
    expect(box.querySelector('[data-lang-offer-text]')!.textContent).toBe('このページは日本語でもご覧いただけます。')
    const link = box.querySelector<HTMLAnchorElement>('[data-lang-offer-link]')!
    expect([link.textContent, link.getAttribute('href'), link.hreflang]).toEqual(['日本語で見る', '/ja-JP/pricing', 'ja-JP'])
    expect(box.querySelector('[data-lang-offer-close]')!.getAttribute('aria-label')).toBe('閉じる')
  })

  it('offers English to an English reader on a page in another language', () => {
    page('ja-JP')
    expect(initLanguageBanner(document, ['en-GB'], memory())).toBe('en')
  })

  it('stays hidden for a reader of the page’s language, of a language the page lacks, or one the sites lack', () => {
    for (const [lang, langs] of [['ja-JP', ['ja']], ['en', ['de-DE', 'ja']], ['en', ['it']]] as const) {
      const box = page(lang)
      expect(initLanguageBanner(document, langs, memory()), `${lang} ${langs}`).toBe(null)
      expect(box.hidden).toBe(true)
    }
  })

  it('remembers a dismissal (the close button or Escape) and a followed offer, and then never shows', () => {
    const store = memory()
    let box = page('en')
    initLanguageBanner(document, ['ja'], store)
    box.querySelector<HTMLButtonElement>('[data-lang-offer-close]')!.click()
    expect([box.hidden, store.peek()]).toEqual([true, 'dismissed'])
    box = page('en')
    expect(initLanguageBanner(document, ['ja'], store)).toBe(null)

    const other = memory()
    box = page('en')
    initLanguageBanner(document, ['ja'], other)
    box.querySelector<HTMLAnchorElement>('[data-lang-offer-link]')!.addEventListener('click', (e) => e.preventDefault())
    box.querySelector<HTMLAnchorElement>('[data-lang-offer-link]')!.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }))
    expect(other.peek()).toBe('ja-JP')

    const esc = memory()
    box = page('en')
    initLanguageBanner(document, ['ja'], esc)
    box.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    expect([box.hidden, esc.peek()]).toEqual([true, 'dismissed'])
  })

  it('counts a language picked in the header’s switch as the choice', () => {
    document.body.innerHTML = '<button data-lang-toggle aria-expanded="false">Lang</button><div data-lang-menu hidden><a href="#" data-lang-choice="de-DE">Deutsch</a></div>'
    const picked: string[] = []
    wireLanguageSwitch(document, (id) => picked.push(id))
    document.querySelector<HTMLAnchorElement>('[data-lang-choice]')!.addEventListener('click', (e) => e.preventDefault())
    document.querySelector<HTMLAnchorElement>('[data-lang-choice]')!.click()
    expect(picked).toEqual(['de-DE'])
    const button = document.querySelector<HTMLButtonElement>('[data-lang-toggle]')!
    const menu = document.querySelector<HTMLElement>('[data-lang-menu]')!
    button.click()
    expect([menu.hidden, button.getAttribute('aria-expanded')]).toEqual([false, 'true'])
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    expect([menu.hidden, button.getAttribute('aria-expanded')]).toEqual([true, 'false'])
    button.click()
    document.body.click()
    expect(menu.hidden).toBe(true)
  })
})
