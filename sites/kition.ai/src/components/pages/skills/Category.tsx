import { ArrowLeftIcon as ArrowLeft } from '@kition/tessera/icons/react'
import { Link, useParams } from '@kition-websites/ui/routed/router'
import { ClosingCta } from '../../marketing/ClosingCta'
import { Container } from '@kition-websites/ui/components/Container'
import { Section } from '../../marketing/Section'
import { TemplateCard } from '../../marketing/TemplateCatalog'
import {
  TEMPLATE_CATEGORIES,
  assetsByCategory,
  skillCount,
  type TemplateCategory,
} from '@kition-websites/content/pages/template-catalog'
import { SITE_URL, useLocale } from '@kition-websites/ui/routed/i18n'
import { Seo, breadcrumbJsonLd } from '@kition-websites/ui/routed/seo'
import NotFound from '@kition-websites/ui/routed/NotFound'

export default function TemplateCategoryPage() {
  const { category } = useParams<{ category: string }>()
  const { t, path } = useLocale()
  if (!category || !(category in TEMPLATE_CATEGORIES)) return <NotFound />

  const typedCategory = category as TemplateCategory
  const meta = TEMPLATE_CATEGORIES[typedCategory]
  const assets = assetsByCategory(typedCategory)

  return (
    <>
      <Seo
        title={meta.label + ' for Kition'}
        description={meta.description}
        jsonLd={breadcrumbJsonLd([
          { name: t.meta.siteName, url: SITE_URL + path('/') },
          { name: 'Skills', url: SITE_URL + path('/skills') },
          { name: meta.label, url: SITE_URL + path('/skills/' + typedCategory) },
        ])}
      />

      <section className="relative overflow-hidden bg-navy-ink text-white">
        <div className="pointer-events-none absolute inset-0 bg-aurora opacity-45" />
        <Container className="relative py-16 md:py-24">
          <Link
            to={path('/skills')}
            className="inline-flex items-center gap-2 text-sm text-white/55 hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden />
            All Skills
          </Link>
          <div className="mt-10 max-w-3xl">
            <span className="eyebrow-pill">{skillCount(typedCategory)} verified Skills</span>
            <h1 className="mt-6 text-h1 leading-[1.05] text-white md:text-display-lg">
              {meta.label}
            </h1>
            <p className="mt-5 text-lg leading-relaxed text-white/70">{meta.description}</p>
          </div>
        </Container>
      </section>

      <Section tone="canvas" padded="lg">
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {assets.map((asset) => (
            <TemplateCard key={asset.slug} asset={asset} path={path} />
          ))}
        </div>
      </Section>

      <Section tone="soft" padded="md" className="border-y border-hairline-soft">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,0.7fr)_minmax(0,1.3fr)]">
          <div>
            <span className="eyebrow-pill-light">Publishing standard</span>
            <h2 className="mt-5 text-h2 text-ink">What every Skill page proves</h2>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {[
              'The asset exists in the current Kition source or onboarding bundle.',
              'Representative fields and values are visible before download.',
              'A separate completed example shows the expected result.',
              'Known limitations and human review checks are stated directly.',
            ].map((item) => (
              <div key={item} className="rounded-xl border border-white/10 bg-canvas p-5 text-sm leading-relaxed text-white/60">
                {item}
              </div>
            ))}
          </div>
        </div>
      </Section>

      <ClosingCta />
    </>
  )
}
