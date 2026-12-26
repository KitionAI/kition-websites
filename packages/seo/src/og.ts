import { SITE_URL } from '@kition-websites/ui/site'

/**
 * The committed share cards of one.kition.ai and developer.kition.ai, and kition.ai's own (besides
 * its default, `/og/default.png`), each in its site's `public/og/<name>.png` (1200×630), made by
 * tools/og-images.mjs (og-images.json records them; a test keeps this list the same).
 */
export const OG_FAMILIES = [
  'download',
  'blog',
  'khp',
  'pricing',
  'blueprint',
  'dev-home',
  'dev-docs',
  'dev-playground',
  'dev-pricing',
  'one-home',
  'one-security',
  'one-pricing',
] as const

/** A family, or one of One's product pages (`one-product-<slug>`, a card each). */
export type OgFamily = (typeof OG_FAMILIES)[number] | `one-product-${string}`

/** The absolute URL of a family's OG image, for `<Seo ogImage>`. */
export function ogImage(family: OgFamily): string {
  return `${SITE_URL}/og/${family}.png`
}
