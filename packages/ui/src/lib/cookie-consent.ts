// The cookie banner: it asks once whether the visitor allows analytics (Google Analytics and the
// Kition visitor cookie). Nothing analytic loads until they accept (site-analytics.ts listens for
// the choice); the footer's Cookie settings button shows the banner again. The banner is static
// markup (cookieConsentHtml, rendered by chrome/CookieConsent.astro, hidden); initCookieConsent
// shows it and records the choice.
import { CONSENT_OPEN_EVENT, readConsent, saveConsent } from './consent'
import type { SiteId } from '../site-ids'
import EN from '@kition-websites/content/locales/en/chrome.json'

/** The banner's words (content/locales/en/chrome.json `cookies`), in the page's language. */
export type ConsentWords = typeof EN.cookies

/**
 * The banner's two looks: the light card of kition.ai's light pages, and the dark `.kl` look
 * (landing.css: surface #12121b, ink #ededf2, body #b4b4c4, accent #8b7cf0) on dark pages.
 */
export const LOOK = {
  light: {
    card: 'border-[#e6e4ef] bg-white text-[#1f1d2b] shadow-[0_8px_30px_-12px_rgba(31,29,43,0.25)]',
    title: 'text-[#1f1d2b]',
    body: 'text-[#4a4859]',
    link: 'text-[#5645d4]',
    accept: 'bg-[#5645d4] text-white hover:bg-[#4a3abf]',
    decline: 'border border-[#d9d6e6] bg-white text-[#1f1d2b] hover:bg-[#f6f5f4]',
  },
  dark: {
    card: 'border-white/[0.14] bg-[#12121b] text-[#ededf2] shadow-[0_12px_40px_-12px_rgba(0,0,0,0.8)] [color-scheme:dark]',
    title: 'text-[#ededf2]',
    body: 'text-[#b4b4c4]',
    link: 'text-[#8b7cf0]',
    accept: 'bg-[#5645d4] text-white hover:bg-[#6553e6]',
    decline: 'border border-white/[0.14] bg-transparent text-[#ededf2] hover:bg-white/[0.06]',
  },
} as const

type Look = keyof typeof LOOK
type Part = keyof (typeof LOOK)['light']

const escape = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;')

/**
 * The banner's markup for `site`, hidden. Each part names its look classes (`data-part`); the
 * classes of the look the page starts with (`look`) are in the markup, the script swaps them.
 * developer.kition.ai: a compact card docked bottom-left, clear of the home hero's calls to action
 * and its replay at 1440×900 and 390×844 on a first visit. The other sites keep the centred card.
 */
export function cookieConsentHtml({ site, privacyHref, look = site === 'ai' ? 'light' : 'dark', words = EN.cookies }: { site: SiteId; privacyHref: string; look?: Look; words?: ConsentWords }): string {
  const L = LOOK[look]
  const compact = site === 'dev'
  const place = compact
    ? 'fixed bottom-3 left-3 right-3 z-[1000] max-w-[372px] rounded-[12px] border p-4 sm:bottom-4 sm:left-4 sm:right-auto'
    : 'fixed inset-x-4 bottom-4 z-[1000] mx-auto max-w-xl rounded-[12px] border p-5 sm:inset-x-6'
  const text = compact ? words.textCompact : words.text
  const button = compact ? 'px-3 py-1.5 text-[13px]' : 'px-4 py-2 text-sm'
  return [
    `<div role="dialog" aria-modal="false" aria-labelledby="cookie-consent-title" data-cookie-consent data-look="${look}"${compact ? ' data-compact="true"' : ''} data-place="${place}" class="${place} ${L.card}" hidden>`,
    `<h2 id="cookie-consent-title" data-part="title" class="text-sm font-semibold ${L.title}">${escape(words.title)}</h2>`,
    `<p data-part="body" class="mt-2 ${compact ? 'text-[13px] leading-snug' : 'text-sm leading-relaxed'} ${L.body}">${escape(text)} `,
    `<a href="${escape(privacyHref)}" data-part="link" class="font-medium underline underline-offset-2 ${L.link}">${escape(words.privacy)}</a></p>`,
    `<div class="${compact ? 'mt-3 gap-2' : 'mt-4 gap-3'} flex flex-wrap">`,
    `<button type="button" data-consent="granted" data-part="accept" class="rounded-[8px] ${button} font-medium transition ${L.accept}">${escape(words.accept)}</button>`,
    `<button type="button" data-consent="denied" data-part="decline" class="rounded-[8px] ${button} font-medium transition ${L.decline}">${escape(words.decline)}</button>`,
    '</div></div>',
  ].join('')
}

/**
 * Whether the page is dark: every page of one.kition.ai and developer.kition.ai (their docs included), and
 * kition.ai's pages drawn in the dark landing look (`.kl`: home, kits, skills, KHP).
 */
export function isDarkPage(site: SiteId, root: ParentNode = document): boolean {
  return site !== 'ai' || root.querySelector('.kl') !== null
}

/** Gives the banner the look of the page under it. */
function applyLook(dialog: HTMLElement, look: Look) {
  if (dialog.dataset.look === look) return
  const from = LOOK[dialog.dataset.look === 'dark' ? 'dark' : 'light']
  for (const el of [dialog, ...dialog.querySelectorAll<HTMLElement>('[data-part]')]) {
    const part = (el === dialog ? 'card' : el.dataset.part) as Part
    el.classList.remove(...from[part].split(' '))
    el.classList.add(...LOOK[look][part].split(' '))
  }
  dialog.dataset.look = look
}

/** Shows the banner when no choice is stored and whenever Cookie settings asks; records the choice. */
export function initCookieConsent(site: SiteId, root: Document = document): void {
  const dialog = root.querySelector<HTMLElement>('[data-cookie-consent]')
  if (!dialog) return
  const open = () => {
    applyLook(dialog, isDarkPage(site, root) ? 'dark' : 'light')
    dialog.hidden = false
  }
  for (const button of dialog.querySelectorAll<HTMLButtonElement>('[data-consent]')) {
    button.addEventListener('click', () => {
      saveConsent(button.dataset.consent === 'granted' ? 'granted' : 'denied')
      dialog.hidden = true
    })
  }
  window.addEventListener(CONSENT_OPEN_EVENT, open)
  if (readConsent() === null) open()
}
