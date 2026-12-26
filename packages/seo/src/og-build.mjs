// Share cards a build makes, one per page of a kind that has many (a Blog post, a showcase sample,
// a scenario, an example): committing hundreds of images would weigh the repository down, and each
// follows its page's data by itself. A page states its card while it renders (`ogBuildCard`, which
// returns the card's address, size and alt text at once: the size is the design's, 1200×630); after
// the pages, the site's integration renders every card stated into the build as JPEG
// (og-build-render.mjs), with the same design and browser as the committed cards (og-cards.mjs,
// og-render.mjs).
// Rendered cards are kept in node_modules/.cache/kition-og by their inputs, so a build renders only
// the cards whose page changed. The build audit reads each file and fails one that is not 1200×630.
//
// This module is the pages' side and imports nothing heavy (the pages' bundle must not take in the
// browser); og-build-render.mjs is the integration's.

// Pages render in a bundle of their own; the integration's hook reads what they stated through the
// process's global object.
const KEY = Symbol.for('kition-websites.og-build-cards')
/** @returns {Map<string, { card: object, picture: string | null }>} */
const registry = () => (globalThis[KEY] ??= new Map())

/**
 * States a page's card and returns its Open Graph image.
 * @param {{ path: string, alt: string, card: object, picture?: string | null, origin: string }} input
 * `path`: the card's address on the site (`/og/blog/<slug>.jpg`); `card`: og-cards.mjs's Card
 * without its pictures; `picture`: the file of the one picture a `picture` visual shows.
 */
export function ogBuildCard({ path, alt, card, picture = null, origin }) {
  if (!/^\/og\/[a-z0-9/._-]+\.jpg$/.test(path)) throw new Error(`share card ${path}: an address under /og/, ending in .jpg`)
  const seen = registry().get(path)
  const entry = { card, picture }
  if (seen && JSON.stringify(seen) !== JSON.stringify(entry)) throw new Error(`share card ${path} stated twice with different inputs`)
  registry().set(path, entry)
  return { url: `${origin}${path}`, width: 1200, height: 630, alt }
}

/** The cards stated so far (for tests). */
export const statedOgBuildCards = () => new Map(registry())

/** The cards stated so far, emptied: the integration renders them once (og-build-render.mjs). */
export function takeOgBuildCards() {
  const cards = [...registry()]
  registry().clear()
  return cards
}
