import { useId, useState, type FormEvent } from 'react'
import { trackEvent } from '../lib/analytics'
import { SITE } from '../site'
import '../styles/sites.css'

export type ContactKind = 'demo' | 'partner' | 'early-access'

interface ContactKindConfig {
  submitLabel: string
  messageLabel: string
  messagePlaceholder: string
}

const KIND_CONFIG: Record<ContactKind, ContactKindConfig> = {
  demo: { submitLabel: 'Book a demo', messageLabel: 'What would you like to see?', messagePlaceholder: 'A few lines about your team and what you want to check.' },
  'early-access': { submitLabel: 'Request early access', messageLabel: 'What would you like to see?', messagePlaceholder: 'A few lines about your team and what you want to check.' },
  partner: { submitLabel: 'Apply', messageLabel: 'About your team', messagePlaceholder: 'Team size, what you use today, and what you want to pilot.' },
}

type SubmitStatus = 'idle' | 'submitting' | 'success' | 'error'

/** The server's `{ error }` envelope message (internal/httpapi.Error), when the response has one. */
export async function contactErrorMessage(
  res: Response,
  messages: { tooMany: string; failed: string } = { tooMany: 'Too many requests. Try again in a while.', failed: 'Something went wrong. Try again, or email us directly.' },
): Promise<string> {
  if (res.status === 429) return messages.tooMany
  try {
    const body = (await res.json()) as { error?: unknown }
    if (typeof body.error === 'string' && body.error.trim()) return body.error
  } catch {
    // Non-JSON body: fall through to the generic message.
  }
  return messages.failed
}

/**
 * The shared lead form behind one.kition.ai's `/demo`, `/partners` and `/demo?kind=early-access`. Posts same-origin to the console's `POST /api/public/contact`
 * (the Go server serves `/api/` on every host); `website` is a honeypot field hidden from sighted
 * users that real visitors never fill in.
 */
export function ContactForm({
  kind,
  title,
  className,
}: {
  kind: ContactKind
  title?: string
  className?: string
}) {
  const id = useId()
  const [status, setStatus] = useState<SubmitStatus>('idle')
  const [errorMessage, setErrorMessage] = useState('')
  const config = KIND_CONFIG[kind]

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setStatus('submitting')
    setErrorMessage('')
    const form = e.currentTarget
    const data = new FormData(form)
    const payload = {
      kind,
      name: String(data.get('name') ?? ''),
      email: String(data.get('email') ?? ''),
      company: String(data.get('company') ?? ''),
      teamSize: String(data.get('teamSize') ?? ''),
      message: String(data.get('message') ?? ''),
      site: SITE,
      website: String(data.get('website') ?? ''),
    }
    try {
      const res = await fetch('/api/public/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      if (!res.ok) {
        setStatus('error')
        setErrorMessage(await contactErrorMessage(res))
        return
      }
      trackEvent('lead_submit', { surface: 'site', kind, site: SITE })
      setStatus('success')
      form.reset()
    } catch {
      setStatus('error')
      setErrorMessage('Something went wrong. Try again, or email us directly.')
    }
  }

  if (status === 'success') {
    return (
      <div className={['contact-form-success', className].filter(Boolean).join(' ')} role="status">
        <p>Thanks — we got it. We&apos;ll reply by email.</p>
      </div>
    )
  }

  return (
    <form className={['contact-form', className].filter(Boolean).join(' ')} onSubmit={onSubmit}>
      {title && <h3 className="text-h5 text-ink">{title}</h3>}
      <div className="contact-field">
        <label htmlFor={`${id}-name`}>Name</label>
        <input id={`${id}-name`} name="name" type="text" required maxLength={200} autoComplete="name" />
      </div>
      <div className="contact-field">
        <label htmlFor={`${id}-email`}>Work email</label>
        <input id={`${id}-email`} name="email" type="email" required maxLength={191} autoComplete="email" />
      </div>
      <div className="contact-field">
        <label htmlFor={`${id}-company`}>Company</label>
        <input id={`${id}-company`} name="company" type="text" maxLength={200} autoComplete="organization" />
      </div>
      <div className="contact-field">
        <label htmlFor={`${id}-teamSize`}>Team size</label>
        <input id={`${id}-teamSize`} name="teamSize" type="text" maxLength={200} />
      </div>
      <div className="contact-field">
        <label htmlFor={`${id}-message`}>{config.messageLabel}</label>
        <textarea id={`${id}-message`} name="message" rows={4} maxLength={2000} placeholder={config.messagePlaceholder} />
      </div>
      <div className="contact-honeypot" aria-hidden="true">
        <label htmlFor={`${id}-website`}>Website</label>
        <input id={`${id}-website`} name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>
      {status === 'error' && <p className="contact-form-error" role="alert">{errorMessage}</p>}
      <button
        type="submit"
        className="btn btn-primary"
        disabled={status === 'submitting'}
        data-analytics-placement={`contact-form-${kind}`}
        data-analytics-tracked="true"
      >
        {status === 'submitting' ? 'Sending…' : config.submitLabel}
      </button>
    </form>
  )
}
