// The visitor's analytics choice. It is stored in localStorage (functional
// storage) so the banner does not ask again; analytics code reads it before
// loading Google Analytics or writing the visitor cookie.

export type ConsentChoice = 'granted' | 'denied'

export const CONSENT_STORAGE_KEY = 'kition_analytics_consent'
/** Fired on window after the choice changes; `detail` is the new choice. */
export const CONSENT_CHANGE_EVENT = 'kition:consent-change'
/** Fired on window to show the banner again (the footer's Cookie settings link). */
export const CONSENT_OPEN_EVENT = 'kition:consent-open'

export function readConsent(): ConsentChoice | null {
  if (typeof window === 'undefined') return null
  try {
    const value = window.localStorage.getItem(CONSENT_STORAGE_KEY)
    return value === 'granted' || value === 'denied' ? value : null
  } catch {
    return null
  }
}

export function analyticsConsented() {
  return readConsent() === 'granted'
}

export function saveConsent(choice: ConsentChoice) {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(CONSENT_STORAGE_KEY, choice)
  } catch {
    // Storage can be blocked; the choice then lasts for this page only.
  }
  window.dispatchEvent(new CustomEvent<ConsentChoice>(CONSENT_CHANGE_EVENT, { detail: choice }))
}

export function openConsentSettings() {
  if (typeof window === 'undefined') return
  window.dispatchEvent(new Event(CONSENT_OPEN_EVENT))
}
