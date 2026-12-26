import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from '@kition-websites/ui/routed/router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { LocaleProvider } from '@kition-websites/ui/routed/i18n'

const trackEvent = vi.fn()
vi.mock('@kition-websites/ui/lib/analytics', () => ({
  trackEvent: (...a: unknown[]) => trackEvent(...a),
  campaignParams: () => ({}),
}))

import NewsletterUnsubscribe, { isUnsubscribeToken } from './NewsletterUnsubscribe'

const TOKEN = 'ab'.repeat(32)

function renderPage() {
  return render(
    <LocaleProvider>
      <MemoryRouter>
        <NewsletterUnsubscribe />
      </MemoryRouter>
    </LocaleProvider>,
  )
}

beforeEach(() => {
  trackEvent.mockClear()
})

afterEach(() => {
  window.history.replaceState(null, '', '/')
  vi.unstubAllGlobals()
})

describe('NewsletterUnsubscribe', () => {
  it('asks first, does nothing on open, then unsubscribes and tracks newsletter_unsubscribe', async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, status: 200 })
    vi.stubGlobal('fetch', fetchMock)
    window.history.replaceState({ idx: 0 }, '', `/newsletter/unsubscribe?token=${TOKEN}&ref=mail`)

    renderPage()
    const button = await screen.findByRole('button', { name: 'Unsubscribe' })
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Unsubscribe?')
    expect(fetchMock).not.toHaveBeenCalled()
    // The token leaves the address bar (no leak via shared URLs, Referer or analytics) but survives a reload.
    expect(window.location.search).toBe('?ref=mail')
    expect(window.history.state).toMatchObject({ idx: 0, newsletterToken: TOKEN })

    fireEvent.click(button)
    await waitFor(() => expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('You’re unsubscribed'))
    expect(fetchMock).toHaveBeenCalledWith('/newsletter/unsubscribe', expect.objectContaining({ method: 'POST' }))
    expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toEqual({ token: TOKEN })
    expect(trackEvent).toHaveBeenCalledWith('newsletter_unsubscribe', { surface: 'site', site: 'ai' })
    expect(screen.getByRole('link', { name: /Sign up again/ })).toHaveAttribute('href', '/#newsletter')
  })

  it('keeps the token in history.state across a reload', async () => {
    window.history.replaceState({ newsletterToken: TOKEN }, '', '/newsletter/unsubscribe')
    renderPage()
    expect(await screen.findByRole('button', { name: 'Unsubscribe' })).toBeEnabled()
  })

  it('shows the invalid state for a missing or malformed token without calling the server', async () => {
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)
    window.history.replaceState(null, '', '/newsletter/unsubscribe?token=nope')
    renderPage()
    expect(await screen.findByRole('heading', { level: 1, name: 'This link isn’t valid' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Unsubscribe' })).toBeNull()
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('shows the invalid state when the server does not know the token', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 404, json: async () => ({ error: 'This unsubscribe link is not valid.' }) }))
    window.history.replaceState(null, '', `/newsletter/unsubscribe?token=${TOKEN}`)
    renderPage()
    fireEvent.click(await screen.findByRole('button', { name: 'Unsubscribe' }))
    expect(await screen.findByRole('heading', { level: 1, name: 'This link isn’t valid' })).toBeInTheDocument()
    expect(trackEvent).not.toHaveBeenCalled()
  })

  it('shows a server error and lets the visitor retry', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 503, json: async () => ({ error: 'Couldn’t unsubscribe right now. Try again later.' }) }))
    window.history.replaceState(null, '', `/newsletter/unsubscribe?token=${TOKEN}`)
    renderPage()
    fireEvent.click(await screen.findByRole('button', { name: 'Unsubscribe' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Try again later')
    expect(screen.getByRole('button', { name: 'Unsubscribe' })).toBeEnabled()
  })

  it('is noindex', async () => {
    window.history.replaceState(null, '', `/newsletter/unsubscribe?token=${TOKEN}`)
    renderPage()
    await screen.findByRole('button', { name: 'Unsubscribe' })
    expect(document.querySelector('meta[name="robots"]')).toHaveAttribute('content', expect.stringContaining('noindex'))
  })

  it('accepts only issued token shapes', () => {
    expect(isUnsubscribeToken(TOKEN)).toBe(true)
    expect(isUnsubscribeToken(TOKEN.toUpperCase())).toBe(false)
    expect(isUnsubscribeToken(TOKEN.slice(1))).toBe(false)
  })
})
