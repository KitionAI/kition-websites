import { Link, useParams } from '@kition-websites/ui/routed/router'
import { ContentBlocks } from '../../marketing/ContentBlocks'
import { useLocale, SITE_URL } from '@kition-websites/ui/routed/i18n'
import { COMPARES, getCompare, type Support } from '@kition-websites/content/pages/compares'
import { DOCS_VERIFIED_AGAINST } from '@kition-websites/content/docs/guides/guide'
import { PageHeader } from '../../marketing/PageHeader'
import { Section } from '../../marketing/Section'
import { ClosingCta } from '../../marketing/ClosingCta'
import { Seo, breadcrumbJsonLd } from '@kition-websites/ui/routed/seo'
import NotFound from '@kition-websites/ui/routed/NotFound'
import { downloadLinkLabel } from '@kition-websites/content/site/desktop-release'

const COMPARE_GUIDES: Record<string, Array<{ label: string; href: string }>> = {
  notion: [
    { label: 'Notion migration guide', href: '/blog/migrate-from-notion' },
    { label: 'Kition data tables', href: '/showcase/table/info' },
  ],
  obsidian: [
    { label: 'Open your first workspace', href: '/docs/open-workspace' },
    { label: 'Markdown documents', href: '/showcase/note/info' },
  ],
  cursor: [
    { label: 'Kition AI agent', href: '/features/ai-agent' },
    { label: 'Agent tool calls', href: '/docs/agent/agent-tool-calls' },
  ],
  logseq: [
    { label: 'What is Kition', href: '/blog/what-is-kition' },
    { label: 'Wikilinks', href: '/docs/editor/wikilinks-basics' },
  ],
  roam: [
    { label: 'What is Kition', href: '/blog/what-is-kition' },
    { label: 'Markdown basics', href: '/docs/editor/markdown-basics' },
  ],
  evernote: [
    { label: 'Connected workspace', href: '/features/connected-workspace' },
    { label: 'Open your first workspace', href: '/docs/open-workspace' },
  ],
  chatgpt: [
    { label: 'Kition AI agent', href: '/features/ai-agent' },
    { label: 'Bring your own model', href: '/features/byom' },
  ],
}

function supportLabel(s: Support, t: ReturnType<typeof useLocale>['t']) {
  if (s === 'yes') return { label: '✓ ' + t.common.yes, cls: 'text-brand-green' }
  if (s === 'no') return { label: '✗ ' + t.common.no, cls: 'text-error' }
  if (s === 'partial') return { label: '〜 ' + t.common.partial, cls: 'text-brand-orange' }
  return { label: s, cls: 'text-white/70' }
}

export default function CompareDetail() {
  const { slug } = useParams<{ slug: string }>()
  const { t, path } = useLocale()
  const entry = slug ? getCompare(slug) : undefined
  if (!entry) return <NotFound />

  const title = `Kition vs ${entry.competitor}`
  const related = COMPARES.filter((c) => c.slug !== entry.slug).slice(0, 3)
  const guides = COMPARE_GUIDES[entry.slug] ?? []

  return (
    <>
      <Seo
        title={title}
        description={entry.teaser}
        jsonLd={breadcrumbJsonLd([
          { name: t.meta.siteName, url: SITE_URL + path('/') },
          { name: t.pageLabels.compare, url: SITE_URL + path('/compare') },
          { name: title, url: SITE_URL + path(`/compare/${entry.slug}`) },
        ])}
      />

      <PageHeader tone="navy" eyebrow={t.pageLabels.compare} title={title} subtitle={entry.hero}>
        <Link to={path('/download')} className="btn-primary">
          {downloadLinkLabel(t.hero.ctaPrimary)}
        </Link>
        <Link
          to={path('/compare')}
          className="inline-flex items-center justify-center rounded-full border border-white/25 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-white/10"
        >
          ← All comparisons
        </Link>
      </PageHeader>

      <Section tone="canvas" padded="lg">
        <div className="mx-auto max-w-prose">
          <p className="text-h4 text-ink">
            In one paragraph
          </p>
          <p className="mt-4 text-base leading-relaxed text-white/70">{entry.summary}</p>
          <p className="mt-4 text-sm text-body">Reviewed by Kition: what this page says about Kition on <time dateTime={entry.kitionReviewedAt}>{entry.kitionReviewedAt}</time>, against {DOCS_VERIFIED_AGAINST}; what it says about {entry.competitor} on <time dateTime={entry.reviewedAt}>{entry.reviewedAt}</time>, from the official sources below. These are editorial task comparisons, not performance benchmarks.</p>
          <ContentBlocks section={{ links: entry.sources }} />
        </div>
      </Section>

      <Section tone="soft" padded="md">
        <h2 className="text-h3 text-ink">Compare the work you need to finish</h2>
        <div className="mt-8 overflow-hidden rounded-2xl border border-hairline bg-canvas">
          <table className="w-full text-sm">
            <caption className="p-4 text-left text-body">Task and evaluation scope for Kition and {entry.competitor}</caption>
            <thead className="bg-surface-soft text-left text-xs font-semibold uppercase tracking-wider text-white/45">
              <tr>
                <th className="px-5 py-3">Capability</th>
                <th className="px-5 py-3">Kition</th>
                <th className="px-5 py-3">{entry.competitor}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-hairline-soft">
              {entry.rows.map((r) => {
                const k = supportLabel(r.kition, t)
                const c = supportLabel(r.competitor, t)
                return (
                  <tr key={r.feature}>
                    <td className="px-5 py-3 text-ink">{r.feature}</td>
                    <td className={`px-5 py-3 font-medium ${k.cls}`}>{k.label}</td>
                    <td className={`px-5 py-3 font-medium ${c.cls}`}>{c.label}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </Section>

      <Section tone="canvas" padded="lg">
        <div className="grid gap-8 md:grid-cols-2">
          <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] p-7 backdrop-blur-sm">
            <span aria-hidden className="pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full bg-brand-teal opacity-20 blur-2xl" />
            <h3 className="flex items-center gap-2.5 text-h4 text-white">
              <span className="inline-block h-2.5 w-2.5 rounded-full bg-brand-teal" />
              When Kition fits
            </h3>
            <ul className="mt-5 space-y-3 text-white/70">
              {entry.pros.map((p) => (
                <li key={p} className="flex gap-2">
                  <span className="mt-2 inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-brand-green" />
                  <span>{p}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] p-7 backdrop-blur-sm">
            <span aria-hidden className="pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full bg-brand-orange opacity-20 blur-2xl" />
            <h3 className="flex items-center gap-2.5 text-h4 text-white">
              <span className="inline-block h-2.5 w-2.5 rounded-full bg-brand-orange" />
              {`When to consider ${entry.competitor}`}
            </h3>
            <ul className="mt-5 space-y-3 text-white/70">
              {entry.cons.map((c) => (
                <li key={c} className="flex gap-2">
                  <span className="mt-2 inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-brand-orange" />
                  <span>{c}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Section>

      <Section tone="soft" padded="md">
        <div className="mx-auto max-w-prose">
          <h2 className="text-h3 text-ink">Our recommendation</h2>
          <p className="mt-4 text-base leading-relaxed text-white/70">{entry.recommendation}</p>
          <h2 className="mt-8 text-h3 text-ink">Run a representative trial</h2>
          <p className="mt-4 text-base leading-relaxed text-body">{entry.evaluation}</p>
          <ContentBlocks section={{ steps: ['Choose one real task and define the output that counts as complete.', 'Record the release, account, and integrations used for each trial.', 'Complete the task, inspect the output, and make a revision.', 'Check export, handoff, data handling, and ongoing costs before deciding.'] }} />
          {guides.length > 0 && (
            <ul className="mt-6 space-y-3">
              {guides.map((guide) => (
                <li key={guide.href}>
                  <Link
                    to={path(guide.href)}
                    className="font-medium text-primary underline-offset-4 hover:underline"
                  >
                    {guide.label} →
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </Section>

      {related.length > 0 && (
        <Section tone="canvas" padded="lg">
          <h2 className="text-h3 text-ink">Other comparisons</h2>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {related.map((r) => (
              <Link
                key={r.slug}
                to={path(`/compare/${r.slug}`)}
                className="group block rounded-2xl border border-hairline bg-canvas p-6 transition hover:-translate-y-0.5 hover:border-primary hover:shadow-sm"
              >
                <h3 className="text-h5 text-ink">Kition vs {r.competitor}</h3>
                <p className="mt-2 text-sm text-white/70">{r.teaser}</p>
              </Link>
            ))}
          </div>
        </Section>
      )}

      <ClosingCta />
    </>
  )
}
