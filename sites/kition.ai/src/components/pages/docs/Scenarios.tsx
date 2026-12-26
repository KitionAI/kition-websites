import { ArrowLeftIcon as ArrowLeft, ArrowRightIcon as ArrowRight, CircleCheckIcon as CheckCircle2, FileInputIcon as FileInput, LanguagesIcon as Languages, SearchCheckIcon as SearchCheck, SparklesIcon as Sparkles, WorkflowIcon as Workflow } from '@kition/tessera/icons/react'
import { Link, useParams } from '@kition-websites/ui/routed/router'
import { Container } from '@kition-websites/ui/components/Container'
import {
  SCENARIO_DOC_LOCALES,
  SCENARIO_DOCS,
  SCENARIO_SITE_COPY,
  getScenarioDoc,
  isScenarioDocLocale,
  isScenarioSlug,
  scenarioAlternates,
  scenarioDocPath,
  scenarioIndexPath,
  scenarioLocaleIsCurrent,
  type ScenarioDocLocale,
  type ScenarioSlug,
} from '@kition-websites/content/docs/scenario-docs'
import { SITE_URL } from '@kition-websites/ui/routed/i18n'
import { articleJsonLd, breadcrumbJsonLd, Seo } from '@kition-websites/ui/routed/seo'
import { pictureCard } from '../../../lib/og-cards'
import { ContentBlocks } from '../../marketing/ContentBlocks'
import NotFound from '@kition-websites/ui/routed/NotFound'

function LanguageNav({ locale, slug }: { locale: ScenarioDocLocale; slug?: ScenarioSlug }) {
  const copy = SCENARIO_SITE_COPY[locale]
  return (
    <nav aria-label={copy.languageLabel} className="flex flex-wrap items-center gap-2">
      <span className="mr-1 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-white/45">
        <Languages className="h-4 w-4" aria-hidden="true" />
        {copy.languageLabel}
      </span>
      {SCENARIO_DOC_LOCALES.filter((item) => scenarioLocaleIsCurrent(item, slug)).map((item) => (
        <Link
          key={item}
          to={slug ? scenarioDocPath(item, slug) : scenarioIndexPath(item)}
          hrefLang={SCENARIO_SITE_COPY[item].htmlLang}
          lang={SCENARIO_SITE_COPY[item].htmlLang}
          aria-current={item === locale ? 'page' : undefined}
          className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
            item === locale
              ? 'border-primary/60 bg-primary/15 text-ink'
              : 'border-hairline bg-white/[0.03] text-white/60 hover:border-white/25 hover:text-ink'
          }`}
        >
          {SCENARIO_SITE_COPY[item].nativeName}
        </Link>
      ))}
    </nav>
  )
}

function ScenarioBreadcrumb({ locale, title }: { locale: ScenarioDocLocale; title?: string }) {
  const copy = SCENARIO_SITE_COPY[locale]
  return (
    <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-sm text-white/55">
      <Link to="/" className="hover:text-primary">Kition</Link>
      <span aria-hidden="true" className="text-white/25">/</span>
      <Link to="/docs" className="hover:text-primary">{copy.docsLabel}</Link>
      <span aria-hidden="true" className="text-white/25">/</span>
      {title ? (
        <>
          <Link to={scenarioIndexPath(locale)} className="hover:text-primary">{copy.scenariosLabel}</Link>
          <span aria-hidden="true" className="text-white/25">/</span>
          <span className="text-ink">{title}</span>
        </>
      ) : (
        <span className="text-ink">{copy.scenariosLabel}</span>
      )}
    </nav>
  )
}

function ScenarioIndex({ locale }: { locale: ScenarioDocLocale }) {
  const copy = SCENARIO_SITE_COPY[locale]
  const canonical = scenarioIndexPath(locale)

  return (
    <>
      <Seo
        title={copy.indexTitle}
        description={copy.indexDescription}
        canonical={canonical}
        alternates={scenarioAlternates()}
        noindex={!scenarioLocaleIsCurrent(locale)}
        ogLocale={copy.ogLocale}
        ogCard={pictureCard({ path: '/og/docs/scenarios.jpg', eyebrow: 'Kition docs · Scenarios', title: SCENARIO_SITE_COPY.en.indexTitle, sub: SCENARIO_SITE_COPY.en.indexDescription, picture: SCENARIO_DOCS[0].cover, label: SCENARIO_DOCS[0].copy.en.title })}
        jsonLd={breadcrumbJsonLd([
          { name: 'Kition', url: SITE_URL },
          { name: copy.docsLabel, url: `${SITE_URL}/docs` },
          { name: copy.scenariosLabel, url: `${SITE_URL}${canonical}` },
        ])}
      />

      <section lang={copy.htmlLang} className="border-b border-hairline bg-canvas py-12 md:py-16">
        <Container>
          <ScenarioBreadcrumb locale={locale} />
          <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(360px,0.72fr)] lg:items-end">
            <header>
              <p className="eyebrow-pill">{copy.scenariosLabel}</p>
              <h1 className="mt-5 max-w-4xl text-h1 text-ink">{copy.indexTitle}</h1>
              <p className="mt-5 max-w-3xl text-lg leading-relaxed text-white/70">{copy.indexIntro}</p>
            </header>
            <div className="rounded-xl border border-hairline bg-white/[0.03] p-5">
              <LanguageNav locale={locale} />
            </div>
          </div>

          <div className="mt-12 grid gap-6 lg:grid-cols-3">
            {SCENARIO_DOCS.filter((scenario) => scenarioLocaleIsCurrent(locale, scenario.slug)).map((scenario, index) => {
              const scenarioCopy = scenario.copy[locale]
              return (
                <article key={scenario.slug} className="group overflow-hidden rounded-xl border border-hairline bg-white/[0.035] transition hover:-translate-y-1 hover:border-primary/55 hover:shadow-card">
                  <Link to={scenarioDocPath(locale, scenario.slug)} className="block">
                    <div className="aspect-video overflow-hidden border-b border-hairline bg-navy">
                      <img
                        src={scenario.cover}
                        alt={scenarioCopy.imageAlt}
                        width={960}
                        height={540}
                        loading={index === 0 ? 'eager' : 'lazy'}
                        decoding="async"
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.025]"
                      />
                    </div>
                    <div className="p-6">
                      <div className="flex items-center justify-between gap-4">
                        <span className="font-mono text-xs text-white/35">0{index + 1}</span>
                        <ArrowRight className="h-4 w-4 text-white/35 transition group-hover:translate-x-1 group-hover:text-primary" aria-hidden="true" />
                      </div>
                      <h2 className="mt-4 text-h4 text-ink group-hover:text-primary">{scenarioCopy.title}</h2>
                      <p className="mt-3 text-sm leading-relaxed text-white/65">{scenarioCopy.summary}</p>
                      <span className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-primary">
                        {copy.readLabel}
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </span>
                    </div>
                  </Link>
                </article>
              )
            })}
          </div>
          <section className="mt-12">
            <h2 className="text-h3 text-ink">{copy.whenTitle}</h2>
            <ContentBlocks section={{ table: {
              caption: copy.indexTitle,
              headers: [copy.scenariosLabel, copy.inputsTitle, copy.outputsTitle],
              rows: SCENARIO_DOCS.filter((scenario) => scenarioLocaleIsCurrent(locale, scenario.slug)).map((scenario) => {
                const content = scenario.copy[locale]
                return [content.title, content.inputs.join(' '), content.outputs.join(' ')]
              }),
            } }} />
          </section>
        </Container>
      </section>
    </>
  )
}

function BulletCard({
  title,
  items,
  kind,
}: {
  title: string
  items: string[]
  kind: 'input' | 'output' | 'review'
}) {
  const Icon = kind === 'input' ? FileInput : kind === 'output' ? Sparkles : SearchCheck
  const accent = kind === 'review' ? 'border-amber-400/30 bg-amber-400/[0.055]' : 'border-hairline bg-white/[0.035]'
  return (
    <section className={`rounded-xl border p-6 md:p-7 ${accent}`}>
      <h2 className="flex items-center gap-3 text-h4 text-ink">
        <span className={`inline-flex h-9 w-9 items-center justify-center rounded-lg ${kind === 'review' ? 'bg-amber-400/10 text-amber-300' : 'bg-primary/10 text-primary'}`}>
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
        {title}
      </h2>
      <ul className="mt-5 space-y-3">
        {items.map((item) => (
          <li key={item} className="flex gap-3 text-base leading-relaxed text-white/70">
            <CheckCircle2 className={`mt-1 h-4 w-4 shrink-0 ${kind === 'review' ? 'text-amber-300' : 'text-primary'}`} aria-hidden="true" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}

function ScenarioDetail({ locale, slug }: { locale: ScenarioDocLocale; slug: ScenarioSlug }) {
  const siteCopy = SCENARIO_SITE_COPY[locale]
  const scenario = getScenarioDoc(slug)
  const copy = scenario.copy[locale]
  const canonical = scenarioDocPath(locale, slug)
  const currentIndex = SCENARIO_DOCS.findIndex((item) => item.slug === slug)
  const nextScenario = SCENARIO_DOCS[(currentIndex + 1) % SCENARIO_DOCS.length]
  const nextCopy = nextScenario.copy[locale]

  return (
    <>
      <Seo
        title={copy.title}
        description={copy.summary}
        canonical={canonical}
        alternates={scenarioAlternates(slug)}
        noindex={!scenarioLocaleIsCurrent(locale, slug)}
        ogLocale={siteCopy.ogLocale}
        ogType="article"
        ogCard={pictureCard({ path: `/og/docs/scenarios/${slug}.jpg`, eyebrow: 'Kition docs · Scenario', title: scenario.copy.en.title, sub: scenario.copy.en.summary, picture: scenario.cover, label: 'Scenario' })}
        jsonLd={[
          articleJsonLd({
            title: copy.title,
            description: copy.summary,
            url: `${SITE_URL}${canonical}`,
            datePublished: '2026-08-09',
            image: `${SITE_URL}${scenario.image}`,
          }),
          breadcrumbJsonLd([
            { name: 'Kition', url: SITE_URL },
            { name: siteCopy.docsLabel, url: `${SITE_URL}/docs` },
            { name: siteCopy.scenariosLabel, url: `${SITE_URL}${scenarioIndexPath(locale)}` },
            { name: copy.title, url: `${SITE_URL}${canonical}` },
          ]),
        ]}
      />

      <article lang={siteCopy.htmlLang} className="border-b border-hairline bg-canvas py-12 md:py-16">
        <Container>
          <ScenarioBreadcrumb locale={locale} title={copy.title} />

          <div className="mt-8 grid gap-8 xl:grid-cols-[minmax(0,1fr)_420px] xl:items-start">
            <header>
              <p className="eyebrow-pill">{siteCopy.scenariosLabel}</p>
              <h1 className="mt-5 max-w-4xl text-h1 text-ink">{copy.title}</h1>
              <p className="mt-5 max-w-3xl text-lg leading-relaxed text-white/70">{copy.summary}</p>
            </header>
            <div className="rounded-xl border border-hairline bg-white/[0.03] p-5">
              <LanguageNav locale={locale} slug={slug} />
            </div>
          </div>

          <figure className="mt-10 overflow-hidden rounded-xl border border-hairline bg-navy shadow-card">
            <img
              src={scenario.image}
              alt={copy.imageAlt}
              width={2200}
              height={slug === 'receipt-ocr' ? 1079 : slug === 'campaign-assets' ? 881 : 780}
              decoding="async"
              className="h-auto w-full"
            />
            <figcaption className="border-t border-hairline bg-white/[0.025] px-5 py-3 text-sm leading-relaxed text-white/50">
              {copy.imageAlt}
            </figcaption>
          </figure>

          <div className="mx-auto mt-14 max-w-5xl">
            <section className="rounded-xl border border-primary/30 bg-primary/[0.055] p-6 md:p-8">
              <h2 className="flex items-center gap-3 text-h3 text-ink">
                <Workflow className="h-6 w-6 text-primary" aria-hidden="true" />
                {siteCopy.whenTitle}
              </h2>
              <p className="mt-4 text-lg leading-relaxed text-white/75">{copy.when}</p>
            </section>

            <div className="mt-6 grid gap-6 lg:grid-cols-2">
              <BulletCard title={siteCopy.inputsTitle} items={copy.inputs} kind="input" />
              <BulletCard title={siteCopy.outputsTitle} items={copy.outputs} kind="output" />
            </div>

            <section className="mt-12">
              <h2 className="text-h3 text-ink">{siteCopy.stepsTitle}</h2>
              <ol className="mt-6 grid gap-4 md:grid-cols-2">
                {copy.steps.map((step, index) => (
                  <li key={step} className="rounded-xl border border-hairline bg-white/[0.03] p-6">
                    <span aria-hidden="true" className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-primary/12 font-mono text-sm font-semibold text-primary">
                      {index + 1}
                    </span>
                    <p className="mt-4 text-base leading-relaxed text-white/70">{step}</p>
                  </li>
                ))}
              </ol>
            </section>

            <div className="mt-12">
              <BulletCard title={siteCopy.reviewTitle} items={copy.review} kind="review" />
            </div>

            <section className="mt-12">
              <h2 className="text-h3 text-ink">{siteCopy.adaptTitle}</h2>
              <div className="mt-6 grid gap-4 md:grid-cols-3">
                {copy.adapt.map((item, index) => (
                  <div key={item} className="rounded-xl border border-hairline bg-white/[0.03] p-5">
                    <span className="font-mono text-xs text-primary">0{index + 1}</span>
                    <p className="mt-3 text-sm leading-relaxed text-white/70">{item}</p>
                  </div>
                ))}
              </div>
            </section>

            <nav className="mt-14 grid gap-4 border-t border-hairline pt-8 sm:grid-cols-2" aria-label={siteCopy.scenariosLabel}>
              <Link to={scenarioIndexPath(locale)} className="group rounded-xl border border-hairline bg-white/[0.03] p-5 hover:border-primary/50">
                <span className="inline-flex items-center gap-2 text-sm text-white/50">
                  <ArrowLeft className="h-4 w-4 transition group-hover:-translate-x-1" aria-hidden="true" />
                  {siteCopy.backLabel}
                </span>
              </Link>
              <Link to={scenarioDocPath(locale, nextScenario.slug)} className="group rounded-xl border border-hairline bg-white/[0.03] p-5 text-right hover:border-primary/50">
                <span className="inline-flex items-center gap-2 text-sm font-medium text-ink">
                  {nextCopy.title}
                  <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" aria-hidden="true" />
                </span>
              </Link>
            </nav>

            <div className="mt-8 text-center">
              <Link to="/download" className="btn-primary">{siteCopy.downloadLabel}</Link>
            </div>
          </div>
        </Container>
      </article>
    </>
  )
}

export default function ScenariosRoute() {
  const params = useParams()
  if (params.locale && !isScenarioDocLocale(params.locale)) return <NotFound />
  if (params.slug && !isScenarioSlug(params.slug)) return <NotFound />

  const locale: ScenarioDocLocale = params.locale && isScenarioDocLocale(params.locale) ? params.locale : 'en'
  return params.slug && isScenarioSlug(params.slug)
    ? <ScenarioDetail locale={locale} slug={params.slug} />
    : <ScenarioIndex locale={locale} />
}
