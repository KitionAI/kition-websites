// The Blog's RSS feed (/rss.xml): its latest RSS_ITEMS articles, in the feed's order (lib/blog.ts
// feedPosts), each linked by its canonical address and dated by its publish date.
import rss from '@astrojs/rss'
import type { APIRoute } from 'astro'
import { getCategory } from '@kition-websites/content/docs/articles'
import { BLOG } from '@kition-websites/content/pages/blog'
import { BLOG_PATH, RSS_ITEMS, blogPostPath, feedPosts } from '../lib/blog'

export const GET: APIRoute = (context) =>
  rss({
    title: BLOG.rssTitle,
    description: BLOG.description,
    site: new URL(BLOG_PATH, context.site).href,
    trailingSlash: false,
    items: feedPosts().slice(0, RSS_ITEMS).map((post) => ({
      title: post.title,
      description: post.excerpt,
      pubDate: new Date(`${post.date}T00:00:00Z`),
      link: new URL(blogPostPath(post.slug), context.site).href,
      categories: [getCategory(post.category)?.label].filter((c): c is string => Boolean(c)),
    })),
    customData: '<language>en</language>',
  })
