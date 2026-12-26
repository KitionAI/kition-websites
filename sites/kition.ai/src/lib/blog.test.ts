import { describe, expect, it } from 'vitest'
import { BLOG_CATEGORIES, prerenderablePosts, publishedPosts } from '@kition-websites/content/docs/articles'
import { BLOG_PAGE_SIZE, blogPaths, blogTypes, byNewest, docsLinks, feedPagePath, feedPageCount, feedPosts, showDate, updatedDate } from './blog'
import { marketingPaths } from './paths'

describe('the Blog', () => {
  it('no article has a purely numeric slug (it would be a feed page, /blog/2)', () => {
    for (const post of prerenderablePosts()) expect(post.slug, post.slug).not.toMatch(/^\d+$/)
    for (const category of BLOG_CATEGORIES) expect(category.slug).not.toMatch(/^\d+$/)
  })

  it('lists every published, reviewed article, newest first, and nothing else', () => {
    const feed = feedPosts()
    expect(feed.map((p) => p.slug).sort()).toEqual(publishedPosts().filter((p) => p.searchIndexable).map((p) => p.slug).sort())
    for (let i = 1; i < feed.length; i++) expect(byNewest(feed[i - 1], feed[i]), feed[i].slug).toBeLessThanOrEqual(0)
    for (const post of feed) expect(post.date, post.slug).toMatch(/^\d{4}-\d{2}-\d{2}$/)
  })

  it('orders by publish date, then by last update, then by address', () => {
    const post = (slug: string, date: string, updated?: string) => ({ slug, date, updated }) as Parameters<typeof byNewest>[0]
    const list = [post('b', '2026-09-02'), post('a', '2026-09-02'), post('c', '2026-09-02', '2026-11-06'), post('d', '2026-12-01')].sort(byNewest)
    expect(list.map((p) => p.slug)).toEqual(['d', 'c', 'a', 'b'])
  })

  it('has a type page for each category with a published article, and only those', () => {
    const types = blogTypes()
    expect(types.length).toBeGreaterThan(0)
    for (const type of types) expect(type.posts.every((p) => p.category === type.slug)).toBe(true)
    expect(types.flatMap((t) => t.posts).length).toBe(feedPosts().length)
  })

  it('pages: 20 cards each; page 1 is the feed, the others /<n>', () => {
    expect(BLOG_PAGE_SIZE).toBe(20)
    expect([feedPageCount(0), feedPageCount(20), feedPageCount(21), feedPageCount(93)]).toEqual([1, 1, 2, 5])
    expect([feedPagePath('/blog', 1), feedPagePath('/blog', 2), feedPagePath('/blog/type/data-tables', 3)]).toEqual(['/blog', '/blog/2', '/blog/type/data-tables/3'])
    const many = Array.from({ length: 41 }, (_, i) => ({ slug: `post-${i}` })) as ReturnType<typeof feedPosts>
    expect(blogPaths(many, [], []).slice(0, 3)).toEqual(['/blog', '/blog/2', '/blog/3'])
  })

  it('kition.ai builds the feed, the type pages and every article at /blog, none under /docs/articles', () => {
    const paths = new Set(marketingPaths('ai'))
    expect(paths.has('/blog')).toBe(true)
    for (const type of blogTypes()) expect(paths.has(`/blog/type/${type.slug}`), type.slug).toBe(true)
    for (const post of prerenderablePosts()) expect(paths.has(`/blog/${post.slug}`), post.slug).toBe(true)
    expect([...paths].some((p) => p.startsWith('/docs/articles'))).toBe(false)
  })

  it('shows the dates of the content as they are, in any time zone', () => {
    expect(showDate('2026-09-02')).toBe('Sep 2, 2026')
    expect(updatedDate({ date: '2026-09-02', updated: '2026-09-02' } as Parameters<typeof updatedDate>[0])).toBeUndefined()
    expect(updatedDate({ date: '2026-09-02', updated: '2026-11-06' } as Parameters<typeof updatedDate>[0])).toBe('2026-11-06')
  })

  it("finds the docs an article links to, each once", () => {
    const post = { body: [{ paragraphs: ['See [install](/docs/install-kition) and [it again](/docs/install-kition#x).'], bullets: ['[Tables](/docs/tables/field-types)', '[out](https://x.test/docs/no)'] }] } as Parameters<typeof docsLinks>[0]
    expect(docsLinks(post)).toEqual(['/docs/install-kition', '/docs/tables/field-types'])
  })
})
