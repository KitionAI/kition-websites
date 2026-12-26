import type { KitGroup } from '../../kits/kits'

export interface DocGroup {
  slug: string
  label: string
  order: number
  /** A kit's guides: the create-menu group the kit is in (Office, Design, Media, Engineering). */
  section?: KitGroup
}

export interface DocFigure {
  diagram?: string // inline SVG diagram key, resolved via the diagram registry
  src?: string // raster asset under /public (real screenshots added later)
  alt: string
  caption?: string
}

export interface DocNote {
  kind?: 'info' | 'tip' | 'warn'
  body: string
}

export interface DocSection {
  heading?: string
  paragraphs?: string[]
  figure?: DocFigure
  bullets?: string[]
  steps?: string[]
  table?: { caption: string; headers: string[]; rows: string[][] }
  links?: Array<{ label: string; href: string }>
  note?: DocNote
  code?: { lang?: string; body: string }
}

export interface DocPage {
  path: string // full slug after /docs/, e.g. 'editor/markdown-basics' or 'install-kition'
  group: string // DocGroup.slug
  order: number // order within the group
  title: string
  summary: string
  status: 'published' | 'archived' | 'stub'
  body: DocSection[] // [] for stubs
  related?: string[] // other DocPage.path values
  updatedAt?: string
  publishedAt?: string
  owner?: string
  verifiedAt?: string
  verifiedAgainst?: string
  sourceRefs?: readonly string[]
}
