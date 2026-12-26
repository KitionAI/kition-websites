import { siteFromEnv, siteOrigin, type SiteId } from './site-ids'

export type { SiteId } from './site-ids'

/** The site this build serves; set at build time from KITION_SITE (the kitionSite integration, packages/seo/src/integration.mjs). */
export const SITE: SiteId = siteFromEnv(import.meta.env.VITE_KITION_SITE)

export const SITE_URL = siteOrigin(SITE)

/**
 * A link to a page on any of the sites: a root-relative path on this site, an absolute URL on the
 * others.
 * Render cross-site results with a plain <a>, never a router <Link>.
 */
export function siteHref(site: SiteId, path = '/'): string {
  const p = path.startsWith('/') ? path : `/${path}`
  return site === SITE ? p : siteOrigin(site) + p
}

export const isCrossSite = (href: string) => /^https?:\/\//.test(href)
