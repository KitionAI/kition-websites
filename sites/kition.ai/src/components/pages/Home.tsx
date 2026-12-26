import '@kition-websites/ui/styles/landing.css'
import { SITE_URL } from '@kition-websites/ui/routed/i18n'
import { Seo, softwareApplicationJsonLd, organizationJsonLd, websiteJsonLd, faqPageJsonLd, itemListJsonLd } from '@kition-websites/ui/routed/seo'
import { KITS, kitName, kitPath } from '@kition-websites/content/kits/kits'
import { Hero } from '../landing/Hero'
import { ThreeDoors } from '../landing/ThreeDoors'
import { Tape } from '../landing/Tape'
import { UsersSection } from '../landing/UsersSection'
import { KitWindows } from '../landing/KitWindows'
import { KitFan } from '../landing/KitFan'
import { CompactCta } from '../landing/CompactCta'
import { AgentDemo } from '../landing/AgentDemo'
import { ModesSection } from '../landing/ModesSection'
import { Counter } from '../landing/Counter'
import { WhyAgentsSection } from '../landing/WhyAgentsSection'
import { HeadlessSection } from '../landing/HeadlessSection'
import { AgentsSection } from '../landing/AgentsSection'
import { LearnedSection } from '../landing/LearnedSection'
import { SdkSection } from '../landing/SdkSection'
import { KhpSection } from '../landing/KhpSection'
import { DownloadFinale } from '../landing/DownloadFinale'
import { PricingTeaser } from '../landing/PricingTeaser'
import { priceValues } from './price-values'
import { UniverseSection } from '../landing/UniverseSection'
import { ExploreSection } from '../landing/ExploreSection'
import { StickyDownloadBar } from '../landing/StickyDownloadBar'
import { NewsletterForm } from '@kition-websites/ui/islands/NewsletterForm'
import { SITE_LINKS } from '@kition-websites/content/site/site-links'
import { DEFAULT_LOCALE } from '@kition-websites/content/locales/locales'
import { fmt } from '@kition-websites/content/locales/format'
import { copyFor, localizedAddress } from '@kition-websites/ui/i18n/server'
import { useLocaleId } from '@kition-websites/ui/i18n/locale-context'
import { counterRows } from '../landing/counter-rows'
import { claimText } from '../../lib/claim-text'
import type { ReactNode } from 'react'

/**
 * The parts of the home page that run in the browser. The page file places each as an island in
 * its slot (pages/index.astro); rendered on its own (tests, the head), the page renders them in
 * place. Every other section is static: its entrance is lib/reveal.ts, its buttons the download
 * and copy scripts.
 */
export interface HomeIslands {
  hero?: ReactNode
  windows?: ReactNode
  fan?: ReactNode
  agentDemo?: ReactNode
  counter?: ReactNode
  khp?: ReactNode
  finale?: ReactNode
  newsletter?: ReactNode
  universe?: ReactNode
  stickyBar?: ReactNode
}

/**
 * The islands' props in a locale (docs/i18n.md: an island takes its words as props), counted and
 * worded when the page is built; the page file passes them to each island.
 */
export function homeIslandProps(locale: string) {
  const c = copyFor('home', locale)
  const english = locale === DEFAULT_LOCALE
  const kits = copyFor('kits', locale)
  const claims = copyFor('claims', locale)
  const dl = copyFor('chrome', locale).download
  const blurbs = english ? undefined : Object.fromEntries(Object.entries(kits).map(([id, k]) => [id, k.blurb]))
  return {
    hero: {
      agentClaim: claimText(claims, 'D60'),
      copy: { hero: c.hero, verbs: english ? undefined : Object.fromEntries(Object.entries(kits).map(([id, k]) => [id, k.verb])), dl, showcase: localizedAddress(locale, SITE_LINKS.showcase) },
    },
    windows: { copy: { windows: c.windows, blurbs, showcase: localizedAddress(locale, SITE_LINKS.showcase) } },
    fan: { copy: { fan: c.fan, blurbs } },
    agentDemo: { copy: c.agent },
    counter: {
      rows: counterRows(c.numbers, claimText(claims, 'D86')),
      copy: { label: c.numbers.label, title: c.numbers.title, numbers: english ? 'en-US' : locale },
    },
    khp: { copy: c.khp },
    finale: { copy: { finale: c.finale, dl } },
    universe: { copy: c.universe },
    sticky: { copy: { title: c.sticky.title, dl } },
  }
}

/** The English page's hero and numbers (the page's tests render them). */
export const HERO_PROPS = homeIslandProps(DEFAULT_LOCALE).hero
export const COUNTER_PROPS = homeIslandProps(DEFAULT_LOCALE).counter

export default function Home(islands: HomeIslands) {
  const locale = useLocaleId()
  const c = copyFor('home', locale)
  const p = homeIslandProps(locale)
  const FAQ = c.faq.items.map((item) => ({ ...item, a: fmt(item.a, priceValues(locale)) }))
  return (
    <div className="kl">
      <Seo
        displayFont
        title={fmt(c.seo.title, { kits: KITS.length })}
        description={fmt(c.seo.description, { kits: KITS.length })}
        jsonLd={[
          softwareApplicationJsonLd({ version: false }),
          organizationJsonLd(),
          websiteJsonLd(),
          faqPageJsonLd(FAQ),
          itemListJsonLd(c.seo.kitList, KITS.map((k) => ({ name: `Kition ${kitName(k.id)}`, url: kitPath(k.id) }))),
        ]}
      />
      {islands.hero ?? <Hero {...p.hero} />}
      <ThreeDoors />
      <Tape bands={['stats', 'kits']} />
      <UsersSection />
      {islands.windows ?? <KitWindows {...p.windows} />}
      {islands.fan ?? <KitFan {...p.fan} />}
      <CompactCta placement="compact-kits" />
      <Tape bands={['agent']} pink />
      {islands.agentDemo ?? <AgentDemo {...p.agentDemo} />}
      <ModesSection />
      <CompactCta placement="compact-agent" />
      <HeadlessSection />
      <AgentsSection />
      {islands.counter ?? <Counter {...p.counter} />}
      <WhyAgentsSection />
      <CompactCta placement="compact-numbers" />
      <LearnedSection />
      <Tape bands={['khp', 'kits']} />
      <SdkSection />
      <CompactCta placement="compact-sdk" />
      {islands.khp ?? <KhpSection {...p.khp} />}
      <CompactCta placement="compact-khp" />
      {islands.finale ?? <DownloadFinale {...p.finale} />}
      <section className="wrap nl-section" aria-label={c.newsletter}>
        {islands.newsletter ?? <NewsletterForm placement="home-close" anchor copy={copyFor('newsletter', locale)} />}
      </section>
      <PricingTeaser />
      <CompactCta placement="compact-pricing" />
      {islands.universe ?? <UniverseSection {...p.universe} />}
      <ExploreSection />
      <section id="faq" className="pad-y wrap faq" aria-labelledby="faq-title">
        <div className="grid sec-head">
          <div className="label">{c.faq.label}</div>
          <h2 className="d" id="faq-title">{c.faq.title}</h2>
        </div>
        <dl>
          {FAQ.map((item) => (
            <div key={item.q}>
              <dt>{item.q}</dt>
              <dd>{item.a}</dd>
            </div>
          ))}
        </dl>
      </section>
      {islands.stickyBar ?? <StickyDownloadBar {...p.sticky} />}
    </div>
  )
}
