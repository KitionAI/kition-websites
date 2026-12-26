import { memo } from 'react'
import { siteHref } from '@kition-websites/ui/site'
import { useCopy } from '@kition-websites/ui/i18n/server'
import { rich } from '@kition-websites/ui/i18n/rich'
import { claimText } from '../../lib/claim-text'

/** Why agents work well with the kits, each point a claim (kition-sdk docs/sdk/agents-why.md). */
const POINTS = ['D87', 'D88', 'D89', 'D90'] as const

/** Under the numbers: what makes the one toolset work for an agent. */
export const WhyAgentsSection = memo(function WhyAgentsSection() {
  const c = useCopy('home').why
  const claims = useCopy('claims')
  return (
    <section id="why-agents" className="pad-y wrap" aria-labelledby="why-title">
      <div className="grid sec-head" data-rv="">
        <div className="label">{c.label}</div>
        <h2 className="d" id="why-title">{rich(c.title)}</h2>
      </div>
      <ul className="kit-facts sec-facts">
        {POINTS.map((id) => (
          <li key={id} className="kit-fact" data-rv="" data-claim={id}>
            <h3>{c.points[id]}</h3>
            <p>{claimText(claims, id)}</p>
          </li>
        ))}
      </ul>
      <a href={siteHref('dev', '/docs/agents-why')} className="btn btn-ghost sec-more" data-rv="">
        {c.more} <span className="arr" aria-hidden="true">→</span>
      </a>
    </section>
  )
})
