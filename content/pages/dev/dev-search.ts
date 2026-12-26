import { claim, isShown } from '../../claims/claims'
import { DEV_DOCS, DEV_DOCS_REFERENCE, devDocHref, type DevDocPage } from '../../kits/dev-docs'
import { MACHINE_DOCS } from '../../kits/agent-setup'

/**
 * The ⌘K search on developer.kition.ai's docs (DocSearch): a small client-side index of the docs pages,
 * their headings, the way-in pages and the machine-readable files. Built at import from
 * `DEV_DOCS` and the static list below; no network.
 */
export type SearchKind = 'doc' | 'heading' | 'page' | 'reference' | 'file'

export interface SearchEntry {
  id: string
  kind: SearchKind
  title: string
  /** Where it is: the docs page a heading is on, "Way in", … */
  section: string
  href: string
  /** A line under the title (a page's description). */
  text: string
  /** Extra words that should find it. */
  keywords?: string
}

export const KIND_LABEL: Record<SearchKind, string> = {
  doc: 'Docs',
  heading: 'Section',
  page: 'Page',
  reference: 'Reference',
  file: 'For agents',
}

/** The site's own pages beside the docs (the way-in pages and the rest of the nav). */
export const DEV_SEARCH_PAGES: SearchEntry[] = [
  { id: 'page:/', kind: 'page', title: 'Kition SDK home', section: 'Site', href: '/', text: 'Real editors for docx, xlsx, pptx, PSD and more in your product.', keywords: 'start overview' },
  { id: 'page:/embed', kind: 'page', title: 'Embed: two ways', section: 'Way in', href: '/embed', text: 'In your page with @kition/sdk/embed (KitionEmbed.mount), or by link with @kition/sdk/embed/server (one signed iframe). Compared side by side.', keywords: 'comments document data documentData templates @kition/sdk/embed @kition/sdk/embed/server mount iframe link url storage identity editor compare in your page by link cdn webassembly wasm kit package static hosting origin headers' },
  { id: 'page:/viewer', kind: 'page', title: 'Kition Viewer', section: 'Way in', href: '/viewer', text: 'Preview attachments read-only, with no toolbar: the file name picks the kit, and your assistant reads the document but cannot change it.', keywords: 'viewer preview read-only readonly view mode attachment oa crm KitionViewer toolbar none watermark download print permissions agent port mock ai docx xlsx pptx pdf' },
  { id: 'page:/headless', kind: 'page', title: 'Headless', section: 'Way in', href: '/headless', text: 'Edit files with no UI: the kits’ engines from Node and native executables.', keywords: '@kition/sdk/script node script openHeadless server' },
  { id: 'page:/cli', kind: 'page', title: 'kition command line', section: 'Way in', href: '/cli', text: 'Pull kits from the kit index and run them on a workspace folder, as Docker pulls and runs images.', keywords: 'template cli command line kition @kition/cli npm install.sh install.ps1 docker pull run image registry store kit install upgrade remove info add pack offline agent add mcp serve gateway doctor media headless' },
  { id: 'page:/agents', kind: 'page', title: 'Agents', section: 'Way in', href: '/agents', text: 'Connect Claude Code, Cursor, Codex or any MCP client to the kits’ tools.', keywords: 'mcp kition mcp @kition/cli npm install agent add npx install.sh claude cursor codex ai agent tools khp unified drafts plugin skill' },
  { id: 'page:/skills', kind: 'page', title: 'Agent skills', section: 'Docs', href: '/skills', text: 'Every agent skill of the kits: the general skill, one per kit, draft review and the Office routers, each with its SKILL.md.', keywords: 'skill skills SKILL.md claude code plugin deepseek harness dsh-kits editing drafts office docx pptx xlsx' },
  { id: 'page:/url', kind: 'page', title: 'Embed by link', section: 'Way in', href: '/url', text: 'The second way to embed: run the embed server and frame one signed iframe link. Single-user.', keywords: '@kition/sdk/embed/server iframe link url embedding token signOpenToken callbacks' },
  { id: 'page:/kiv', kind: 'page', title: 'kiv, Git for kit files', section: 'Way in', href: '/kiv', text: 'Object-level diffs and merges of slide files, and a merge queue for agents. Not released yet.', keywords: 'git diff merge pptx worktree land' },
  { id: 'page:/collaboration', kind: 'page', title: 'Collaboration', section: 'Way in', href: '/collaboration', text: 'Real-time co-editing is part of Kition One; the sync protocol stays open.', keywords: 'co-editing realtime kition one room sync' },
  { id: 'page:/playground', kind: 'page', title: 'Playground', section: 'Try it', href: '/playground', text: 'Open the editors in your browser with your own file.', keywords: 'demo try live' },
  { id: 'page:/pricing', kind: 'page', title: 'Pricing', section: 'Site', href: '/pricing', text: 'The SDK is free, with no key; co-editing comes with Kition One.', keywords: 'price licence free cost' },
]

/** The machine-readable files, so "llms" or "skill" finds them. */
export const DEV_SEARCH_FILES: SearchEntry[] = MACHINE_DOCS.map((f) => ({
  id: `file:${f.path}`,
  kind: 'file' as const,
  title: f.label,
  section: 'For AI agents',
  href: f.path,
  text: f.text,
  keywords: 'ai agent llm machine readable markdown',
}))

/** Words a docs page should be found by beyond its title and description: where the editor comes from (claim D49). */
const HOSTING_WORDS = 'cdn webassembly wasm kit package static hosting origin headers'
export const DOC_KEYWORDS: Record<string, string> = {
  'quick-start': HOSTING_WORDS,
  embed: HOSTING_WORDS,
  url: 'cdn kit packages kitsUrl',
}

/** A docs page and each of its headings. */
export function docEntries(page: DevDocPage): SearchEntry[] {
  const href = devDocHref(page.slug)
  const keywords = [page.nav, DOC_KEYWORDS[page.slug]].filter(Boolean).join(' ')
  return [
    { id: `doc:${page.slug}`, kind: 'doc', title: page.title, section: page.nav, href, text: page.description, keywords },
    ...page.headings
      .filter((h) => h.depth <= 3)
      .map((h) => ({ id: `heading:${page.slug}#${h.id}`, kind: 'heading' as const, title: h.text, section: page.nav, href: devDocHref(page.slug, h.id), text: '' })),
  ]
}

/** The kit command reference pages (`/docs/kits`, `/docs/kits/<kit>`; DEV_DOCS_REFERENCE). */
export const DEV_SEARCH_REFERENCE: SearchEntry[] = DEV_DOCS_REFERENCE.map((l) => ({
  id: `reference:${l.href}`,
  kind: 'reference' as const,
  title: l.label,
  section: 'Reference',
  href: l.href,
  text: 'Every agent command of the kits in the reference, with its parameters and result',
  keywords: 'commands reference api schema params note',
}))

/** The whole index; `extra` adds entries (single commands, say). */
export function buildDevSearchIndex(docs: DevDocPage[] = DEV_DOCS, extra: SearchEntry[] = DEV_SEARCH_REFERENCE): SearchEntry[] {
  const pages = DEV_SEARCH_PAGES.filter((p) => p.href !== '/url' || isShown(claim('D5')))
  return [...docs.flatMap(docEntries), ...extra, ...pages, ...DEV_SEARCH_FILES]
}

const norm = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '')

/** Query words: lower case, split on spaces. */
export function terms(query: string): string[] {
  return norm(query).split(/\s+/).filter(Boolean)
}

const KIND_WEIGHT: Record<SearchKind, number> = { doc: 6, page: 5, reference: 4, file: 3, heading: 2 }

/** How well an entry matches every term (0: it does not). */
export function score(entry: SearchEntry, words: string[]): number {
  if (!words.length) return 0
  const title = norm(entry.title)
  const rest = norm(`${entry.section} ${entry.text} ${entry.keywords ?? ''} ${entry.href}`)
  let total = 0
  for (const w of words) {
    if (title.startsWith(w)) total += 30
    else if (new RegExp(`(^|[^a-z0-9])${w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`).test(title)) total += 20
    else if (title.includes(w)) total += 12
    else if (rest.includes(w)) total += 4
    else return 0
  }
  if (title === words.join(' ')) total += 40
  return total + KIND_WEIGHT[entry.kind]
}

/** The best matches for a query, best first; an empty query gives no results. */
export function searchDev(index: SearchEntry[], query: string, limit = 12): SearchEntry[] {
  const words = terms(query)
  if (!words.length) return []
  return index
    .map((entry, order) => ({ entry, order, s: score(entry, words) }))
    .filter((r) => r.s > 0)
    .sort((a, b) => b.s - a.s || a.order - b.order)
    .slice(0, limit)
    .map((r) => r.entry)
}

/** What the palette offers before anything is typed. */
export function suggestions(index: SearchEntry[]): SearchEntry[] {
  const want = ['doc:quick-start', 'page:/agents', 'doc:embed', 'doc:agent', 'doc:script', 'file:/llms-full.txt']
  return want.map((id) => index.find((e) => e.id === id)).filter((e): e is SearchEntry => Boolean(e))
}

/** Whether a result is a static file (served as is, not a route). */
export const isStaticFile = (href: string) => /\.(txt|md|jsonl|json)(#.*)?$/.test(href)
