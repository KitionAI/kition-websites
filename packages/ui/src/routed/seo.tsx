// A page component states its head with <Seo .../>. On the site, the page file reads it with
// pageSeo() (page-seo.tsx, build time only) and hands it to the layout's <Seo>
// (packages/seo/src/Seo.astro, which writes the same tags); in the page's body and in the browser,
// <Seo> renders nothing. Under the test helpers (LocaleProvider, MemoryRouter, createRoutesStub) it
// writes the tags in place, as the earlier site's <Seo> did, so the components' tests read them.
import { useContext } from 'react'
import type { SeoProps } from '@kition-websites/seo/seo-props'
import { SITE_URL, useLocale } from './i18n'
import { useLocation } from './router'
import { SeoCapture, SeoTagsHere } from './seo-context'
import { ROBOTS_INDEX, ROBOTS_NOINDEX, THEME_COLOR, isNoindex } from '@kition-websites/seo/head.mjs'
import { jsonLdGraph } from '@kition-websites/seo/jsonld-graph.mjs'
import { SITE_NAMES } from '@kition-websites/seo/jsonld'
import { SITE } from '../site'

export * from '@kition-websites/seo/jsonld'


export function Seo(props: SeoProps) {
  const capture = useContext(SeoCapture)
  const here = useContext(SeoTagsHere)
  if (capture) {
    if (!capture.props) capture.props = props
    return null
  }
  return here ? <SeoTags {...props} /> : null
}

/** The tags, as packages/seo/src/Seo.astro writes them (but the Open Graph image's size, which the build reads from its file). */
function SeoTags({ title, description, canonical, jsonLd, ogImage, ogType = 'website', noindex, robots, alternates, ogLocale = 'en_US' }: SeoProps) {
  const { t } = useLocale()
  const location = useLocation()
  const siteName = t.meta.siteName
  const desc = description ?? t.meta.description
  // A page's canonical address is its own, in its language's directory too (docs/i18n.md).
  const currentCanonicalPath = canonical ?? location.pathname
  const currentUrl = SITE_URL + currentCanonicalPath
  const fullTitle = title.includes(siteName) ? title : `${title} — ${siteName}`
  const image = ogImage ?? `${SITE_URL}/og/default.png`
  const notIndexed = Boolean(robots ? isNoindex(robots) : noindex)
  const robotsContent = robots ?? (noindex ? ROBOTS_NOINDEX : ROBOTS_INDEX)
  const markdownPath = currentCanonicalPath === '/' ? '/index.md' : `${currentCanonicalPath.replace(/\/$/, '')}.md`
  const indexable = !notIndexed
  const languageAlternates = alternates && new Set(alternates.filter((a) => a.hrefLang !== 'x-default').map((a) => a.hrefLang)).size > 1 ? alternates : []
  const graph = jsonLd && (!Array.isArray(jsonLd) || jsonLd.length) ? jsonLdGraph(jsonLd, { origin: SITE_URL }) : null
  return (
    <>
      <title>{fullTitle}</title>
      <meta name="description" content={desc} />
      <link rel="canonical" href={currentUrl} />
      <meta name="robots" content={robotsContent} />
      {languageAlternates.map((alternate) => (
        <link key={alternate.hrefLang} rel="alternate" hrefLang={alternate.hrefLang} href={alternate.href} />
      ))}
      {indexable && <link rel="alternate" type="text/markdown" href={SITE_URL + markdownPath} />}
      {indexable && <link rel="alternate" type="text/plain" href={`${SITE_URL}/llms.txt`} title="llms.txt" />}
      <meta name="theme-color" content={THEME_COLOR} />
      <meta property="og:type" content={ogType} />
      <meta property="og:site_name" content={SITE_NAMES[SITE].name} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={desc} />
      <meta property="og:url" content={currentUrl} />
      <meta property="og:image" content={image} />
      <meta property="og:locale" content={ogLocale} />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={desc} />
      <meta name="twitter:image" content={image} />
      {graph && <script type="application/ld+json">{JSON.stringify(graph)}</script>}
    </>
  )
}
