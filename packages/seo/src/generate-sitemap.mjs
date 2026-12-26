#!/usr/bin/env node
/**
 * Post-build sitemap generator for Kition portal.
 *
 * Walks dist/client for prerendered HTML and emits sitemap.xml.
 * Infrastructure, app-shell, and noindex pages are excluded. Loc paths carry
 * no trailing slash, matching the canonical URLs of packages/seo/src/Seo.astro.
 * A page's lastmod is the date the page states (pageLastmod), and only where it states one. A page
 * with translations lists each of its languages, x-default among them, as `xhtml:link` alternates:
 * the hreflang set its head states (pageAlternates; docs/i18n.md).
 */

import { readFile, readdir, stat, writeFile } from 'node:fs/promises'
import { basename, join, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { DIST as SITE_DIST, ORIGIN, SECTIONS, SITE, outOfSitemap, sectionOf } from './site.mjs'

const SITE_URL = ORIGIN
const DIST = SITE_DIST
const SITEMAP_PATH = join(DIST, 'sitemap.xml')
export const INFRA_HTML = new Set(['404.html', '200.html', '__spa-fallback.html'])

export async function walk(dir, acc = []) {
  for (const name of await readdir(dir)) {
    const p = join(dir, name)
    const st = await stat(p)
    if (st.isDirectory()) await walk(p, acc)
    else if (name.endsWith('.html')) acc.push(p)
  }
  return acc
}

export function htmlToUrlPath(absPath, dist = DIST) {
  const rel = relative(dist, absPath).split(sep).join('/')
  if (rel === 'index.html') return '/'
  if (rel.endsWith('/index.html')) return '/' + rel.slice(0, -'/index.html'.length)
  if (rel.endsWith('.html')) return '/' + rel.slice(0, -'.html'.length)
  return '/' + rel
}

function xmlEscape(s) {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

export function htmlIsNoindex(html) {
  const robotsTags = html.match(/<meta\b[^>]*\bname=["']robots["'][^>]*>/gi) ?? []
  return robotsTags.some((tag) => {
    const content = tag.match(/\bcontent=["']([^"']*)["']/i)?.[1] ?? ''
    return /(?:^|[\s,])noindex(?:[\s,]|$)/i.test(content)
  })
}

/** The article types whose dates a page's lastmod is read from. */
const DATED_TYPES = new Set(['Article', 'BlogPosting', 'TechArticle', 'NewsArticle'])

/**
 * A page's last change, as the page itself states it: the newest `dateModified` (else
 * `datePublished`) of an article in its JSON-LD, as YYYY-MM-DD. Null when the page states no date:
 * the sitemap then has no lastmod for it (never the time of the build).
 */
export function pageLastmod(html) {
  const dates = []
  for (const [, json] of html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)) {
    let value
    try { value = JSON.parse(json) } catch { continue }
    const nodes = (Array.isArray(value) ? value : [value]).flatMap((v) => (Array.isArray(v?.['@graph']) ? v['@graph'] : [v]))
    for (const node of nodes) {
      const types = [node?.['@type']].flat()
      if (!types.some((t) => DATED_TYPES.has(t))) continue
      const date = node.dateModified ?? node.datePublished
      if (typeof date === 'string' && /^\d{4}-\d{2}-\d{2}/.test(date)) dates.push(date.slice(0, 10))
    }
  }
  return dates.sort().at(-1) ?? null
}

/** A page's hreflang set as its head states it: `[{ hreflang, href }]`, in order. */
export function pageAlternates(html) {
  const out = []
  for (const tag of html.match(/<link\b[^>]*\bhreflang=[^>]*>/gi) ?? []) {
    if (!/\brel=["']alternate["']/i.test(tag)) continue
    const hreflang = tag.match(/\bhreflang=["']([^"']*)["']/i)?.[1]
    const href = tag.match(/\bhref=["']([^"']*)["']/i)?.[1]
    if (hreflang && href) out.push({ hreflang, href: href.replace(/&amp;/g, '&') })
  }
  return out
}

/** The `<url>` entries of a sitemap, as they are written. */
export function sitemapEntries(xml) {
  return xml.match(/<url>[\s\S]*?<\/url>/g)?.map((entry) => `  ${entry}`) ?? []
}

/**
 * The site's sitemap.xml: every indexable page of the build, then the entries of each section's own
 * sitemap (`<section>/sitemap.xml`, SECTIONS in site.mjs) as that sitemap has them (a section's
 * pages are not listed twice).
 */
export async function generateSitemap({ dist = DIST, site = SITE, siteUrl = SITE_URL, outputPath = join(dist, 'sitemap.xml') } = {}) {
  const htmlPaths = await walk(dist)
  if (!htmlPaths.length) {
    throw new Error(`[sitemap] no html files found in ${dist}`)
  }

  const paths = new Map()
  // SSG error page + SPA hydration shell are infrastructure, not marketing URLs.
  for (const p of htmlPaths) {
    if (INFRA_HTML.has(basename(p))) continue
    const urlPath = htmlToUrlPath(p, dist)
    // Exclude app SPA shell from sitemap
    if (urlPath === '/app' || urlPath.startsWith('/app/')) continue
    if (sectionOf(urlPath, site) || outOfSitemap(urlPath, site)) continue
    const html = await readFile(p, 'utf8')
    if (htmlIsNoindex(html)) continue
    paths.set(urlPath, { lastmod: pageLastmod(html), alternates: pageAlternates(html) })
  }

  const urls = [...paths.keys()]
    .sort((a, b) => a.localeCompare(b))
    .map((urlPath) => ({ loc: siteUrl + urlPath, ...paths.get(urlPath) }))

  const body = urls
    .map((u) => `  <url>
    <loc>${xmlEscape(u.loc)}</loc>
${u.lastmod ? `    <lastmod>${u.lastmod}</lastmod>\n` : ''}${u.alternates.map((a) => `    <xhtml:link rel="alternate" hreflang="${xmlEscape(a.hreflang)}" href="${xmlEscape(a.href)}"/>\n`).join('')}  </url>`)
    .join('\n')

  const sectionEntries = []
  for (const section of SECTIONS[site] ?? []) {
    const dir = join(dist, section.slice(1))
    // A build without the section's pages has nothing to take in (the audit's page floor fails it).
    if (!(await stat(dir).catch(() => null))) continue
    let xml
    try {
      xml = await readFile(join(dir, 'sitemap.xml'), 'utf8')
    } catch {
      throw new Error(`[sitemap] ${section} has no sitemap.xml in ${dist}: its integration must run before this one`)
    }
    sectionEntries.push(...sitemapEntries(xml))
  }
  const images = sectionEntries.some((entry) => entry.includes('<image:'))
  const languages = urls.some((u) => u.alternates.length)
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"${languages ? ' xmlns:xhtml="http://www.w3.org/1999/xhtml"' : ''}${images ? ' xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"' : ''}>
${[body, ...sectionEntries].filter(Boolean).join('\n')}
</urlset>
`

  await writeFile(outputPath, xml, 'utf8')
  return { outputPath, urls, sections: sectionEntries.length }
}

async function main() {
  const result = await generateSitemap({ outputPath: SITEMAP_PATH })
  console.log(`[sitemap] wrote ${result.outputPath} with ${result.urls.length} urls`)
}

const invokedPath = process.argv[1] ? resolve(process.argv[1]) : ''
if (invokedPath === fileURLToPath(import.meta.url)) {
  main().catch((err) => {
    console.error(err)
    process.exit(1)
  })
}
