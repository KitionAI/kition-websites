import type { CSSProperties, ReactNode } from 'react'
import { ArrowRightIcon, CheckIcon } from '@kition/tessera/icons/react'
import { SITE_URL, siteHref } from '@kition-websites/ui/site'
import { SITE_LINKS } from '@kition-websites/content/site/site-links'
import { mainSiteKitHref } from '@kition-websites/ui/lib/main-site'
import { ogImage } from '@kition-websites/seo/og'
import { breadcrumbJsonLd, faqPageJsonLd, websiteJsonLd } from '@kition-websites/seo/jsonld'
import type { SeoProps } from '@kition-websites/seo/seo-props'
import { claim, isShown } from '@kition-websites/content/claims/claims'
import { FLAGS } from '@kition-websites/content/claims/flags'
import { KITS, kitColor } from '@kition-websites/content/kits/kits'
import { SOURCES, STACKS, connectionsFor, connectionsNote, oneYearlyForTeam, usd } from '@kition-websites/content/pages/one/one-compare'
import { fmt } from '@kition-websites/content/locales/format'
import { localePath } from '@kition-websites/content/locales/locales'
import type { Copy } from '@kition-websites/content/locales/namespaces'
import { copyFor, useCopy } from '@kition-websites/ui/i18n/server'
import { useHref, useLocaleId } from '@kition-websites/ui/i18n/locale-context'
import { rich } from '@kition-websites/ui/i18n/rich'
import { ClaimText } from '@kition-websites/ui/components/sites/ClaimText'
import { ComparisonTable } from '@kition-websites/ui/components/sites/ComparisonTable'
import { Faq, type FaqItem } from '@kition-websites/ui/components/sites/Faq'
import { OneShot, SHOT_SIZES, type OneShotPlacement } from '../OneShot'
import { ONE_KINDS, oneModule, oneModulePath, oneModuleShown } from '@kition-websites/content/pages/one/one-modules'
import { ClaimList, CloseCta, OneCta, PriceCards } from '../OneSite'
import { OnePage } from '../OnePage'

const TRUST = ['O1', 'O2', 'O3'] as const

/** The home page's screenshots; each caption (`one-home`'s `shots`) says what its picture shows. */
const SHOTS = {
  hero: { slug: 'home' },
  files: { slug: 'doc-following' },
  control: { slug: 'sharing' },
  ai: { slug: 'ai-draft' },
} satisfies Record<string, Pick<OneShotPlacement, 'slug'>>

const COMPOSE = `# compose.yaml (excerpt): MySQL, the migration, then One
services:
  mysql:
    image: mysql:8.0
    ports: ["127.0.0.1:8080:8080", "127.0.0.1:8081:8081"]
  migrate:
    image: \${KITION_ONE_IMAGE}
    network_mode: service:mysql
    command: ["db", "migrate"]
  one:
    image: \${KITION_ONE_IMAGE}
    network_mode: service:mysql
    depends_on:
      migrate: { condition: service_completed_successfully }
    volumes: ["one-data:/var/lib/kition-one"]

# .env: KITION_ONE_URL, KITION_ONE_KITS_URL,
#       KITION_ONE_SECRET_KEY, MYSQL_PASSWORD
$ docker compose up -d`

/** The FAQ, in order; an answer that states a claim names it in `needs` and is hidden with it. */
const FAQ: { id: keyof Copy<'one-home'>['faq']['items']; needs?: string }[] = [
  { id: 'data' },
  { id: 'offline', needs: 'O12' },
  { id: 'connections', needs: 'O13' },
  { id: 'upgrades', needs: 'O49' },
  { id: 'backups' },
  { id: 'sso' },
  { id: 'models', needs: 'O16' },
  { id: 'openSource' },
  { id: 'moveIn' },
]

/** The FAQ in `locale`: the shown items, the open-source answer with claim O79 in its words. */
function homeFaq(locale: string): FaqItem[] {
  const t = copyFor('one-home', locale).faq.items
  const claims = copyFor('claims-one', locale)
  return FAQ.filter((i) => !i.needs || isShown(claim(i.needs))).map(({ id }) => ({ q: t[id].q, a: fmt(t[id].a, id === 'openSource' ? { claim: claims.O79 } : {}) }))
}

/** The newsletter form at the end of the home page (an island, placed by the page): its props in `locale`. */
export const homeNewsletter = (locale: string) => ({
  placement: 'one-home',
  anchor: true,
  text: copyFor('one-home', locale).newsletter.text,
  copy: copyFor('newsletter', locale),
})

/** Whether the AI page is listed: the hero names AI among the apps only then. */
function showAiPage(): boolean {
  const aiPage = oneModule('ai')
  return aiPage !== undefined && oneModuleShown(aiPage)
}

/** The apps the hero names: AI only while its page is shown. */
const homeApps = (t: Copy<'one-home'>) => (showAiPage() ? t.apps.withAi : t.apps.withoutAi)

export function seo(locale = 'en'): SeoProps {
  const t = copyFor('one-home', locale)
  return {
    ogImage: ogImage('one-home'),
    title: t.seo.title,
    description: fmt(t.seo.description, { apps: homeApps(t) }),
    jsonLd: [websiteJsonLd(), breadcrumbJsonLd([{ name: 'Kition One', url: SITE_URL + localePath(locale, '/') }]), faqPageJsonLd(homeFaq(locale))],
  }
}

/**
 * The home page in `locale`. Its interactive parts are islands the page passes in: the page strip
 * (`strip`), the module showcase (`showcase`) and the newsletter form (`newsletter`).
 */
export default function OneHome({ locale = 'en', ...islands }: { locale?: string } & HomeIslands) {
  return (
    <OnePage locale={locale}>
      <HomeBody {...islands} />
    </OnePage>
  )
}

interface HomeIslands { strip?: ReactNode; showcase?: ReactNode; newsletter?: ReactNode }

function HomeBody({ strip, showcase, newsletter }: HomeIslands) {
  const locale = useLocaleId()
  const t = useCopy('one-home')
  const common = useCopy('one-common')
  const mods = useCopy('one-modules')
  const notes = useCopy('one-compare')
  const href = useHref()
  const faq = homeFaq(locale)
  const shownTrust = TRUST.filter((id) => isShown(claim(id)))
  // The AI pillar states O15–O17 and links to the AI module: it goes when none of them is shown.
  const showAi = ['O15', 'O16', 'O17'].some((id) => isShown(claim(id)))
  const showAiLink = showAiPage()
  // Section numbers count only the sections on the page.
  const apps = homeApps(t)
  const sections = ['files', 'modules', 'control', ...(showAi ? ['ai'] : []), 'install', 'compare', 'kits']
  const num = (id: string) => String(sections.indexOf(id) + 1).padStart(2, '0')
  const shot = (key: keyof typeof SHOTS): OneShotPlacement => ({ slug: SHOTS[key].slug, caption: t.shots[key] })
  const oneCell = (people: number) => fmt(common.compare.oneCell, { price: usd(oneYearlyForTeam(people)), connections: connectionsFor(people) })

  return (
    <div className="kl">
      {/* 1. Hero */}
      <header className="pg-hero wrap op-hero">
        <p className="label">Kition One</p>
        <h1 className="d">{rich(t.hero.title)}</h1>
        <div className="op-hero-split">
          <p className="pg-lede">
            {fmt(t.hero.lede, { apps })}{' '}
            <ClaimText id="O2" />
          </p>
          <div>
            <OneCta placement="one-home-hero" />
            <ul className="op-trust" aria-label={t.hero.glance}>
              {shownTrust.map((id) => (
                <li key={id} data-claim={id}><CheckIcon size={13} aria-hidden="true" />{t.hero.trust[id]}</li>
              ))}
            </ul>
          </div>
        </div>
        <div className="op-hero-art"><OneShot shot={shot('hero')} hero sizes={SHOT_SIZES.hero} /></div>
        {/* 2. The page strip: apps, then kinds of file */}
        {strip}
      </header>

      {/* 3. Pillar 1: every pro file */}
      <section className="pg-sec wrap" aria-labelledby="one-files">
        <div className="pg-sec-head"><h2 className="d" id="one-files">{t.files.title}</h2><span className="label">{num('files')} · {t.files.label}</span></div>
        <div className="op-split">
          <div className="op-copy">
            <p className="op-body">{t.files.body}</p>
            <ClaimList ids={['O4', 'O5', 'O6', 'O83', 'O76']} />
            <ul className="op-kinds" aria-label={t.files.kinds}>
              {ONE_KINDS.map((k) => {
                const page = k.page ? oneModule(k.page) : undefined
                const body = <><b>{mods.kinds[k.kit]}</b>{k.opens.join(' ')}{k.soon && <i className="op-soon">{mods.soon}</i>}</>
                const style = { '--c': kitColor(k.kit) } as CSSProperties
                const kitHref = mainSiteKitHref(k.kit)
                return (
                  <li key={k.kit}>
                    {page && oneModuleShown(page)
                      ? <a className="op-type" href={href(oneModulePath(page.slug))} style={style}>{body}</a>
                      : kitHref
                        ? <a className="op-type" href={href(kitHref)} style={style}>{body}</a>
                        : <span className="op-type" style={style}>{body}</span>}
                  </li>
                )
              })}
            </ul>
            <a className="op-more" href={href('/product/docs')}>{t.files.more} <ArrowRightIcon size={16} aria-hidden="true" /></a>
          </div>
          <OneShot shot={shot('files')} sizes={SHOT_SIZES.split} />
        </div>
      </section>

      {/* 4. Module showcase */}
      <section className="pg-sec wrap" id="showcase" aria-labelledby="one-modules">
        <div className="pg-sec-head"><h2 className="d" id="one-modules">{t.modules.title}</h2><span className="label">{num('modules')} · {t.modules.label}</span></div>
        {showcase}
      </section>

      {/* 5. Pillar 2: your servers */}
      <section className="pg-sec wrap" aria-labelledby="one-servers">
        <div className="pg-sec-head"><h2 className="d" id="one-servers">{t.control.title}</h2><span className="label">{num('control')} · {t.control.label}</span></div>
        <div className="op-split rev">
          <div className="op-copy">
            <p className="op-body">{t.control.body}</p>
            <ClaimList ids={['O8', 'O9', 'O10', 'O11', 'O3', 'O74', 'O69', 'O12', 'O13']} />
            <a className="op-more" href={href('/security')}>{t.control.more} <ArrowRightIcon size={16} aria-hidden="true" /></a>
          </div>
          <OneShot shot={shot('control')} sizes={SHOT_SIZES.split} />
        </div>
      </section>

      {/* 6. Pillar 3: AI drafts */}
      {showAi && (
        <section className="pg-sec wrap" aria-labelledby="one-ai">
          <div className="pg-sec-head"><h2 className="d" id="one-ai">{t.ai.title}</h2><span className="label">{num('ai')} · {t.ai.label}</span></div>
          <div className="op-split">
            <div className="op-copy">
              <ol className="op-steps">
                {Object.entries(t.ai.steps).map(([id, step]) => (
                  <li key={id}><div><b>{step.title}</b><span>{step.text}</span></div></li>
                ))}
              </ol>
              <ClaimList ids={['O15', 'O16', 'O17']} />
              {showAiLink && <a className="op-more" href={href('/product/ai')}>{t.ai.more} <ArrowRightIcon size={16} aria-hidden="true" /></a>}
            </div>
            <OneShot shot={shot('ai')} sizes={SHOT_SIZES.split} />
          </div>
        </section>
      )}

      {/* 7. Install */}
      <section className="pg-sec wrap" aria-labelledby="one-install">
        <div className="pg-sec-head"><h2 className="d" id="one-install">{isShown(claim('O18')) ? t.install.title : t.install.titleWithoutClaim}</h2><span className="label">{num('install')} · {t.install.label}</span></div>
        <div className="op-split even top">
          <div className="op-copy">
            <p className="op-body"><ClaimText id="O18" /> {t.install.body}</p>
            <ol className="op-steps">
              {Object.entries(t.install.steps).map(([id, step]) => (
                <li key={id}><div><b>{rich(step.title)}</b><span>{step.text}</span></div></li>
              ))}
            </ol>
            <a className="op-more" href={href('/self-hosting')}>{t.install.more} <ArrowRightIcon size={16} aria-hidden="true" /></a>
          </div>
          <div className="code">
            <span className="file">{FLAGS.onePublic ? 'compose.yaml' : `compose.yaml · ${t.install.imageAtLaunch}`}</span>
            <pre><code>{COMPOSE}</code></pre>
          </div>
        </div>
      </section>

      {/* 8. Comparison */}
      <section className="pg-sec wrap op-compare" aria-labelledby="one-compare">
        <div className="pg-sec-head"><h2 className="d" id="one-compare">{t.compare.title}</h2><span className="label">{num('compare')} · {t.compare.label}</span></div>
        <ComparisonTable
          caption={t.compare.caption}
          columns={['Kition One', ...STACKS.map((s) => s.name)]}
          rows={[
            { feature: common.compare.plansCompared, values: ['Kition One', ...STACKS.map((s) => s.plans)] },
            { feature: t.compare.ownServers, values: ['yes', 'no', t.compare.ownServersConfluenceGoogle, t.compare.ownServersLark] },
            ...[20, 50].map((n) => ({ feature: fmt(t.compare.yearlyFor, { people: n }), values: [oneCell(n), ...STACKS.map((s) => usd(s.yearly(n)))] })),
          ]}
          asOf={fmt(t.compare.asOf, { asOf: notes.asOf })}
          sources={Object.entries(SOURCES).map(([id, s]) => ({ ...s, name: notes.sources[id as keyof typeof SOURCES] }))}
          copy={useCopy('comparison-table')}
        />
        <p className="op-small" style={{ marginTop: 14 }}>{connectionsNote(notes.connections)}</p>
        <p className="op-small" style={{ marginTop: 8 }}>{notes.stacks}</p>
        <div className="op-only">
          <h3 className="op-h4">{t.compare.onlyInOne}</h3>
          <ClaimList ids={['O4', 'O15', 'O3', 'O20']} cols={2} />
        </div>
      </section>

      {/* 9. Built with the Kition SDK */}
      <section className="pg-sec wrap" aria-labelledby="one-kits">
        <div className="pg-sec-head"><h2 className="d" id="one-kits">{t.kits.title}</h2><span className="label">{num('kits')} · {t.kits.label}</span></div>
        <div className="op-split even">
          <div className="op-copy">
            <p className="op-body">{t.kits.body}</p>
            <ClaimList ids={['O77', 'O78', 'O79']} />
            <ul className="op-oss" aria-label={t.kits.oss}>
              <li><a className="op-more" href={`${SITE_LINKS.githubOrg}/kition-sdk`}>{t.kits.sdkOnGithub} <ArrowRightIcon size={16} aria-hidden="true" /></a></li>
              <li><a className="op-more" href={href(siteHref('dev'))}>{t.kits.kitsOnDev} <ArrowRightIcon size={16} aria-hidden="true" /></a></li>
              <li><a className="op-more" href={SITE_LINKS.githubRepo}>{t.kits.desktopOnGithub} <ArrowRightIcon size={16} aria-hidden="true" /></a></li>
            </ul>
          </div>
          <div className="op-stack" role="img" aria-label={t.kits.stack}>
            <div className="op-stack-top"><b>Kition One</b><span className="op-small">{t.kits.stackTop}</span></div>
            <div className="op-stack-row">
              <div className="op-stack-cell">
                <b>{t.kits.kitsCell}</b>
                <span>{fmt(t.kits.kitsCellText, { kits: KITS.length })}</span>
                <div className="op-stack-kits">{KITS.map((k) => <i key={k.id} style={{ '--c': k.color } as CSSProperties} />)}</div>
              </div>
              <div className="op-stack-cell"><b>{t.kits.liveCell}</b><span>{t.kits.liveCellText}</span></div>
              <div className="op-stack-cell"><b>{t.kits.serverCell}</b><span>{t.kits.serverCellText}</span></div>
            </div>
          </div>
        </div>
      </section>

      {/* 10. Pricing teaser */}
      <section className="pg-sec wrap" aria-labelledby="one-pricing">
        <div className="pg-sec-head"><h2 className="d" id="one-pricing">{t.pricing.title}</h2><a className="op-more" href={href('/pricing')}>{t.pricing.more} <ArrowRightIcon size={16} aria-hidden="true" /></a></div>
        <PriceCards />
      </section>

      {/* 11. FAQ */}
      <section className="pg-sec wrap" aria-labelledby="one-faq">
        <div className="pg-sec-head"><h2 className="d" id="one-faq">{t.faq.title}</h2></div>
        <Faq items={faq} />
      </section>

      <section className="pg-sec wrap nl-section" aria-label={t.newsletter.label}>
        {newsletter}
      </section>

      {/* 12. Closing CTA */}
      <CloseCta
        title={t.close.title}
        text={rich(t.close.text, { a1: (children) => <a className="op-more" href={href('/partners')}>{children}</a> })}
        placement="one-home-close"
      />
    </div>
  )
}
