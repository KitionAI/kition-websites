#!/usr/bin/env node
import { realpathSync } from 'node:fs'
import { readFile, writeFile } from 'node:fs/promises'
import { basename, dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { JSDOM } from 'jsdom'
import { INFRA_HTML, htmlToUrlPath, walk } from '@kition-websites/seo/generate-sitemap.mjs'
import { SECURITY_TXT_PATH, securityTxtProblems } from '@kition-websites/seo/security-txt.mjs'
import { DIST, LOCALE_PAGE_FLOORS, MARKDOWN_COPIES, MINIMUM_PAGES, ORIGIN as SITE_ORIGIN, ORIGINS, SECTIONS, SITE, englishPathOf, localeOfUrlPath, originOf, outOfSitemap, sectionOf } from '@kition-websites/seo/site.mjs'
import { ROBOTS_INDEX } from '@kition-websites/seo/head.mjs'
import { imageFileSize } from '@kition-websites/seo/image-size.mjs'
import OG_RECORD from '@kition-websites/seo/og-images.json' with { type: 'json' }

const ORIGIN = SITE_ORIGIN
export const TARGET_BOTS = ['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-SearchBot', 'Claude-User', 'PerplexityBot', 'Google-Extended', 'Googlebot', 'bingbot', 'Baiduspider']
const PRIVATE_PATHS = ['/api/private', '/app', '/app/billing', '/admin', '/login', '/access-denied', '/download/thanks', '/newsletter/unsubscribe']
const normalize = (text) => text.replace(/\s+/g, ' ').trim()
/** kition.ai's robots.txt: the shared policy its build serves as is, with its sitemap and its showcase's. */
export const KITION_AI_ROBOTS = fileURLToPath(import.meta.resolve('@kition-websites/seo/assets/public/robots.txt'))

// Supports the prefix rules used by this site's policy; specific groups do not inherit '*'.
export function robotsAllows(policy, agent, path) {
  const groups = []
  let group
  for (const raw of policy.split('\n')) {
    const line = raw.split('#')[0].trim()
    const match = line.match(/^([\w-]+)\s*:\s*(.*)$/)
    if (!match) continue
    const [, field, value] = match
    if (field.toLowerCase() === 'user-agent') {
      if (!group || group.rules.length) { group = { agents: [], rules: [] }; groups.push(group) }
      group.agents.push(value.toLowerCase())
    } else if (/^(allow|disallow)$/i.test(field) && group && value) {
      group.rules.push({ allow: field.toLowerCase() === 'allow', path: value })
    }
  }
  const specific = groups.filter((g) => g.agents.includes(agent.toLowerCase()))
  const applicable = specific.length ? specific : groups.filter((g) => g.agents.includes('*'))
  const rules = applicable.flatMap((g) => g.rules).filter((r) => path.startsWith(r.path))
    .sort((a, b) => b.path.length - a.path.length || Number(b.allow) - Number(a.allow))
  return rules[0]?.allow ?? true
}

/**
 * Inline Markdown that reached a page as literal text (a field rendered without the Inline parser):
 * **bold**, [label](href) and `code`. The caller passes text with code and pre already removed.
 */
export function markdownLeaks(text) {
  const leaks = []
  for (const [kind, pattern] of [['bold', /\*\*[^*\s][^*]*\*\*/g], ['link', /\]\((?:https?:|\/)[^)\s]*\)/g], ['code', /`[^`\n]+`/g]]) {
    for (const match of text.matchAll(pattern)) leaks.push(`literal Markdown ${kind}: ${normalize(text.slice(Math.max(0, match.index - 20), match.index + match[0].length + 20))}`)
  }
  return leaks
}

/**
 * The head rules of the SEO standard (owner 2026-12-04) for an indexable page: the robots directive
 * ROBOTS_INDEX, the theme colour and the site's name for browsers, an Open Graph image with its
 * width, height and alt text (and the Twitter image's alt), exactly one JSON-LD script holding one
 * `@graph`, at most one font preload (type font/woff2, crossorigin), and hreflang only on a page that states its translations (two languages or more,
 * itself among them, each language naming an address in its own directory, x-default the English page
 * at the root path), and `<html lang>` the page's directory (/ja-JP/… is ja-JP, every other page
 * English; docs/i18n.md). The Open Graph image is a card of 1200×630 (`OG_SIZE`): the size the head
 * states here, and the file's own size in auditStaticSeo (ogImageProblems).
 */
export function headProblems(doc, path, origin = ORIGIN) {
  const errors = []
  const robots = [...doc.querySelectorAll('meta[name="robots" i]')].map((m) => m.content)
  if (robots.length !== 1 || robots[0] !== ROBOTS_INDEX) errors.push(`robots meta must be "${ROBOTS_INDEX}", got ${JSON.stringify(robots)}`)
  for (const name of ['theme-color', 'application-name', 'apple-mobile-web-app-title']) {
    if (!doc.querySelector(`meta[name="${name}"]`)?.content) errors.push(`missing meta ${name}`)
  }
  const og = (property) => doc.querySelector(`meta[property="${property}"]`)?.getAttribute('content')
  if (!og('og:image')) errors.push('missing og:image')
  else {
    const sized = ['og:image:width', 'og:image:height'].filter((property) => /^[1-9]\d*$/.test(og(property) ?? ''))
    for (const property of ['og:image:width', 'og:image:height']) if (!sized.includes(property)) errors.push(`missing or invalid ${property}`)
    if (sized.length === 2 && (og('og:image:width') !== String(OG_SIZE.width) || og('og:image:height') !== String(OG_SIZE.height))) errors.push(`og:image must be ${OG_SIZE.width}×${OG_SIZE.height}, the head says ${og('og:image:width')}×${og('og:image:height')}`)
    if (!og('og:image:alt')?.trim()) errors.push('missing og:image:alt')
  }
  if (doc.querySelector('meta[name="twitter:image"]') && !doc.querySelector('meta[name="twitter:image:alt"]')?.getAttribute('content')?.trim()) errors.push('missing twitter:image:alt')
  const scripts = [...doc.querySelectorAll('script[type="application/ld+json"]')]
  if (scripts.length !== 1) errors.push(`expected one JSON-LD script, found ${scripts.length}`)
  else {
    try {
      const value = JSON.parse(scripts[0].textContent)
      if (!value || value['@context'] !== 'https://schema.org' || !Array.isArray(value['@graph']) || !value['@graph'].length) errors.push('JSON-LD must be one object with @context https://schema.org and a non-empty @graph')
    } catch { /* reported as invalid JSON-LD */ }
  }
  const preloads = [...doc.querySelectorAll('link[rel="preload"][as="font"]')]
  if (preloads.length > 1) errors.push(`preloads ${preloads.length} fonts; at most the one above the fold`)
  for (const link of preloads) if (link.getAttribute('type') !== 'font/woff2' || !link.hasAttribute('crossorigin')) errors.push(`font preload without type font/woff2 and crossorigin: ${link.getAttribute('href')}`)
  const hreflang = hreflangOf(doc)
  const languages = new Set(hreflang.filter((h) => h.lang !== 'x-default').map((h) => h.lang))
  if (hreflang.length && languages.size < 2) errors.push(`hreflang on a page in one language: ${hreflang.map((h) => h.lang).join(', ')}`)
  if (hreflang.length && !hreflang.some((h) => h.lang !== 'x-default' && h.href === origin + path)) errors.push('hreflang does not name the page itself')
  for (const h of hreflang) {
    const target = h.href?.startsWith(origin) ? h.href.slice(origin.length) || '/' : null
    if (h.lang === 'x-default') {
      if (target === null || target !== englishPathOf(path)) errors.push(`hreflang x-default names ${h.href}, not the English page ${origin}${englishPathOf(path)}`)
    } else if (target === null || localeOfUrlPath(target) !== h.lang) errors.push(`hreflang ${h.lang} names ${h.href}, not an address in its language's directory`)
  }
  if (hreflang.length && !hreflang.some((h) => h.lang === 'x-default')) errors.push('hreflang has no x-default')
  const lang = doc.documentElement.getAttribute('lang')
  const dir = localeOfUrlPath(path)
  if ((lang !== null || dir !== 'en') && lang !== dir) errors.push(lang === null ? `no <html lang> on a page in the ${dir} directory` : `<html lang="${lang}"> on a page in the ${dir} directory`)
  return errors
}

/** The size of an indexable page's Open Graph image (owner 2026-12-05: a share card, not a thumbnail of another size). */
export const OG_SIZE = { width: 1200, height: 630 }

/**
 * The Open Graph images of a build's indexable pages, read from their files: each must be a file of
 * the build (or of another origin, unread) of exactly OG_SIZE. And every committed card
 * (packages/seo/src/og-images.json) of this site is still its pages': the page it was made for uses
 * it, shows the H1 it says, and has its subtitle in the page's text or description.
 */
export async function ogImageProblems({ dist, site, origin, pages, record = OG_RECORD }) {
  const errors = []
  const sizes = new Map()
  const sizeOf = async (url) => {
    if (!sizes.has(url)) {
      const u = new URL(url)
      let size = null
      try { size = imageFileSize(join(dist, decodeURIComponent(u.pathname))) } catch { size = null }
      sizes.set(url, size)
    }
    return sizes.get(url)
  }
  for (const page of pages.filter((p) => !p.noindex && p.ogImage)) {
    let u
    try { u = new URL(page.ogImage) } catch { errors.push(`${page.path}: og:image is not a URL: ${page.ogImage}`); continue }
    if (u.origin !== origin) continue
    const size = await sizeOf(page.ogImage)
    if (!size) errors.push(`${page.path}: og:image ${u.pathname} is not an image file of the build`)
    else if (size.width !== OG_SIZE.width || size.height !== OG_SIZE.height) errors.push(`${page.path}: og:image ${u.pathname} is ${size.width}×${size.height}, not ${OG_SIZE.width}×${OG_SIZE.height}`)
  }
  const squash = (text) => normalize(text.replace(/[’‘]/g, "'").replace(/\s+([.,:;!?])/g, '$1'))
  for (const [file, card] of Object.entries(record)) {
    if (card.site !== site || !card.h1) continue
    for (const [path, h1] of Object.entries(card.h1)) {
      const at = join(dist, path === '/' ? 'index.html' : `${path.slice(1)}/index.html`)
      let html
      try { html = await readFile(at, 'utf8') } catch { errors.push(`${file}: its page ${path} is not in the build`); continue }
      const dom = new JSDOM(html)
      const doc = dom.window.document
      const image = doc.querySelector('meta[property="og:image"]')?.getAttribute('content') ?? ''
      if (image !== origin + card.url) errors.push(`${path}: og:image is ${image}, not its card ${card.url}`)
      const shown = squash(doc.querySelector('h1')?.textContent ?? '')
      if (shown !== squash(h1)) errors.push(`${file}: its page ${path} has the H1 "${shown}", the card says "${h1}" (run node tools/og-images.mjs)`)
      const main = (doc.querySelector('main') ?? doc.body).textContent ?? ''
      const description = doc.querySelector('meta[name="description"]')?.content ?? ''
      if (card.sub && !squash(main).includes(squash(card.sub)) && !squash(description).includes(squash(card.sub))) errors.push(`${file}: its subtitle is not on its page ${path}: "${card.sub}" (run node tools/og-images.mjs)`)
      dom.window.close()
    }
  }
  return errors
}

/** A page's hreflang alternates, as `{ lang, href }`. */
export const hreflangOf = (doc) => [...doc.querySelectorAll('link[rel="alternate"][hreflang]')].map((l) => ({ lang: l.getAttribute('hreflang'), href: l.getAttribute('href') }))

export function inspectHtml(html, path, origin = ORIGIN) {
  const dom = new JSDOM(html)
  const doc = dom.window.document
  const robotsTags = [...doc.querySelectorAll('meta[name="robots" i]')]
  const noindex = robotsTags.some((m) => /\bnoindex\b/i.test(m.content))
  if (noindex) { dom.window.close(); return { path, noindex, errors: [] } }
  const errors = []
  const title = normalize(doc.querySelector('title')?.textContent ?? '')
  const description = doc.querySelector('meta[name="description"]')?.content?.trim()
  const canonicals = [...doc.querySelectorAll('link[rel="canonical"]')].map((n) => n.getAttribute('href'))
  if (!title) errors.push('missing title')
  if (!description) errors.push('missing description')
  if (canonicals.length !== 1 || canonicals[0] !== origin + path) errors.push('canonical must match the public path exactly')
  if (doc.querySelectorAll('h1').length !== 1) errors.push('expected exactly one H1')
  errors.push(...headProblems(doc, path, origin))
  const hreflang = hreflangOf(doc)
  const blocks = []
  for (const script of doc.querySelectorAll('script[type="application/ld+json"]')) {
    try {
      const value = JSON.parse(script.textContent)
      for (const v of Array.isArray(value) ? value : [value]) blocks.push(...(Array.isArray(v?.['@graph']) ? v['@graph'] : [v]))
    } catch { errors.push('invalid JSON-LD') }
  }
  const content = (doc.querySelector('main') ?? doc.body).cloneNode(true)
  content.querySelectorAll('script, style, noscript, template, nav, footer, [aria-hidden="true"]').forEach((n) => n.remove())
  const visibleText = normalize(content.textContent ?? '')
  const prose = content.cloneNode(true)
  prose.querySelectorAll('code, pre').forEach((n) => n.remove())
  errors.push(...markdownLeaks(prose.textContent ?? ''))
  const wordCount = visibleText.split(/\s+/u).filter(Boolean).length
  if (!visibleText || /^(loading[.\s]*|enable javascript)$/i.test(visibleText)) errors.push('empty static content')
  for (const block of blocks) {
    if (block['@type'] !== 'FAQPage') continue
    for (const question of block.mainEntity ?? []) {
      if (!visibleText.includes(normalize(question.name ?? '')) || !visibleText.includes(normalize(question.acceptedAnswer?.text ?? ''))) errors.push('FAQ schema does not match HTML')
    }
  }
  for (const img of doc.querySelectorAll('img')) {
    if (!img.hasAttribute('alt')) errors.push(`missing image alt: ${img.getAttribute('src')}`)
    if (!/^[1-9]\d*$/.test(img.getAttribute('width') ?? '') || !/^[1-9]\d*$/.test(img.getAttribute('height') ?? '')) errors.push(`image without width and height: ${(img.getAttribute('src') ?? '').slice(0, 80)}`)
  }
  const links = [...doc.querySelectorAll('a[href]')].flatMap((a) => {
    try { const u = new URL(a.getAttribute('href'), origin + path); return u.origin === origin ? [u.pathname] : [] }
    catch { return [] }
  })
  const fontPreloads = [...doc.querySelectorAll('link[rel="preload"][as="font"]')].map((l) => l.getAttribute('href'))
  const ogImage = doc.querySelector('meta[property="og:image"]')?.getAttribute('content') ?? null
  const result = { path, noindex: false, fontPreloads, ogImage, title, wordCount, h2: content.querySelectorAll('h2').length, steps: content.querySelectorAll('ol > li').length, tables: content.querySelectorAll('table').length, schema: blocks.map((b) => b['@type']), links, hreflang, errors }
  dom.window.close()
  return result
}

/**
 * hreflang sets that are not reciprocal: every page a page names as a translation must be an
 * indexable page of the build naming the same set.
 */
export function hreflangProblems(pages, origin = ORIGIN) {
  const errors = []
  const byUrl = new Map(pages.filter((p) => !p.noindex).map((p) => [origin + p.path, p]))
  const key = (list) => JSON.stringify([...list].map((h) => `${h.lang}=${h.href}`).sort())
  for (const page of byUrl.values()) {
    if (!page.hreflang?.length) continue
    for (const { lang, href } of page.hreflang) {
      const other = byUrl.get(href)
      if (!other) errors.push(`${page.path}: hreflang ${lang} names ${href}, not an indexable page of this build`)
      else if (key(other.hreflang ?? []) !== key(page.hreflang)) errors.push(`${page.path}: hreflang set differs from that of ${other.path}`)
    }
  }
  return errors
}

/** Indexable pages per locale directory (English: every page outside one). */
export function localePageCounts(pages) {
  const counts = {}
  for (const p of pages) counts[localeOfUrlPath(p.path)] = (counts[localeOfUrlPath(p.path)] ?? 0) + 1
  return counts
}

/** Sitemap lastmod values that are not a date (YYYY-MM-DD, at most today): a sitemap names no build time. */
export function lastmodProblems(xml, today = new Date().toISOString().slice(0, 10)) {
  return [...xml.matchAll(/<lastmod>([^<]*)<\/lastmod>/g)].map((m) => m[1]).filter((d) => !/^\d{4}-\d{2}-\d{2}$/.test(d) || d > today).map((d) => `sitemap lastmod is not a date of the content: ${d}`)
}

/** The build's /.well-known/security.txt (O61): present, valid, naming this site. */
export async function auditSecurityTxt({ dist = DIST, site = SITE, now = new Date() } = {}) {
  let text
  try { text = await readFile(join(dist, SECURITY_TXT_PATH), 'utf8') }
  catch { return [`missing /${SECURITY_TXT_PATH}`] }
  return securityTxtProblems(text, site, now, ORIGINS[site]).map((problem) => `/${SECURITY_TXT_PATH}: ${problem}`)
}

/**
 * The audit of a built site. In a section of the site (kition.ai's showcase, SECTIONS in
 * packages/seo/src/site.mjs) only `index.html` files are pages (a sample's HTML document beside its
 * page is a file), the section's home page has its Markdown copy at `<section>/index.md`, and the
 * site's robots.txt must name the section's own sitemap.
 */
export async function auditStaticSeo({ dist = DIST, minimumPages = MINIMUM_PAGES, site = SITE, localeFloors = minimumPages === MINIMUM_PAGES ? LOCALE_PAGE_FLOORS[site] : {} } = {}) {
  const origin = originOf(site)
  const pages = []
  for (const file of await walk(dist)) {
    if (INFRA_HTML.has(basename(file))) continue
    const path = htmlToUrlPath(file, dist)
    if (sectionOf(path, site) && basename(file) !== 'index.html') continue
    if (path === '/app' || path.startsWith('/app/')) continue
    pages.push(inspectHtml(await readFile(file, 'utf8'), path, origin))
  }
  const publicPages = pages.filter((p) => !p.noindex)
  const errors = pages.flatMap((p) => p.errors.map((error) => `${p.path}: ${error}`))
  errors.push(...hreflangProblems(pages, origin))
  for (const href of new Set(pages.flatMap((p) => p.fontPreloads ?? []))) {
    const u = new URL(href, origin)
    try { if (u.origin !== origin) throw new Error(); await readFile(join(dist, decodeURIComponent(u.pathname))) } catch { errors.push(`preloaded font is not a file of the build: ${href}`) }
  }
  if (publicPages.length < minimumPages) errors.push(`only ${publicPages.length} indexable pages; need ${minimumPages}`)
  const byLocale = localePageCounts(publicPages)
  // A build's language floors go with its page floor (a test's own small build states neither).
  for (const [locale, floor] of Object.entries(localeFloors ?? {})) {
    if ((byLocale[locale] ?? 0) < floor) errors.push(`only ${byLocale[locale] ?? 0} indexable pages in /${locale}/; need ${floor} (LOCALE_PAGE_FLOORS)`)
  }
  const sitemapXml = await readFile(join(dist, 'sitemap.xml'), 'utf8')
  errors.push(...lastmodProblems(sitemapXml))
  try { await readFile(join(dist, 'favicon.ico')) } catch { errors.push('missing /favicon.ico') }
  const sitemap = new JSDOM(sitemapXml, { contentType: 'text/xml' })
  const locations = [...sitemap.window.document.querySelectorAll('loc')].map((n) => n.textContent)
  sitemap.window.close()
  const expected = new Set(publicPages.filter((p) => !outOfSitemap(p.path, site)).map((p) => origin + p.path))
  if (locations.length !== new Set(locations).size) errors.push('duplicate sitemap URLs')
  for (const url of locations) if (!expected.has(url)) errors.push(`sitemap URL has no indexable HTML: ${url}`)
  for (const page of publicPages) {
    if (!outOfSitemap(page.path, site) && !locations.includes(origin + page.path)) errors.push(`missing sitemap URL: ${page.path}`)
    if (!MARKDOWN_COPIES[site]) continue
    const rel = page.path
    const md = join(dist, rel === '/' ? 'index.md' : sectionOf(rel, site) === rel ? `${rel.slice(1)}/index.md` : `${rel.slice(1)}.md`)
    try { if (!(await readFile(md, 'utf8')).includes(origin + page.path)) errors.push(`Markdown canonical missing: ${page.path}`) }
    catch { errors.push(`missing Markdown alternative: ${page.path}`) }
  }
  const policy = await readFile(join(dist, 'robots.txt'), 'utf8')
  for (const section of SECTIONS[site] ?? []) if (!policy.includes(`Sitemap: ${origin}${section}/sitemap.xml`)) errors.push(`robots.txt does not name ${origin}${section}/sitemap.xml`)
  for (const agent of TARGET_BOTS) {
    for (const page of publicPages) if (!robotsAllows(policy, agent, page.path)) errors.push(`${agent} blocked: ${page.path}`)
    for (const path of PRIVATE_PATHS) if (robotsAllows(policy, agent, path)) errors.push(`${agent} private path permitted: ${path}`)
  }
  const titles = new Map()
  for (const page of publicPages) {
    if (titles.has(page.title)) errors.push(`duplicate title: ${titles.get(page.title)} and ${page.path}`)
    titles.set(page.title, page.path)
  }
  const knownPaths = new Set(pages.map((p) => p.path))
  for (const page of publicPages) {
    for (const href of new Set(page.links)) {
      if (/\.[a-z0-9]+$/i.test(href) || /^\/(api|app|admin)(\/|$)/.test(href)) continue
      if (!knownPaths.has(href)) errors.push(`${page.path}: broken internal link ${href}`)
    }
  }
  const linked = new Set(publicPages.flatMap((p) => p.links.filter((href) => href !== p.path)))
  const warnings = publicPages.filter((p) => p.path !== '/' && !linked.has(p.path)).map((p) => `no incoming static link: ${p.path}`)
  return { indexablePages: publicPages.length, noindexPages: pages.length - publicPages.length, sitemapUrls: locations.length, localePages: byLocale, errors, warnings, pages }
}

/** A feed page of the Blog: /blog, /blog/<n>, /blog/type/<type>, /blog/type/<type>/<n>. */
export const BLOG_FEED = /^\/blog(?:\/type\/[a-z0-9-]+)?(?:\/(\d+))?$/
/** Cards per page of a Blog feed (sites/kition.ai/src/lib/blog.ts BLOG_PAGE_SIZE). */
export const BLOG_PAGE_SIZE = 20

/**
 * kition.ai's Blog (owner 2026-12-04): every feed page lists at most BLOG_PAGE_SIZE cards, each
 * linking an indexable post of the build, and links its neighbours with rel="prev" and rel="next"
 * (`/blog/2` to `/blog` and `/blog/3` when they exist); every indexable post is in the sitemap; the
 * RSS feed (/rss.xml) lists the feed's posts in the feed's order, by their canonical URLs, each a
 * page of the build. Nothing to check on a site without /blog.
 */
export async function auditBlog({ dist = DIST, site = SITE, origin = originOf(site), pages } = {}) {
  const errors = []
  const byPath = new Map(pages.map((p) => [p.path, p]))
  if (!byPath.has('/blog')) return errors
  const indexable = (path) => byPath.has(path) && !byPath.get(path).noindex
  const feeds = pages.filter((p) => BLOG_FEED.test(p.path)).map((p) => p.path)
  const sitemap = await readFile(join(dist, 'sitemap.xml'), 'utf8')
  const pageNumber = (path) => Number(BLOG_FEED.exec(path)[1] ?? 1)
  const feedBase = (path) => (BLOG_FEED.exec(path)[1] ? path.slice(0, path.lastIndexOf('/')) : path)
  const pageAt = (base, n) => (n === 1 ? base : `${base}/${n}`)
  const order = new Map()
  for (const path of feeds) {
    const html = await readFile(join(dist, path.slice(1), 'index.html'), 'utf8')
    const dom = new JSDOM(html)
    const doc = dom.window.document
    const cards = [...doc.querySelectorAll('main ol > li article h2 a[href]')].map((a) => new URL(a.getAttribute('href'), origin + path).pathname)
    dom.window.close()
    const rel = (name) => { const m = new RegExp(`<a [^>]*href="([^"]+)"[^>]*rel="${name}"|<a [^>]*rel="${name}"[^>]*href="([^"]+)"`).exec(html); return m ? new URL(m[1] ?? m[2], origin + path).pathname : null }
    if (!cards.length) errors.push(`${path}: a feed page without cards`)
    if (cards.length > BLOG_PAGE_SIZE) errors.push(`${path}: ${cards.length} cards; at most ${BLOG_PAGE_SIZE}`)
    for (const card of cards) if (!card.startsWith('/blog/') || BLOG_FEED.test(card) || !indexable(card)) errors.push(`${path}: a card links ${card}, not an indexable post`)
    const base = feedBase(path)
    const n = pageNumber(path)
    const prev = n > 1 ? pageAt(base, n - 1) : null
    const next = byPath.has(pageAt(base, n + 1)) ? pageAt(base, n + 1) : null
    if (rel('prev') !== prev) errors.push(`${path}: rel="prev" must link ${prev ?? 'nothing'}, links ${rel('prev') ?? 'nothing'}`)
    if (rel('next') !== next) errors.push(`${path}: rel="next" must link ${next ?? 'nothing'}, links ${rel('next') ?? 'nothing'}`)
    if (base === '/blog') order.set(n, cards)
  }
  const feedOrder = [...order.keys()].sort((a, b) => a - b).flatMap((n) => order.get(n))
  const posts = pages.filter((p) => p.path.startsWith('/blog/') && !BLOG_FEED.test(p.path) && !p.noindex).map((p) => p.path)
  for (const post of posts) if (!sitemap.includes(`<loc>${origin}${post}</loc>`)) errors.push(`${post}: a post missing from sitemap.xml`)
  let rss = ''
  try { rss = await readFile(join(dist, 'rss.xml'), 'utf8') } catch { errors.push('missing /rss.xml'); return errors }
  const links = [...rss.matchAll(/<item>[\s\S]*?<link>([^<]*)<\/link>[\s\S]*?<\/item>/g)].map((m) => m[1])
  for (const link of links) {
    const u = new URL(link)
    if (u.origin !== origin || link !== origin + u.pathname || !indexable(u.pathname)) errors.push(`/rss.xml: ${link} is not the canonical URL of an indexable page`)
  }
  const rssOrder = links.map((l) => new URL(l).pathname)
  if (JSON.stringify(rssOrder) !== JSON.stringify(feedOrder.slice(0, rssOrder.length)) || (rssOrder.length < 50 && rssOrder.length !== feedOrder.length)) errors.push(`/rss.xml: its items are not the feed's posts in the feed's order`)
  if (!/<link rel="alternate" type="application\/rss\+xml"[^>]*href="[^"]*\/rss\.xml"/.test(await readFile(join(dist, 'blog', 'index.html'), 'utf8'))) errors.push('/blog: no RSS alternate link in its head')
  return errors
}

/** The files a site serves for AI readers, by site (written by packages/seo/src/site-public.mjs). */
export const AGENT_FILES = {
  ai: ['llms.txt', 'llms-full.txt', 'showcase/llms.txt'],
  one: ['llms.txt'],
  dev: ['llms.txt', 'llms-full.txt', 'commands.jsonl', 'skill/SKILL.md'],
}

/**
 * The files a same-origin URL may be served from, as the Go server looks for them: the file
 * itself, else the page's `index.html` (a command page like `/docs/kits/note/commands/text.read`
 * has a dot in its last segment). Null for another origin.
 */
function filesForUrl(url, origin) {
  let u
  try { u = new URL(url) } catch { return null }
  if (u.origin !== origin) return null
  const path = decodeURIComponent(u.pathname) || '/'
  if (path === '/') return ['index.html']
  return [path.slice(1), `${path.slice(1)}/index.html`]
}

/**
 * The llms files and their links: present, every same-origin link in llms.txt (and in a section's
 * llms.txt) served by the build, and on developer.kition.ai every commands.jsonl line a command
 * with a prerendered page.
 */
export async function auditAgentFiles({ dist = DIST, site = SITE, origin = originOf(site) } = {}) {
  const errors = []
  const exists = async (rel) => { try { await readFile(join(dist, rel)); return true } catch { return false } }
  const served = async (url) => {
    for (const rel of filesForUrl(url, origin) ?? []) if (await exists(rel)) return true
    return false
  }
  for (const name of AGENT_FILES[site] ?? []) if (!(await exists(name))) errors.push(`missing /${name}`)
  // Every site: each same-origin link of llms.txt, and of each section's, is a file the build serves.
  for (const name of ['llms.txt', ...(SECTIONS[site] ?? []).map((s) => `${s.slice(1)}/llms.txt`)]) {
    let llms = ''
    try { llms = await readFile(join(dist, name), 'utf8') } catch { continue }
    if (!/^# \S/.test(llms)) errors.push(`/${name}: must start with an H1`)
    for (const [, url] of llms.matchAll(/\]\((https?:\/\/[^)\s]+)\)/g)) {
      if (filesForUrl(url, origin) && !(await served(url.split('#')[0]))) errors.push(`/${name}: link to a missing file: ${url}`)
    }
  }
  if (site === 'dev') {
    let jsonl = ''
    try { jsonl = await readFile(join(dist, 'commands.jsonl'), 'utf8') } catch { /* reported above */ }
    for (const [i, line] of jsonl.split('\n').filter(Boolean).entries()) {
      let record
      try { record = JSON.parse(line) } catch { errors.push(`/commands.jsonl: line ${i + 1} is not JSON`); continue }
      if (!record.kit || !record.id || !record.url || !record.params) errors.push(`/commands.jsonl: line ${i + 1} lacks kit, id, url or params`)
      if (!filesForUrl(record.url ?? '', origin) || !(await served(record.url))) errors.push(`/commands.jsonl: line ${i + 1}: no page at ${record.url}`)
    }
  }
  return errors
}

// Run as a script, also through the package's bin link.
if (process.argv[1] && realpathSync(resolve(process.argv[1])) === fileURLToPath(import.meta.url)) {
  const report = await auditStaticSeo()
  report.errors.push(...(await auditSecurityTxt()))
  report.errors.push(...(await auditAgentFiles()))
  report.errors.push(...(await auditBlog({ pages: report.pages })))
  report.errors.push(...(await ogImageProblems({ dist: DIST, site: SITE, origin: originOf(SITE), pages: report.pages })))
  await writeFile(join(dirname(DIST), 'seo-audit.json'), JSON.stringify(report, null, 2) + '\n')
  console.log(`[seo] ${report.indexablePages} indexable HTML pages; ${report.sitemapUrls} sitemap URLs; ${report.errors.length} errors; ${report.warnings.length} link warnings`)
  const languages = Object.entries(report.localePages ?? {}).filter(([l]) => l !== 'en')
  if (languages.length) console.log(`[seo] by language: en ${report.localePages.en ?? 0}, ${languages.sort().map(([l, n]) => `${l} ${n}`).join(', ')}`)
  if (report.errors.length) { console.error(report.errors.join('\n')); process.exitCode = 1 }
}
