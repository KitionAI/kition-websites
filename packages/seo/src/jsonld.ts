// JSON-LD blocks for the sites' pages (schema.org), shared by every site.
import { KITS, kitName } from '@kition-websites/content/kits/kits'
import { SITE_LINKS } from '@kition-websites/content/site/site-links'
import { DESKTOP_INSTALLERS, DESKTOP_VERSION, desktopReleased } from '@kition-websites/content/site/desktop-release'
import { SITE, SITE_URL } from '@kition-websites/ui/site'
import { SITE_ORIGINS } from '@kition-websites/ui/site-ids'
import logoMark from './assets/logo-mark.png?url'

/**
 * Kition Desktop as a SoftwareApplication. Once released, its version and its installers' addresses
 * are the release's (content/site/desktop-installers.mjs), the same files /download lists; before,
 * the download page. The version is the download page's to state (the Worker keeps it the latest,
 * packages/edge/src/latest.ts); another page leaves it out (`version: false`).
 */
export function softwareApplicationJsonLd({ version = true } = {}) {
  const released = desktopReleased()
  return {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'Kition',
    operatingSystem: 'macOS, Windows, Linux',
    applicationCategory: 'ProductivityApplication',
    applicationSubCategory: `Open pro suite of ${KITS.length} kits that you and your AI use together`,
    ...(released
      ? { ...(version ? { softwareVersion: DESKTOP_VERSION } : {}), downloadUrl: DESKTOP_INSTALLERS.map((i) => i.url), releaseNotes: `${SITE_URL}/changelog` }
      : { downloadUrl: `${SITE_URL}/download` }),
    isAccessibleForFree: true,
    // One entry per kit, from the kit catalogue, so this stays what the homepage says.
    featureList: KITS.map((k) => `Kition ${kitName(k.id)}: ${k.blurb}`),
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
      description: 'Free desktop app; hosted AI uses paid credits, or bring your own model.',
    },
    url: SITE_URL,
  }
}

export function organizationJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'Kition',
    url: SITE_URL,
    logo: `${SITE_URL}${logoMark}`,
    // The official accounts every site footer links.
    sameAs: [SITE_LINKS.githubRepo, SITE_LINKS.githubOrg, SITE_LINKS.x, SITE_LINKS.reddit, SITE_LINKS.discord].filter(Boolean),
  }
}

/**
 * Each host's own site name, which Google shows above its results (it reads a subdomain's home page
 * WebSite `name`): without one, developer.kition.ai and one.kition.ai were labelled "kition.ai" like
 * the brand site. kition.ai is the brand's site; the others say what they are.
 */
export const SITE_NAMES = {
  ai: { name: 'Kition', alternateName: ['kition.ai', 'Kition AI'] },
  dev: { name: 'Kition for Developers', alternateName: ['Kition SDK', 'developer.kition.ai'] },
  one: { name: 'Kition One', alternateName: ['one.kition.ai'] },
} as const

/** This host's WebSite, published by Kition (the organization of kition.ai). Its home page carries it. */
export function websiteJsonLd() {
  const site = SITE_NAMES[SITE]
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: site.name,
    alternateName: [...site.alternateName],
    url: SITE_URL,
    publisher: {
      '@type': 'Organization',
      name: 'Kition',
      url: SITE_ORIGINS.ai,
    },
  }
}

export function faqPageJsonLd(items: Array<{ q: string; a: string }>) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.a,
      },
    })),
  }
}

export function articleJsonLd(opts: {
  title: string
  description: string
  url: string
  datePublished?: string
  dateModified?: string
  author?: string
  image?: string
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: opts.title,
    description: opts.description,
    mainEntityOfPage: opts.url,
    image: opts.image ?? `${SITE_URL}/og/default.png`,
    datePublished: opts.datePublished,
    dateModified: opts.dateModified ?? opts.datePublished,
    author: { '@type': 'Organization', name: opts.author ?? 'Kition' },
    publisher: {
      '@type': 'Organization',
      name: 'Kition',
      logo: { '@type': 'ImageObject', url: `${SITE_URL}${logoMark}` },
    },
  }
}

export function breadcrumbJsonLd(items: { name: string; url: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.name,
      item: item.url,
    })),
  }
}

export function itemListJsonLd(name: string, items: Array<{ name: string; url: string }>) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name,
    itemListElement: items.map((item, i) => ({ '@type': 'ListItem', position: i + 1, name: item.name, url: item.url })),
  }
}

/**
 * A Blog post (kition.ai/blog/<slug>): its headline, summary, address and real dates; its image only
 * when it has one. The publisher is Kition, which the page's @graph references by @id
 * (jsonld-graph.mjs).
 */
export function blogPostingJsonLd(opts: {
  title: string
  description: string
  url: string
  datePublished: string
  dateModified?: string
  author: string
  section?: string
  image?: string
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: opts.title,
    description: opts.description,
    url: opts.url,
    mainEntityOfPage: opts.url,
    ...(opts.image ? { image: opts.image } : {}),
    datePublished: opts.datePublished,
    ...(opts.dateModified ? { dateModified: opts.dateModified } : {}),
    ...(opts.section ? { articleSection: opts.section } : {}),
    author: { '@type': 'Organization', name: opts.author },
    publisher: { '@type': 'Organization', name: 'Kition', url: SITE_URL },
    isPartOf: { '@type': 'Blog', '@id': `${SITE_URL}/blog#blog`, name: 'Kition Blog', url: `${SITE_URL}/blog` },
  }
}

/**
 * A page of the Blog's feed (kition.ai/blog, /blog/<n>, /blog/type/<type>): a CollectionPage of the
 * site (its WebSite by @id) whose main entity is the list of the posts it shows, in its order.
 */
export function collectionPageJsonLd(opts: { name: string; url: string; description: string; items: Array<{ name: string; url: string }> }) {
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: opts.name,
    url: opts.url,
    description: opts.description,
    isPartOf: { '@id': `${SITE_URL}/#website` },
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: opts.items.length,
      itemListElement: opts.items.map((item, i) => ({ '@type': 'ListItem', position: i + 1, name: item.name, url: item.url })),
    },
  }
}
