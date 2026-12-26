#!/usr/bin/env node
/**
 * Build agent-friendly Markdown alternatives for every indexable prerendered
 * marketing page. The Go server serves these files directly (`/pricing.md`)
 * and through `Accept: text/markdown` content negotiation (`/pricing`).
 */

import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { basename, dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { JSDOM } from 'jsdom'
import TurndownService from 'turndown'
import { INFRA_HTML, htmlIsNoindex, htmlToUrlPath, walk } from './generate-sitemap.mjs'
import { DIST as SITE_DIST, ORIGIN, SITE, sectionOf } from './site.mjs'
import { docMarkdown, loadDevCommands, loadDevDocs, referenceMarkdown } from './dev-content.mjs'

const DIST = SITE_DIST

function absoluteUrl(value, base) {
  if (!value || value.startsWith('#') || value.startsWith('mailto:')) return value
  try {
    return new URL(value, base).href
  } catch {
    return value
  }
}

/**
 * A page's title, description and canonical URL, from its head. Only the head is parsed: a
 * developer.kition.ai build reads it for every one of its 5,700 pages.
 */
export function htmlHead(html) {
  const end = html.search(/<\/head>/i)
  const dom = new JSDOM(end >= 0 ? `${html.slice(0, end)}</head></html>` : html)
  const doc = dom.window.document
  const head = {
    canonical: doc.querySelector('link[rel="canonical"]')?.getAttribute('href') || ORIGIN + '/',
    title: doc.querySelector('title')?.textContent?.trim() || 'Kition',
    description: doc.querySelector('meta[name="description"]')?.getAttribute('content')?.trim() || '',
  }
  dom.window.close()
  return head
}

const cellText = (text) => text.replace(/\s*\n+\s*/g, ' ').replace(/\|/g, '\\|').trim()

/** GFM tables (turndown has none built in): the first row is the header. */
function addTableRule(turndown) {
  turndown.addRule('table', {
    filter: 'table',
    replacement(_content, node) {
      // Turndown's own DOM in Node has no querySelectorAll: walk the children (not nested tables).
      const rows = []
      const walkRows = (el) => {
        for (const child of el.childNodes) {
          if (child.nodeName === 'TR') rows.push(child)
          else if (child.nodeName !== 'TABLE' && child.childNodes?.length) walkRows(child)
        }
      }
      walkRows(node)
      if (!rows.length) return ''
      const cells = rows.map((tr) => [...tr.childNodes].filter((c) => /^(TH|TD)$/.test(c.nodeName)).map((c) => cellText(turndown.turndown(c.innerHTML))))
      const width = Math.max(...cells.map((r) => r.length))
      const line = (r) => `| ${Array.from({ length: width }, (_, i) => r[i] ?? '').join(' | ')} |`
      const caption = [...node.childNodes].find((c) => c.nodeName === 'CAPTION')?.textContent?.trim()
      return `\n\n${caption ? `${caption}\n\n` : ''}${[line(cells[0]), line(Array(width).fill('---')), ...cells.slice(1).map(line)].join('\n')}\n\n`
    },
  })
}

export function htmlToMarkdown(html) {
  const dom = new JSDOM(html)
  const doc = dom.window.document
  const { canonical, title, description } = htmlHead(html)
  const content = doc.querySelector('main') || doc.body

  content
    .querySelectorAll(
      'script, style, noscript, template, svg, canvas, video, source, [aria-hidden="true"], .preview-motion, [data-preview-state], [data-md-skip]',
    )
    .forEach((node) => node.remove())

  content.querySelectorAll('a[href]').forEach((link) => {
    const href = link.getAttribute('href')
    if (href?.toLowerCase().startsWith('javascript:')) {
      link.removeAttribute('href')
      return
    }
    link.setAttribute('href', absoluteUrl(href, canonical))
  })
  content.querySelectorAll('img').forEach((img) => {
    if (!img.getAttribute('alt')?.trim()) {
      img.remove()
      return
    }
    const src = img.getAttribute('src')
    if (src) img.setAttribute('src', absoluteUrl(src, canonical))
  })

  const turndown = new TurndownService({
    bulletListMarker: '-',
    codeBlockStyle: 'fenced',
    emDelimiter: '*',
    headingStyle: 'atx',
  })
  turndown.remove(['button'])
  addTableRule(turndown)
  const body = turndown.turndown(content.innerHTML).replace(/\n{3,}/g, '\n\n').trim()

  return `---
title: ${JSON.stringify(title)}
description: ${JSON.stringify(description)}
canonical: ${JSON.stringify(canonical)}
---

> Canonical HTML: [${canonical}](${canonical})

${body}
`
}

/**
 * Where a page's Markdown copy goes: `<path>.md` beside its folder, `index.md` for the home page, and
 * `<section>/index.md` for a section's home page (kition.ai's /showcase: /showcase/index.md).
 */
export function markdownOutputPath(htmlPath, dist = DIST, site = SITE) {
  const urlPath = htmlToUrlPath(htmlPath, dist)
  if (urlPath === '/') return join(dist, 'index.md')
  if (sectionOf(urlPath, site) === urlPath) return join(dist, urlPath.slice(1), 'index.md')
  return join(dist, `${urlPath.slice(1)}.md`)
}

/**
 * developer.kition.ai's docs and command reference are written from their source (the synced Markdown
 * and the command snapshot, dev-content.mjs) rather than from the HTML, so code blocks, tables and
 * links stay as written. Returns null for every other page (turndown).
 */
export function devSourceMarkdown({ origin = ORIGIN, mdPaths = new Set(), docs = loadDevDocs(), commands = loadDevCommands() } = {}) {
  const docsByPath = new Map(docs.pages.map((p) => [p.href, p]))
  return (urlPath, head) => {
    const page = docsByPath.get(urlPath)
    if (page) return docMarkdown(page, { origin, mdPaths, head })
    return referenceMarkdown(urlPath, commands, { origin, head })
  }
}

export async function generateMarkdownPages({ dist = DIST, site = SITE, origin = ORIGIN } = {}) {
  const htmlPaths = await walk(dist)
  if (!htmlPaths.length) throw new Error(`[markdown] no html files found in ${dist}`)

  const indexable = []
  for (const htmlPath of htmlPaths) {
    if (INFRA_HTML.has(basename(htmlPath))) continue
    const urlPath = htmlToUrlPath(htmlPath, dist)
    // A section (kition.ai's showcase) has its pages as index.html; its other HTML files are
    // samples' documents beside their pages, not pages.
    if (sectionOf(urlPath, site) && basename(htmlPath) !== 'index.html') continue
    if (urlPath === '/app' || urlPath.startsWith('/app/')) continue

    if (htmlIsNoindex(await readFile(htmlPath, 'utf8'))) continue
    indexable.push({ htmlPath, urlPath })
  }

  const fromSource = site === 'dev' ? devSourceMarkdown({ origin, mdPaths: new Set(indexable.map((p) => p.urlPath)) }) : () => null
  const pages = []
  // Each page is read again here rather than kept from the pass above: a site of thousands of
  // pages would otherwise hold all of their HTML at once.
  for (const { htmlPath, urlPath } of indexable) {
    const html = await readFile(htmlPath, 'utf8')
    const source = fromSource(urlPath, htmlHead(html))
    const outputPath = markdownOutputPath(htmlPath, dist, site)
    await mkdir(dirname(outputPath), { recursive: true })
    await writeFile(outputPath, source ?? htmlToMarkdown(html), 'utf8')
    pages.push({ urlPath, outputPath, from: source ? 'source' : 'html' })
  }
  return pages
}

async function main() {
  const pages = await generateMarkdownPages()
  const fromSource = pages.filter((p) => p.from === 'source').length
  console.log(`[markdown] wrote ${pages.length} agent-friendly pages${fromSource ? ` (${fromSource} from source Markdown and data)` : ''}`)
}

const invokedPath = process.argv[1] ? resolve(process.argv[1]) : ''
if (invokedPath === fileURLToPath(import.meta.url)) {
  main().catch((err) => {
    console.error(err)
    process.exit(1)
  })
}
