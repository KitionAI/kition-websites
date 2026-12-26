// kition.ai's Blog (/blog): which articles it lists and in what order, its addresses, its types and
// its pages. The articles are content/docs/articles; the feed, the type pages and /rss.xml all use
// feedPosts(), so they list the same articles in the same order.
import { BLOG_CATEGORIES, publishedPosts, type BlogPost, type CategorySlug } from '@kition-websites/content/docs/articles'

/** Cards per feed page. */
export const BLOG_PAGE_SIZE = 20
/** Items in /rss.xml. */
export const RSS_ITEMS = 50

/** Newest first: by publish date, then by last update, then by address. */
export const byNewest = (a: BlogPost, b: BlogPost) => b.date.localeCompare(a.date) || (b.updated ?? '').localeCompare(a.updated ?? '') || a.slug.localeCompare(b.slug)

/**
 * The articles the Blog lists: published by the day of the build and reviewed for search
 * (`searchIndexable`, so every card links an indexable page), newest first.
 */
export function feedPosts(today?: string): BlogPost[] {
  return publishedPosts(today).filter((p) => p.searchIndexable === true).sort(byNewest)
}

export const BLOG_PATH = '/blog'
export const blogPostPath = (slug: string) => `${BLOG_PATH}/${slug}`
export const blogTypePath = (type: string) => `${BLOG_PATH}/type/${type}`
/** A feed's page `n` (1 is the feed's own address). */
export const feedPagePath = (base: string, n: number) => (n === 1 ? base : `${base}/${n}`)

/** The update date of a post, where it is one (a date after its publish date). */
export const updatedDate = (post: BlogPost) => (post.updated && post.updated > post.date ? post.updated : undefined)

export interface BlogType {
  slug: CategorySlug
  label: string
  description: string
  posts: BlogPost[]
}

/** The types the Blog has a page for: the articles' categories that have a published article, in the categories' order. */
export function blogTypes(today?: string): BlogType[] {
  const posts = feedPosts(today)
  return BLOG_CATEGORIES.map((c) => ({ slug: c.slug, label: c.label, description: c.description, posts: posts.filter((p) => p.category === c.slug) })).filter((t) => t.posts.length > 0)
}

/** How many feed pages `count` articles make. */
export const feedPageCount = (count: number) => Math.max(1, Math.ceil(count / BLOG_PAGE_SIZE))

/** Every address of the Blog: its feed pages, its type pages and theirs, and each article (published and archived). */
export function blogPaths(posts: BlogPost[], prerenderable: BlogPost[], types: BlogType[]): string[] {
  const pages = (base: string, count: number) => Array.from({ length: feedPageCount(count) }, (_, i) => feedPagePath(base, i + 1))
  return [...pages(BLOG_PATH, posts.length), ...types.flatMap((t) => pages(blogTypePath(t.slug), t.posts.length)), ...prerenderable.map((p) => blogPostPath(p.slug))]
}

/** The internal docs pages an article's text links to, in order, each once. */
export function docsLinks(post: BlogPost): string[] {
  const text = post.body.flatMap((s) => [...(s.paragraphs ?? []), ...(s.bullets ?? [])]).join('\n')
  return [...new Set([...text.matchAll(/\]\((\/docs\/[^)\s#]+)/g)].map((m) => m[1]))]
}

/**
 * A date of the content (YYYY-MM-DD) as the page shows it ("Sep 2, 2026"): the day itself, in any
 * time zone the build runs in.
 */
export function showDate(date: string): string {
  const d = new Date(`${date}T00:00:00Z`)
  return Number.isNaN(d.getTime()) ? date : d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' })
}
