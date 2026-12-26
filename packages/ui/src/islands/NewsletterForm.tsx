import { useId, useState, type FormEvent } from 'react'
import { campaignParams, trackEvent } from '../lib/analytics'
import { SITE } from '../site'
import { contactErrorMessage } from './ContactForm'
import NEWSLETTER_EN from '@kition-websites/content/locales/en/newsletter.json'
import '../styles/newsletter.css'

/** The form's words (the `newsletter` namespace); a page in another language passes its translation. */
export type NewsletterCopy = typeof NEWSLETTER_EN

/** The optional "what are you interested in" answers; the server accepts exactly these (or none). */
export const NEWSLETTER_INTERESTS = (['desktop', 'team', 'developers'] as const).map((value) => ({ value, label: NEWSLETTER_EN.interests[value] }))

export type NewsletterInterest = keyof NewsletterCopy['interests']

/** The anchor id the countdown bar and other "get notified" links point at. */
export const NEWSLETTER_ANCHOR = 'newsletter'

type SubmitStatus = 'idle' | 'submitting' | 'success' | 'error'

export function NewsletterForm({
  placement,
  copy: t = NEWSLETTER_EN,
  title = t.title,
  text = t.text,
  anchor = false,
  className,
}: {
  /** Where the form sits (stored as the sign-up's source and sent with the analytics event). */
  placement: string
  /** The form's words in the page's language; English by default. `title` and `text` override its own. */
  copy?: NewsletterCopy
  title?: string
  text?: string
  /** Give the form the #newsletter id (one per page). */
  anchor?: boolean
  className?: string
}) {
  const id = useId()
  const [status, setStatus] = useState<SubmitStatus>('idle')
  const [errorMessage, setErrorMessage] = useState('')

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setStatus('submitting')
    setErrorMessage('')
    const form = e.currentTarget
    const data = new FormData(form)
    const interest = String(data.get('interest') ?? '')
    const campaign = campaignParams()
    const payload = {
      kind: 'newsletter',
      email: String(data.get('email') ?? ''),
      interest,
      source: placement,
      site: SITE,
      website: String(data.get('website') ?? ''),
      // The session's first-touch campaign, so sign-ups can be counted per launch wave.
      utm_source: campaign.utm_source ?? '',
      utm_medium: campaign.utm_medium ?? '',
      utm_campaign: campaign.utm_campaign ?? '',
      utm_content: campaign.utm_content ?? '',
    }
    try {
      const res = await fetch('/api/public/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      if (!res.ok) {
        setStatus('error')
        setErrorMessage(await contactErrorMessage(res, t))
        return
      }
      trackEvent('newsletter_subscribe', { surface: 'site', site: SITE, placement, interest: interest || undefined })
      setStatus('success')
      form.reset()
    } catch {
      setStatus('error')
      setErrorMessage(t.error)
    }
  }

  const rootClass = ['nl', className].filter(Boolean).join(' ')
  const anchorId = anchor ? NEWSLETTER_ANCHOR : undefined

  if (status === 'success') {
    return (
      <div id={anchorId} className={rootClass}>
        <p className="nl-done" role="status">{t.done}</p>
      </div>
    )
  }

  return (
    <form id={anchorId} className={rootClass} onSubmit={onSubmit} aria-labelledby={`${id}-title`}>
      <div className="nl-copy">
        <h2 className="nl-title" id={`${id}-title`}>{title}</h2>
        <p className="nl-text">{text}</p>
      </div>
      <div className="nl-fields">
        <label className="nl-sr" htmlFor={`${id}-email`}>{t.email}</label>
        <input id={`${id}-email`} className="nl-input" name="email" type="email" required maxLength={191} autoComplete="email" placeholder="you@example.com" />
        <label className="nl-sr" htmlFor={`${id}-interest`}>{t.interest}</label>
        <select id={`${id}-interest`} className="nl-input nl-select" name="interest" defaultValue="">
          <option value="">{t.interestNone}</option>
          {NEWSLETTER_INTERESTS.map((option) => (
            <option key={option.value} value={option.value}>{t.interests[option.value]}</option>
          ))}
        </select>
        <div className="nl-honeypot" aria-hidden="true">
          <label htmlFor={`${id}-website`}>Website</label>
          <input id={`${id}-website`} name="website" type="text" tabIndex={-1} autoComplete="off" />
        </div>
        <button
          type="submit"
          className="nl-button"
          disabled={status === 'submitting'}
          data-analytics-placement={`newsletter-${placement}`}
          data-analytics-tracked="true"
        >
          {status === 'submitting' ? t.sending : t.submit}
        </button>
      </div>
      {status === 'error' && <p className="nl-error" role="alert">{errorMessage}</p>}
    </form>
  )
}
