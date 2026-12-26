import { Link } from '@kition-websites/ui/routed/router'
import { useLocale, SITE_URL } from '@kition-websites/ui/routed/i18n'
import { COMPARES } from '@kition-websites/content/pages/compares'
import { KITS } from '@kition-websites/content/kits/kits'
import { PageHeader } from '../../marketing/PageHeader'
import { Section } from '../../marketing/Section'
import { ClosingCta } from '../../marketing/ClosingCta'
import { ContentBlocks } from '../../marketing/ContentBlocks'
import { Seo, breadcrumbJsonLd } from '@kition-websites/ui/routed/seo'

export default function CompareIndex() {
  const { t, path } = useLocale()

  return (
    <>
      <Seo
        title={'Compare — Kition vs other tools'}
        description={
          'Compare Kition against Notion, Obsidian, Cursor, Logseq, Roam, Evernote, ChatGPT, and Microsoft Whiteboard.'
        }
        jsonLd={breadcrumbJsonLd([
          { name: t.meta.siteName, url: SITE_URL + path('/') },
          { name: t.pageLabels.compare, url: SITE_URL + path('/compare') },
        ])}
      />

      <PageHeader
        tone="navy"
        eyebrow={t.pageLabels.compare}
        title={'Kition vs the rest'}
        subtitle={
          'We do not pretend Kition wins every match. Each comparison tries to be honest about when Kition fits and when it does not.'
        }
      />

      <Section tone="canvas" padded="lg">
        <div className="mb-10 max-w-3xl">
          <h2 className="text-h3 text-ink">Compare a complete task</h2>
          <p className="mt-4 text-body">Kition Desktop is a desktop workspace with {KITS.length} kits, editors for documents, tables, boards, slides, images, designs, video and CAD, and an AI agent that edits the same files. These comparisons help you evaluate the place where your work lives, the review controls you need, and the output you can hand off. Each page links official product sources and states its review date.</p>
          <ContentBlocks section={{ steps: ['Choose a representative project and define success.', 'Use the actual release, account, and integrations you would depend on.', 'Review the result and make a realistic revision.', 'Check export, costs, and data handling before changing your workflow.'] }} />
        </div>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {COMPARES.map((c) => (
            <Link
              key={c.slug}
              to={path(`/compare/${c.slug}`)}
              className="group block rounded-2xl border border-hairline bg-canvas p-7 transition hover:-translate-y-0.5 hover:border-primary hover:shadow-sm"
            >
              <p className="text-xs font-medium uppercase tracking-wider text-white/45">
                vs.
              </p>
              <h3 className="mt-2 text-h4 text-ink">
                Kition vs {c.competitor}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-white/70">{c.teaser}</p>
              <span className="mt-5 inline-block text-sm font-medium text-primary group-hover:underline">
                {t.common.readMore} →
              </span>
            </Link>
          ))}
        </div>
      </Section>

      <ClosingCta />
    </>
  )
}
