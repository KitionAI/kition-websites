import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const trackEvent = vi.fn()
vi.mock('../lib/analytics', () => ({ trackEvent: (...a: unknown[]) => trackEvent(...a) }))

import { FLAGS } from '@kition-websites/content/claims/flags'
import { COUNTDOWN_DISMISS_KEY, CountdownBar, daysUntil } from './CountdownBar'

const NOW = Date.parse('2026-11-24T10:00:00Z')
const ON = { enabled: true, date: '2026-12-01T14:00:00Z' }

beforeEach(() => {
  window.localStorage.clear()
  trackEvent.mockClear()
})

describe('daysUntil', () => {
  it('rounds up to whole days and is null once the date has passed or is invalid', () => {
    expect(daysUntil(ON.date, NOW)).toBe(8)
    expect(daysUntil(ON.date, Date.parse('2026-12-01T13:00:00Z'))).toBe(1)
    expect(daysUntil(ON.date, Date.parse('2026-12-01T14:00:00Z'))).toBeNull()
    expect(daysUntil('not a date', NOW)).toBeNull()
  })
})

describe('CountdownBar', () => {
  it('is off by default', () => {
    expect(FLAGS.launchCountdown.enabled).toBe(false)
    const { container } = render(<CountdownBar now={NOW} />)
    expect(container).toBeEmptyDOMElement()
  })

  it('shows the days left and links to the newsletter form', () => {
    render(<CountdownBar config={ON} now={NOW} />)
    const link = screen.getByRole('link', { name: /Kition goes open source in 8 days/ })
    expect(link).toHaveAttribute('href', '/#newsletter')
    fireEvent.click(link)
    expect(trackEvent).toHaveBeenCalledWith('cta_click', expect.objectContaining({ placement: 'countdown-bar' }))
  })

  it('stays dismissed for the same launch date', () => {
    const { unmount } = render(<CountdownBar config={ON} now={NOW} />)
    fireEvent.click(screen.getByRole('button', { name: 'Dismiss the countdown' }))
    expect(screen.queryByRole('region', { name: 'Launch countdown' })).toBeNull()
    expect(window.localStorage.getItem(COUNTDOWN_DISMISS_KEY)).toBe(ON.date)
    unmount()

    render(<CountdownBar config={ON} now={NOW} />)
    expect(screen.queryByRole('region', { name: 'Launch countdown' })).toBeNull()
    render(<CountdownBar config={{ enabled: true, date: '2026-12-08T14:00:00Z' }} now={NOW} />)
    expect(screen.getByRole('region', { name: 'Launch countdown' })).toBeInTheDocument()
  })
})
