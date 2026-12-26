import { siteHref } from '@kition-websites/ui/site'
import { mainSiteBuyHref } from '@kition-websites/ui/lib/main-site'
import { FLAGS } from '@kition-websites/content/claims/flags'
import { fmt } from '@kition-websites/content/locales/format'
import { buy as BUY_EN } from '@kition-websites/content/locales/en/one-pricing.json'
import type { SizedCta } from './islands/ConnectionCalculator'

/** The words of the calls to action to buy (`one-pricing`'s `buy`), in the page's language. */
export type OneBuyCopy = typeof BUY_EN

/**
 * Buying a One licence happens in the Console (kition.ai/app/licences/buy); while One is in early
 * access (FLAGS.onePublic false), or kition.ai does not serve that Console yet
 * (FLAGS.mainSiteLaunched false), the same places ask for early access instead. `earlyAccess` is the
 * early-access page's address (`href` of useHref: the page in the page's language where it exists).
 */
const EARLY_ACCESS = siteHref('one', '/demo?kind=early-access')
const canBuy = FLAGS.onePublic && mainSiteBuyHref({ product: 'one', connections: 20 }) !== undefined

/** The calculator's call to action for a number of connections. */
export const oneBuyFor = (t: OneBuyCopy = BUY_EN, earlyAccess = EARLY_ACCESS): SizedCta =>
  canBuy
    ? { href: (connections) => mainSiteBuyHref({ product: 'one', connections }) ?? earlyAccess, label: (connections) => fmt(t.licenceFor, { connections }) }
    : { href: () => earlyAccess, label: () => t.earlyAccess }

/** The paid plan card's call to action. */
export const cardBuyFor = (t: OneBuyCopy = BUY_EN, earlyAccess = EARLY_ACCESS) =>
  canBuy
    ? { href: oneBuyFor(t, earlyAccess).href(20), label: t.licence }
    : { href: earlyAccess, label: t.earlyAccess }

export const oneBuy: SizedCta = oneBuyFor()
export const cardBuy = cardBuyFor()
export { EARLY_ACCESS }
