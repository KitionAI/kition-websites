import { useEffect, useState } from 'react'
import { XIcon } from '@kition/tessera/icons/react'
import { trackEvent } from '../lib/analytics'
import { FLAGS } from '@kition-websites/content/claims/flags'
import { NEWSLETTER_ANCHOR } from './NewsletterForm'
import '../styles/countdown.css'

const DAY_MS = 24 * 60 * 60 * 1000
/** Holds the launch date the visitor dismissed, so a new date shows the bar again. */
export const COUNTDOWN_DISMISS_KEY = 'kition_countdown_dismissed'

export interface LaunchCountdown {
  enabled: boolean
  /** ISO 8601 launch moment, e.g. 2026-12-01T14:00:00Z. */
  date: string
}

/** Whole days left until `date` (rounded up), or null when the date is invalid or has passed. */
export function daysUntil(date: string, now: number): number | null {
  const target = Date.parse(date)
  if (Number.isNaN(target) || target <= now) return null
  return Math.ceil((target - now) / DAY_MS)
}

function readDismissed(): string | null {
  try {
    return window.localStorage.getItem(COUNTDOWN_DISMISS_KEY)
  } catch {
    return null
  }
}

/**
 * The dismissible launch countdown at the top of kition.ai, controlled by FLAGS.launchCountdown.
 * It renders nothing in the prerendered HTML: the day count depends on the visitor's clock, so it
 * appears after hydration.
 */
export function CountdownBar({ config = FLAGS.launchCountdown, now }: { config?: LaunchCountdown; now?: number }) {
  const [days, setDays] = useState<number | null>(null)

  useEffect(() => {
    if (!config?.enabled) return
    if (readDismissed() === config.date) return
    setDays(daysUntil(config.date, now ?? Date.now()))
  }, [config?.enabled, config?.date, now])

  if (!config?.enabled || days === null) return null

  const dismiss = () => {
    try {
      window.localStorage.setItem(COUNTDOWN_DISMISS_KEY, config.date)
    } catch {
      // Storage blocked: the bar stays hidden for this page only.
    }
    setDays(null)
  }

  const when = days === 1 ? 'in 1 day' : `in ${days} days`
  return (
    <div className="cdb" role="region" aria-label="Launch countdown">
      <a
        className="cdb-link"
        href={`/#${NEWSLETTER_ANCHOR}`}
        onClick={() => trackEvent('cta_click', { surface: 'site', placement: 'countdown-bar', destination: `/#${NEWSLETTER_ANCHOR}` })}
      >
        Kition goes open source {when} <span aria-hidden="true">—</span> <span className="cdb-cta">get notified</span>
      </a>
      <button type="button" className="cdb-close" onClick={dismiss} aria-label="Dismiss the countdown">
        <XIcon size={16} aria-hidden="true" />
      </button>
    </div>
  )
}
