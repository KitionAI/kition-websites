import { SITE_URL } from '@kition-websites/ui/site'
import { ogImage } from '@kition-websites/seo/og'
import { breadcrumbJsonLd } from '@kition-websites/seo/jsonld'
import type { SeoProps } from '@kition-websites/seo/seo-props'
import { ClaimText } from '@kition-websites/ui/components/sites/ClaimText'
import type { ReactNode } from 'react'
import { CheckIcon, UsersIcon, SparklesIcon, MessageSquareIcon } from '@kition/tessera/icons/react'

/** The application form's props. */
export const PARTNER_FORM = { kind: 'partner', title: 'Apply to the programme' } as const

const CARDS = [
  {
    icon: <UsersIcon size={18} />,
    title: 'Who it is for',
    points: ['Teams of 20 to 200 people', 'One person in IT who can run a Linux server', 'A real need: files you cannot put in someone else’s cloud'],
  },
  {
    icon: <SparklesIcon size={18} />,
    title: 'What you get',
    points: ['A discounted first year', 'A direct line to the founder and the engineers', 'A say in what we build next'],
  },
  {
    icon: <MessageSquareIcon size={18} />,
    title: 'What we ask',
    points: ['A pilot with a real team, for at least a month', 'Honest feedback, a short call every two weeks', 'A case study, if the pilot works for you'],
  },
]

export function seo(): SeoProps {
  return {
    ogImage: ogImage('one-home'),
    title: "Kition One design partners",
    description: "Join the Kition One design-partner programme: a discounted first year, a direct line to the founder and a say in the roadmap, for teams of 20 to 200 people.",
    jsonLd: breadcrumbJsonLd([
      { name: 'Kition One', url: SITE_URL + '/' },
      { name: 'Design partners', url: SITE_URL + '/partners' },
    ]),
  }
}

/** The partner programme page; `form` is the application form (an island, placed by the page). */
export default function OnePartners({ form }: { form?: ReactNode }) {
  return (
    <div className="kl">
      <header className="pg-hero wrap op-hero">
        <p className="label">Kition One · Design partners</p>
        <h1 className="d op-mod-h1">Shape Kition One with us</h1>
        <p className="pg-lede"><ClaimText id="O58" /> We are looking for a small number of teams to run One for real before it ships to everyone.</p>
      </header>

      <section className="pg-sec wrap" aria-labelledby="pa-programme">
        <div className="pg-sec-head"><h2 className="d" id="pa-programme">The programme</h2></div>
        <div className="kit-facts op-cards-3">
          {CARDS.map((c) => (
            <article key={c.title} className="kit-fact">
              <span className="op-card-ico" aria-hidden="true">{c.icon}</span>
              <h3 className="op-h4">{c.title}</h3>
              <ul className="op-checks">
                {c.points.map((p) => <li key={p}><CheckIcon size={16} aria-hidden="true" /><span>{p}</span></li>)}
              </ul>
            </article>
          ))}
        </div>
      </section>

      <section className="pg-sec wrap op-close-sec" aria-labelledby="pa-apply">
        <div className="pg-sec-head"><h2 className="d" id="pa-apply">Apply</h2></div>
        <div className="op-form-split">
          <div className="op-copy">
            <p className="op-body">
              Tell us about your team and what you use today. We read every application and reply within a week, whether or not
              it is a fit.
            </p>
            <ol className="op-steps">
              <li><div><b>A first call</b><span>Thirty minutes about your team, your files and your servers.</span></div></li>
              <li><div><b>Install together</b><span>We help you set up One on your server and move a first space in.</span></div></li>
              <li><div><b>Pilot</b><span>Your team works in One; we talk every two weeks and fix what gets in the way.</span></div></li>
            </ol>
          </div>
          <div className="op-form-card">{form}</div>
        </div>
      </section>
    </div>
  )
}
