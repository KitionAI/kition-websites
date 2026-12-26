import { memo } from 'react'
import { Link } from '@kition-websites/ui/routed/router'
import { useCopy } from '@kition-websites/ui/i18n/server'
import { useHref } from '@kition-websites/ui/i18n/locale-context'
import { rich } from '@kition-websites/ui/i18n/rich'

/**
 * The site's content hubs, each described from its own page's title and description. Scenario
 * pages live under their own paths (/use-cases, /docs/scenarios), never at the site root.
 */
const HUBS = ['use-cases', 'skills', 'features', 'compare', 'blueprint', 'docs'] as const

/** Links to the Skills, examples, use cases, guides, comparisons and the blueprint. */
export const ExploreSection = memo(function ExploreSection() {
  const c = useCopy('home').explore
  const here = useHref()
  const EXPLORE_HUBS = HUBS.map((id) => ({ to: `/${id}`, ...c.hubs[id] }))
  return (
    <section id="explore" className="pad-y wrap explore" aria-labelledby="explore-title">
      <div className="grid sec-head" data-rv="">
        <div className="label">{c.label}</div>
        <h2 className="d" id="explore-title">{rich(c.title)}</h2>
        <p className="lede">{c.lede}</p>
      </div>
      <ul className="hubs" data-rv="">
        {EXPLORE_HUBS.map((hub) => (
          <li key={hub.to}>
            <Link to={hub.to} className="hub">
              <span className="hub-top">
                <span className="hub-title">{hub.title}</span>
                <span className="arr" aria-hidden="true">→</span>
              </span>
              <span className="hub-body">{hub.body}</span>
              <span className="hub-path label">{here(hub.to)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
})
