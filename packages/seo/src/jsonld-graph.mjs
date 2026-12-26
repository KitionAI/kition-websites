// A page's structured data as one JSON-LD document: one `@graph` holding every block the page states,
// in order. The site's Organization and WebSite have the ids `https://<host>/#organization` and
// `https://<host>/#website`; where a page repeats the Organization inside another entity (an
// article's publisher, the WebSite's publisher, a showcase sample's creator), the repeat becomes a
// reference to it by `@id`. The Organization itself is stated on the home page.

export const SCHEMA = 'https://schema.org'
export const organizationId = (origin) => `${origin}/#organization`
export const websiteId = (origin) => `${origin}/#website`

const isObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v)

/** The nodes of the blocks: a block's `@graph` is spliced in; `@context` goes (the graph has one). */
export function graphNodes(blocks) {
  const list = Array.isArray(blocks) ? blocks : blocks ? [blocks] : []
  return list.flatMap((block) => {
    if (!isObject(block)) return []
    const { '@context': _context, '@graph': graph, ...rest } = block
    if (Array.isArray(graph)) return graph.map((node) => graphNodes(node)[0]).filter(Boolean)
    return [rest]
  })
}

/**
 * Whether `value` repeats the site's Organization: an Organization named `name` whose URL, if it has
 * one, is the site's origin.
 */
export function isSiteOrganization(value, { origin, name = 'Kition' }) {
  return isObject(value) && value['@type'] === 'Organization' && value.name === name && !value['@id'] && (value.url === undefined || value.url === origin)
}

/** Nested repeats of the Organization, as references to it. */
function referenceOrganization(value, ctx) {
  if (Array.isArray(value)) return value.map((v) => referenceOrganization(v, ctx))
  if (!isObject(value)) return value
  if (isSiteOrganization(value, ctx)) return { '@id': organizationId(ctx.origin) }
  return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, referenceOrganization(v, ctx)]))
}

/**
 * One JSON-LD document for a page's blocks. `origin` is the site's (the Organization and WebSite of
 * kition.ai are `https://kition.ai/#organization` and `https://kition.ai/#website`).
 */
export function jsonLdGraph(blocks, { origin, name = 'Kition' }) {
  const ctx = { origin, name }
  const nodes = graphNodes(blocks).map((node) => {
    // The site's own Organization and WebSite get their ids; their own fields stay as they are.
    if (isSiteOrganization(node, ctx) && node.url === origin) {
      const { '@type': type, ...rest } = node
      return { '@type': type, '@id': organizationId(origin), ...referenceOrganization(rest, ctx) }
    }
    if (node['@type'] === 'WebSite' && node.url === origin && !node['@id']) {
      const { '@type': type, ...rest } = node
      return { '@type': type, '@id': websiteId(origin), ...referenceOrganization(rest, ctx) }
    }
    return referenceOrganization(node, ctx)
  })
  return { '@context': SCHEMA, '@graph': nodes }
}

/** JSON for a `<script type="application/ld+json">`: `<` is escaped so no text can close the element. */
export const scriptJson = (data) => JSON.stringify(data).replace(/</g, '\\u003c')

/** The types of a node that is the page itself (its language is the page's). */
const PAGE_TYPES = new Set(['WebPage', 'FAQPage', 'CollectionPage', 'AboutPage', 'ContactPage', 'ItemPage', 'Article', 'TechArticle', 'BlogPosting', 'HowTo'])

/**
 * A page with translations (docs/i18n.md): each node that is the page itself says its language
 * (`inLanguage`), and a page without such a node gets a WebPage for it (its address, title and
 * language, part of the site's WebSite by `@id`).
 */
export function withLanguage(graph, { lang, url, name, origin }) {
  const nodes = graph['@graph'].map((node) => ([node['@type']].flat().some((t) => PAGE_TYPES.has(t)) ? { ...node, inLanguage: lang } : node))
  const hasPage = nodes.some((node) => 'inLanguage' in node)
  return {
    ...graph,
    '@graph': hasPage ? nodes : [...nodes, { '@type': 'WebPage', '@id': `${url}#webpage`, url, name, inLanguage: lang, isPartOf: { '@id': websiteId(origin) } }],
  }
}
