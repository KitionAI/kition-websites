#!/usr/bin/env node
/**
 * Page-by-page parity between two builds of a site: the old build (the baseline) and the new one.
 * A site may move to its new build only when this reports no difference.
 *
 *   node packages/checks/src/parity.mjs <old-dist> <new-dist> [--files] [--json]
 *   node packages/checks/src/parity.mjs <old-dist> <new-dist> --skip showcase
 *   node packages/checks/src/parity.mjs <old-dist> <new-dist> --files --mount showcase
 *
 * kition.ai's build holds what were two builds: kition.ai's and its showcase's. `--skip <folder>`
 * leaves the new build's folder out (kition.ai's earlier build against everything else);
 * `--mount <folder>` compares the earlier build with that folder of the new build (the showcase's
 * earlier build against kition.ai's showcase/), the rest of the new build still at hand for the
 * owner-approved differences that name it.
 *
 * It compares:
 * - the set of addresses: every HTML page, every Markdown copy (`.md`), sitemap.xml, robots.txt,
 *   llms*.txt, commands.jsonl and .well-known/security.txt;
 * - byte for byte: the Markdown copies, sitemap.xml, robots.txt, llms*.txt, commands.jsonl and
 *   security.txt;
 * - per HTML page: <title>, the description, canonical, robots, hreflang alternates,
 *   <html lang>, the Open Graph and Twitter tags, the JSON-LD blocks (in order; only the hashed
 *   file name of the logo image may differ), the H1s, the text of <main>, and the set of link
 *   targets (`<a href>`) on the page.
 *
 * Outside the comparison: React Router's `.data` files (they have no counterpart in a static
 * build, and no page links them), and JavaScript, CSS and image asset names. Anything else that
 * may differ is in EXCLUSIONS (a file left out of a comparison) below, by name, with the reason.
 * Nothing is reworded: the text of both builds is compared as it is. A change the owner asked for
 * is in APPROVED_DIFFERENCES below, by name, with the owner's reason, and limited to the exact
 * old and new values it names: everything else on the page is still compared.
 *
 * With --files (the showcase, whose build publishes the samples' own files), every file of both
 * builds is an address, and every file but a built page (`index.html`, `404.html`) is compared
 * byte for byte, by its sha256: the samples' thumbnails, previews, documents, showcase.yaml files
 * and replays, the fonts, and the images under `assets/` (which keep their names). Only the built
 * JavaScript and CSS (`.js`, `.mjs`, `.css`) stay outside, as their names are the bundler's.
 *
 * It prints every difference and exits 1 if there is any.
 */
import { createHash } from 'node:crypto'
import { realpathSync } from 'node:fs'
import { readFile, readdir, stat } from 'node:fs/promises'
import { join, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { JSDOM } from 'jsdom'
import { ROBOTS_INDEX } from '@kition-websites/seo/head.mjs'
import { SCHEMA, graphNodes } from '@kition-websites/seo/jsonld-graph.mjs'

/** Files compared byte for byte, besides every `.md`. */
const TEXT_FILES = /^(sitemap\.xml|robots\.txt|llms[^/]*\.txt|commands\.jsonl|\.well-known\/security\.txt)$/

/**
 * Explicit exclusions: what may differ, and why. Each names the file and the comparison it is
 * excluded from; the file's address is still compared.
 */
export const EXCLUSIONS = [
  {
    file: '__spa-fallback.html',
    from: 'page',
    why: 'The 404 shell the server answers unknown addresses with (status 404, noindex). The old build ships an empty shell that the browser fills with the "Page not found" page; the new build ships that page as static HTML. Neither is an indexable page.',
  },
]

/**
 * Owner-approved differences: a change the owner asked for, which the old build cannot have. Each
 * names exactly what it covers and has the owner's reason and date; everything else is still
 * compared. The report names each one and how many pages (or files) it applied to. The kinds:
 *
 * - `links`: links in the site header only (the page's first `<header>` outside `<main>`), by their
 *   label and their exact old and new targets. On a page whose old header has that link with the old
 *   target and whose new header has it with the new target, the two count as the same link; anything
 *   else (another target, another label, the link gone, the old target elsewhere on the page) is
 *   still a difference.
 * - `chrome` (with `--mount`): on a page whose links outside `<main>` are exactly the old chrome's
 *   (`old`, after the `links` approvals above) and, in the new build, exactly the shared chrome's
 *   (the links outside `<main>` of the new build's `reference` page, plus `plus`), only the links
 *   inside `<main>` are compared. Every other fact of the page (head tags, H1s, the text of `<main>`)
 *   is compared as before.
 * - `gone` (with `--mount`): files of the old build that the new one no longer publishes, by name.
 * - `sitemap` (with `--skip`): the new sitemap.xml must be the old one with the image namespace on
 *   `<urlset>` and, before `</urlset>`, every entry of the skipped folder's own sitemap as it is.
 * - `head` (any page): one fact of the head may change in exactly one named way (HEAD_CHANGES below);
 *   the page's other facts are compared as before.
 * - `breadcrumbs`: a page whose old build has no breadcrumb trail may have, in the new build, one
 *   `<nav aria-label="Breadcrumb" data-breadcrumbs>` whose links and names are exactly those of the
 *   page's BreadcrumbList JSON-LD (the last item the page itself, not a link). It is read out of the
 *   page; then the text of `<main>` and its links are compared as before.
 * - `added`: files only the new build has, by name (or pattern).
 * - `blog` (not with `--mount`): the articles' move to the Blog (blog-restored's `what` below).
 * - `lastmod`: sitemap.xml may add `<lastmod>YYYY-MM-DD</lastmod>` to its entries; with every
 *   lastmod taken out it must be the old one (after the `sitemap` approval, where that applies).
 */
export const APPROVED_DIFFERENCES = [
  {
    id: 'one-top-navigation',
    approved: 'owner 2026-12-04: one top navigation for kition.ai and the showcase',
    what: "The showcase's header is kition.ai's: its KHP item opens kitharness.org (it opened kition.ai/khp), and its download button is kition.ai's (\"Get Kition Desktop\" before the first release and kition.ai's download script; it said \"Download free ↓\"). The button's target, https://kition.ai/download, is unchanged and still compared; its words are outside <main>, which the comparison does not read.",
    links: [{ label: 'KHP', old: 'https://kition.ai/khp', new: 'https://kitharness.org/' }],
  },
  {
    id: 'showcase-in-kition-ai',
    approved: 'owner 2026-12-04: the showcase is part of kition.ai, one header and footer',
    what: "The showcase's pages are kition.ai pages: kition.ai's header (its links now root-relative where they are kition.ai's own pages), kition.ai's footer in place of the showcase's own, the cookie banner, and a strip between the page and the footer with what the showcase is and the samples' repository, contributing guide and licence (ShowcaseAbout.astro). Its head has kition.ai's icons, so the showcase's own icon and touch icon are no longer published. The text of <main>, the head tags this check reads, every sample file and every Markdown copy are unchanged.",
    chrome: {
      mount: 'showcase',
      old: [
        '#main', '/showcase', 'https://developer.kition.ai', 'https://developer.kition.ai/', 'https://developer.kition.ai/agents',
        'https://github.com/KitionAI/kition', 'https://github.com/KitionAI/kition-showcase',
        'https://github.com/KitionAI/kition-showcase/blob/main/CONTRIBUTING.md', 'https://github.com/KitionAI/kition-showcase/blob/main/LICENSE',
        'https://kitharness.org/', 'https://kition.ai/', 'https://kition.ai/app', 'https://kition.ai/download', 'https://kition.ai/pricing',
        'https://one.kition.ai/', 'https://universe.kition.ai/',
      ],
      reference: 'about/index.html',
      plus: ['#main', 'https://github.com/KitionAI/kition-showcase', 'https://github.com/KitionAI/kition-showcase/blob/main/CONTRIBUTING.md', 'https://github.com/KitionAI/kition-showcase/blob/main/LICENSE'],
    },
    gone: { mount: 'showcase', files: ['assets/icon.0b4cb901f7.svg', 'assets/icon-180.376bd8eb5c.png'] },
  },
  {
    id: 'showcase-sitemap-in-kition-ai',
    approved: "owner 2026-12-04: the showcase is part of kition.ai; its URLs go into kition.ai's sitemap.xml",
    what: "kition.ai's sitemap.xml lists the showcase's pages after its own, as /showcase/sitemap.xml has them (which still answers, unchanged, and which robots.txt still names).",
    sitemap: { skip: 'showcase' },
  },
  {
    id: 'robots-index-follow',
    approved: 'owner 2026-12-04: SEO standard: head tags',
    what: `Every indexable page states <meta name="robots" content="${ROBOTS_INDEX}">; the earlier build stated none. A page that was noindex keeps its directive, compared as before.`,
    head: 'robots',
  },
  {
    id: 'og-image-size-and-alt',
    approved: 'owner 2026-12-04: SEO standard: head tags',
    what: 'Every og:image gains og:image:width and og:image:height (read from the image file at build time) and og:image:alt, and the Twitter image the same alt (twitter:image:alt). Every other Open Graph and Twitter tag is compared as before.',
    head: 'ogImage',
  },
  {
    id: 'no-hreflang-on-single-language-pages',
    approved: 'owner 2026-12-04: SEO standard: head tags',
    what: 'A page in one language no longer states hreflang en and x-default pointing at itself. Pages with translations (the blueprint, the scenario docs) keep their hreflang sets, compared as before.',
    head: 'hreflang',
  },
  {
    id: 'json-ld-one-graph',
    approved: 'owner 2026-12-04: SEO standard: head tags',
    what: "A page's JSON-LD blocks are one script holding one @graph, in the same order; the site's Organization and WebSite gain @id (https://<host>/#organization, #website), and a repeat of the Organization inside another entity becomes a reference to it by @id. The covered values must be the earlier ones: each earlier node, with a reference read as the entity it names (on the page or on the site's home page), has every earlier field with the earlier value.",
    head: 'jsonLd',
  },
  {
    id: 'visible-breadcrumbs',
    approved: 'owner 2026-12-04: SEO standard: head tags',
    what: "A docs page that had BreadcrumbList JSON-LD but no visible trail shows it: <nav aria-label=\"Breadcrumb\"> with the same items as links (Breadcrumbs.tsx). Left out of the page's Markdown copy.",
    breadcrumbs: true,
  },
  {
    id: 'favicon-ico',
    approved: 'owner 2026-12-04: SEO standard: head tags',
    what: 'Every build has a real /favicon.ico (the 16, 32 and 48 pixel PNG icons in one ICO file); the earlier build redirected it to /favicon.png. Compared with --files only (it is not a page or a text file).',
    added: ['favicon.ico'],
  },
  {
    id: 'sitemap-lastmod',
    approved: 'owner 2026-12-04: SEO standard: head tags',
    what: 'sitemap.xml gives a page a <lastmod> where the page states a date (its article JSON-LD: dateModified, else datePublished); otherwise it is the earlier sitemap.',
    lastmod: true,
  },
  {
    id: 'blog-restored',
    approved: 'owner 2026-12-04: the Blog is restored',
    what: "The articles move from /docs/articles/<slug> to the Blog, /blog/<slug> (each page, and its Markdown copy, is compared with its earlier address: the same title, description, robots, H1 and the same text of the article's sections, or of an archived article's notice). New pages: /blog and the feed's other pages, /blog/type/<type> (and their Markdown copies), and the RSS feed /rss.xml (with --files). Links to an article (/docs/articles/<slug>) now name /blog/<slug>, in pages, Markdown copies, llms files and sitemap.xml; llms.txt's \"Articles\" entry (/docs.md#articles) is \"Blog\" (/blog.md). The footer links the Blog. The docs sidebar's \"Articles\" group (a link per article) is a \"Blog\" group with one link to /blog, and the docs index's Articles section (a card per article) is a short entry that links to /blog; both are read out of the pages and their Markdown copies before the comparison.",
    blog: {
      from: 'docs/articles/',
      to: 'blog/',
      added: [/^rss\.xml$/, /^blog\/index\.html$/, /^blog\.md$/, /^blog\/\d+\/index\.html$/, /^blog\/\d+\.md$/, /^blog\/type\/[a-z0-9-]+\/index\.html$/, /^blog\/type\/[a-z0-9-]+\.md$/, /^blog\/type\/[a-z0-9-]+\/\d+\/index\.html$/, /^blog\/type\/[a-z0-9-]+\/\d+\.md$/],
      feed: /\/blog(?:\/\d+|\/type\/[a-z0-9-]+(?:\/\d+)?)?$/,
      link: '/blog',
      llms: [['- [Articles](https://kition.ai/docs.md#articles)', '- [Blog](https://kition.ai/blog.md)']],
    },
  },
]

/** Links outside `<main>`, as a sorted set of targets. */
export function outsideMainLinks(html) {
  const dom = new JSDOM(html)
  const links = [...new Set([...dom.window.document.querySelectorAll('a[href]')].filter((a) => !a.closest('main')).map((a) => a.getAttribute('href')))].sort()
  dom.window.close()
  return links
}

/** The sitemap the `sitemap` approval expects: the old one with the showcase's entries taken in. */
export function sitemapWithSection(oldXml, sectionXml) {
  const entries = sectionXml.match(/<url>[\s\S]*?<\/url>/g) ?? []
  const images = entries.some((e) => e.includes('<image:'))
  return oldXml
    .replace('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">', `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"${images ? ' xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"' : ''}>`)
    .replace(/\n<\/urlset>\n$/, `\n${entries.map((e) => `  ${e}`).join('\n')}\n</urlset>\n`)
}

/** A sitemap without its `<lastmod>` lines, and those lines as `loc lastmod`. */
export function withoutLastmod(xml) {
  const dates = []
  const bare = xml.replace(/<url>([\s\S]*?)<\/url>/g, (entry, inner) => {
    const loc = /<loc>([^<]*)<\/loc>/.exec(inner)?.[1]
    return entry.replace(/\n?[ \t]*<lastmod>([^<]*)<\/lastmod>/g, (_m, date) => { dates.push(`${loc} ${date}`); return '' })
  })
  return { bare, dates }
}

/**
 * Whether the `lastmod` approval covers a new sitemap against the one expected: the same without
 * every lastmod, each earlier lastmod kept, each new one a date. Returns the number added, or null.
 */
export function lastmodAdded(expectedXml, newXml) {
  const before = withoutLastmod(expectedXml)
  const after = withoutLastmod(newXml)
  if (before.bare !== after.bare) return null
  if (!before.dates.every((d) => after.dates.includes(d))) return null
  if (!after.dates.every((d) => /^\S+ \d{4}-\d{2}-\d{2}$/.test(d))) return null
  return after.dates.length - before.dates.length
}

const isObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v)

/**
 * Whether the new value has everything of the old one (`json-ld-one-graph`): the same fields with
 * the same values, where a reference `{ "@id": ... }` is read as the node it names in `index` (which
 * may have more fields), an added `@id` is allowed, and an ImageObject `{ url }` may be its URL.
 */
export function covers(o, n, index, viaRef = false) {
  if (isObject(n) && Object.keys(n).length === 1 && n['@id'] && index.has(n['@id']) && isObject(o)) return covers(o, index.get(n['@id']), index, true)
  if (Array.isArray(o)) return Array.isArray(n) && o.length === n.length && o.every((v, i) => covers(v, n[i], index))
  if (isObject(o)) {
    if (typeof n === 'string' && o['@type'] === 'ImageObject' && Object.keys(o).every((k) => k === '@type' || k === 'url')) return o.url === n
    if (!isObject(n)) return false
    if (!Object.keys(o).every((k) => covers(o[k], n[k], index))) return false
    return Object.keys(n).every((k) => k in o || k === '@id' || viaRef)
  }
  return o === n
}

/** The `json-ld-one-graph` comparison: the old blocks against the new page's one @graph document. */
export function graphCoversBlocks(oldBlocks, newBlocks, siteNodes = []) {
  if (newBlocks.length !== 1 || !isObject(newBlocks[0]) || newBlocks[0]['@context'] !== SCHEMA || !Array.isArray(newBlocks[0]['@graph'])) return false
  const oldNodes = graphNodes(oldBlocks)
  const newNodes = newBlocks[0]['@graph']
  if (oldNodes.length !== newNodes.length) return false
  const index = new Map([...siteNodes, ...newNodes].filter((n) => isObject(n) && n['@id'] && Object.keys(n).length > 1).map((n) => [n['@id'], n]))
  return oldNodes.every((node, i) => covers(node, newNodes[i], index))
}

/**
 * The named ways a head fact may change (the `head` approvals): each takes the old and the new
 * facts of a page and returns the new fact as the old build's when the change is exactly the
 * approved one, else undefined.
 */
export const HEAD_CHANGES = {
  robots: (a, b) => (same(a.robots, []) && same(b.robots, [`robots=${ROBOTS_INDEX}`]) ? { robots: [] } : undefined),
  ogImage: (a, b) => {
    const added = b.openGraph.filter((m) => !a.openGraph.includes(m))
    if (a.openGraph.some((m) => !b.openGraph.includes(m))) return undefined
    const keys = added.map((m) => m.slice(0, m.indexOf('='))).sort()
    if (!same(keys, ['og:image:alt', 'og:image:height', 'og:image:width'])) return undefined
    if (a.openGraph.some((m) => /^og:image:(width|height|alt)=/.test(m)) || !a.openGraph.some((m) => m.startsWith('og:image='))) return undefined
    const value = (k) => added.find((m) => m.startsWith(`${k}=`)).slice(k.length + 1)
    if (!/^[1-9]\d*$/.test(value('og:image:width')) || !/^[1-9]\d*$/.test(value('og:image:height')) || !value('og:image:alt').trim()) return undefined
    const twitterAdded = b.twitter.filter((m) => !a.twitter.includes(m))
    if (a.twitter.some((m) => !b.twitter.includes(m))) return undefined
    if (!same(twitterAdded, [`twitter:image:alt=${value('og:image:alt')}`])) return undefined
    return { openGraph: a.openGraph, twitter: a.twitter }
  },
  hreflang: (a, b, { canonical }) => (same(a.hreflang, [`en=${canonical}`, `x-default=${canonical}`]) && same(b.hreflang, []) ? { hreflang: a.hreflang } : undefined),
  jsonLd: (a, b, { siteNodes }) => (!same(a.jsonLd, b.jsonLd) && graphCoversBlocks(a.jsonLd, b.jsonLd, siteNodes) ? { jsonLd: a.jsonLd } : undefined),
}

/** The JSON-LD nodes of a page's one @graph (the site's home page, for the references of the others). */
export function pageGraphNodes(html) {
  const dom = new JSDOM(html)
  const nodes = [...dom.window.document.querySelectorAll('script[type="application/ld+json"]')].flatMap((s) => {
    try { return graphNodes(JSON.parse(s.textContent ?? '')) } catch { return [] }
  })
  dom.window.close()
  return nodes
}

/** The page's site header: its first `<header>` outside `<main>`. */
const siteHeader = (doc) => [...doc.querySelectorAll('header')].find((h) => !h.closest('main'))
/** The site header's links. */
const headerAnchors = (doc) => [...(siteHeader(doc)?.querySelectorAll('a[href]') ?? [])]
const linkText = (a) => (a.getAttribute('aria-label') ?? a.textContent ?? '').replace(/\s+/g, ' ').trim()

/** The header's links of a page, as `label href`. */
function headerLinks(doc) {
  return headerAnchors(doc).map((a) => `${linkText(a)} ${a.getAttribute('href')}`)
}

/**
 * The approved links that apply to a page: those whose old target is in the old page's header and
 * whose new target is in the new page's header, under the same label.
 */
export function approvedFor(oldHtml, newHtml) {
  const read = (html) => {
    const dom = new JSDOM(html)
    const links = headerLinks(dom.window.document)
    dom.window.close()
    return links
  }
  const before = read(oldHtml)
  const after = read(newHtml)
  return APPROVED_DIFFERENCES.filter((d) => d.links).flatMap((d) =>
    d.links
      .filter((l) => before.includes(`${l.label} ${l.old}`) && after.includes(`${l.label} ${l.new}`))
      .map((l) => ({ id: d.id, label: l.label, old: l.old, new: l.new })),
  )
}

const excluded = (file, from) => EXCLUSIONS.some((e) => e.file === file && e.from === from)

/** Every file under `dir`, as a path relative to it with `/` separators. */
async function files(dir) {
  const out = []
  const walk = async (d) => {
    for (const name of await readdir(d)) {
      const p = join(d, name)
      if ((await stat(p)).isDirectory()) await walk(p)
      else out.push(relative(dir, p).split(sep).join('/'))
    }
  }
  await walk(dir)
  return out.sort()
}

/** Whether a built file is an address the comparison covers (pages, Markdown and the text files). */
export const isAddress = (file) => file.endsWith('.html') || file.endsWith('.md') || TEXT_FILES.test(file)

/** With --files: a built JavaScript or CSS file, named by the bundler and left out. */
export const isBuiltCode = (file) => /\.(js|mjs|css)$/.test(file)
/** With --files: a page the build renders (compared by its facts, not its bytes). */
const isRenderedPage = (file) => /(^|\/)(index|404)\.html$/.test(file) || file === '__spa-fallback.html'
const sha256 = (buffer) => createHash('sha256').update(buffer).digest('hex')

/** A built HTML file's address: `index.html` is `/`, `x/index.html` is `/x`, another file is itself. */
export function htmlAddress(file) {
  if (file === 'index.html') return '/'
  if (file.endsWith('/index.html')) return '/' + file.slice(0, -'/index.html'.length)
  return '/' + file
}

const normalize = (text) => (text ?? '').replace(/\s+/g, ' ').trim()

/** The hashed logo file name in JSON-LD (`/assets/logo-mark-<hash>.png`) without its hash. */
export function normalizeJsonLd(value) {
  if (typeof value === 'string') return value.replace(/\/assets\/logo-mark-[A-Za-z0-9_-]+\.png$/, '/assets/logo-mark-[hash].png')
  if (Array.isArray(value)) return value.map(normalizeJsonLd)
  if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, normalizeJsonLd(v)]))
  return value
}

/**
 * What the comparison reads from one HTML page. `approved` (from approvedFor) and `side` ('old' or
 * 'new'): each approved header link with that side's target is read as the name of its approval.
 */
export function pageFacts(html, approved = [], side = 'old', { mainLinksOnly = false, addedBreadcrumbs = false, blog = null } = {}) {
  const dom = new JSDOM(html)
  const doc = dom.window.document
  const blogApplied = blog ? blogDom(doc, side, blog) : false
  // `visible-breadcrumbs`: the new trail, if it is exactly the page's BreadcrumbList, is read out.
  let breadcrumbsRead = false
  if (addedBreadcrumbs) {
    const navs = [...doc.querySelectorAll('nav[aria-label="Breadcrumb"]')]
    if (navs.length === 1 && navs[0].hasAttribute('data-breadcrumbs') && breadcrumbsMatch(navs[0], doc)) {
      navs[0].remove()
      breadcrumbsRead = true
    }
  }
  for (const l of approved) {
    for (const a of headerAnchors(doc)) {
      if (linkText(a) === l.label && a.getAttribute('href') === l[side]) a.setAttribute('href', `[approved: ${l.id}: ${l.label}]`)
    }
  }
  const metas = (selector, key) =>
    [...doc.querySelectorAll(selector)].map((m) => `${m.getAttribute(key)}=${m.getAttribute('content') ?? ''}`).sort()
  const jsonLd = [...doc.querySelectorAll('script[type="application/ld+json"]')].map((s) => {
    try {
      return normalizeJsonLd(JSON.parse(s.textContent ?? ''))
    } catch {
      return { invalidJson: normalize(s.textContent) }
    }
  })
  const main = doc.querySelector('main')
  let mainText = null
  if (main) {
    const copy = main.cloneNode(true)
    copy.querySelectorAll('script, style, noscript, template').forEach((n) => n.remove())
    mainText = normalize(copy.textContent)
  }
  const facts = {
    title: [...doc.querySelectorAll('title')].map((t) => normalize(t.textContent)),
    description: metas('meta[name="description"]', 'name'),
    canonical: [...doc.querySelectorAll('link[rel="canonical"]')].map((l) => l.getAttribute('href')),
    robots: metas('meta[name="robots"]', 'name'),
    hreflang: [...doc.querySelectorAll('link[rel="alternate"][hreflang]')].map((l) => `${l.getAttribute('hreflang')}=${l.getAttribute('href')}`).sort(),
    lang: doc.documentElement.getAttribute('lang'),
    openGraph: metas('meta[property^="og:"]', 'property'),
    twitter: metas('meta[name^="twitter:"]', 'name'),
    jsonLd,
    h1: [...doc.querySelectorAll('h1')].map((h) => normalize(h.textContent)),
    mainText,
    links: [...new Set([...doc.querySelectorAll(mainLinksOnly ? 'main a[href]' : 'a[href]')].map((a) => a.getAttribute('href')))].sort(),
  }
  dom.window.close()
  let blogLinks = false
  if (blog && side === 'old') {
    const mapped = [...new Set(facts.links.map(articleToBlog))].sort()
    if (!same(mapped, facts.links)) { facts.links = mapped; blogLinks = true }
  }
  if (blogApplied || blogLinks) Object.defineProperty(facts, 'blogApplied', { value: true, enumerable: false })
  if (breadcrumbsRead) Object.defineProperty(facts, 'breadcrumbsRead', { value: true, enumerable: false })
  return facts
}

/** Whether a breadcrumb trail shows exactly the items of the page's BreadcrumbList JSON-LD. */
export function breadcrumbsMatch(nav, doc) {
  const list = [...doc.querySelectorAll('script[type="application/ld+json"]')].flatMap((s) => {
    try { return graphNodes(JSON.parse(s.textContent ?? '')) } catch { return [] }
  }).find((n) => n['@type'] === 'BreadcrumbList')
  if (!list) return false
  const items = list.itemListElement ?? []
  const shown = [...nav.querySelectorAll('li')]
  if (shown.length !== items.length) return false
  const canonical = doc.querySelector('link[rel="canonical"]')?.getAttribute('href') ?? ''
  const origin = canonical ? new URL(canonical).origin : ''
  return items.every((item, i) => {
    const li = shown[i]
    const name = (li.querySelector('a, [aria-current]')?.textContent ?? '').trim()
    if (name !== item.name) return false
    if (i === items.length - 1) return Boolean(li.querySelector('[aria-current="page"]')) && !li.querySelector('a')
    const href = li.querySelector('a')?.getAttribute('href')
    return Boolean(href) && new URL(href, origin || 'https://x.invalid').href === new URL(item.item).href
  })
}

/** The first place two texts differ, as a short excerpt of each. */
export function firstDifference(a, b) {
  let i = 0
  while (i < a.length && i < b.length && a[i] === b[i]) i++
  const line = a.slice(0, i).split('\n').length
  const excerpt = (s) => JSON.stringify(s.slice(Math.max(0, i - 40), i + 80))
  return `first difference at character ${i} (line ${line}): old ${excerpt(a)}, new ${excerpt(b)}`
}

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b)

/** Compares two lists as sets: what only the old one has, and what only the new one has. */
function setDifference(oldList, newList) {
  const o = new Set(oldList)
  const n = new Set(newList)
  return { missing: [...o].filter((x) => !n.has(x)), added: [...n].filter((x) => !o.has(x)) }
}

/** `blog-restored`: an address of an article (`/docs/articles/<slug>`, absolute or not) as the Blog's. */
export const articleToBlog = (text) => text.replace(/((?:https?:\/\/[a-z0-9.-]+)?)\/docs\/articles\//g, '$1/blog/')

/** The docs sidebar's Articles group in a Markdown copy (old) and its Blog group (new). */
const MD_SIDEBAR_ARTICLES = /^-   Articles\n    \n(?:    -   \[[^\n]*\]\([^)\s]*\/(?:docs\/articles|blog)\/[^)\s]*\)\n)+/m
const MD_SIDEBAR_BLOG = /^-   Blog\n    \n    -   \[[^\n]*\]\(https?:\/\/[a-z0-9.-]+\/blog\)\n/m

/** A Markdown copy's Articles section (`## Articles` to the next heading of its level), or null. */
function mdSection(text) {
  const m = /^(#+) Articles\n/m.exec(text)
  if (!m) return null
  const rest = text.slice(m.index + m[0].length)
  const next = new RegExp(`^#{1,${m[1].length}} `, 'm').exec(rest)
  return { start: m.index, end: m.index + m[0].length + (next ? next.index : rest.length) }
}

/**
 * `blog-restored` on a Markdown copy or a text file: the old text with articles' addresses as the
 * Blog's and llms.txt's Articles entry as the Blog's, and both without the docs sidebar's group and
 * the docs index's Articles section (the new one must link the Blog). Null when nothing applied.
 */
export function blogTexts(oldText, newText, blog) {
  let o = articleToBlog(oldText)
  for (const [from, to] of blog.llms) o = o.split(from).join(to)
  let n = newText
  if (MD_SIDEBAR_ARTICLES.test(o) && MD_SIDEBAR_BLOG.test(n)) {
    o = o.replace(MD_SIDEBAR_ARTICLES, '')
    n = n.replace(MD_SIDEBAR_BLOG, '')
  }
  const so = mdSection(o)
  const sn = mdSection(n)
  if (so && sn && /\]\(https?:\/\/[a-z0-9.-]+\/blog(?:\.md)?\)/.test(n.slice(sn.start, sn.end))) {
    o = o.slice(0, so.start) + o.slice(so.end)
    n = n.slice(0, sn.start) + n.slice(sn.end)
  }
  return o === oldText && n === newText ? null : [o, n]
}

/** A sitemap's `<url>` entries sorted by address, between its own first and last lines. */
function sortedSitemap(xml) {
  const entries = xml.match(/  <url>[\s\S]*?<\/url>\n/g) ?? []
  const loc = (e) => /<loc>([^<]*)<\/loc>/.exec(e)?.[1] ?? ''
  const first = xml.indexOf('  <url>')
  const head = first >= 0 ? xml.slice(0, first) : xml
  const tail = first >= 0 ? xml.slice(xml.lastIndexOf('</url>\n') + 7) : ''
  return { head, tail, entries: [...entries].sort((a, b) => loc(a).localeCompare(loc(b))), loc }
}

/**
 * `blog-restored` on sitemap.xml: the old one with articles' addresses as the Blog's, the new one
 * without the Blog's feed pages (which it only lists in addition), both with their entries sorted
 * by address.
 */
export function blogSitemaps(oldXml, newXml, blog) {
  const o = sortedSitemap(articleToBlog(oldXml))
  const n = sortedSitemap(newXml)
  const feed = n.entries.filter((e) => blog.feed.test(new URL(n.loc(e)).pathname))
  const join = (x, entries) => x.head + entries.join('') + x.tail
  return { old: join(o, o.entries), new: join(n, n.entries.filter((e) => !feed.includes(e))), feed: feed.length }
}

/** What `blog-restored` compares between an article's old page and its page on the Blog. */
export function postFacts(html) {
  const dom = new JSDOM(html)
  const doc = dom.window.document
  const text = (el) => normalize(el?.textContent ?? '')
  const notice = [...doc.querySelectorAll('article h2')].find((h) => text(h) === 'This content is no longer current')?.parentElement
  const facts = {
    title: text(doc.querySelector('title')),
    description: doc.querySelector('meta[name="description"]')?.getAttribute('content') ?? '',
    robots: doc.querySelector('meta[name="robots"]')?.getAttribute('content') ?? '',
    h1: [...doc.querySelectorAll('h1')].map(text),
    sections: [...doc.querySelectorAll('article section[id^="section-"]')].map(text),
    notice: notice ? text(notice) : null,
  }
  dom.window.close()
  return facts
}

/**
 * `blog-restored` in a page's DOM (pageFacts): on the old side the docs sidebar's Articles group and
 * the docs index's Articles section go; on the new side the docs sidebar's Blog group (one link to
 * the Blog), the docs index's short Articles section (it links the Blog) and the footer's Blog link
 * (where the old footer had none). Returns whether anything went.
 */
function blogDom(doc, side, blog) {
  let applied = false
  const groups = [...doc.querySelectorAll('nav[aria-label="Docs navigation"] li')].filter((li) => li.querySelector(':scope > p'))
  const group = (name) => groups.find((li) => normalize(li.querySelector(':scope > p').textContent) === name)
  if (side === 'old') {
    const articles = group('Articles')
    if (articles && [...articles.querySelectorAll('a')].every((a) => /\/docs\/articles\//.test(a.getAttribute('href') ?? ''))) { articles.remove(); applied = true }
    const section = doc.querySelector('main section#articles')
    if (section) { section.remove(); applied = true }
  } else {
    const blogGroup = group('Blog')
    const links = blogGroup ? [...blogGroup.querySelectorAll('a')] : []
    if (links.length === 1 && links[0].getAttribute('href') === blog.link) { blogGroup.remove(); applied = true }
    const section = doc.querySelector('main section#articles')
    if (section && section.querySelector(`a[href="${blog.link}"]`)) { section.remove(); applied = true }
    const footerLink = doc.querySelector(`footer a[href="${blog.link}"]`)
    if (footerLink && blog.footerAdded) { (footerLink.closest('li') ?? footerLink).remove(); applied = true }
  }
  return applied
}

/**
 * Compares two builds. Returns the number of pages compared and every difference, each
 * `{ file, kind, detail }`. `options.files`: every file is an address (see --files above);
 * `options.skip` / `options.mount`: a folder of the new build left out, or compared alone (above).
 */
export async function compareBuilds(oldDir, newDir, options = {}) {
  const differences = []
  const add = (file, kind, detail) => differences.push({ file, kind, detail })
  const keep = options.files ? (f) => !isBuiltCode(f) : isAddress
  const siteRoot = newDir
  if (options.mount) newDir = join(newDir, options.mount)
  const skipped = (f) => Boolean(options.skip) && f.startsWith(`${options.skip}/`)
  const oldFiles = (await files(oldDir)).filter(keep)
  const newFiles = (await files(newDir)).filter(keep).filter((f) => !skipped(f))
  const { missing, added } = setDifference(oldFiles, newFiles)
  /** How many pages (or files) each approved difference applied to, by id. */
  const approvedPages = Object.fromEntries(APPROVED_DIFFERENCES.map((d) => [d.id, 0]))
  const gone = APPROVED_DIFFERENCES.find((d) => d.gone && d.gone.mount === options.mount)
  const blogApproval = options.mount ? null : APPROVED_DIFFERENCES.find((d) => d.blog)
  const blog = blogApproval?.blog
  /** `blog-restored`: an article's old address and its address on the Blog. */
  const moved = []
  for (const file of missing) {
    if (gone?.gone.files.includes(file)) approvedPages[gone.id]++
    else if (blog && file.startsWith(blog.from) && added.includes(blog.to + file.slice(blog.from.length))) moved.push([file, blog.to + file.slice(blog.from.length)])
    else add(file, 'address', 'in the old build only')
  }
  for (const file of added) {
    if (moved.some(([, to]) => to === file)) continue
    const approval = APPROVED_DIFFERENCES.find((d) => d.added?.some((a) => (a instanceof RegExp ? a.test(file) : a === file)))
    if (approval) approvedPages[approval.id]++
    else if (blog?.added.some((a) => a.test(file))) approvedPages[blogApproval.id]++
    else add(file, 'address', 'in the new build only')
  }
  const both = oldFiles.filter((f) => newFiles.includes(f))

  const sitemapApproval = APPROVED_DIFFERENCES.find((d) => d.sitemap && d.sitemap.skip === options.skip)
  for (const file of both.filter((f) => f.endsWith('.md') || TEXT_FILES.test(f))) {
    let a = await readFile(join(oldDir, file))
    let b = await readFile(join(newDir, file))
    if (a.equals(b)) continue
    if (blog && file === 'sitemap.xml') {
      const sorted = blogSitemaps(a.toString('utf8'), b.toString('utf8'), blog)
      if (sorted.old !== a.toString('utf8') || sorted.new !== b.toString('utf8')) {
        approvedPages[blogApproval.id]++
        a = Buffer.from(sorted.old)
        b = Buffer.from(sorted.new)
        if (a.equals(b)) continue
      }
    } else if (blog) {
      const texts = blogTexts(a.toString('utf8'), b.toString('utf8'), blog)
      if (texts) {
        approvedPages[blogApproval.id]++
        if (texts[0] !== texts[1]) add(file, 'bytes', `with blog-restored applied: ${firstDifference(texts[0], texts[1])}`)
        continue
      }
    }
    if (file === 'sitemap.xml' || file.endsWith('/sitemap.xml')) {
      let expected = a.toString('utf8')
      let sectionApplied = false
      if (file === 'sitemap.xml' && sitemapApproval) {
        const section = await readFile(join(newDir, sitemapApproval.sitemap.skip, 'sitemap.xml'), 'utf8').catch(() => '')
        if (section) { expected = sitemapWithSection(expected, section); sectionApplied = true }
      }
      const actual = b.toString('utf8')
      if (expected === actual) {
        if (sectionApplied) approvedPages[sitemapApproval.id]++
        continue
      }
      const lastmodApproval = APPROVED_DIFFERENCES.find((d) => d.lastmod)
      const added = lastmodApproval ? lastmodAdded(expected, actual) : null
      if (added !== null) {
        if (sectionApplied) approvedPages[sitemapApproval.id]++
        approvedPages[lastmodApproval.id] += added
        continue
      }
      add(file, 'bytes', sectionApplied ? `not the old sitemap with ${sitemapApproval.sitemap.skip}/sitemap.xml taken in: ${firstDifference(expected, actual)}` : firstDifference(expected, actual))
      continue
    }
    add(file, 'bytes', firstDifference(a.toString('utf8'), b.toString('utf8')))
  }
  if (options.files) {
    for (const file of both.filter((f) => !f.endsWith('.md') && !TEXT_FILES.test(f) && !isRenderedPage(f))) {
      const a = sha256(await readFile(join(oldDir, file)))
      const b = sha256(await readFile(join(newDir, file)))
      if (a !== b) add(file, 'sha256', `old ${a}, new ${b}`)
    }
  }

  // `blog-restored`: each article against its page on the Blog.
  for (const [from, to] of moved) {
    const oldText = await readFile(join(oldDir, from), 'utf8')
    const newText = await readFile(join(newDir, to), 'utf8')
    if (from.endsWith('.md')) {
      const front = (t) => /^---\n([\s\S]*?)\n---\n/.exec(t)?.[1] ?? ''
      const field = (t, k) => new RegExp(`^${k}: (.*)$`, 'm').exec(front(t))?.[1]
      const canonical = field(oldText, 'canonical')
      const url = canonical ? JSON.stringify(`${new URL(JSON.parse(canonical)).origin}/${to.slice(0, -3)}`) : null
      if (!url || field(oldText, 'title') !== field(newText, 'title') || field(oldText, 'description') !== field(newText, 'description') || field(newText, 'canonical') !== url) add(to, 'moved', `not the Markdown copy of ${from} at its new address`)
      else approvedPages[blogApproval.id]++
      continue
    }
    if (!from.endsWith('.html')) { add(from, 'address', 'in the old build only'); continue }
    const a = postFacts(oldText)
    const b = postFacts(newText)
    // The robots directive of an indexable page (robots-index-follow) applies at the new address too.
    if (a.robots === '' && b.robots === ROBOTS_INDEX) { b.robots = ''; approvedPages['robots-index-follow']++ }
    let ok = true
    for (const key of Object.keys(a)) {
      if (same(a[key], b[key])) continue
      ok = false
      add(to, `moved ${key}`, `${from}: old ${JSON.stringify(a[key])}, new ${JSON.stringify(b[key])}`)
    }
    if (ok) approvedPages[blogApproval.id]++
  }

  let pages = 0
  const chrome = APPROVED_DIFFERENCES.find((d) => d.chrome && d.chrome.mount === options.mount)
  let sharedChrome = null
  if (chrome) {
    const reference = await readFile(join(siteRoot, chrome.chrome.reference), 'utf8')
    sharedChrome = [...new Set([...outsideMainLinks(reference), ...chrome.chrome.plus])].sort()
  }
  // The site's home page's JSON-LD: the entities other pages reference by @id.
  const siteNodes = normalizeJsonLd(pageGraphNodes(await readFile(join(siteRoot, 'index.html'), 'utf8').catch(() => '')))
  const headApprovals = APPROVED_DIFFERENCES.filter((d) => d.head)
  const breadcrumbApproval = APPROVED_DIFFERENCES.find((d) => d.breadcrumbs)
  for (const file of both.filter((f) => f.endsWith('.html'))) {
    if (excluded(file, 'page')) continue
    pages++
    const oldHtml = await readFile(join(oldDir, file), 'utf8')
    const newHtml = await readFile(join(newDir, file), 'utf8')
    const approved = approvedFor(oldHtml, newHtml)
    for (const id of new Set(approved.map((l) => l.id))) approvedPages[id]++
    let mainLinksOnly = false
    if (chrome) {
      const swap = (href) => approved.find((l) => l.old === href)?.new ?? href
      const oldChrome = [...new Set(outsideMainLinks(oldHtml).map(swap))].sort()
      if (same(oldChrome, [...chrome.chrome.old].sort()) && same(outsideMainLinks(newHtml), sharedChrome)) {
        mainLinksOnly = true
        approvedPages[chrome.id]++
      }
    }
    const oldHasTrail = /aria-label="Breadcrumb"/.test(oldHtml)
    const pageBlog = blog ? { ...blog, footerAdded: !/<footer[\s\S]*href="\/blog"/.test(oldHtml) } : null
    const a = pageFacts(oldHtml, approved, 'old', { mainLinksOnly, blog: pageBlog })
    const b = pageFacts(newHtml, approved, 'new', { mainLinksOnly, addedBreadcrumbs: Boolean(breadcrumbApproval) && !oldHasTrail, blog: pageBlog })
    if (b.breadcrumbsRead) approvedPages[breadcrumbApproval.id]++
    if (a.blogApplied || b.blogApplied) approvedPages[blogApproval.id]++
    for (const d of headApprovals) {
      const fix = HEAD_CHANGES[d.head](a, b, { canonical: a.canonical[0], siteNodes })
      if (!fix) continue
      Object.assign(b, fix)
      approvedPages[d.id]++
    }
    for (const key of Object.keys(a)) {
      if (same(a[key], b[key])) continue
      if (key === 'links') {
        const { missing: gone, added: extra } = setDifference(a.links, b.links)
        add(file, 'links', `only in the old page: ${JSON.stringify(gone)}; only in the new page: ${JSON.stringify(extra)}`)
      } else if (key === 'mainText') {
        add(file, key, a.mainText === null || b.mainText === null ? `<main> in old: ${a.mainText !== null}, in new: ${b.mainText !== null}` : firstDifference(a.mainText, b.mainText))
      } else {
        add(file, key, `old ${JSON.stringify(a[key])}, new ${JSON.stringify(b[key])}`)
      }
    }
  }
  return { pages, addresses: both.length, differences, files: Boolean(options.files), approvedPages }
}

/** The report as text: one line per difference, then a summary line. */
export function formatReport({ pages, addresses, differences, files = false, approvedPages = {} }) {
  const lines = differences.map((d) => `${d.file}: ${d.kind}: ${d.detail}`)
  const covers = (d) => [
    ...(d.links ?? []).map((l) => `${l.label} ${l.old} -> ${l.new}`),
    ...(d.chrome ? [`the links outside <main> (old chrome -> kition.ai's, from ${d.chrome.reference})`] : []),
    ...(d.gone ? [`${d.gone.files.join(' and ')} no longer published`] : []),
    ...(d.sitemap ? [`sitemap.xml takes in ${d.sitemap.skip}/sitemap.xml`] : []),
    ...(d.head ? [`the page's ${d.head} as ${d.id}`] : []),
    ...(d.breadcrumbs ? ['a visible breadcrumb trail equal to the BreadcrumbList'] : []),
    ...(d.lastmod ? ['<lastmod> in sitemap.xml (count: entries)'] : []),
    ...(d.added ? [`${d.added.map(String).join(' and ')} only in the new build`] : []),
    ...(d.blog ? [`${d.blog.from}<slug> moved to ${d.blog.to}<slug>, the Blog's feed pages added, links and the docs' Articles entries as the Blog's (count: pages and files)`] : []),
  ].join(', ')
  const approved = APPROVED_DIFFERENCES.map((d) => `${d.id}, ${d.approved}: ${covers(d)}, on ${approvedPages[d.id] ?? 0} pages`)
  lines.push(`[parity] ${addresses} addresses${files ? ' (every file but the built JavaScript and CSS)' : ''}, ${pages} pages compared; ${differences.length} differences; ${EXCLUSIONS.length} named exclusions (${EXCLUSIONS.map((e) => `${e.file} from ${e.from}`).join(', ')}); ${APPROVED_DIFFERENCES.length} owner-approved differences (${approved.join('; ')})`)
  return lines.join('\n')
}

async function main() {
  const args = process.argv.slice(2)
  const json = args.includes('--json')
  const value = (flag) => (args.includes(flag) ? args[args.indexOf(flag) + 1] : undefined)
  const skip = value('--skip')
  const mount = value('--mount')
  const [oldDir, newDir] = args.filter((a, i) => !a.startsWith('--') && args[i - 1] !== '--skip' && args[i - 1] !== '--mount')
  if (!oldDir || !newDir || (args.includes('--skip') && !skip) || (args.includes('--mount') && !mount)) {
    console.error('usage: parity.mjs <old-dist> <new-dist> [--files] [--json] [--skip <folder> | --mount <folder>]')
    process.exit(2)
  }
  const report = await compareBuilds(resolve(oldDir), resolve(newDir), { files: args.includes('--files'), skip, mount })
  console.log(json ? JSON.stringify(report, null, 2) : formatReport(report))
  if (report.differences.length) process.exitCode = 1
}

// Run as a script, also through the package's bin link.
if (process.argv[1] && realpathSync(resolve(process.argv[1])) === fileURLToPath(import.meta.url)) {
  main().catch((err) => {
    console.error(err)
    process.exit(1)
  })
}
