import type { ReactNode } from 'react'
import { ogImage } from '@kition-websites/seo/og'
import { Link } from '@kition-websites/ui/routed/router'
import { useLocale, SITE_URL } from '@kition-websites/ui/routed/i18n'
import { PageHeader } from '../marketing/PageHeader'
import { Section } from '../marketing/Section'
import { SiteSwitch } from '../marketing/SiteSwitch'
import { ClosingCta } from '../marketing/ClosingCta'
import { ContentBlocks } from '../marketing/ContentBlocks'
import { Seo, breadcrumbJsonLd } from '@kition-websites/ui/routed/seo'
import { desktopReleased } from '@kition-websites/content/site/desktop-release'
import { fmt } from '@kition-websites/content/locales/format'
import { useCopy } from '@kition-websites/ui/i18n/server'
import { RentCompute, rentComputeCopy } from '../islands/RentCompute'
import { creditPacks, priceValues } from './price-values'
import { siteHref } from '@kition-websites/ui/site'
import { useHref } from '@kition-websites/ui/i18n/locale-context'

interface Feature {
  t: string
  muted?: boolean
}

/** Every product, by what the reader wants to do; each row links to where it starts. */
function PriceOverview() {
  const { path, locale } = useLocale()
  const here = useHref()
  const o = useCopy('pricing').overview
  const ROWS = [
    { ...o.rows.desktop, to: path('/download') },
    { ...o.rows.agent, to: path('/agents') },
    { ...o.rows.cloud, href: '/app/billing' },
    { ...o.rows.one, href: here(siteHref('one', '/pricing')) },
    { ...o.rows.sdk, href: here(siteHref('dev', '/pricing')) },
  ]
  const link = 'text-primary underline underline-offset-4'
  return (
    <Section tone="canvas" padded="md">
      <h2 className="text-h2 text-ink">{o.title}</h2>
      <div className="mt-6 overflow-x-auto">
        <table className="w-full border-collapse text-left text-sm leading-relaxed">
          <caption className="sr-only">{o.caption}</caption>
          <thead>
            <tr>{o.headers.map((h) => <th key={h} scope="col" className="border-b border-hairline p-3 font-semibold text-ink">{h}</th>)}</tr>
          </thead>
          <tbody>
            {ROWS.map((r) => (
              <tr key={r.use}>
                <th scope="row" className="border-b border-hairline p-3 font-medium text-ink">{r.want}</th>
                <td className="border-b border-hairline p-3 text-body">
                  {'to' in r ? <Link to={r.to} className={link}>{r.use}</Link> : <a href={r.href} className={link}>{r.use}</a>}
                </td>
                <td className="border-b border-hairline p-3 text-body">{fmt(r.price, priceValues(locale))}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Section>
  )
}

const Dot = ({ muted }: { muted?: boolean }) => (
  <span
    className={
      muted
        ? 'mt-1.5 inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-slate'
        : 'mt-1.5 inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-primary'
    }
  />
)

const FeatureList = ({ items }: { items: Feature[] }) => (
  <ul className="mt-8 space-y-3 text-sm text-white/70">
    {items.map((feat) => (
      <li key={feat.t} className={feat.muted ? 'flex gap-2 opacity-50' : 'flex gap-2'}>
        <Dot muted={feat.muted} />
        <span>{feat.t}</span>
      </li>
    ))}
  </ul>
)

/**
 * The pricing page: the free app, then compute by the month (what Kition sells for hosted AI), then
 * the credit packs that top it up. The rental's cards (their interval switch) run in the browser: the page
 * file places it in the `rentCompute` slot (islands/RentCompute.tsx); rendered on its own (tests),
 * the page renders it in place. pricing-page.ts counts the page view and the cards' clicks.
 */
export default function Pricing({ rentCompute }: { rentCompute?: ReactNode }) {
  const { t, path, locale } = useLocale()
  const c = useCopy('pricing')
  const dl = useCopy('chrome').download
  const values = priceValues(locale)
  const desktopFeatures: Feature[] = c.desktop.features.map((f) => ({ t: f }))
  const usageFeatures: Feature[] = c.hosted.features.map((f) => ({ t: f }))

  return (
    <>
      <Seo
        ogImage={ogImage('pricing')}
        title={c.seo.title}
        description={fmt(c.seo.description, values)}
        jsonLd={breadcrumbJsonLd([
          { name: t.meta.siteName, url: SITE_URL + path('/') },
          { name: t.pageLabels.pricing, url: SITE_URL + path('/pricing') },
        ])}
      />

      <PageHeader
        tone="navy"
        eyebrow={t.pageLabels.pricing}
        title={c.header.title}
        subtitle={c.header.subtitle}
      />
      <SiteSwitch />
      <PriceOverview />

      <Section tone="canvas" padded="lg">
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="relative rounded-3xl border border-hairline bg-canvas p-8">
            <h2 className="text-h4 text-ink">Kition Desktop</h2>
            <p className="mt-2 min-h-[2.5rem] text-sm text-white/70">{c.desktop.lede}</p>
            <p className="mt-6 text-display-lg text-ink">{c.desktop.price}</p>
            <p className="mt-1 min-h-[1.25rem] text-xs text-white/70">{c.desktop.note}</p>
            <Link
              to={path('/download')}
              className="btn-secondary mt-6 w-full"
              data-pricing-plan="free"
              data-analytics-tracked="true"
            >
              {desktopReleased() ? c.desktop.cta : dl.getDesktop}
            </Link>
            <FeatureList items={desktopFeatures} />
          </div>

          <div className="relative rounded-3xl border-2 border-primary bg-canvas p-8 shadow-sm">
            <h2 className="text-h4 text-ink">{c.hosted.title}</h2>
            <p className="mt-2 min-h-[2.5rem] text-sm text-white/70">{c.hosted.lede}</p>
            <p className="mt-6 text-display-lg text-ink">
              {fmt(c.hosted.price, values)}
            </p>
            <p className="mt-1 min-h-[1.25rem] text-xs text-white/70">{fmt(c.hosted.note, values)}</p>
            <a
              href="#rent"
              className="btn-primary mt-6 w-full"
              data-pricing-plan="rent"
              data-analytics-tracked="true"
            >
              {c.hosted.cta}
            </a>
            <FeatureList items={usageFeatures} />
            <p className="mt-6 text-xs italic text-white/70">{c.hosted.usage}</p>
          </div>
        </div>

        <div id="rent" className="mt-12 scroll-mt-24">
          <h2 className="text-h3 text-center text-ink">{c.rent.title}</h2>
          <p className="mt-2 text-center text-sm text-white/70">{c.rent.lede}</p>
          {rentCompute ?? <RentCompute copy={rentComputeCopy(c, t, locale)} />}
        </div>

        <div className="mx-auto mt-10 max-w-3xl rounded-3xl border border-hairline bg-canvas p-6">
          <h3 className="text-h5 text-ink">{c.topUp.title}</h3>
          <p className="mt-2 text-sm text-white/70">{c.topUp.lede}</p>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
            <p className="text-sm font-medium text-ink">{fmt(c.topUp.packs, { packs: creditPacks(locale) })}</p>
            <a href="/app/billing" className="btn-secondary" data-pricing-plan="credits" data-analytics-tracked="true">{c.topUp.cta}</a>
          </div>
        </div>

        <p className="mt-8 text-center text-xs text-white/70">
          {c.foot}
        </p>
      </Section>

      <Section tone="soft" padded="lg">
        <h2 className="text-h2 text-ink">{c.choose.title}</h2>
        <p className="mt-4 text-body">{c.choose.lede}</p>
        <ContentBlocks section={{ table: { caption: c.choose.caption, headers: [...c.choose.headers], rows: c.choose.rows.map((r) => [...r]) }, links: [{ label: c.choose.providerSetup, href: '/docs/configure-provider' }, { label: c.choose.billing, href: '/app/billing' }] }} />
      </Section>

      <Section tone="soft" padded="lg">
        <h2 className="text-h2 text-ink">
          {c.faqTitle}
        </h2>
        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {c.faq.map((item) => (
            <div key={item.q} className="rounded-2xl border border-hairline bg-canvas p-6">
              <h3 className="text-h5 text-ink">{item.q}</h3>
              <p className="mt-2 text-sm leading-relaxed text-white/70">{fmt(item.a, values)}</p>
            </div>
          ))}
        </div>
      </Section>

      <ClosingCta />
    </>
  )
}
