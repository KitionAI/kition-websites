import { memo } from 'react'
import { useCopy } from '@kition-websites/ui/i18n/server'
import { rich } from '@kition-websites/ui/i18n/rich'

/** After the agent's demo: how it edits (the app's own words, Edit directly and Draft first) and how undo works. */
export const ModesSection = memo(function ModesSection() {
  const c = useCopy('home').modes
  return (
    <section id="modes" className="pad-y wrap" aria-labelledby="modes-title">
      <div className="grid sec-head" data-rv="">
        <div className="label">{c.label}</div>
        <h2 className="d" id="modes-title">{rich(c.title)}</h2>
        <p className="lede">{c.lede}</p>
      </div>
      <ul className="kit-facts sec-facts">
        {c.cards.map((card) => (
          <li key={card.title} className="kit-fact" data-rv="">
            <h3>{card.title}</h3>
            <p>{card.body}</p>
          </li>
        ))}
      </ul>
    </section>
  )
})
