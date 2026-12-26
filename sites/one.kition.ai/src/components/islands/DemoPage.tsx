import { useEffect, useState } from 'react'
import { ContactForm } from '@kition-websites/ui/islands/ContactForm'
import { ClaimList } from '../OneSite'

/**
 * `/demo` books a demo; `/demo?kind=early-access` requests early access (the pre-launch primary
 * CTA). The whole page is one island: its heading, text and form follow the query.
 */
export default function DemoPage() {
  // The page is built as /demo; ?kind=early-access switches it once it runs in the browser.
  const [early, setEarly] = useState(false)
  useEffect(() => {
    setEarly(new URLSearchParams(window.location.search).get('kind') === 'early-access')
  }, [])

  return (
    <div className="kl">
      <header className="pg-hero wrap op-hero">
        <p className="label">Kition One · {early ? 'Early access' : 'Demo'}</p>
        <h1 className="d op-mod-h1">{early ? 'Request early access' : 'Book a demo'}</h1>
      </header>

      <section className="pg-sec wrap op-close-sec" aria-label={early ? 'Early access form' : 'Demo form'}>
        <div className="op-form-split">
          <div className="op-copy">
            <p className="op-body">
              {early
                ? 'Kition One is in early access. Tell us about your team and your servers, and we will send you the release and help you install it.'
                : 'A 30-minute call with the people who build One. Bring a real file and a real question; we will show you how One handles it, on a server like yours.'}
            </p>
            <h2 className="op-h4">What we will cover</h2>
            <ol className="op-steps">
              <li><div><b>Your files</b><span>Open the kinds of file your team works with, in the browser.</span></div></li>
              <li><div><b>Your controls</b><span>Spaces, permissions, audit and backups, from the admin’s side.</span></div></li>
              <li><div><b>Your servers</b><span>What it takes to run One, and what it costs at your size.</span></div></li>
            </ol>
            <ClaimList ids={['O1', 'O2', 'O3']} />
          </div>
          <div className="op-form-card">
            <ContactForm key={early ? 'early' : 'demo'} kind={early ? 'early-access' : 'demo'} title={early ? 'Request early access' : 'Book a demo'} />
          </div>
        </div>
      </section>
    </div>
  )
}
