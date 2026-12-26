import type { CSSProperties } from 'react'
import { ArrowRightIcon } from '@kition/tessera/icons/react'
import { SITE_URL } from '@kition-websites/ui/site'
import { ogImage } from '@kition-websites/seo/og'
import { breadcrumbJsonLd } from '@kition-websites/seo/jsonld'
import type { SeoProps } from '@kition-websites/seo/seo-props'
import { claim, isShown } from '@kition-websites/content/claims/claims'
import { KITS, findKit, kitColor } from '@kition-websites/content/kits/kits'
import { mainSiteKitHref } from '@kition-websites/ui/lib/main-site'
import {
  ONE_GROUP_LABEL,
  oneModule,
  oneModulePath,
  oneModuleShown,
  shownOneModules,
  type OneModuleContent,
} from '@kition-websites/content/pages/one/one-modules'
import { OneShot, SHOT_SIZES } from '../OneShot'
import { ClaimList, CloseCta, OneCta } from '../OneSite'

/** The pages in two groups, apps first, then kinds of file (the product's own two levels). */
export function OnePageNav({ current }: { current?: string }) {
  const pages = shownOneModules()
  return (
    <nav className="op-modnav" aria-label="Apps and kinds of file">
      {(['app', 'kind'] as const).map((group) => (
        <div key={group} className="op-modnav-g">
          <span className="label op-small">{ONE_GROUP_LABEL[group]}</span>
          {pages.filter((o) => o.group === group).map((o) => (
            <a
              key={o.slug}
              href={oneModulePath(o.slug)}
              aria-current={o.slug === current ? 'page' : undefined}
              style={{ '--c': kitColor(o.colorKit) } as CSSProperties}
            >
              <i aria-hidden="true" />{o.name}
            </a>
          ))}
        </div>
      ))}
    </nav>
  )
}

/** A kind of file's page: where it is made and opened, and the formats it opens. */
function WhereItLives({ m }: { m: OneModuleContent }) {
  return (
    <section className="pg-sec wrap" aria-labelledby="mod-where">
      <div className="pg-sec-head"><h2 className="d" id="mod-where">A kind of file in Docs</h2></div>
      <div className="op-split even top">
        <div className="op-copy">
          <p className="op-body">
            {m.name} are not a separate app. Make one with New in Docs or on Home, or upload one, and it lives in a folder
            of a space like every other file, with the same permissions, version history and share links. It opens in its
            own browser tab, with the comments panel, the people editing it and the AI on that file.
          </p>
          <a className="op-more" href={oneModulePath('docs')}>See Docs <ArrowRightIcon size={16} aria-hidden="true" /></a>
        </div>
        <div>
          <p className="label op-small">Opens</p>
          <div className="op-types" style={{ marginTop: 10 }}>
            {(m.formats ?? []).map((f) => <span key={f} className="op-type">{f}</span>)}
          </div>
        </div>
      </div>
    </section>
  )
}

/**
 * The pages `/product/<slug>` has: every shown module. A page whose claims are all hidden has no
 * page. A page that moved (ONE_PAGE_MOVED, /product/drive) is answered by the server with a 301.
 */
export const modulePaths = () => shownOneModules().map((m) => m.slug)

/** The module a page shows; fails for a slug that has no page. */
function shownModule(slug: string): OneModuleContent {
  const found = oneModule(slug)
  if (!found || !oneModuleShown(found)) throw new Error(`no One page for /product/${slug}`)
  return found
}

export function seo(slug: string): SeoProps {
  const m = shownModule(slug)
  return {
    ogImage: ogImage(`one-product-${m.slug}`),
    title: m.title,
    description: m.description,
    jsonLd: breadcrumbJsonLd([
      { name: 'Kition One', url: SITE_URL + '/' },
      { name: m.name, url: SITE_URL + oneModulePath(m.slug) },
    ]),
  }
}

export default function OneModulePage({ slug }: { slug: string }) {
  const m = shownModule(slug)

  const color = kitColor(m.colorKit)
  const scenarios = m.scenarios.filter((s) => !s.needs || isShown(claim(s.needs)))
  const kits = m.kits === 'all' ? KITS : m.kits.map((id) => findKit(id)).filter((k) => k !== undefined)
  const kind = m.group === 'kind'

  return (
    <div className="kl" style={{ '--c': color } as CSSProperties}>
      <header className="pg-hero wrap op-hero">
        <p className="label" style={{ color }}>Kition One · {kind ? `${m.name}, a kind of file in Docs` : m.name}</p>
        <h1 className="d op-mod-h1">{m.line}</h1>
        <div className="op-hero-split">
          <p className="pg-lede">{m.lede}</p>
          <OneCta placement={`one-${m.slug}-hero`} />
        </div>
        <OnePageNav current={m.slug} />
        <div className="op-hero-art"><OneShot shot={m.shot} hero sizes={SHOT_SIZES.hero} /></div>
      </header>

      {/* Every scenario can depend on a hidden claim (FLAGS.showLaunch / showLater): no empty section. */}
      {scenarios.length > 0 && (
        <section className="pg-sec wrap" aria-labelledby="mod-scenarios">
          <div className="pg-sec-head"><h2 className="d" id="mod-scenarios">How teams use it</h2><span className="label">{scenarios.length} {scenarios.length === 1 ? 'scenario' : 'scenarios'}</span></div>
          <div className="op-scen">
            {scenarios.map((s, i) => (
              <article key={s.title}>
                <span className="n">0{i + 1}</span>
                <h3>{s.title}</h3>
                <p className="sit">{s.situation}</p>
                <p className="act"><b>In One</b>{s.inOne}</p>
              </article>
            ))}
          </div>
        </section>
      )}

      <section className="pg-sec wrap" aria-labelledby="mod-features">
        <div className="pg-sec-head"><h2 className="d" id="mod-features">{kind ? 'What the editor does' : `What’s in ${m.name}`}</h2></div>
        <div className="op-split even top">
          <div className="op-copy">
            <p className="op-body">
              {m.name} {kind ? 'are' : 'is'} part of every Kition One plan, with the same spaces, permissions, audit log and backups
              as the rest of the workspace.
            </p>
            <div>
              <p className="label op-small">Runs on</p>
              <div className="op-types" style={{ marginTop: 10 }}>
                {kits.map((k) => (
                  <a key={k.id} className="op-type" href={mainSiteKitHref(k.id)} style={{ '--c': k.color } as CSSProperties}>
                    Kition {k.id}
                  </a>
                ))}
              </div>
            </div>
          </div>
          <ClaimList ids={m.features} cols={2} className="op-feature-list" />
        </div>
      </section>

      {kind && <WhereItLives m={m} />}

      <section className="pg-sec wrap" aria-labelledby="mod-works">
        <div className="pg-sec-head"><h2 className="d" id="mod-works">Works with</h2></div>
        <div className="op-works">
          {m.worksWith.map((slug2) => oneModule(slug2)!).filter(oneModuleShown).map((o) => {
            return (
              <a key={o.slug} href={oneModulePath(o.slug)} style={{ '--c': kitColor(o.colorKit) } as CSSProperties}>
                <span className="nm"><i className="op-dot" style={{ '--c': kitColor(o.colorKit) } as CSSProperties} />{o.name}</span>
                <span className="ln">{o.line}</span>
                <span className="op-more">See {o.name} <ArrowRightIcon size={16} aria-hidden="true" /></span>
              </a>
            )
          })}
        </div>
      </section>

      <CloseCta
        title={`Try ${m.name} on your own server`}
        text={`${claim('O56').text} ${claim('O2').text}`}
        placement={`one-${m.slug}-close`}
      />
    </div>
  )
}
