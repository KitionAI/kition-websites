import { siteHref } from '../site'
import { FLAGS } from '@kition-websites/content/claims/flags'
import { kitPath } from '@kition-websites/content/kits/kits'

/**
 * Links from one.kition.ai and developer.kition.ai to kition.ai pages that only this build has. When
 * FLAGS.mainSiteLaunched is false (as it was while kition.ai still served v0.0.59)
 * they are undefined and callers render no link: v0.0.59 has no
 * /kits/<kit> pages and no /app/licences.
 * Links to pages v0.0.59 does have (/, /pricing, /contact, /privacy, /terms) stay plain siteHref.
 */

/** A kit's page (its Info tab on kition.ai/showcase), or undefined (render the kit chip without a link). */
export function mainSiteKitHref(id: string): string | undefined {
  return FLAGS.mainSiteLaunched ? kitPath(id) : undefined
}

/** Buying a licence in the Console (kition.ai/app/licences/buy), or undefined (no buy button). */
export function mainSiteBuyHref(target: BuyTarget): string | undefined {
  return FLAGS.mainSiteLaunched ? siteHref('ai', buyPath(target)) : undefined
}

/** What a buy link is for: Kition One, for `connections` concurrent connections in total (the free 10 included). */
export type BuyTarget = { product: 'one'; connections: number }

/** The path the sites link to for buying (render it with siteHref('ai', ...)). */
export function buyPath(target: BuyTarget): string {
  return `/app/licences/buy?product=one&connections=${target.connections}`
}
