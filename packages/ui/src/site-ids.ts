/** The sites, each with an origin of its own. kition.ai's showcase is a section of kition.ai (/showcase). */
export type SiteId = 'ai' | 'one' | 'dev'

export const SITE_IDS: readonly SiteId[] = ['ai', 'one', 'dev']

export const DEFAULT_ONE_ORIGIN = 'https://one.kition.ai'

/**
 * A build-time origin setting: blank means the fallback; anything else must be a bare https origin
 * (`https://one.kition.ai`, no path, query or trailing slash) or the build fails. Keep in step with
 * packages/seo/src/site.mjs originFromEnv.
 */
export function originFromEnv(value: string | undefined, fallback: string, name = 'KITION_ONE_ORIGIN'): string {
  const raw = value?.trim()
  if (!raw) return fallback
  let url: URL | undefined
  try {
    url = new URL(raw)
  } catch {
    url = undefined
  }
  if (!url || url.protocol !== 'https:' || url.origin !== raw) {
    throw new Error(`${name} must be a bare https origin such as https://one.kition.ai, got ${JSON.stringify(raw)}`)
  }
  return url.origin
}

/**
 * The One site's origin as this code sees it. The browser and prerender bundles take
 * __KITION_ONE_ORIGIN__, which the kitionSite integration defines from SITE_ORIGINS.one: validated once, at
 * build time, and used as is at run time, so a deployment that rewrites origins in the built files
 * (the test environment's http://one.kition.test) does not fail every page. Node build code (vite
 * and Astro config, tests) reads KITION_ONE_ORIGIN and validates it.
 */
declare const __KITION_ONE_ORIGIN__: string | undefined
export function oneOrigin(defined: string | undefined, env: string | undefined): string {
  if (typeof defined === 'string' && defined) return defined
  return originFromEnv(env, DEFAULT_ONE_ORIGIN)
}

export const SITE_ORIGINS: Record<SiteId, string> = {
  ai: 'https://kition.ai',
  one: oneOrigin(
    typeof __KITION_ONE_ORIGIN__ === 'string' ? __KITION_ONE_ORIGIN__ : undefined,
    (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env?.KITION_ONE_ORIGIN,
  ),
  dev: 'https://developer.kition.ai',
}

/** A site's origin. */
export const siteOrigin = (site: SiteId): string => SITE_ORIGINS[site]

/** Unknown or missing values mean the main site. */
export function siteFromEnv(value: string | undefined): SiteId {
  return value === 'one' || value === 'dev' ? value : 'ai'
}
