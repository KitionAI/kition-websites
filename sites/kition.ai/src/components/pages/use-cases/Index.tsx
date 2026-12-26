import { ArrowRightIcon as ArrowRight } from '@kition/tessera/icons/react'
import { Link, useParams } from '@kition-websites/ui/routed/router'
import NotFound from '@kition-websites/ui/routed/NotFound'
import '@kition-websites/ui/styles/landing.css'
import '../../../styles/pages.css'
import { ClosingCta } from '../../marketing/ClosingCta'
import { Section } from '../../marketing/Section'
import { ContentBlocks } from '../../marketing/ContentBlocks'
import { KitArt } from '../../marketing/KitArt'
import { useCaseKitPath, useCaseKits, useCasePath, useCasesForKit, type UseCase } from '@kition-websites/content/pages/use-cases'
import { intlLocale } from '@kition-websites/content/locales/locales'
import { findKit, kitName, kitPath } from '@kition-websites/content/kits/kits'
import { useLocale, SITE_URL } from '@kition-websites/ui/routed/i18n'
import { Seo, breadcrumbJsonLd } from '@kition-websites/ui/routed/seo'
import { downloadLinkLabel } from '@kition-websites/content/site/desktop-release'
import { mediaSize } from '../../../lib/media-size'
import { fmt } from '@kition-websites/content/locales/format'
import { useCopy } from '@kition-websites/ui/i18n/server'
import { rich } from '@kition-websites/ui/i18n/rich'

/** The page's words and its cards' (the use cases' own lines), in the page's language. */
function useUseCasesCopy() {
  const c = useCopy('use-cases')
  const cards = useCopy('use-case-cards') as Record<string, { label: string; teaser: string; audience: string; category: string; imageAlt: string }>
  const card = (u: UseCase): UseCase => (cards[u.slug] ? { ...u, ...cards[u.slug] } : u)
  return { c, card }
}

/** /use-cases lists every use case grouped by its kit; /use-cases/<kit> lists one kit's. */
export default function UseCasesIndex() {
  const { kit } = useParams<{ kit?: string }>()
  if (kit) return <KitUseCases kit={kit} />
  return <AllUseCases />
}

function KitUseCases({ kit }: { kit: string }) {
  const { t, path } = useLocale()
  const useCases = useCasesForKit(kit)
  if (useCases.length === 0) return <NotFound />
  const name = kitName(kit)
  const blurb = findKit(kit)?.blurb ?? ''

  return (
    <>
      <Seo
        title={`${name} use cases: what your AI agent can do in the ${name} kit — Kition`}
        description={`Step-by-step ${name} kit workflows: ${useCases.map((u) => u.label.split(':')[0]).join('; ')}.`}
        jsonLd={breadcrumbJsonLd([
          { name: t.meta.siteName, url: SITE_URL + path('/') },
          { name: t.pageLabels.useCases, url: SITE_URL + path('/use-cases') },
          { name: `${name} use cases`, url: SITE_URL + path(useCaseKitPath(kit)) },
        ])}
      />

      <div className="kl kl-flush">
        <header className="pg-hero wrap">
          <p className="label"><Link to={path('/use-cases')}>Use cases</Link> / {name}</p>
          <h1 className="d pg-h1-long">{name} use cases</h1>
          <p className="pg-lede">
            {blurb ? `${blurb}: ` : ''}complete workflows in the {name} kit. Each one starts from real files and ends with a
            result you review.
          </p>
          <div className="ph-actions">
            <a href={kitPath(kit)} className="btn btn-primary">About the {name} kit <span className="arr" aria-hidden="true">→</span></a>
            <Link to={path('/use-cases')} className="btn btn-ghost">All use cases</Link>
          </div>
        </header>
      </div>

      <Section tone="canvas" padded="lg">
        <div className="grid gap-5 md:grid-cols-12">
          {useCases.map((useCase, index) => (
            <SolutionCard key={useCase.slug} useCase={useCase} index={index} path={path} uniform />
          ))}
        </div>
      </Section>

      <ClosingCta />
    </>
  )
}

function AllUseCases() {
  const { t, path, locale } = useLocale()
  const { c, card } = useUseCasesCopy()

  return (
    <>
      <Seo
        title={c.seo.title}
        description={c.seo.description}
        jsonLd={breadcrumbJsonLd([
          { name: t.meta.siteName, url: SITE_URL + path('/') },
          { name: t.pageLabels.useCases, url: SITE_URL + path('/use-cases') },
        ])}
      />

      <div className="kl kl-flush">
        <header className="pg-hero wrap">
          <p className="label">{c.eyebrow}</p>
          <h1 className="d pg-h1-long">{c.title}</h1>
          <p className="pg-lede">{c.lede}</p>
          <div className="ph-actions">
            <Link to={path('/download')} className="btn btn-primary">{downloadLinkLabel(c.download)} <span className="arr" aria-hidden="true">→</span></Link>
            <Link to="/agents" className="btn btn-ghost">{c.inAgent} <span className="arr" aria-hidden="true">→</span></Link>
            <Link to={path('/docs/scenarios')} className="btn btn-ghost">{c.scenarios}</Link>
          </div>
        </header>
      </div>

      <Section tone="canvas" padded="lg">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,0.72fr)_minmax(0,1fr)] lg:items-end">
          <div>
            <span className="eyebrow-pill-light">{c.realPill}</span>
            <h2 className="mt-5 text-h2 text-ink md:text-h1">
              {rich(c.realTitle, { span: (x) => <span className="accent-serif">{x}</span> })}
            </h2>
          </div>
          <p className="max-w-2xl text-base leading-relaxed text-white/60 lg:justify-self-end lg:text-lg">{c.realLede}</p>
        </div>

        <nav aria-label={c.byKit} className="mt-10 flex flex-wrap gap-2">
          {useCaseKits().map((kit) => (
            <Link key={kit} to={path(useCaseKitPath(kit))} className="rounded-full border border-white/15 px-4 py-1.5 text-sm text-white/70 hover:border-white/30 hover:text-white">
              {kitName(kit)} <span className="text-white/40">{useCasesForKit(kit).length}</span>
            </Link>
          ))}
        </nav>

        {useCaseKits().map((kit, group) => (
          <div key={kit} className="mt-14">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <h2 className="text-h3 text-ink">
                <Link to={path(useCaseKitPath(kit))} className="hover:underline">{fmt(c.kitTitle, { kit: kitName(kit) })}</Link>
              </h2>
              <Link to={path(useCaseKitPath(kit))} className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline">
                {fmt(c.kitAll, { kit: kitName(kit) })} <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
            </div>
            <div className="mt-6 grid gap-5 md:grid-cols-12">
              {useCasesForKit(kit).map((useCase, index) => (
                <SolutionCard key={useCase.slug} useCase={card(useCase)} index={group === 0 ? index : index + 1} path={path} see={c.see} uniform />
              ))}
            </div>
          </div>
        ))}
      </Section>

      <Section tone="soft" padded="lg" className="border-y border-hairline-soft">
        <div className="mx-auto max-w-3xl text-center">
          <span className="eyebrow-pill-light">{c.patternPill}</span>
          <h2 className="mt-5 text-h2 text-ink md:text-h1">{c.patternTitle}</h2>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-white/60">{c.patternLede}</p>
        </div>

        <ol className="mt-12 grid gap-px overflow-hidden rounded-xl border border-white/10 bg-white/10 md:grid-cols-2 lg:grid-cols-4">
          {c.pattern.map((item, i) => (
            <li key={item.title} className="bg-canvas p-6 md:p-7">
              <p className="font-mono text-xs text-primary">{String(i + 1).padStart(2, '0')}</p>
              <h3 className="mt-5 text-h5 text-ink">{item.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-white/55">{item.body}</p>
            </li>
          ))}
        </ol>
      </Section>

      <Section tone="canvas" padded="lg">
        <h2 className="text-h3 text-ink">{c.guideTitle}</h2>
        <p className="mt-4 text-body">{rich(c.guideLede, { date: <time dateTime="2026-09-30">{new Date('2026-09-30T00:00:00Z').toLocaleDateString(locale === 'en' ? 'en-US' : intlLocale(locale), { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' })}</time> })}</p>
        <ContentBlocks section={{ table: { caption: c.caption, headers: [...c.headers], rows: c.rows.map((row) => [...row]) }, links: [
          { label: c.links[0], href: '/docs/recipes/research-evidence' },
          { label: c.links[1], href: '/docs/recipes/campaign-review' },
          { label: c.links[2], href: '/docs/recipes/project-handoff' },
        ] }} />
      </Section>

      <ClosingCta />
    </>
  )
}

function SolutionCard({
  useCase,
  index,
  path,
  uniform = false,
  see = 'See use case',
}: {
  useCase: UseCase
  index: number
  path: (value: string) => string
  see?: string
  /** Cards of one size, three to a row (the kit groups), instead of the use case's own `layout`. */
  uniform?: boolean
}) {
  const columnSpan = uniform
    ? 'md:col-span-6 lg:col-span-4'
    : {
        wide: 'lg:col-span-7',
        standard: 'lg:col-span-5',
        full: 'lg:col-span-12',
      }[useCase.layout]

  const imageAspect = uniform
    ? 'aspect-[16/10]'
    : useCase.slug === 'product-asset-pipeline' || useCase.slug === 'campaign-assets'
      ? 'aspect-[2.35/1]'
      : useCase.slug === 'receipt-extraction'
        ? 'aspect-[2/1]'
        : 'aspect-[16/10]'

  const objectPosition = {
    left: 'object-left',
    center: 'object-center',
    right: 'object-right',
  }[useCase.imagePosition ?? 'center']

  if (useCase.layout === 'full' && !uniform) {
    return (
      <Link
        to={path(useCasePath(useCase))}
        className={`${columnSpan} group grid overflow-hidden rounded-xl border border-white/10 bg-white/[0.035] transition duration-300 hover:-translate-y-0.5 hover:border-white/20 lg:grid-cols-[minmax(0,1.35fr)_minmax(320px,0.65fr)]`}
      >
        <div className="overflow-hidden border-b border-white/10 bg-[#171920] lg:border-b-0 lg:border-r">
          {useCase.image ? (
            <img
              src={useCase.image}
              alt={useCase.imageAlt}
              {...mediaSize(useCase.image)}
              className={`h-full min-h-[280px] w-full object-cover transition duration-500 group-hover:scale-[1.01] ${objectPosition}`}
              loading="lazy"
            />
          ) : (
            <KitArt kit={useCase.kits?.[0] ?? ''} label={useCase.imageAlt} className="min-h-[280px]" />
          )}
        </div>
        <SolutionCardCopy useCase={useCase} see={see} />
      </Link>
    )
  }

  return (
    <Link
      to={path(useCasePath(useCase))}
      className={`${columnSpan} group overflow-hidden rounded-xl border border-white/10 bg-white/[0.035] transition duration-300 hover:-translate-y-0.5 hover:border-white/20`}
    >
      <div className={`overflow-hidden border-b border-white/10 bg-[#171920] ${imageAspect}`}>
        {useCase.image ? (
          <img
            src={useCase.image}
            alt={useCase.imageAlt}
            {...mediaSize(useCase.image)}
            className={`h-full w-full object-cover transition duration-500 group-hover:scale-[1.01] ${objectPosition}`}
            loading={index === 0 ? 'eager' : 'lazy'}
          />
        ) : (
          <KitArt kit={useCase.kits?.[0] ?? ''} label={useCase.imageAlt} />
        )}
      </div>
      <SolutionCardCopy useCase={useCase} see={see} />
    </Link>
  )
}

function SolutionCardCopy({ useCase, see }: { useCase: UseCase; see: string }) {
  return (
    <div className="flex h-full flex-col p-6 md:p-7">
      <p className="text-xs font-medium uppercase tracking-[0.14em] text-primary">
        {useCase.category}
      </p>
      <h3 className="mt-3 text-h4 text-white">{useCase.label}</h3>
      <p className="mt-3 text-sm leading-relaxed text-white/55 md:text-[15px]">{useCase.teaser}</p>
      <div className="mt-6 flex items-end justify-between gap-4 border-t border-white/10 pt-5">
        <span className="text-xs leading-relaxed text-white/40">{useCase.audience}</span>
        <span className="inline-flex shrink-0 items-center gap-1.5 text-sm font-medium text-primary">
          {see}
          <ArrowRight
            className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
            aria-hidden
          />
        </span>
      </div>
    </div>
  )
}
