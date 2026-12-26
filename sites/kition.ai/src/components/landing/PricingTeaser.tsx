import { memo } from 'react'
import { Link } from '@kition-websites/ui/routed/router'
import { useCopy } from '@kition-websites/ui/i18n/server'
import { rich } from '@kition-websites/ui/i18n/rich'
import { fmt } from '@kition-websites/content/locales/format'
import { useLocaleId } from '@kition-websites/ui/i18n/locale-context'
import { priceValues } from '../pages/price-values'

/** The pricing teaser: three cards, each one true sentence. */
export const PricingTeaser = memo(function PricingTeaser() {
  const c = useCopy('home').pricing
  const values = priceValues(useLocaleId())
  // The arrow keeps to its word (a no-break space).
  const PRICES = c.cards.map((card, i) => ({ ...card, big: fmt(card.big, values), body: card.body.replace(/ →$/, '\u00a0→'), feat: i === 1, to: i === 2 ? '/pricing' : undefined }))
  return (
    <section id="pricing" className="pad-y wrap" aria-labelledby="price-title">
      <div className="grid sec-head" data-rv="">
        <div className="label">{c.label}</div>
        <h2 className="d" id="price-title">{rich(c.title)}</h2>
      </div>
      <div className="prices">
        {PRICES.map((p) => (
          <article key={p.label} className={`price${p.feat ? ' feat' : ''}`} data-rv="">
            <div className="label">{p.label}</div>
            <div>
              <div className="big">{p.big}</div>
              <h3>{p.title}</h3>
              <p>{p.to ? <Link to={p.to}>{p.body}</Link> : p.body}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
})
