import { Link, Navigate, useParams } from '@kition-websites/ui/routed/router'
import { useLocale, SITE_URL } from '@kition-websites/ui/routed/i18n'
import { FEATURES, getFeature } from '@kition-websites/content/pages/features/features'
import { FEATURE_GUIDANCE } from '@kition-websites/content/pages/features/feature-guidance'
import { PageHeader } from '../../marketing/PageHeader'
import { Section } from '../../marketing/Section'
import { ClosingCta } from '../../marketing/ClosingCta'
import { ContentBlocks } from '../../marketing/ContentBlocks'
import { Inline } from '@kition-websites/ui/components/Inline'
import { GLASS_CARD, tintAccent, CardGlow, CardDot } from '../../marketing/GlassCard'
import { Seo, breadcrumbJsonLd } from '@kition-websites/ui/routed/seo'
import NotFound from '@kition-websites/ui/routed/NotFound'
import { downloadLinkLabel } from '@kition-websites/content/site/desktop-release'
import { useCaseKitPath, useCasePath, useCasesForKit } from '@kition-websites/content/pages/use-cases'
import { kitName } from '@kition-websites/content/kits/kits'

const FEATURE_GUIDES: Record<string, Array<{ label: string; href: string }>> = {
  'ai-agent': [
    { label: 'Agent basics', href: '/docs/agent/agent-basics' },
    { label: 'Tool calls and review', href: '/docs/agent/agent-tool-calls' },
    { label: 'Agent permissions', href: '/docs/agent/agent-permissions' },
  ],
  'connected-workspace': [
    { label: 'What is Kition', href: '/blog/what-is-kition' },
    { label: 'Web research', href: '/docs/agent/web-research' },
    { label: 'Link documents and tables', href: '/docs/tables/link-doc-and-table' },
  ],
  byom: [
    { label: 'Configure a provider', href: '/docs/configure-provider' },
    { label: 'Secure API keys', href: '/docs/secure-api-key' },
    { label: 'Custom provider setup', href: '/docs/providers/custom-provider-setup' },
  ],
  mcp: [
    { label: 'Connect MCP servers', href: '/docs/agent/mcp-setup' },
    { label: 'Agent tool calls', href: '/docs/agent/agent-tool-calls' },
    { label: 'Agent permissions', href: '/docs/agent/agent-permissions' },
  ],
  hooks: [
    { label: 'Agent approvals', href: '/docs/agent/agent-permissions' },
    { label: 'Agent tool calls', href: '/docs/agent/agent-tool-calls' },
    { label: 'Agent permissions', href: '/docs/agent/agent-permissions' },
  ],
}

/**
 * Feature pages that went: their old slug, to the page that covers it now. The embedded browser
 * was removed in Kition 0.2.0 (the agent researches the web with its web tools); Kition has no
 * subagent workflow (the page only said so).
 */
export const FEATURE_REDIRECTS: Record<string, string> = {
  'browser-agent': '/docs/agent/web-research',
  subagents: '/features/ai-agent',
  // A kit's features are on its showcase Info tab since 2026-12-10 (owner): the kit feature pages
  // and their earlier names go there.
  board: '/showcase/board/info',
  layout: '/showcase/layout/info',
  note: '/showcase/note/info',
  table: '/showcase/table/info',
  whiteboards: '/showcase/board/info',
  'data-tables': '/showcase/table/info',
  'document-editor': '/showcase/note/info',
  'layout-studio': '/showcase/layout/info',
}

export default function FeatureDetail() {
  const { slug } = useParams<{ slug: string }>()
  const { t, path } = useLocale()
  const feature = slug ? getFeature(slug) : undefined

  if (slug && FEATURE_REDIRECTS[slug]) return <Navigate to={path(FEATURE_REDIRECTS[slug])} replace />
  if (!feature) return <NotFound />
  const copy = feature.copy
  const related = FEATURES.filter((f) => f.slug !== feature.slug).slice(0, 3)
  const guides = FEATURE_GUIDES[feature.slug] ?? []
  const useCases = feature.kit ? useCasesForKit(feature.kit) : []

  return (
    <>
      <Seo
        title={copy.title}
        description={copy.tagline}
        jsonLd={breadcrumbJsonLd([
          { name: t.meta.siteName, url: SITE_URL + path('/') },
          { name: t.pageLabels.features, url: SITE_URL + path('/features') },
          { name: copy.title, url: SITE_URL + path(`/features/${feature.slug}`) },
        ])}
      />

      <PageHeader
        tone="navy"
        eyebrow={t.pageLabels.features}
        title={copy.title}
        subtitle={copy.heroDescription}
      >
        <Link to={path('/download')} className="btn-primary">
          {downloadLinkLabel(t.hero.ctaPrimary)}
        </Link>
        <Link
          to={path('/features')}
          className="inline-flex items-center justify-center rounded-full border border-white/25 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-white/10"
        >
          ← {t.common.backToFeatures}
        </Link>
      </PageHeader>

      <Section tone="canvas" padded="lg">
        <div className="grid gap-12 lg:grid-cols-[2fr_1fr]">
          <article className="prose-content">
            <p className="text-h4 text-ink">{copy.tagline}</p>
            <div className="mt-10 space-y-10">
              {[...copy.sections, ...(FEATURE_GUIDANCE[feature.slug] ?? [])].map((s) => (
                <div key={s.title}>
                  <h2 className="text-h3 text-ink">{s.title}</h2>
                  <p className="mt-3 text-base leading-relaxed text-white/70"><Inline text={s.body} /></p>
                  <ContentBlocks section={s} />
                </div>
              ))}
            </div>
          </article>

          <aside className="lg:sticky lg:top-24 lg:self-start">
            <div className="rounded-2xl border border-hairline bg-surface-soft p-6">
              <h3 className="text-h5 text-ink">
                At a glance
              </h3>
              <ul className="mt-4 space-y-2 text-sm text-white/70">
                {copy.bullets.map((b) => (
                  <li key={b} className="flex gap-2">
                    <span className="mt-2 inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                    <span><Inline text={b} /></span>
                  </li>
                ))}
              </ul>
              {guides.length > 0 && (
                <div className="mt-6 border-t border-hairline pt-6">
                  <h3 className="text-h5 text-ink">Implementation guides</h3>
                  <ul className="mt-4 space-y-3 text-sm">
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
                </div>
              )}
              {feature.kit && useCases.length > 0 && (
                <div className="mt-6 border-t border-hairline pt-6">
                  <h3 className="text-h5 text-ink">{kitName(feature.kit)} use cases</h3>
                  <ul className="mt-4 space-y-3 text-sm">
                    {useCases.slice(0, 3).map((useCase) => (
                      <li key={useCase.slug}>
                        <Link to={path(useCasePath(useCase))} className="font-medium text-primary underline-offset-4 hover:underline">
                          {useCase.label} →
                        </Link>
                      </li>
                    ))}
                    <li>
                      <Link to={path(useCaseKitPath(feature.kit))} className="text-white/70 underline-offset-4 hover:text-white hover:underline">
                        All {useCases.length} {kitName(feature.kit)} use cases →
                      </Link>
                    </li>
                  </ul>
                </div>
              )}
            </div>
          </aside>
        </div>
      </Section>

      {related.length > 0 && (
        <Section tone="soft" padded="lg">
          <h2 className="text-h3 text-ink">
            Related features
          </h2>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {related.map((r) => {
              const accent = tintAccent(r.tint)
              return (
                <Link
                  key={r.slug}
                  to={path(`/features/${r.slug}`)}
                  className={`${GLASS_CARD} block p-6`}
                >
                  <CardGlow accent={accent} />
                  <CardDot accent={accent} />
                  <h3 className="text-h5 text-white">{r.label}</h3>
                  <p className="mt-2 text-sm text-white/55">{r.teaser}</p>
                  <span className={`mt-4 inline-block text-sm font-medium transition-transform duration-300 group-hover:translate-x-1 ${accent.arrow}`}>
                    {t.common.learnMore} →
                  </span>
                </Link>
              )
            })}
          </div>
        </Section>
      )}

      <ClosingCta />
    </>
  )
}

export function featureDetailEntries(): string[] {
  return FEATURES.map((f) => f.slug)
}
