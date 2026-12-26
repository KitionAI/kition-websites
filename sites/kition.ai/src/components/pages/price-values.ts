import { ONE_CONNECTION_PRICE, ONE_FREE_CONNECTIONS, usd } from '@kition-websites/content/pages/one/one-compare'
import { BUNDLES } from './pricing-bundles'

/**
 * The credit packs that top up a monthly rental, in US dollars. The account pages sell these same
 * packs: change them there first, then here.
 */
export const CREDIT_PACKS = [
  { usd: 5, credits: 300 },
  { usd: 10, credits: 600 },
  { usd: 20, credits: 1200 },
]

/**
 * The numbers the pricing copy fills in, in the page's language: the smallest monthly rental, the
 * smallest pack, and Kition One's free connections and price.
 */
export const priceValues = (locale: string) => {
  const count = (n: number) => n.toLocaleString(locale === 'en' ? 'en-US' : locale)
  return {
    rent: BUNDLES[0].monthlyUsd,
    rentCredits: count(BUNDLES[0].credits),
    pack: CREDIT_PACKS[0].usd,
    packCredits: count(CREDIT_PACKS[0].credits),
    free: ONE_FREE_CONNECTIONS,
    connection: usd(ONE_CONNECTION_PRICE),
  }
}

/** The packs as the page lists them, in its language: $5 = 300 · $10 = 600 · $20 = 1,200. */
export const creditPacks = (locale: string) =>
  CREDIT_PACKS.map((p) => `$${p.usd} = ${p.credits.toLocaleString(locale === 'en' ? 'en-US' : locale)}`).join(' · ')
