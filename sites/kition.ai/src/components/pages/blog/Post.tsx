import type { ReactNode } from 'react'
import { Link, Navigate, useParams } from '@kition-websites/ui/routed/router'
import ReactMarkdown, { type Components } from 'react-markdown'
import { useLocale, SITE_URL } from '@kition-websites/ui/routed/i18n'
import {
  getPost,
  canonicalPostSlug,
  getCategory,
  relatedPosts,
  isSearchIndexablePost,
  postReadingMinutes,
  archiveDecisionFor,
} from '@kition-websites/content/docs/articles'
import type { BlogPost as Post, BlogSection } from '@kition-websites/content/docs/articles'
import { prerenderableDocPages } from '@kition-websites/content/docs/guides'
import { BLOG } from '@kition-websites/content/pages/blog'
import { Container } from '@kition-websites/ui/components/Container'
import { Breadcrumbs } from '@kition-websites/ui/components/Breadcrumbs'
import { NewsletterForm } from '@kition-websites/ui/islands/NewsletterForm'
import { Seo, blogPostingJsonLd, breadcrumbJsonLd } from '@kition-websites/ui/routed/seo'
import NotFound from '@kition-websites/ui/routed/NotFound'
import { DocFigure } from '../../marketing/DocFigure'
import { blogPostCard } from '../../../lib/og-cards'
import { BLOG_PATH, blogPostPath, blogTypePath, blogTypes, docsLinks, feedPosts, showDate, updatedDate } from '../../../lib/blog'

const markdownComponents: Components = {
  p: ({ children }) => (
    <p className="mt-4 text-base leading-relaxed text-white/70">{children}</p>
  ),
  a: ({ href = '', children }) => href.startsWith('/') ? (
    <Link to={href} className="font-medium text-primary underline underline-offset-4">
      {children}
    </Link>
  ) : (
    <a
      href={href}
      className="font-medium text-primary underline underline-offset-4"
      target="_blank"
      rel="noreferrer"
    >
      {children}
    </a>
  ),
  code: ({ children }) => (
    <code className="rounded bg-surface-soft px-1.5 py-0.5 font-mono text-[0.9em] text-ink">
      {children}
    </code>
  ),
  strong: ({ children }) => <strong className="font-semibold text-ink">{children}</strong>,
}

const inlineMarkdownComponents: Components = {
  ...markdownComponents,
  p: ({ children }) => <span>{children}</span>,
}

function renderSection(section: BlogSection, idx: number) {
  return (
    <div key={idx} className={idx > 0 ? 'mt-10' : ''}>
      {section.heading && (
        <h2 className="text-h4 text-ink">{section.heading}</h2>
      )}
      {section.paragraphs?.map((p, i) => (
        <ReactMarkdown key={i} components={markdownComponents}>{p}</ReactMarkdown>
      ))}
      {section.figure && <DocFigure figure={section.figure} />}
      {section.bullets && section.bullets.length > 0 && (
        <ul className="mt-5 space-y-3">
          {section.bullets.map((b, i) => (
            <li key={i} className="flex gap-3 text-base leading-relaxed text-white/70">
              <span className="mt-2 inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
              <span>
                <ReactMarkdown components={inlineMarkdownComponents}>{b}</ReactMarkdown>
              </span>
            </li>
          ))}
        </ul>
      )}
      {section.code && (
        <pre className="mt-5 overflow-x-auto rounded-2xl bg-navy p-6 text-sm leading-relaxed text-white">
          <code>{section.code.body}</code>
        </pre>
      )}
    </div>
  )
}

/** A post's card in a list of posts (related reading, the newer and older posts). */
function PostLink({ post, rel, label }: { post: Post; rel?: string; label?: string }) {
  const category = getCategory(post.category)
  return (
    <a
      href={blogPostPath(post.slug)}
      rel={rel}
      className="group block min-w-0 rounded-2xl border border-hairline bg-canvas p-5 transition hover:border-primary hover:shadow-sm"
    >
      <p className="text-xs font-medium uppercase tracking-wider text-primary">{label ?? category?.label}</p>
      <h3 className="mt-2 break-words text-h5 leading-snug text-ink group-hover:text-primary">{post.title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-white/70">{post.excerpt}</p>
    </a>
  )
}

/**
 * A Blog post (kition.ai/blog/<slug>). The newsletter form runs in the browser: the page file places
 * it in the `newsletter` slot (client:visible); rendered on its own (tests), the page renders it in
 * place. An archived article keeps its notice and points to the guide that replaced it (noindex).
 */
export default function BlogPost({ newsletter }: { newsletter?: ReactNode }) {
  const { slug } = useParams<{ slug: string }>()
  const { t } = useLocale()
  const canonicalSlug = slug ? canonicalPostSlug(slug) : undefined
  if (slug && canonicalSlug !== slug) {
    return <Navigate to={blogPostPath(canonicalSlug!)} replace />
  }
  const post = slug ? getPost(slug) : undefined
  if (!post) return <NotFound />

  const cat = getCategory(post.category)
  const url = SITE_URL + blogPostPath(post.slug)
  const crumbs = [
    { name: t.meta.siteName, url: SITE_URL + '/' },
    { name: BLOG.name, url: SITE_URL + BLOG_PATH },
    { name: post.title, url },
  ]
  const breadcrumb = breadcrumbJsonLd(crumbs)

  if (post.status === 'archived') {
    const decision = archiveDecisionFor(post.slug)
    const maintainedPath = decision?.replacementPath
    return (
      <>
        <Seo
          title={`${post.title} — Archived`}
          description="This article has been archived because it has not been verified against the current Kition release."
          ogType="article"
          noindex
          jsonLd={breadcrumb}
        />

        <Container className="py-12 md:py-16">
          <article className="mx-auto max-w-prose">
            <Breadcrumbs items={crumbs} origin={SITE_URL} />
            <header className="mt-6 border-b border-hairline pb-8">
              <p className="text-xs font-semibold uppercase tracking-wider text-primary">
                Archived article
              </p>
              <h1 className="mt-3 break-words text-h1 text-ink">{post.title}</h1>
            </header>

            <div className="mt-10 rounded-2xl border border-amber-400/40 bg-amber-400/[0.08] p-6">
              <h2 className="text-h4 text-ink">This content is no longer current</h2>
              <p className="mt-3 text-base leading-relaxed text-white/70">
                {decision?.reason ?? 'The previous article body has been withdrawn while the documentation is checked against the current Kition release.'}
              </p>
              <Link
                to={maintainedPath ?? '/docs'}
                className="mt-5 inline-flex text-sm font-medium text-primary hover:underline"
              >
                {maintainedPath ? 'Open the current guide →' : 'Browse current documentation →'}
              </Link>
            </div>

            <div className="mt-14 border-t border-hairline pt-8">
              <Link to={BLOG_PATH} className="inline-flex items-center text-sm font-medium text-primary hover:underline">
                ← All articles on the Blog
              </Link>
            </div>
          </article>
        </Container>
      </>
    )
  }

  const searchIndexable = isSearchIndexablePost(post)
  const updated = updatedDate(post)
  const related = relatedPosts(post)
  // The newer and the older post in the feed's order (lib/blog.ts feedPosts).
  const feed = feedPosts()
  const at = feed.findIndex((p) => p.slug === post.slug)
  const newer = at > 0 ? feed[at - 1] : undefined
  const older = at >= 0 && at < feed.length - 1 ? feed[at + 1] : undefined
  const typed = blogTypes().some((type) => type.slug === post.category)
  const docs = new Map(prerenderableDocPages().map((p) => [`/docs/${p.path}`, p.title]))
  const relatedDocs = docsLinks(post).filter((path) => docs.has(path))
  return (
    <>
      <Seo
        title={post.title}
        description={post.excerpt}
        ogType="article"
        ogCard={blogPostCard(post, getCategory(post.category)?.label, showDate(post.date))}
        article={{ publishedTime: post.date, modifiedTime: updated }}
        noindex={!searchIndexable}
        jsonLd={searchIndexable
          ? [
              blogPostingJsonLd({
                title: post.title,
                description: post.excerpt,
                url,
                datePublished: post.date,
                dateModified: updated,
                author: post.author,
                section: cat?.label,
              }),
              breadcrumb,
            ]
          : breadcrumb}
      />

      <Container className="py-12 md:py-16">
        <article className="mx-auto max-w-prose">
          <Breadcrumbs items={crumbs} origin={SITE_URL} />
          <header className="mt-6 border-b border-hairline pb-8">
            <p className="text-xs font-semibold uppercase tracking-wider text-primary">
              {BLOG.name}
              {cat && (
                <>
                  {' · '}
                  {typed ? <a href={blogTypePath(cat.slug)} className="hover:underline">{cat.label}</a> : cat.label}
                </>
              )}
            </p>
            <h1 className="mt-3 break-words text-h1 text-ink">{post.title}</h1>
            <p className="mt-4 text-lg leading-relaxed text-white/70">{post.excerpt}</p>
            <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-white/45">
              <span>{post.author}</span>
              <span aria-hidden="true">·</span>
              <span>Published <time dateTime={post.date}>{showDate(post.date)}</time></span>
              {updated && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>Updated <time dateTime={updated}>{showDate(updated)}</time></span>
                </>
              )}
              <span aria-hidden="true">·</span>
              <span>{postReadingMinutes(post)} min read</span>
            </div>
          </header>

          <div className="mt-10">
            {post.body.map((section, index) => (
              <section key={index} id={`section-${index}`} className="scroll-mt-24">
                {renderSection(section, index)}
              </section>
            ))}
          </div>

          {relatedDocs.length > 0 && (
            <section className="mt-14 border-t border-hairline pt-8" aria-labelledby="related-docs">
              <h2 id="related-docs" className="text-h4 text-ink">Related docs</h2>
              <ul className="mt-4 space-y-2">
                {relatedDocs.map((path) => (
                  <li key={path}>
                    <a href={path} className="text-sm font-medium text-primary hover:underline">{docs.get(path)}</a>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <div className="mt-10">
            {newsletter ?? <NewsletterForm placement="article-footer" anchor />}
          </div>

          {(newer || older) && (
            <nav aria-label="More articles" className="mt-14 grid gap-4 border-t border-hairline pt-10 sm:grid-cols-2">
              {newer && <PostLink post={newer} rel="prev" label="Newer article" />}
              {older && <PostLink post={older} rel="next" label="Older article" />}
            </nav>
          )}

          {related.length > 0 && (
            <section className="mt-14 border-t border-hairline pt-10">
              <h2 className="text-h3 text-ink">Related reading</h2>
              <div className="mt-6 grid gap-4">
                {related.map((relatedPost) => <PostLink key={relatedPost.slug} post={relatedPost} />)}
              </div>
            </section>
          )}

          <div className="mt-14 border-t border-hairline pt-8">
            <Link to={BLOG_PATH} className="inline-flex items-center text-sm font-medium text-primary hover:underline">
              ← All articles on the Blog
            </Link>
          </div>
        </article>
      </Container>
    </>
  )
}
