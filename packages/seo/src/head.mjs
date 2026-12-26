// What every page's head says the same way on the three sites, for Seo.astro, the showcase's head,
// the shell (SiteShell.astro) and the build audit (packages/checks).

/** The robots directive of every indexable page. A page that is not indexable keeps its own (`noindex, follow`). */
export const ROBOTS_INDEX = 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'

/** The robots directive of a page that asks for `noindex` without its own. */
export const ROBOTS_NOINDEX = 'noindex, follow'

/** Whether a robots directive keeps a page out of the index. */
export const isNoindex = (robots) => /(?:^|[\s,])noindex(?:[\s,]|$)/i.test(robots ?? '')

/**
 * Each site's name as it names itself in its header (packages/ui/src/lib/site-nav.ts CHROME), for
 * `application-name` and `apple-mobile-web-app-title`.
 */
export const APP_NAMES = { ai: 'Kition', one: 'Kition One', dev: 'Kition for Developers' }

/**
 * The colour of the browser's bar beside the page: the canvas the shell and its header paint
 * (`--color-canvas` of the dark theme in packages/ui/src/styles/tokens.css, `hsl(222 40% 7%)`; the
 * three sites' root has the `dark` class). head.test.mjs reads the token and checks this value.
 * The showcase's pages keep their own (`#07070c`, ShowcaseHead.astro).
 */
export const THEME_COLOR = '#0b0f19'

/** `hsl(h s% l%)` as `#rrggbb`. */
export function hslToHex(h, s, l) {
  s /= 100
  l /= 100
  const k = (n) => (n + h / 30) % 12
  const a = s * Math.min(l, 1 - l)
  const f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)))
  return `#${[f(0), f(8), f(4)].map((x) => Math.round(x * 255).toString(16).padStart(2, '0')).join('')}`
}
