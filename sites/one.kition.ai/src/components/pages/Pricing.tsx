import { siteHref, SITE_URL } from '@kition-websites/ui/site'
import { ogImage } from '@kition-websites/seo/og'
import { breadcrumbJsonLd, faqPageJsonLd } from '@kition-websites/seo/jsonld'
import type { SeoProps } from '@kition-websites/seo/seo-props'
import { SOURCES, STACKS, STACK_SIZES, connectionsFor, connectionsNote, oneYearlyForTeam, usd } from '@kition-websites/content/pages/one/one-compare'
import { fmt } from '@kition-websites/content/locales/format'
import { localePath } from '@kition-websites/content/locales/locales'
import { copyFor, useCopy } from '@kition-websites/ui/i18n/server'
import { useHref } from '@kition-websites/ui/i18n/locale-context'
import { rich } from '@kition-websites/ui/i18n/rich'
import { ClaimText } from '@kition-websites/ui/components/sites/ClaimText'
import { ComparisonTable } from '@kition-websites/ui/components/sites/ComparisonTable'
import { Faq } from '@kition-websites/ui/components/sites/Faq'
import type { ReactNode } from 'react'
import { ClaimList, CloseCta, OneCta, PriceCards } from '../OneSite'
import { OnePage } from '../OnePage'
import { EARLY_ACCESS, cardBuyFor } from '../one-buy'
import type { PricingCalculatorCopy } from '../islands/PricingCalculator'

const INCLUDED = ['O22', 'O28', 'O29', 'O32', 'O4', 'O6', 'O83', 'O8', 'O9', 'O10', 'O11', 'O26', 'O15', 'O16', 'O3', 'O12']

export function seo(locale = 'en'): SeoProps {
  const t = copyFor('one-pricing', locale)
  return {
    ogImage: ogImage('one-pricing'),
    title: t.seo.title,
    description: t.seo.description,
    jsonLd: [
      breadcrumbJsonLd([
        { name: 'Kition One', url: SITE_URL + localePath(locale, '/') },
        { name: t.seo.breadcrumb, url: SITE_URL + localePath(locale, '/pricing') },
      ]),
      faqPageJsonLd(t.faq.items),
    ],
  }
}

/** The connection calculator's props in `locale` (the page file places the island). */
export function pricingCalculatorCopy(locale: string, href: (path: string) => string): PricingCalculatorCopy {
  const t = copyFor('one-pricing', locale)
  return { calculator: { text: t.calculator, freeClaim: copyFor('claims-one', locale).O55 }, buy: t.buy, earlyAccess: href(EARLY_ACCESS) }
}

/** The pricing page in `locale`; `calculator` is the connection calculator (an island, placed by the page). */
export default function OnePricing({ locale = 'en', calculator }: { locale?: string; calculator?: ReactNode }) {
  return (
    <OnePage locale={locale}>
      <PricingBody calculator={calculator} />
    </OnePage>
  )
}

function PricingBody({ calculator }: { calculator?: ReactNode }) {
  const t = useCopy('one-pricing')
  const common = useCopy('one-common')
  const notes = useCopy('one-compare')
  const href = useHref()
  return (
    <div className="kl">
      <header className="pg-hero wrap op-hero">
        <p className="label">{t.hero.label}</p>
        <h1 className="d op-mod-h1">{t.hero.title}</h1>
        <div className="op-hero-split">
          <p className="pg-lede">
            <ClaimText id="O86" /> <ClaimText id="O21" /> <ClaimText id="O56" /> {t.hero.lede}
          </p>
          <OneCta placement="one-pricing-hero" />
        </div>
      </header>

      <section className="pg-sec wrap" aria-labelledby="pr-plans">
        <h2 className="sr-only" id="pr-plans">{t.plans}</h2>
        <PriceCards buy={cardBuyFor(t.buy, href(EARLY_ACCESS))} />
      </section>

      <section className="pg-sec wrap" aria-labelledby="pr-calc">
        <div className="pg-sec-head"><h2 className="d" id="pr-calc">{t.calcTitle}</h2></div>
        {calculator}
      </section>

      <section className="pg-sec wrap" aria-labelledby="pr-included">
        <div className="pg-sec-head"><h2 className="d" id="pr-included">{t.included}</h2></div>
        <ClaimList ids={INCLUDED} cols={3} />
      </section>

      <section className="pg-sec wrap op-compare" aria-labelledby="pr-compare">
        <div className="pg-sec-head"><h2 className="d" id="pr-compare">{t.compare.title}</h2></div>
        <p className="op-body" style={{ marginBottom: 18 }}>{t.compare.body}</p>
        <ComparisonTable
          caption={t.compare.caption}
          columns={['Kition One', ...STACKS.map((s) => s.name)]}
          rows={[
            { feature: common.compare.plansCompared, values: ['Kition One', ...STACKS.map((s) => s.plans)] },
            ...STACK_SIZES.map((n) => ({
              feature: fmt(t.compare.people, { people: n }),
              values: [fmt(common.compare.oneCell, { price: usd(oneYearlyForTeam(n)), connections: connectionsFor(n) }), ...STACKS.map((s) => usd(s.yearly(n)))],
            })),
          ]}
          asOf={fmt(t.compare.asOf, { asOf: notes.asOf })}
          sources={(['notion', 'confluence', 'google', 'lark'] as const).map((id) => ({ ...SOURCES[id], name: notes.sources[id] }))}
          copy={useCopy('comparison-table')}
        />
        <p className="op-small" style={{ marginTop: 14 }}>{connectionsNote(notes.connections)}</p>
        <p className="op-small" style={{ marginTop: 8 }}>{notes.stacks}</p>
      </section>

      <section className="pg-sec wrap" aria-labelledby="pr-faq">
        <div className="pg-sec-head"><h2 className="d" id="pr-faq">{t.faq.title}</h2></div>
        <Faq items={t.faq.items} />
        <p className="op-small" style={{ marginTop: 20 }}>
          {rich(t.faq.credits, { a1: (children) => <a className="op-more" href={href(siteHref('ai', '/pricing'))}>{children}</a> })}
        </p>
      </section>

      <CloseCta title={t.close.title} text={t.close.text} placement="one-pricing-close" />
    </div>
  )
}
