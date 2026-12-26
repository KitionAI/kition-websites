import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const trackEvent = vi.fn()
vi.mock('../lib/analytics', () => ({ trackEvent: (...a: unknown[]) => trackEvent(...a) }))

import { ContactForm } from './ContactForm'

function fillRequiredFields() {
  fireEvent.change(screen.getByLabelText('Name'), { target: { value: 'Ada Lovelace' } })
  fireEvent.change(screen.getByLabelText('Work email'), { target: { value: 'ada@example.com' } })
}

beforeEach(() => {
  trackEvent.mockClear()
})

describe('ContactForm', () => {
  it('shows the demo kind label and submits successfully', async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true })
    vi.stubGlobal('fetch', fetchMock)

    render(<ContactForm kind="demo" />)
    fillRequiredFields()
    fireEvent.click(screen.getByRole('button', { name: 'Book a demo' }))

    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('Thanks — we got it.'))

    expect(fetchMock).toHaveBeenCalledWith('/api/public/contact', expect.objectContaining({ method: 'POST' }))
    const body = JSON.parse(fetchMock.mock.calls[0][1].body)
    expect(body.kind).toBe('demo')
    expect(body.name).toBe('Ada Lovelace')
    expect(body.email).toBe('ada@example.com')
    expect(body.website).toBe('')
    expect(trackEvent).toHaveBeenCalledWith('lead_submit', { surface: 'site', kind: 'demo', site: 'ai' })

    vi.unstubAllGlobals()
  })

  it('marks the submit button as already tracked, to avoid a duplicate cta_click', () => {
    render(<ContactForm kind="demo" />)
    const button = screen.getByRole('button', { name: 'Book a demo' })
    expect(button).toHaveAttribute('data-analytics-tracked', 'true')
  })

  it('shows the partner kind label and copy', () => {
    render(<ContactForm kind="partner" />)
    expect(screen.getByRole('button', { name: 'Apply' })).toBeInTheDocument()
    expect(screen.getByLabelText('About your team')).toBeInTheDocument()
  })

  it('shows an error state when the request fails, without tracking lead_submit', async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: false, status: 400 })
    vi.stubGlobal('fetch', fetchMock)

    render(<ContactForm kind="demo" />)
    fillRequiredFields()
    fireEvent.click(screen.getByRole('button', { name: 'Book a demo' }))

    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent('Something went wrong'))
    expect(trackEvent).not.toHaveBeenCalled()

    vi.unstubAllGlobals()
  })

  it('shows the server error message for a 400', async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: false, status: 400, json: async () => ({ error: 'name is too long' }) })
    vi.stubGlobal('fetch', fetchMock)

    render(<ContactForm kind="demo" />)
    fillRequiredFields()
    fireEvent.click(screen.getByRole('button', { name: 'Book a demo' }))

    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent('name is too long'))

    vi.unstubAllGlobals()
  })

  it('shows a rate-limit error message on 429', async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: false, status: 429 })
    vi.stubGlobal('fetch', fetchMock)

    render(<ContactForm kind="demo" />)
    fillRequiredFields()
    fireEvent.click(screen.getByRole('button', { name: 'Book a demo' }))

    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent('Too many requests'))

    vi.unstubAllGlobals()
  })

  it('keeps the honeypot field out of the accessible form', () => {
    render(<ContactForm kind="demo" />)
    const honeypot = document.querySelector('input[name="website"]')
    expect(honeypot).not.toBeNull()
    expect(honeypot).toHaveAttribute('tabIndex', '-1')
  })
})
