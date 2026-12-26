import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const trackEvent = vi.fn()
vi.mock('../lib/analytics', () => ({
  trackEvent: (...a: unknown[]) => trackEvent(...a),
  campaignParams: () => ({ utm_source: 'hn', utm_medium: 'post', utm_campaign: 'pre1' }),
}))

import { NewsletterForm } from './NewsletterForm'

beforeEach(() => {
  trackEvent.mockClear()
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('NewsletterForm', () => {
  it('posts a newsletter sign-up and tracks newsletter_subscribe', async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true })
    vi.stubGlobal('fetch', fetchMock)

    render(<NewsletterForm placement="home-close" anchor />)
    expect(document.getElementById('newsletter')).not.toBeNull()
    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'ada@example.com' } })
    fireEvent.change(screen.getByLabelText('What are you interested in? (optional)'), { target: { value: 'developers' } })
    fireEvent.click(screen.getByRole('button', { name: 'Notify me' }))

    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('You’re on the list'))
    expect(fetchMock).toHaveBeenCalledWith('/api/public/contact', expect.objectContaining({ method: 'POST' }))
    const body = JSON.parse(fetchMock.mock.calls[0][1].body)
    expect(body).toMatchObject({ kind: 'newsletter', email: 'ada@example.com', interest: 'developers', source: 'home-close', site: 'ai', website: '' })
    expect(body).toMatchObject({ utm_source: 'hn', utm_medium: 'post', utm_campaign: 'pre1', utm_content: '' })
    expect(body.name).toBeUndefined()
    expect(trackEvent).toHaveBeenCalledWith('newsletter_subscribe', { surface: 'site', site: 'ai', placement: 'home-close', interest: 'developers' })
  })

  it('shows the server error and does not track on failure', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 400, json: async () => ({ error: 'a valid email is required' }) }))

    render(<NewsletterForm placement="dev-home" />)
    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'ada@example.com' } })
    fireEvent.click(screen.getByRole('button', { name: 'Notify me' }))

    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent('a valid email is required'))
    expect(trackEvent).not.toHaveBeenCalled()
  })

  it('has no anchor id unless asked, and keeps the honeypot out of tab order', () => {
    render(<NewsletterForm placement="article-footer" />)
    expect(document.getElementById('newsletter')).toBeNull()
    expect(document.querySelector('input[name="website"]')).toHaveAttribute('tabIndex', '-1')
  })
})
