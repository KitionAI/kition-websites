import { Link, Navigate, useParams } from '@kition-websites/ui/routed/router'
import { useLocale, SITE_URL } from '@kition-websites/ui/routed/i18n'
import {
  getRoutableDocPage,
  canonicalDocPath,
  getDocGroup,
  relatedDocPages,
  docPagesByGroup,
  docTocFromBody,
} from '@kition-websites/content/docs/guides'
import type { DocSection, DocNote } from '@kition-websites/content/docs/guides'
import { DocsLayout } from '@kition-websites/ui/components/docs/DocsLayout'
import { DocsSidebar } from '../../marketing/DocsSidebar'
import { DocFigure } from '../../marketing/DocFigure'
import { ContentBlocks } from '../../marketing/ContentBlocks'
import { Inline, inlineText } from '@kition-websites/ui/components/Inline'
import { ClosingCta } from '../../marketing/ClosingCta'
import { Seo, articleJsonLd, breadcrumbJsonLd } from '@kition-websites/ui/routed/seo'
import NotFound from '@kition-websites/ui/routed/NotFound'

const NOTE_STYLES: Record<
  NonNullable<DocNote['kind']>,
  { wrap: string; icon: string; label: string }
> = {
  info: {
    wrap: 'border-sky-400/40 bg-sky-400/[0.07]',
    icon: 'M12 9h.01M11 12h1v4h1',
    label: 'Note',
  },
  tip: {
    wrap: 'border-primary/50 bg-primary/[0.08]',
    icon: 'M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.5.4.8.9.9 1.6h5.2c.1-.7.4-1.2.9-1.6A6 6 0 0 0 12 3Z',
    label: 'Tip',
  },
  warn: {
    wrap: 'border-amber-400/40 bg-amber-400/[0.08]',
    icon: 'M12 9v4M12 17h.01M10.3 4.3 2.7 18a1.5 1.5 0 0 0 1.3 2.2h16a1.5 1.5 0 0 0 1.3-2.2L13.7 4.3a1.5 1.5 0 0 0-2.6 0Z',
    label: 'Heads up',
  },
}

function renderNote(note: DocNote) {
  const style = NOTE_STYLES[note.kind ?? 'info']
  return (
    <div className={`mt-6 flex gap-3 rounded-2xl border px-5 py-4 ${style.wrap}`}>
      <svg
        viewBox="0 0 24 24"
        className="mt-0.5 h-5 w-5 shrink-0 text-white/70"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.6}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d={style.icon} />
      </svg>
      <div className="min-w-0">
        <p className="text-sm font-semibold text-ink">{style.label}</p>
        <p className="mt-1 text-sm leading-relaxed text-white/75">{<Inline text={note.body} />}</p>
      </div>
    </div>
  )
}

function renderSection(section: DocSection, idx: number) {
  return (
    <div key={idx} id={`section-${idx}`} className={idx > 0 ? 'mt-14 scroll-mt-24' : 'scroll-mt-24'}>
      {section.heading && (
        <h2 className="flex items-center gap-3 text-h3 text-ink">
          <span aria-hidden="true" className="h-5 w-1 shrink-0 rounded-full bg-primary/70" />
          <Inline text={section.heading} links={false} />
        </h2>
      )}
      {section.paragraphs?.map((p, i) => (
        <p key={i} className="mt-4 text-base leading-relaxed text-white/70"><Inline text={p} /></p>
      ))}
      {section.figure && <DocFigure figure={section.figure} />}
      <ContentBlocks section={section} />
      {section.bullets && section.bullets.length > 0 && (
        <ul className="mt-5 space-y-3">
          {section.bullets.map((b, i) => (
            <li key={i} className="flex gap-3 text-base leading-relaxed text-white/70">
              <span className="mt-2 inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
              <span><Inline text={b} /></span>
            </li>
          ))}
        </ul>
      )}
      {section.note && renderNote(section.note)}
      {section.code && (
        <div className="mt-5 overflow-hidden rounded-2xl border border-hairline bg-navy">
          <div className="flex items-center gap-1.5 border-b border-white/10 px-4 py-2.5">
            <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
            <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
            <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
            {section.code.lang && (
              <span className="ml-auto font-mono text-xs uppercase tracking-wide text-white/40">
                {section.code.lang}
              </span>
            )}
          </div>
          <pre className="overflow-x-auto p-6 text-sm leading-relaxed text-white">
            <code>{section.code.body}</code>
          </pre>
        </div>
      )}
    </div>
  )
}

export default function DocPageRoute() {
  const params = useParams()
  const { t, path } = useLocale()
  const docPath = (params['*'] ?? '').replace(/\/+$/, '')
  const canonicalPath = canonicalDocPath(docPath)
  if (canonicalPath !== docPath) {
    return <Navigate to={path(`/docs/${canonicalPath}`)} replace />
  }
  const page = getRoutableDocPage(docPath)
  if (!page) return <NotFound />

  const group = getDocGroup(page.group)
  const url = SITE_URL + path(`/docs/${page.path}`)

  if (page.status === 'archived') {
    return (
      <>
        <Seo
          title={`${page.title} — Under review`}
          canonical={`/docs/${page.path}`}
          description="This documentation page is being reverified against the current Kition release."
          ogType="article"
          noindex
          jsonLd={breadcrumbJsonLd([
            { name: t.meta.siteName, url: SITE_URL + path('/') },
            { name: t.pageLabels.docs, url: SITE_URL + path('/docs') },
            { name: page.title, url },
          ])}
        />

        <DocsLayout sidebar={<DocsSidebar />}>
          <article className="max-w-prose">
            <header className="border-b border-hairline pb-8">
              <p className="text-xs font-semibold uppercase tracking-wider text-primary">
                Documentation under review
              </p>
              <h1 className="mt-3 text-h1 text-ink">{page.title}</h1>
            </header>

            <div className="mt-10 rounded-2xl border border-amber-400/40 bg-amber-400/[0.08] p-6">
              <h2 className="text-h4 text-ink">The previous instructions have been withdrawn</h2>
              <p className="mt-3 text-base leading-relaxed text-white/70">
                This page contained details that have not yet been verified against the current Kition release. The old body is intentionally hidden while the feature is retested and rewritten.
              </p>
              <Link
                to={path('/docs')}
                className="mt-5 inline-flex text-sm font-medium text-primary hover:underline"
              >
                Browse verified documentation →
              </Link>
            </div>
          </article>
        </DocsLayout>
      </>
    )
  }

  const toc = docTocFromBody(page.body)
  const sourceLinks = (page.sourceRefs ?? []).flatMap((ref) => {
    if (ref.startsWith('https://')) return [{ label: 'Source reference', href: ref }]
    // Only the desktop app repository is public; kit-repository sources are cited, not linked.
    const match = ref.match(/^KitionAI\/kition@(v[\d.]+|[0-9a-f]{7,40}):(.+)$/)
    return match ? [{ label: `kition@${match[1]}: ${match[2]}`, href: `https://github.com/KitionAI/kition/blob/${match[1]}/${match[2]}` }] : []
  })
  const related = relatedDocPages(page)
  const fallback =
    related.length === 0
      ? docPagesByGroup(page.group).filter((p) => p.path !== page.path).slice(0, 3)
      : []

  return (
    <>
      <Seo
        title={page.title}
        canonical={`/docs/${page.path}`}
        description={inlineText(page.summary)}
        ogType="article"
        jsonLd={[
          ...(page.updatedAt
            ? [articleJsonLd({
                title: page.title,
                description: inlineText(page.summary),
                url,
                datePublished: page.publishedAt,
                dateModified: page.updatedAt,
                author: page.owner,
              })]
            : []),
          breadcrumbJsonLd([
            { name: t.meta.siteName, url: SITE_URL + path('/') },
            { name: t.pageLabels.docs, url: SITE_URL + path('/docs') },
            { name: page.title, url },
          ]),
        ]}
      />

      <DocsLayout sidebar={<DocsSidebar activePath={page.path} />} toc={toc}>
        <nav aria-label="Breadcrumb" className="text-sm text-white/60">
          <Link to={path('/docs')} className="hover:text-primary">
            Docs
          </Link>
          {group && (
            <>
              <span className="mx-2 text-white/45">/</span>
              <span className="text-white/60">{group.label}</span>
            </>
          )}
          <span className="mx-2 text-white/45">/</span>
          <span className="text-ink">{page.title}</span>
        </nav>

        <article className="mt-6 max-w-prose">
          <header>
            {group && (
              <p className="inline-flex items-center gap-2 text-sm font-medium text-primary">
                <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-primary" />
                {group.label}
              </p>
            )}
            <h1 className="mt-3 text-h1 text-ink">{page.title}</h1>
            <p className="mt-4 text-lg leading-relaxed text-white/70"><Inline text={page.summary} /></p>
            {page.updatedAt && (
              <p className="mt-4 text-xs uppercase tracking-wide text-white/40">
                Updated <time dateTime={page.updatedAt}>{page.updatedAt}</time>
              </p>
            )}
            {page.owner && <p className="mt-2 text-sm text-body">By {page.owner}</p>}
            {page.verifiedAt && page.verifiedAgainst && (
              <p className="mt-2 text-xs leading-relaxed text-white/45">
                Verified against {page.verifiedAgainst} on {page.verifiedAt}
              </p>
            )}
            <div className="mt-6 h-px w-full bg-gradient-to-r from-primary/40 via-hairline to-transparent" />
          </header>

          <div className="mt-10">{page.body.map((s, i) => renderSection(s, i))}</div>
          {sourceLinks.length > 0 && !page.body.some((section) => section.heading === 'Version and sources') && <section className="mt-10">
            <h2 className="text-h4 text-ink">Implementation sources</h2>
            <ContentBlocks section={{ links: sourceLinks }} />
          </section>}

          {(related.length > 0 || fallback.length > 0) && (
            <section className="mt-16 border-t border-hairline pt-10">
              <h2 className="text-h4 text-ink">
                {related.length > 0
                  ? 'Related pages'
                  : 'More in this section'}
              </h2>
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                {(related.length > 0 ? related : fallback).map((p) => (
                  <Link
                    key={p.path}
                    to={path(`/docs/${p.path}`)}
                    className="group block rounded-2xl border border-hairline bg-canvas p-5 transition hover:-translate-y-0.5 hover:border-primary hover:shadow-card"
                  >
                    <h3 className="text-h5 text-ink group-hover:text-primary">{p.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-white/70"><Inline text={p.summary} links={false} /></p>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </article>
      </DocsLayout>

      <ClosingCta />
    </>
  )
}
