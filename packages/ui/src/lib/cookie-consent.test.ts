import { act, fireEvent, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { CONSENT_CHANGE_EVENT, CONSENT_STORAGE_KEY, openConsentSettings } from './consent'
import { cookieConsentHtml, initCookieConsent } from './cookie-consent'

/** The page and the banner as kition.ai's layout renders them, with the banner's script run. */
const renderBanner = (page = '') => {
  document.body.innerHTML = page + cookieConsentHtml({ site: 'ai', privacyHref: '/privacy' })
  initCookieConsent('ai')
}

describe('CookieConsent', () => {
  afterEach(() => {
    window.localStorage.clear()
    document.body.innerHTML = ''
  })

  it('asks until the visitor chooses and remembers an accept', () => {
    const onChange = vi.fn()
    window.addEventListener(CONSENT_CHANGE_EVENT, onChange)
    renderBanner()

    fireEvent.click(screen.getByRole('button', { name: 'Accept analytics' }))

    expect(window.localStorage.getItem(CONSENT_STORAGE_KEY)).toBe('granted')
    expect((onChange.mock.calls[0][0] as CustomEvent).detail).toBe('granted')
    expect(screen.queryByRole('dialog')).toBeNull()
    window.removeEventListener(CONSENT_CHANGE_EVENT, onChange)
  })

  it('stays hidden after a decline and opens again from Cookie settings', () => {
    window.localStorage.setItem(CONSENT_STORAGE_KEY, 'denied')
    renderBanner()
    expect(screen.queryByRole('dialog')).toBeNull()

    act(() => openConsentSettings())
    fireEvent.click(screen.getByRole('button', { name: 'Decline' }))

    expect(window.localStorage.getItem(CONSENT_STORAGE_KEY)).toBe('denied')
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('takes the dark look over a dark landing page and the light card elsewhere', () => {
    renderBanner('<div class="kl"></div>')
    expect(screen.getByRole('dialog')).toHaveAttribute('data-look', 'dark')
    expect(screen.getByRole('dialog')).toHaveClass('bg-[#12121b]')
    expect(screen.getByRole('dialog')).not.toHaveClass('bg-white')
    expect(screen.getByRole('link', { name: 'Privacy policy' })).toHaveAttribute('href', '/privacy')
    document.body.innerHTML = ''
    renderBanner('<div></div>')
    expect(screen.getByRole('dialog')).toHaveAttribute('data-look', 'light')
  })

  it('is the dark compact card on developer.kition.ai, the centred card elsewhere', () => {
    document.body.innerHTML = cookieConsentHtml({ site: 'dev', privacyHref: 'https://kition.ai/privacy' })
    initCookieConsent('dev')
    expect(screen.getByRole('dialog')).toHaveAttribute('data-compact', 'true')
    expect(screen.getByRole('dialog')).toHaveAttribute('data-look', 'dark')
    expect(screen.getByRole('link', { name: 'Privacy policy' })).toHaveAttribute('href', 'https://kition.ai/privacy')
  })
})
