// The Markdown copy of a page (`/pricing` has `/pricing.md`), and whether a request asks for it
// (Go's acceptsMarkdown, markdownNameForURLPath and canonicalPathForMarkdown).

import { cleanPath } from './paths'

/**
 * Whether an Accept header asks for Markdown: a `text/markdown` item whose quality is above zero.
 * An item that does not parse, or whose q is not a number, is skipped.
 */
export function acceptsMarkdown(header: string | null): boolean {
  for (const item of (header ?? '').split(',')) {
    const [type, ...params] = item.split(';').map((p) => p.trim())
    if (!type || type.toLowerCase() !== 'text/markdown') continue
    let quality = 1
    let bad = false
    for (const param of params) {
      const eq = param.indexOf('=')
      if (eq < 0) {
        bad = true
        break
      }
      if (param.slice(0, eq).trim().toLowerCase() !== 'q') continue
      const raw = param.slice(eq + 1).trim()
      if (raw === '') continue
      if (!/^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$/.test(raw)) {
        bad = true
        break
      }
      quality = Number(raw)
    }
    if (bad) continue
    if (quality > 0) return true
  }
  return false
}

/** The Markdown copy's address of a page path: `/` is `/index.md`, a section's home its own. */
export function markdownPathFor(pagePath: string, sections: Record<string, string> = {}): string {
  const cleaned = cleanPath(pagePath)
  if (cleaned === '/' || cleaned === '.') return '/index.md'
  if (Object.hasOwn(sections, cleaned)) return sections[cleaned]
  return `${cleaned}.md`
}

/** The page a `.md` address is the copy of, or null when it is not a `.md` address. */
export function pageForMarkdown(mdPath: string, sections: Record<string, string> = {}): string | null {
  const cleaned = cleanPath(`/${mdPath.replace(/^\/+/, '')}`)
  if (!cleaned.toLowerCase().endsWith('.md')) return null
  for (const [page, md] of Object.entries(sections)) if (md === cleaned) return page
  const page = cleaned.slice(0, cleaned.lastIndexOf('.'))
  return page === '/index' ? '/' : page
}

/** The prerendered HTML file of a page path (`/` is `/index.html`, `/pricing` `/pricing/index.html`). */
export function pageFileFor(pagePath: string): string {
  const cleaned = cleanPath(pagePath)
  return cleaned === '/' || cleaned === '.' ? '/index.html' : `${cleaned}/index.html`
}
