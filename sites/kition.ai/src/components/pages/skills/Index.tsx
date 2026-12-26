import '@kition-websites/ui/styles/landing.css'
import { ArrowRightIcon as ArrowRight } from '@kition/tessera/icons/react'
import { Link } from '@kition-websites/ui/routed/router'
import { Container } from '@kition-websites/ui/components/Container'
import { ClosingCta } from '../../marketing/ClosingCta'
import { Section } from '../../marketing/Section'
import { SkillWall } from '../../marketing/SkillWall'
import { TemplateCard } from '../../marketing/TemplateCatalog'
import {
  TEMPLATE_ASSETS,
  TEMPLATE_CATEGORIES,
  assetsByCategory,
  skillCount,
  skillName,
  templatePath,
  type TemplateCategory,
} from '@kition-websites/content/pages/template-catalog'
import { SITE_URL, useLocale } from '@kition-websites/ui/routed/i18n'
import { Seo, breadcrumbJsonLd, itemListJsonLd } from '@kition-websites/ui/routed/seo'
import { siteHref } from '@kition-websites/ui/site'

const CATEGORY_ORDER: TemplateCategory[] = ['tables', 'whiteboards']

export default function TemplatesIndex() {
  const { t, path } = useLocale()

  return (
    <>
      <Seo
        displayFont
        title="Free Kition Skills for tables and whiteboards"
        description="A Skill is a template your AI runs with the kits. Download real Kition table starters and explore whiteboard Skills with fields, sample outputs, review steps, and limits."
        jsonLd={[
          breadcrumbJsonLd([
            { name: t.meta.siteName, url: SITE_URL + path('/') },
            { name: 'Skills', url: SITE_URL + path('/skills') },
          ]),
          itemListJsonLd('Kition Skills', TEMPLATE_ASSETS.map((a) => ({ name: skillName(a), url: SITE_URL + path(templatePath(a)) }))),
        ]}
      />

      <div className="kl">
        <header className="pg-hero skill-hero wrap">
          <p className="label">Kition Skills</p>
          <h1 className="d">{skillCount()} Skills. See each one first.</h1>
          <p className="pg-lede">
            A Skill is a template your AI runs with the kits: the fields, sample records, workflow
            nodes and steps it starts from. These come from Kition’s product source and onboarding
            workspaces; each Skill’s page shows its completed artifact and known limits.
          </p>
          <div className="skill-hero-actions">
            <a href="#template-library" className="btn btn-primary">
              Browse {skillCount()} verified Skills <span className="arr" aria-hidden>→</span>
            </a>
          </div>
          <p className="skill-hero-agents">
            Looking for the agent skills that teach Claude Code or DeepSeek Harness to use the kits?{' '}
            <a href={siteHref('dev', '/skills')}>They are on the developer site</a>.
          </p>
        </header>
        <SkillWall path={path} />
      </div>

      <Section id="template-library" tone="canvas" padded="lg">
        <div className="mx-auto max-w-3xl text-center">
          <span className="eyebrow-pill-light">Verified assets</span>
          <h2 className="mt-5 text-h2 text-ink md:text-h1">Skills backed by product artifacts.</h2>
          <p className="mt-5 text-base leading-relaxed text-white/60">
            Every page documents a real Kition asset, links to its source, shows representative
            values, and explains when the starter is a poor fit.
          </p>
        </div>

        <div className="mt-14 space-y-20">
          {CATEGORY_ORDER.map((category) => {
            const assets = assetsByCategory(category)
            return (
              <section key={category} aria-labelledby={'category-' + category}>
                <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
                  <div>
                    <p className="text-xs font-medium uppercase tracking-[0.14em] text-primary">
                      {skillCount(category)} Skills
                    </p>
                    <h2 id={'category-' + category} className="mt-3 text-h2 text-ink">
                      {TEMPLATE_CATEGORIES[category].label}
                    </h2>
                    <p className="mt-3 max-w-2xl text-sm leading-relaxed text-white/55">
                      {TEMPLATE_CATEGORIES[category].description}
                    </p>
                  </div>
                  <Link
                    to={path('/skills/' + category)}
                    className="inline-flex items-center gap-2 text-sm font-medium text-primary"
                  >
                    View all
                    <ArrowRight className="h-4 w-4" aria-hidden />
                  </Link>
                </div>
                <div className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                  {assets.map((asset) => (
                    <TemplateCard key={asset.slug} asset={asset} path={path} />
                  ))}
                </div>
              </section>
            )
          })}
        </div>
      </Section>

      <Section tone="soft" padded="lg" className="border-y border-hairline-soft">
        <div className="grid gap-8 lg:grid-cols-3">
          {[
            ['Real source', `Each Skill maps to a file in a public Kition repository: the ${skillCount('tables')} table Skills to .ktable starters in KitionAI/kition, the ${skillCount('whiteboards')} whiteboard Skills to the Board kit’s built-in templates in KitionAI/kition-board.`],
            ['Real output', 'Every Skill links to a separate completed example with specific input, output, and validation checks.'],
            ['Visible limits', 'The page states what the starter does not do so a Skill is not mistaken for a finished operational system.'],
          ].map(([title, body], index) => (
            <div key={title} className="rounded-xl border border-white/10 bg-canvas p-7">
              <p className="font-mono text-xs text-primary">0{index + 1}</p>
              <h2 className="mt-5 text-h4 text-ink">{title}</h2>
              <p className="mt-3 text-sm leading-relaxed text-white/55">{body}</p>
            </div>
          ))}
        </div>
      </Section>

      <ClosingCta />
    </>
  )
}
