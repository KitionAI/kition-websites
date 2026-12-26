import { ArrowLeftIcon as ArrowLeft, ArrowRightIcon as ArrowRight, CheckIcon as Check, DownloadIcon as Download, ExternalLinkIcon as ExternalLink, FileCheckCornerIcon as FileCheck2, ShieldCheckIcon as ShieldCheck } from '@kition/tessera/icons/react'
import { pictureCard } from '../../../lib/og-cards'
import { Link, Navigate, useParams } from '@kition-websites/ui/routed/router'
import { ClosingCta } from '../../marketing/ClosingCta'
import { Container } from '@kition-websites/ui/components/Container'
import { Section } from '../../marketing/Section'
import {
  TemplateCard,
  TemplateDataPreview,
} from '../../marketing/TemplateCatalog'
import {
  TEMPLATE_CATEGORIES,
  assetsByCategory,
  getTemplateAsset,
  removedSkillRedirect,
  templatePath,
} from '@kition-websites/content/pages/template-catalog'
import { SITE_URL, useLocale } from '@kition-websites/ui/routed/i18n'
import { Seo, breadcrumbJsonLd } from '@kition-websites/ui/routed/seo'
import NotFound from '@kition-websites/ui/routed/NotFound'
import { mediaSize } from '../../../lib/media-size'

export default function TemplateDetailPage() {
  const { category, slug } = useParams<{ category: string; slug: string }>()
  const { t, path } = useLocale()
  const redirect = category && slug ? removedSkillRedirect(category, slug) : undefined
  if (redirect) return <Navigate to={path(redirect)} replace />
  const asset = category && slug ? getTemplateAsset(category, slug) : undefined
  if (!asset) return <NotFound />

  const categoryMeta = TEMPLATE_CATEGORIES[asset.category]
  const related = assetsByCategory(asset.category)
    .filter((item) => item.slug !== asset.slug)
    .slice(0, 3)
  const canonicalPath = templatePath(asset)
  const creativeWorkJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    name: asset.title,
    description: asset.description,
    url: SITE_URL + canonicalPath,
    isAccessibleForFree: true,
    dateModified: asset.verifiedOn,
    creator: {
      '@type': 'Organization',
      name: 'Kition',
      url: SITE_URL,
    },
  }

  return (
    <>
      <Seo
        title={asset.title}
        description={asset.description}
        ogCard={asset.image ? pictureCard({ path: `/og/skills/${asset.category}/${asset.slug}.jpg`, eyebrow: 'Kition skills', title: asset.title, sub: asset.description, picture: asset.image, label: 'Skill' }) : undefined}
        jsonLd={[
          creativeWorkJsonLd,
          breadcrumbJsonLd([
            { name: t.meta.siteName, url: SITE_URL + path('/') },
            { name: 'Skills', url: SITE_URL + path('/skills') },
            {
              name: categoryMeta.label,
              url: SITE_URL + path('/skills/' + asset.category),
            },
            { name: asset.title, url: SITE_URL + path(canonicalPath) },
          ]),
        ]}
      />

      <section className="relative overflow-hidden bg-navy-ink text-white">
        <div className="pointer-events-none absolute inset-0 bg-aurora opacity-45" />
        <div className="pointer-events-none absolute inset-0 bg-dotgrid bg-dotgrid-mask" />
        <Container className="relative py-14 md:py-20">
          <Link
            to={path('/skills/' + asset.category)}
            className="inline-flex items-center gap-2 text-sm text-white/55 hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden />
            {categoryMeta.label}
          </Link>

          <div className="mt-10 grid items-center gap-10 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-14">
            <div>
              <span className="eyebrow-pill">Verified Kition Skill</span>
              <h1 className="mt-6 text-h1 leading-[1.05] text-white md:text-display-lg">
                {asset.title}
              </h1>
              <p className="mt-5 text-lg leading-relaxed text-white/75">{asset.description}</p>
              <div className="mt-8 flex flex-wrap gap-3">
                {asset.starterUrl ? (
                  <a
                    href={asset.starterUrl}
                    className="btn-primary inline-flex gap-2"
                    data-analytics-placement="template-detail-starter"
                  >
                    <Download className="h-4 w-4" aria-hidden />
                    Download free starter
                  </a>
                ) : (
                  <Link to={path('/download')} className="btn-primary">
                    Open in Kition
                  </Link>
                )}
              </div>
              <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-xs text-white/45">
                <span>Verified {asset.verifiedOn}</span>
                {asset.sourceUrl && (
                  <a
                    href={asset.sourceUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 hover:text-white"
                  >
                    Inspect product source
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden />
                  </a>
                )}
              </div>
            </div>

            {asset.image ? (
              <div className="overflow-hidden rounded-xl border border-white/10 bg-[#171920] shadow-2xl shadow-black/25">
                <img src={asset.image} alt={asset.imageAlt ?? ''} {...mediaSize(asset.image)} className="w-full object-cover" />
              </div>
            ) : (
              <TemplateDataPreview asset={asset} />
            )}
          </div>
        </Container>
      </section>

      <Section tone="canvas" padded="md">
        <div className="grid gap-px overflow-hidden rounded-xl border border-white/10 bg-white/10 md:grid-cols-3">
          <AtAGlance title="Best for" body={asset.audience} />
          <AtAGlance title="Use it when" body={asset.useWhen} />
          <AtAGlance title="Choose another system when" body={asset.avoidWhen} />
        </div>
      </Section>

      {asset.image && (
        <Section tone="soft" padded="md" className="border-y border-hairline-soft">
          <TemplateDataPreview asset={asset} />
        </Section>
      )}

      <Section tone="canvas" padded="lg">
        <div className="grid gap-12 lg:grid-cols-[minmax(260px,0.55fr)_minmax(0,1.45fr)]">
          <div>
            <span className="eyebrow-pill-light">Inside the starter</span>
            <h2 className="mt-5 text-h2 text-ink md:text-h1">A visible structure you can inspect.</h2>
            <p className="mt-5 text-base leading-relaxed text-white/60">
              These are the real fields, nodes, or visual elements that make the Skill useful.
              Rename them when your process differs; do not preserve a field only because it was
              bundled.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {asset.structure.map((item, index) => (
              <div key={item} className="rounded-xl border border-white/10 bg-white/[0.035] p-6">
                <p className="font-mono text-xs text-primary">
                  {String(index + 1).padStart(2, '0')}
                </p>
                <p className="mt-4 text-sm leading-relaxed text-white/65">{item}</p>
              </div>
            ))}
          </div>
        </div>
      </Section>

      <Section tone="soft" padded="lg" className="border-y border-hairline-soft">
        <div className="grid gap-12 lg:grid-cols-2 lg:gap-20">
          <div>
            <span className="eyebrow-pill-light">How to use it</span>
            <h2 className="mt-5 text-h2 text-ink">From starter to reviewed workspace</h2>
            <ol className="mt-8 space-y-5">
              {asset.steps.map((step, index) => (
                <li key={step} className="flex gap-4">
                  <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/15 font-mono text-xs text-primary">
                    {index + 1}
                  </span>
                  <p className="pt-1 text-sm leading-relaxed text-white/65">{step}</p>
                </li>
              ))}
            </ol>
          </div>
          <div className="space-y-5">
            <ReviewPanel
              icon={FileCheck2}
              eyebrow="Product evidence"
              title="What is already real"
              items={asset.evidence}
            />
            <ReviewPanel
              icon={ShieldCheck}
              eyebrow="Limits"
              title="What this Skill does not promise"
              items={asset.limitations}
              warning
            />
          </div>
        </div>
      </Section>

      <Section tone="canvas" padded="lg">
        <div className="grid items-center gap-10 rounded-xl border border-white/10 bg-white/[0.035] p-7 md:p-10 lg:grid-cols-[minmax(0,1fr)_auto]">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.14em] text-primary">
              Completed artifact
            </p>
            <h2 className="mt-4 text-h2 text-ink">{asset.example.title}</h2>
            <p className="mt-4 max-w-3xl text-base leading-relaxed text-white/60">
              {asset.example.summary}
            </p>
          </div>
        </div>
      </Section>

      {related.length > 0 && (
        <Section tone="soft" padded="lg" className="border-t border-hairline-soft">
          <div className="flex items-end justify-between gap-6">
            <div>
              <span className="eyebrow-pill-light">Related starters</span>
              <h2 className="mt-5 text-h2 text-ink">More {categoryMeta.label.toLowerCase()}</h2>
            </div>
            <Link
              to={path('/skills/' + asset.category)}
              className="hidden items-center gap-2 text-sm font-medium text-primary sm:inline-flex"
            >
              View category
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          </div>
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {related.map((item) => (
              <TemplateCard key={item.slug} asset={item} path={path} />
            ))}
          </div>
        </Section>
      )}

      <ClosingCta />
    </>
  )
}

function AtAGlance({ title, body }: { title: string; body: string }) {
  return (
    <div className="bg-canvas p-6 md:p-7">
      <p className="text-xs font-medium uppercase tracking-[0.14em] text-primary">{title}</p>
      <p className="mt-3 text-sm leading-relaxed text-white/60">{body}</p>
    </div>
  )
}

function ReviewPanel({
  icon: Icon,
  eyebrow,
  title,
  items,
  warning,
}: {
  icon: typeof Check
  eyebrow: string
  title: string
  items: string[]
  warning?: boolean
}) {
  return (
    <div
      className={
        warning
          ? 'rounded-xl border border-warning-border bg-warning-background p-7'
          : 'rounded-xl border border-white/10 bg-canvas p-7'
      }
    >
      <div className="flex items-center gap-3">
        <Icon className={warning ? 'h-5 w-5 text-warning' : 'h-5 w-5 text-primary'} aria-hidden />
        <p
          className={
            warning
              ? 'text-xs font-semibold uppercase tracking-[0.14em] text-warning-foreground'
              : 'text-xs font-semibold uppercase tracking-[0.14em] text-primary'
          }
        >
          {eyebrow}
        </p>
      </div>
      <h3 className="mt-5 text-h4 text-ink">{title}</h3>
      <ul className="mt-5 space-y-3">
        {items.map((item) => (
          <li key={item} className="flex gap-3 text-sm leading-relaxed text-white/65">
            <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
