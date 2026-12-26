import type { DocFigure } from '../guides/types'

export type CategorySlug =
  | 'getting-started'
  | 'ai-agent'
  | 'data-tables'
  | 'markdown'
  | 'models'
  | 'creators'
  | 'developers'
  | 'researchers'
  | 'teams'
  | 'compare'
  | 'advanced'

export type BlogPostStatus = 'draft' | 'published' | 'archived'

export interface BlogCategory {
  slug: CategorySlug
  label: string
  description: string
  tint: string
}

export interface BlogSection {
  heading?: string
  paragraphs?: string[]
  /** A diagram or picture, after the paragraphs, as in the guides. */
  figure?: DocFigure
  bullets?: string[]
  code?: { lang?: string; body: string }
}

export interface BlogPost {
  slug: string
  category: CategorySlug
  /** ISO date (YYYY-MM-DD) */
  date: string
  /** Explicit editorial state. Dates never promote a draft or archive. */
  status: BlogPostStatus
  /** ISO date of the latest substantive editorial update. */
  updated?: string
  /** Legacy editorial estimate; the UI derives reading time from the body. */
  readingTime: number
  author: string
  title: string
  excerpt: string
  body: BlogSection[]
  /** Opt in only after a substantive editorial and search-quality review. */
  searchIndexable?: boolean
  /** Optional list of related slugs. */
  related?: string[]
  /** Optional tags. */
  tags?: string[]
}

export interface PostListEntry {
  slug: string
  title: string
  excerpt: string
  date: string
  updated?: string
  readingTime: number
  author: string
  category: CategorySlug
}
