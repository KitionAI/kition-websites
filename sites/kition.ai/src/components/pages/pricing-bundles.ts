/** The pricing page's billing intervals and monthly compute bundles (Pricing.tsx, islands/RentCompute.tsx). */
export type Billing = 'monthly' | 'annual'

/**
 * The monthly compute rental ("Rent compute" / 租算力（按月）), the main way to pay for hosted AI. `subscribeCode` values 'plus' / 'pro' are stable ids (Stripe price
 * config, stored subscriptions, /app/billing deep links) and are never shown to users.
 */
export interface Bundle {
  name: string
  credits: number
  monthlyUsd: number
  annualUsd: number
  subscribeCode: 'plus' | 'pro'
}

export const BUNDLES: Bundle[] = [
  { name: 'Rent compute: 600 credits a month', credits: 600, monthlyUsd: 9, annualUsd: 90, subscribeCode: 'plus' },
  { name: 'Rent compute: 1,600 credits a month', credits: 1600, monthlyUsd: 19, annualUsd: 190, subscribeCode: 'pro' },
]
