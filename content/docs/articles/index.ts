import type { BlogPost, CategorySlug } from './types'
import { POSTS_GETTING_STARTED } from './posts-getting-started'
import { POSTS_AI_AGENT } from './posts-ai-agent'
import { POSTS_DATA_TABLES } from './posts-data-tables'
import { POSTS_MARKDOWN } from './posts-markdown'
import { POSTS_MODELS } from './posts-models'
import { POSTS_CREATORS } from './posts-creators'
import { POSTS_DEVELOPERS } from './posts-developers'
import { POSTS_RESEARCHERS } from './posts-researchers'
import { POSTS_TEAMS } from './posts-teams'
import { POSTS_COMPARE } from './posts-compare'
import { POSTS_ADVANCED } from './posts-advanced'
import { POSTS_SEO_TROUBLESHOOTING } from './posts-seo-troubleshooting'

export const BLOG_POSTS: BlogPost[] = [
  ...POSTS_GETTING_STARTED,
  ...POSTS_AI_AGENT,
  ...POSTS_DATA_TABLES,
  ...POSTS_MARKDOWN,
  ...POSTS_MODELS,
  ...POSTS_CREATORS,
  ...POSTS_DEVELOPERS,
  ...POSTS_RESEARCHERS,
  ...POSTS_TEAMS,
  ...POSTS_COMPARE,
  ...POSTS_ADVANCED,
  ...POSTS_SEO_TROUBLESHOOTING,
]

const POST_SLUG_ALIASES: Record<string, string> = {
  'china-models-deepseek-qwen-moonshot': 'common-models-deepseek-qwen-kimi',
  'open-kitable-template-in-kition': 'open-ktable-template-in-kition',
}

export function canonicalPostSlug(slug: string): string {
  return POST_SLUG_ALIASES[slug] ?? slug
}

function todayISO(now = new Date()): string {
  return now.toISOString().slice(0, 10)
}

export function isPublishedPost(post: BlogPost, today = todayISO()): boolean {
  return post.status === 'published' && post.date <= today
}

export function isArchivedPost(post: BlogPost, today = todayISO()): boolean {
  return post.status === 'archived' && post.date <= today
}

export function isPrerenderablePost(post: BlogPost, today = todayISO()): boolean {
  return isPublishedPost(post, today) || isArchivedPost(post, today)
}

export function isSearchIndexablePost(post: BlogPost, today = todayISO()): boolean {
  return isPublishedPost(post, today) && post.searchIndexable === true
}

export function publishedPosts(today = todayISO()): BlogPost[] {
  return BLOG_POSTS.filter((post) => isPublishedPost(post, today))
}

export function archivedPosts(today = todayISO()): BlogPost[] {
  return BLOG_POSTS.filter((post) => isArchivedPost(post, today))
}

// Archived URLs are prerendered as safe noindex tombstones so old links do not
// expose unverified article bodies.
export function prerenderablePosts(today = todayISO()): BlogPost[] {
  return BLOG_POSTS.filter((post) => isPrerenderablePost(post, today))
}

export function hasSearchIndexablePosts(today = todayISO()): boolean {
  return BLOG_POSTS.some((post) => isSearchIndexablePost(post, today))
}

export function searchIndexablePosts(today = todayISO()): BlogPost[] {
  return BLOG_POSTS
    .filter((post) => isSearchIndexablePost(post, today))
    .sort((a, b) => (a.date < b.date ? 1 : -1))
}

export function getPost(slug: string, today = todayISO()): BlogPost | undefined {
  const canonicalSlug = canonicalPostSlug(slug)
  return BLOG_POSTS.find((p) => p.slug === canonicalSlug && isPrerenderablePost(p, today))
}

export function postsByCategory(category: CategorySlug, today = todayISO()): BlogPost[] {
  return publishedPosts(today)
    .filter((p) => p.category === category)
    .sort((a, b) => (a.date < b.date ? 1 : -1))
}

export function recentPosts(n: number, today = todayISO()): BlogPost[] {
  return publishedPosts(today).sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, n)
}

export function relatedPosts(post: BlogPost, today = todayISO()): BlogPost[] {
  if (!post.related?.length) return []
  return post.related
    .map((slug) => {
      const canonicalSlug = canonicalPostSlug(slug)
      return BLOG_POSTS.find((candidate) =>
        candidate.slug === canonicalSlug && isPublishedPost(candidate, today),
      )
    })
    .filter((p): p is BlogPost => Boolean(p))
}

export function postWordCount(post: BlogPost): number {
  const text = post.body
    .flatMap((section) => [
      section.heading ?? '',
      ...(section.paragraphs ?? []),
      ...(section.bullets ?? []),
      section.code?.body ?? '',
    ])
    .join(' ')
    .trim()
  return text ? text.split(/\s+/).length : 0
}

export function postReadingMinutes(post: BlogPost): number {
  return Math.max(1, Math.ceil(postWordCount(post) / 200))
}

export function formatPostDate(date: string): string {
  const d = new Date(date)
  if (Number.isNaN(d.getTime())) return date
  return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
}

export { BLOG_CATEGORIES, getCategory } from './categories'
export {
  ARCHIVED_POST_DECISIONS,
  archiveDecisionFor,
} from './archive-decisions'
export type {
  ArchivedPostDecision,
  ArchivedPostDisposition,
} from './archive-decisions'
export type { BlogPost, BlogPostStatus, BlogCategory, BlogSection, CategorySlug } from './types'
