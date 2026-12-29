import type { DocPage } from './types'
import { DOCS_START } from './pages-start'
import { DOCS_EDITOR } from './pages-editor'
import { DOCS_TABLES } from './pages-tables'
import { DOCS_AGENT } from './pages-agent'
import { DOCS_PROVIDERS } from './pages-providers'
import { DOCS_DESKTOP } from './pages-desktop'
import { DOCS_RECIPES } from './pages-recipes'
import { DOCS_REFERENCE } from './pages-reference'
import { DOCS_SCENARIOS } from './pages-scenarios'
import { DOCS_WHITEBOARDS } from './pages-whiteboards'
import { DOCS_KITS } from './pages-kits'
import { DOCS_KIT_OFFICE } from './pages-kit-office'
import { DOCS_KIT_DESIGN } from './pages-kit-design'
import { DOCS_KIT_MEDIA } from './pages-kit-media'
import { DOCS_KIT_NEXT } from './pages-kit-next'
import { DOCS_PROJECT_RECIPES } from './pages-project-recipes'
import { enhanceReference } from './reference-enhancements'

export const DOC_PAGES: DocPage[] = [
  ...DOCS_START,
  ...DOCS_SCENARIOS,
  ...DOCS_KITS,
  ...DOCS_KIT_OFFICE,
  ...DOCS_KIT_DESIGN,
  ...DOCS_KIT_MEDIA,
  ...DOCS_KIT_NEXT,
  ...DOCS_EDITOR,
  ...DOCS_TABLES,
  ...DOCS_AGENT,
  ...DOCS_PROVIDERS,
  ...DOCS_DESKTOP,
  ...DOCS_RECIPES,
  ...DOCS_REFERENCE,
  ...DOCS_WHITEBOARDS,
  ...DOCS_PROJECT_RECIPES,
].map(enhanceReference)

const DOC_PATH_ALIASES: Record<string, string> = {
  'providers/china-models-setup': 'providers/common-models-setup',
  'editor/export-pdf-docx': 'editor/export-document',
  'agent/browser-tool': 'agent/web-research',
  'editor/inline-translation': 'editor/markdown-basics',
  'email/sync-inbox': 'what-is-kition',
  'recipes/inbox-triage': 'what-is-kition',
  'create-first-vault': 'open-workspace',
  'backup-and-sync': 'back-up-a-workspace',
  'vault-not-syncing': 'open-workspace',
  'editor/command-palette': 'kits/command-palette',
  'agent/hooks-intro': 'agent/agent-permissions',
  'workflows/get-started': 'what-is-kition',
  'workflows/triggers': 'what-is-kition',
  'workflows/schedules': 'what-is-kition',
  'workflows/test-actions': 'what-is-kition',
  'workflows/run-history': 'what-is-kition',
  'email/connect-provider': 'what-is-kition',
  'email/send-from-workflow': 'what-is-kition',
  'email/troubleshooting': 'what-is-kition',
  // Vector and Layout left the sites on 2026-12-28; posters and pages are made in Design.
  'kits/vector/get-started': 'kits/design/get-started',
  'kits/vector/export': 'kits/design/export',
  'kits/vector/agent': 'kits/design/agent',
  'layout/get-started': 'kits/design/get-started',
  'layout/templates': 'kits/design/get-started',
  'layout/layers': 'kits/design/get-started',
  'layout/images-and-text': 'kits/design/get-started',
  'layout/export': 'kits/design/export',
  'layout/size-variants': 'kits/design/sizes',
  'layout/agent-review': 'kits/design/agent',
}

export function canonicalDocPath(path: string): string {
  return DOC_PATH_ALIASES[path] ?? path
}

export function getDocRecord(path: string): DocPage | undefined {
  const canonicalPath = canonicalDocPath(path)
  return DOC_PAGES.find((p) => p.path === canonicalPath)
}

export function getDocPage(path: string): DocPage | undefined {
  const page = getDocRecord(path)
  return page?.status === 'published' ? page : undefined
}

export function getRoutableDocPage(path: string): DocPage | undefined {
  const page = getDocRecord(path)
  return page?.status === 'published' || page?.status === 'archived' ? page : undefined
}

export function docPagesByGroup(group: string): DocPage[] {
  return publicDocPages().filter((p) => p.group === group).sort((a, b) => a.order - b.order)
}

export function publicDocPages(): DocPage[] {
  return DOC_PAGES.filter((p) => p.status === 'published')
}

export const publishedDocPages = publicDocPages

export function archivedDocPages(): DocPage[] {
  return DOC_PAGES.filter((p) => p.status === 'archived')
}

export function prerenderableDocPages(): DocPage[] {
  return DOC_PAGES.filter((p) => p.status === 'published' || p.status === 'archived')
}

export function relatedDocPages(page: DocPage): DocPage[] {
  if (!page.related?.length) return []
  return page.related
    .map((p) => getDocPage(p))
    .filter((d): d is DocPage => Boolean(d))
}

// TOC entries derived from section headings. IDs are index-based so anchors are
// stable regardless of heading text.
export function docTocFromBody(body: DocPage['body']): { id: string; label: string }[] {
  return body
    .map((s, i) => ({ id: `section-${i}`, label: s.heading ?? '' }))
    .filter((e) => e.label.length > 0)
}

export { DOC_GROUPS, getDocGroup, KIT_SECTIONS, kitSectionLabel } from './groups'
export type { DocGroup, DocPage, DocSection, DocFigure, DocNote } from './types'
