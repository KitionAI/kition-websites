import { useLocale, SITE_URL } from '@kition-websites/ui/routed/i18n'
import { ogImage } from '@kition-websites/seo/og'
import { getCategory, type BlogPost } from '@kition-websites/content/docs/articles'
import { BLOG, blogTypeDescription } from '@kition-websites/content/pages/blog'
import { Container } from '@kition-websites/ui/components/Container'
import { Breadcrumbs } from '@kition-websites/ui/components/Breadcrumbs'
import { Seo, breadcrumbJsonLd, collectionPageJsonLd } from '@kition-websites/ui/routed/seo'
import { BLOG_PATH, blogPostPath, blogTypePath, showDate, type BlogType } from '../../../lib/blog'

export interface FeedProps {
  /** The posts of this page, newest first. */
  posts: BlogPost[]
  /** This page's number and the last one. */
  current: number
  last: number
  /** This page's address and its neighbours' (none for the first and the last). */
  url: string
  prev?: string
  next?: string
  /** The type this feed lists (/blog/type/<type>), or none for the whole Blog. */
  type?: BlogType
  /** Every type with a page, for the type links. */
  types: BlogType[]
}

/**
 * A page of the Blog's feed (/blog, /blog/<n>) or of a type's (/blog/type/<type>, and its pages): a
 * card per post (its type, its date, its title as a link, its summary; never its text), newest first,
 * with links to the newer and older pages.
 */
export default function BlogFeed({ posts, current, last, url, prev, next, type, types }: FeedProps) {
  const { t } = useLocale()
  const base = type ? blogTypePath(type.slug) : BLOG_PATH
  const name = type ? `${type.label} — ${BLOG.name}` : BLOG.name
  const title = current > 1 ? `${name} — page ${current}` : name
  const description = (type ? blogTypeDescription(type.label, type.description) : BLOG.description) + (current > 1 ? ` Page ${current} of ${last}.` : '')
  const crumbs = [
    { name: t.meta.siteName, url: SITE_URL + '/' },
    { name: BLOG.name, url: SITE_URL + BLOG_PATH },
    ...(type ? [{ name: type.label, url: SITE_URL + base }] : []),
    ...(current > 1 ? [{ name: `Page ${current}`, url: SITE_URL + url }] : []),
  ]
  return (
    <>
      <Seo
        ogImage={ogImage('blog')}
        title={title}
        description={description}
        canonical={url}
        jsonLd={[
          collectionPageJsonLd({ name: title, url: SITE_URL + url, description, items: posts.map((p) => ({ name: p.title, url: SITE_URL + blogPostPath(p.slug) })) }),
          breadcrumbJsonLd(crumbs),
        ]}
      />
      <Container className="py-12 md:py-16">
        <div className="mx-auto max-w-3xl">
          <Breadcrumbs items={crumbs} origin={SITE_URL} />
          <header className="mt-6 border-b border-hairline pb-8">
            {type && <p className="text-xs font-semibold uppercase tracking-wider text-primary">{BLOG.name}</p>}
            <h1 className="mt-3 break-words text-h1 text-ink">
              {type ? type.label : BLOG.name}
              {current > 1 && <span className="text-white/45"> · page {current}</span>}
            </h1>
            <p className="mt-4 max-w-prose text-lg leading-relaxed text-white/70">{type ? type.description : BLOG.intro}</p>
            <nav aria-label="Blog types" className="mt-6">
              <ul className="flex flex-wrap gap-2 text-sm">
                {[{ label: 'All articles', href: BLOG_PATH, current: !type }, ...types.map((x) => ({ label: x.label, href: blogTypePath(x.slug), current: type?.slug === x.slug }))].map((link) => (
                  <li key={link.href}>
                    <a
                      href={link.href}
                      aria-current={link.current ? 'page' : undefined}
                      className={`inline-flex rounded-full border px-3 py-1 transition ${link.current ? 'border-primary text-ink' : 'border-hairline text-white/60 hover:border-primary hover:text-ink'}`}
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </header>

          <ol className="mt-10 space-y-6">
            {posts.map((post) => {
              const category = getCategory(post.category)
              const typed = types.some((x) => x.slug === post.category)
              return (
                <li key={post.slug}>
                  <article className="min-w-0 rounded-2xl border border-hairline bg-canvas p-6">
                    <p className="flex flex-wrap items-center gap-x-2 text-xs font-medium uppercase tracking-wider text-primary">
                      {category && (typed ? <a href={blogTypePath(category.slug)} className="hover:underline">{category.label}</a> : <span>{category.label}</span>)}
                      <span aria-hidden="true" className="text-white/30">·</span>
                      <time dateTime={post.date} className="text-white/50">{showDate(post.date)}</time>
                    </p>
                    <h2 className="mt-3 break-words text-h4 text-ink">
                      <a href={blogPostPath(post.slug)} className="hover:text-primary">{post.title}</a>
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed text-white/70">{post.excerpt}</p>
                  </article>
                </li>
              )
            })}
          </ol>

          {(prev || next) && (
            <nav aria-label="Feed pages" className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-hairline pt-6 text-sm">
              {prev ? <a href={prev} rel="prev" className="font-medium text-primary hover:underline">← Newer articles</a> : <span />}
              <span className="text-white/45">Page {current} of {last}</span>
              {next ? <a href={next} rel="next" className="font-medium text-primary hover:underline">Older articles →</a> : <span />}
            </nav>
          )}
        </div>
      </Container>
    </>
  )
}
