import '@kition-websites/ui/styles/landing.css'
import { useEffect, useState } from 'react'
import { Link } from '@kition-websites/ui/routed/router'
import { trackEvent } from '@kition-websites/ui/lib/analytics'
import { contactErrorMessage } from '@kition-websites/ui/islands/ContactForm'
import { NEWSLETTER_ANCHOR } from '@kition-websites/ui/islands/NewsletterForm'
import { Seo } from '@kition-websites/ui/routed/seo'
import { SITE } from '@kition-websites/ui/site'

/** The unsubscribe link's path; the console builds it (operations.NewsletterUnsubscribeURL). */
export const NEWSLETTER_UNSUBSCRIBE_PATH = '/newsletter/unsubscribe'

/** history.state key that keeps the token after it is removed from the address bar. */
const TOKEN_STATE_KEY = 'newsletterToken'

/** Tokens are 32 random bytes in lowercase hex (operations.newUnsubscribeToken). */
export function isUnsubscribeToken(token: string): boolean {
  return /^[0-9a-f]{64}$/.test(token)
}

type Status = 'loading' | 'confirm' | 'submitting' | 'done' | 'invalid' | 'error'

/**
 * Reads the token from ?token= (or from history.state after a reload), then removes it from the
 * address bar so it cannot leak through a shared URL, the Referer header or analytics.
 */
function takeToken(): string {
  const url = new URL(window.location.href)
  const fromQuery = url.searchParams.get('token')?.trim() ?? ''
  const state = (window.history.state ?? {}) as Record<string, unknown>
  const token = fromQuery || (typeof state[TOKEN_STATE_KEY] === 'string' ? (state[TOKEN_STATE_KEY] as string) : '')
  if (url.searchParams.has('token')) {
    url.searchParams.delete('token')
    window.history.replaceState({ ...state, [TOKEN_STATE_KEY]: token }, '', `${url.pathname}${url.search}${url.hash}`)
  }
  return token
}

/**
 * kition.ai/newsletter/unsubscribe?token=… — the link in every newsletter email. Opening it changes
 * nothing (mail scanners prefetch links); the button POSTs the token to the same URL, which the
 * console also accepts as an RFC 8058 one-click unsubscribe. one.kition.ai and developer.kition.ai redirect
 * here. noindex, so it stays out of the sitemap.
 */
export default function NewsletterUnsubscribe() {
  const [status, setStatus] = useState<Status>('loading')
  const [token, setToken] = useState('')
  const [errorMessage, setErrorMessage] = useState('')

  useEffect(() => {
    const found = takeToken()
    setToken(found)
    setStatus(isUnsubscribeToken(found) ? 'confirm' : 'invalid')
  }, [])

  const unsubscribe = async () => {
    setStatus('submitting')
    setErrorMessage('')
    try {
      const res = await fetch(NEWSLETTER_UNSUBSCRIBE_PATH, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token }),
      })
      if (res.status === 404) {
        setStatus('invalid')
        return
      }
      if (!res.ok) {
        setErrorMessage(await contactErrorMessage(res))
        setStatus('error')
        return
      }
      trackEvent('newsletter_unsubscribe', { surface: 'site', site: SITE })
      setStatus('done')
    } catch {
      setErrorMessage('Something went wrong. Try again in a moment.')
      setStatus('error')
    }
  }

  return (
    <div className="kl">
      <Seo
        title="Unsubscribe from the Kition newsletter"
        description="Stop getting the Kition newsletter."
        noindex
      />
      <section className="pg-hero wrap nlu" aria-live="polite">
        <p className="label">Newsletter</p>
        {status === 'done' ? (
          <>
            <h1 className="d">You’re unsubscribed</h1>
            <p className="pg-lede">You won’t get any more Kition newsletter emails.</p>
            <p className="nlu-actions">
              <Link className="btn btn-ghost" to="/">
                Back to kition.ai
              </Link>
              <Link className="more" to={`/#${NEWSLETTER_ANCHOR}`}>
                Changed your mind? Sign up again <span aria-hidden="true">→</span>
              </Link>
            </p>
          </>
        ) : status === 'invalid' ? (
          <>
            <h1 className="d">This link isn’t valid</h1>
            <p className="pg-lede">
              The unsubscribe link is incomplete or no longer works. Open it again from the email, or copy the whole link into
              your browser.
            </p>
            <p className="nlu-actions">
              <Link className="btn btn-ghost" to="/contact">
                Contact us
              </Link>
            </p>
          </>
        ) : (
          <>
            <h1 className="d">Unsubscribe?</h1>
            <p className="pg-lede">You’ll stop getting the Kition newsletter: the launch email and the occasional big release.</p>
            <p className="nlu-actions">
              <button
                type="button"
                className="btn btn-primary"
                onClick={unsubscribe}
                disabled={status !== 'confirm' && status !== 'error'}
                data-analytics-tracked="true"
              >
                {status === 'submitting' ? 'Unsubscribing…' : 'Unsubscribe'}
              </button>
              <Link className="btn btn-ghost" to="/">
                Keep me subscribed
              </Link>
            </p>
            {status === 'error' && (
              <p className="nlu-error" role="alert">
                {errorMessage}
              </p>
            )}
          </>
        )}
      </section>
    </div>
  )
}
