import '@kition-websites/ui/styles/landing.css'
import '../../../styles/pages.css'
import { Link } from '@kition-websites/ui/routed/router'
import { useLocale, SITE_URL } from '@kition-websites/ui/routed/i18n'
import { FEATURES } from '@kition-websites/content/pages/features/features'
import { KITS, kitName, kitPath } from '@kition-websites/content/kits/kits'
import { CREATE_MENU } from '@kition-websites/content/kits/kit-groups.mjs'
import { DESKTOP_VERSION } from '@kition-websites/content/site/desktop-release'
import { Seo, breadcrumbJsonLd } from '@kition-websites/ui/routed/seo'
import { ClosingCta } from '../../marketing/ClosingCta'
import { fmt } from '@kition-websites/content/locales/format'
import { useCopy } from '@kition-websites/ui/i18n/server'
import { rich } from '@kition-websites/ui/i18n/rich'

/** kition.ai/features: the sixteen kits by create-menu group, the agent, and the feature pages. */
export default function FeaturesIndex() {
  const { t, path } = useLocale()
  const c = useCopy('features')
  const kits = useCopy('kits')
  const groups = useCopy('kit-groups') as Record<string, string>
  const list = useCopy('feature-list') as Record<string, { label: string; teaser: string }>
  /** What the agent does with the kits, each point a fact of the product (claims D60, D9). */
  const AGENT_POINTS = c.agentPoints.map((p) => [p.title, p.body] as const)
  const FILE_POINTS = c.filesPoints.map((p) => [p.title, p.body] as const)
  return (
    <>
    <div className="kl kl-flush">
      <Seo
        displayFont
        title={c.seo.title}
        description={fmt(c.seo.description, { version: DESKTOP_VERSION })}
        jsonLd={breadcrumbJsonLd([
          { name: t.meta.siteName, url: SITE_URL + path('/') },
          { name: t.pageLabels.features, url: SITE_URL + path('/features') },
        ])}
      />
      <header className="pg-hero wrap">
        <p className="label">{fmt(c.eyebrow, { version: DESKTOP_VERSION })}</p>
        <h1 className="d">{c.title}</h1>
        <p className="pg-lede">{c.lede}</p>
      </header>

      <section className="pg-sec wrap" aria-labelledby="ft-kits">
        <div className="pg-sec-head"><h2 className="d" id="ft-kits">{c.kitsTitle}</h2><span className="label">01</span></div>
        {CREATE_MENU.map((g) => (
          <div key={g.id} className="ft-group">
            <p className="label ft-group-label">{groups[g.id] ?? g.label}</p>
            <ul className="ft-kits">
              {g.kits.map((id) => {
                const k = KITS.find((x) => x.id === id)!
                return (
                  <li key={id} style={{ ['--c' as string]: k.color }}>
                    <a href={kitPath(id)}>
                      <span className="ft-kit-top"><i aria-hidden="true" /><b>{kitName(id)}</b><span>{kits[id]?.blurb ?? k.blurb}</span></span>
                      <span className="ft-kit-sum">{kits[id]?.summary ?? k.summary}</span>
                      <span className="ft-kit-fmt">{k.opens.map((f) => <code key={f}>.{f}</code>)}</span>
                    </a>
                  </li>
                )
              })}
            </ul>
          </div>
        ))}
        <p className="pg-note"><Link className="more" to="https://kition.ai/showcase">{c.showcase} <span aria-hidden="true">→</span></Link></p>
      </section>

      <section className="pg-sec wrap" aria-labelledby="ft-agent">
        <div className="pg-sec-head"><h2 className="d" id="ft-agent">{c.agentTitle}</h2><span className="label">02</span></div>
        <ul className="kit-facts">
          {AGENT_POINTS.map(([h, p]) => (
            <li key={h} className="kit-fact"><h3 className="ft-h3">{h}</h3><p>{p}</p></li>
          ))}
        </ul>
      </section>

      <section className="pg-sec wrap" aria-labelledby="ft-files">
        <div className="pg-sec-head"><h2 className="d" id="ft-files">{c.filesTitle}</h2><span className="label">03</span></div>
        <ul className="kit-facts">
          {FILE_POINTS.map(([h, p]) => (
            <li key={h} className="kit-fact"><h3 className="ft-h3">{h}</h3><p>{p}</p></li>
          ))}
        </ul>
      </section>

      <section className="pg-sec wrap" aria-labelledby="ft-elsewhere">
        <div className="pg-sec-head"><h2 className="d" id="ft-elsewhere">{c.elsewhereTitle}</h2><span className="label">04</span></div>
        <div className="kit-facts">
          <div className="kit-fact">
            <p>{rich(c.elsewhereAgent)}</p>
            <Link className="more" to="/agents">{c.elsewhereAgentCta} <span aria-hidden="true">→</span></Link>
          </div>
          <div className="kit-fact">
            <p>{c.elsewhereSdk}</p>
            <a className="more" href="https://developer.kition.ai/">developer.kition.ai <span aria-hidden="true">→</span></a>
          </div>
        </div>
      </section>

      <section className="pg-sec wrap" aria-labelledby="ft-more">
        <div className="pg-sec-head"><h2 className="d" id="ft-more">{c.moreTitle}</h2><span className="label">05</span></div>
        <ul className="ft-more">
          {FEATURES.map((f) => (
            <li key={f.slug}>
              <Link to={path(`/features/${f.slug}`)}>
                <b>{list[f.slug]?.label ?? f.label}</b>
                <span>{list[f.slug]?.teaser ?? f.teaser}</span>
              </Link>
            </li>
          ))}
        </ul>
        <p className="pg-note"><Link className="more" to={path('/docs')}>{c.guides} <span aria-hidden="true">→</span></Link></p>
      </section>

    </div>
    <ClosingCta />
    </>
  )
}
