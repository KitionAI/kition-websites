import { useState } from 'react'
import { fmt } from '@kition-websites/content/locales/format'
import type { Copy } from '@kition-websites/content/locales/namespaces'
import { trackEvent } from '@kition-websites/ui/lib/analytics'
import { BUNDLES, type Billing } from '../pages/pricing-bundles'

/** The island's words in the page's language (its props: an island has no copy of its own; docs/i18n.md). */
export interface RentComputeCopy {
  rent: Copy<'pricing'>['rent']
  perMonth: string
  perYear: string
  /** The page's locale, for its numbers (1,600; 1.600). */
  numbers: string
}

/** The island's props for a page in `locale`, from the page's copy (build time). */
export const rentComputeCopy = (c: Copy<'pricing'>, t: { common: { perMonth: string; perYear: string } }, locale: string): RentComputeCopy => ({
  rent: c.rent,
  perMonth: t.common.perMonth,
  perYear: t.common.perYear,
  numbers: locale === 'en' ? 'en-US' : locale,
})

/**
 * The pricing page's monthly compute rental: the billing interval switch and the two bundles, with
 * their prices and checkout links for the chosen interval.
 */
export function RentCompute({ copy }: { copy: RentComputeCopy }) {
  const r = copy.rent
  const [billing, setBilling] = useState<Billing>('monthly')
  const bundles = BUNDLES

  const trackCTA = (plan: string, destination: string, interval?: Billing) => {
    trackEvent('cta_click', {
      surface: 'site',
      placement: 'pricing-card',
      content_id: 'pricing',
      plan,
      interval,
      destination,
    })
  }

  return (
    <>
      <div className="mt-6 flex justify-center">
        <div className="inline-flex items-center gap-1 rounded-full border border-hairline bg-surface-soft p-1" role="group" aria-label={r.interval}>
          <button
            type="button"
            onClick={() => setBilling('monthly')}
            aria-pressed={billing === 'monthly'}
            className={
              billing === 'monthly'
                ? 'rounded-full bg-primary px-4 py-1.5 text-sm font-medium text-white'
                : 'rounded-full px-4 py-1.5 text-sm text-white/70'
            }
          >
            {r.monthly}
          </button>
          <button
            type="button"
            onClick={() => setBilling('annual')}
            aria-pressed={billing === 'annual'}
            className={
              billing === 'annual'
                ? 'rounded-full bg-primary px-4 py-1.5 text-sm font-medium text-white'
                : 'rounded-full px-4 py-1.5 text-sm text-white/70'
            }
          >
            {r.annual}
            <span aria-hidden="true" className={billing === 'annual' ? 'ml-1 text-xs text-white/80' : 'ml-1 text-xs text-primary'}>
              {r.save}
            </span>
          </button>
        </div>
      </div>
      <div className="mx-auto mt-8 grid max-w-3xl gap-6 md:grid-cols-2">
        {bundles.map((bundle) => {
          const amount = billing === 'monthly' ? bundle.monthlyUsd : bundle.annualUsd
          const unit = billing === 'monthly' ? copy.perMonth : copy.perYear
          const credits = bundle.credits.toLocaleString(copy.numbers)
          const href = `/app/billing?plan=${bundle.subscribeCode}&interval=${billing}`
          return (
            <div key={bundle.subscribeCode} className="rounded-3xl border border-hairline bg-canvas p-6">
              <h3 className="text-h5 text-ink">{fmt(r.bundle, { credits })}</h3>
              <p className="mt-4 text-h3 text-ink">
                ${amount}
                <span className="ml-1 text-base text-white/70">{unit}</span>
              </p>
              <p className="mt-1 text-xs text-white/70">
                {billing === 'annual'
                  ? fmt(r.annualNote, { perMonth: (bundle.annualUsd / 12).toLocaleString(copy.numbers, { minimumFractionDigits: 1, maximumFractionDigits: 1 }) })
                  : fmt(r.monthlyNote, { annual: bundle.annualUsd.toLocaleString(copy.numbers) })}
              </p>
              <a
                href={href}
                className="btn-primary mt-6 w-full"
                aria-label={fmt(r.ctaLabel, { credits })}
                onClick={() => trackCTA(bundle.subscribeCode, href, billing)}
                data-analytics-tracked="true"
              >
                {r.cta}
              </a>
            </div>
          )
        })}
      </div>
    </>
  )
}
