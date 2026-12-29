import { Link } from '@kition-websites/ui/routed/router'
import { useLocale, SITE_URL } from '@kition-websites/ui/routed/i18n'
import { DOC_GROUPS, KIT_SECTIONS, docPagesByGroup, type DocGroup } from '@kition-websites/content/docs/guides'
import { DOCS_VERIFIED_AGAINST, DOCS_VERIFIED_AT } from '@kition-websites/content/docs/guides/guide'
import { BLOG } from '@kition-websites/content/pages/blog'
import { BLOG_PATH } from '../../../lib/blog'
import { DocsLayout } from '@kition-websites/ui/components/docs/DocsLayout'
import { DocsSidebar } from '../../marketing/DocsSidebar'
import { Inline } from '@kition-websites/ui/components/Inline'
import { ClosingCta } from '../../marketing/ClosingCta'
import { Seo, breadcrumbJsonLd } from '@kition-websites/ui/routed/seo'
import { Breadcrumbs } from '@kition-websites/ui/components/Breadcrumbs'

/** Where the kits' groups start and end in DOC_GROUPS: the groups before them and after them are sections of their own. */
const FIRST_KIT_GROUP = DOC_GROUPS.findIndex((g) => g.section)
const LAST_KIT_GROUP = DOC_GROUPS.findLastIndex((g) => g.section)

/** A group's cards: a section of its own (h2), or a kit's guides inside its create-menu group (h3). */
function GroupSection({ group, nested = false }: { group: DocGroup; nested?: boolean }) {
  const { path } = useLocale()
  const pages = docPagesByGroup(group.slug)
  if (pages.length === 0) return null
  const Heading = nested ? 'h3' : 'h2'
  const Title = nested ? 'h4' : 'h3'
  return (
    <section>
      <Heading className={nested ? 'text-h4 text-ink' : 'text-h3 text-ink'}>{group.label}</Heading>
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        {pages.map((p) => (
          <Link
            key={p.path}
            to={path(`/docs/${p.path}`)}
            className="group block rounded-2xl border border-hairline bg-canvas p-5 transition hover:-translate-y-0.5 hover:border-primary hover:shadow-card"
          >
            <Title className="text-h5 text-ink group-hover:text-primary">
              {p.title}
            </Title>
            <p className="mt-2 text-sm leading-relaxed text-white/70"><Inline text={p.summary} links={false} /></p>
          </Link>
        ))}
      </div>
    </section>
  )
}

export default function DocsIndex() {
  const { t, path } = useLocale()
  const crumbs = [
    { name: t.meta.siteName, url: SITE_URL + path('/') },
    { name: t.pageLabels.docs, url: SITE_URL + path('/docs') },
  ]

  return (
    <>
      <Seo
        title="Kition Docs — Kition Desktop, the 16 kits and the AI agent"
        description="Guides for Kition Desktop: the sixteen kits for documents, sheets, slides, PDFs, photos, posters, app screens, video, music, CAD and 3D, and the AI agent that edits them."
        jsonLd={breadcrumbJsonLd(crumbs)}
      />

      <DocsLayout sidebar={<DocsSidebar />}>
        <Breadcrumbs items={crumbs} origin={SITE_URL} className="mb-6" />
        <header className="mb-10">
          <p className="eyebrow-pill">{t.pageLabels.docs}</p>
          <h1 className="mt-4 text-h1 text-ink">Documentation</h1>
          <p className="mt-4 max-w-prose text-lg leading-relaxed text-white/70">
            Task-based guides to Kition Desktop: the sixteen kits, the AI agent that edits the same files, model providers, and where your data lives. Each guide states the version it was checked against.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link to={path('/docs/what-is-kition')} className="btn-primary">
              What is Kition
            </Link>
            <Link to={path('/docs/install-kition')} className="btn-secondary">
              Install
            </Link>
            <Link to={path('/docs/open-workspace')} className="btn-secondary">
              First workspace
            </Link>
          </div>
          <p className="mt-5 max-w-prose text-sm leading-relaxed text-body">Guides are checked against {DOCS_VERIFIED_AGAINST}, reviewed on <time dateTime={DOCS_VERIFIED_AT}>{DOCS_VERIFIED_AT}</time>, or against the later release a guide names. What changed since is in the <Link className="link-underline" to={path('/changelog')}>changelog</Link>. Start with a real file, follow the numbered steps, and check the result in the editor.</p>
        </header>

        <div className="space-y-12">
          {DOC_GROUPS.slice(0, FIRST_KIT_GROUP).map((g) => <GroupSection key={g.slug} group={g} />)}
          {/* The kits' guides, under Kition Desktop's create-menu groups and in its kit order. */}
          {KIT_SECTIONS.map((s) => {
            const groups = DOC_GROUPS.filter((g) => g.section === s.id && docPagesByGroup(g.slug).length > 0)
            if (groups.length === 0) return null
            return (
              <section key={s.id} className="space-y-8">
                <h2 className="text-h3 text-ink">{s.label}</h2>
                {groups.map((g) => <GroupSection key={g.slug} group={g} nested />)}
              </section>
            )
          })}
          {DOC_GROUPS.slice(LAST_KIT_GROUP + 1).map((g) => <GroupSection key={g.slug} group={g} />)}
          <section id="articles" className="scroll-mt-24">
            <h2 className="text-h3 text-ink">Articles</h2>
            <p className="mt-3 max-w-prose text-sm leading-relaxed text-white/60">
              {BLOG.docsEntry}{' '}
              <Link to={BLOG_PATH} className="font-medium text-primary underline underline-offset-4">{BLOG.name}</Link>.
            </p>
          </section>
        </div>
      </DocsLayout>

      <ClosingCta />
    </>
  )
}
