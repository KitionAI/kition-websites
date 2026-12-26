import '@kition-websites/ui/styles/landing.css'
import '../../styles/pages.css'
import { ogImage } from '@kition-websites/seo/og'
import { KHP_CAPS, KHP_GUARANTEES, KHP_PAGE, LAYERS } from '@kition-websites/content/pages/khp'
import HOME from '@kition-websites/content/locales/en/home.json'
import { siteHref } from '@kition-websites/ui/site'
import { Link } from '@kition-websites/ui/routed/router'
import { rich } from '@kition-websites/ui/i18n/rich'
import { CompactCta } from '../landing/CompactCta'
import { SITE_URL } from '@kition-websites/ui/routed/i18n'
import { pad } from '../../lib/kit-layout'
import { Seo, breadcrumbJsonLd } from '@kition-websites/ui/routed/seo'

const SPEC = 'https://github.com/kitharness/kitharness'

/** kition.ai/khp: KHP and the two layers under it (content/pages/khp.ts). */
export default function Khp() {
  const c = KHP_PAGE
  return (
    <div className="kl">
      <Seo
        displayFont
        ogImage={ogImage('khp')}
        title={c.title}
        description={c.description}
        jsonLd={breadcrumbJsonLd([
          { name: 'Home', url: SITE_URL + '/' },
          { name: 'KHP', url: SITE_URL + '/khp' },
        ])}
      />
      <header className="pg-hero wrap">
        <p className="label">KHP</p>
        <h1 className="d">{c.h1}</h1>
        <p className="pg-lede pg-lede-big">{c.lede}</p>
      </header>

      <section className="pg-sec wrap" aria-labelledby="khp-layers">
        <div className="pg-sec-head"><h2 className="d" id="khp-layers">{c.layers.title}</h2><span className="label">01</span></div>
        <p className="pg-sec-lede">{c.layers.intro}</p>
        <div className="khp-grid layers">
          {LAYERS.map((layer, i) => (
            <article key={layer.id} className="cap layer">
              <div className="cap-top label"><span>{layer.name}</span><span aria-hidden="true">{pad(i + 1)}</span></div>
              <div><h3>{layer.id}</h3><p>{HOME.khp.layers[layer.id]}</p></div>
            </article>
          ))}
        </div>
      </section>

      <section className="pg-sec wrap" aria-labelledby="khp-caps">
        <div className="pg-sec-head"><h2 className="d" id="khp-caps">{c.caps.title}</h2><span className="label">02</span></div>
        <p className="pg-sec-lede">{c.caps.intro}</p>
        <ol className="khp-grid khp-five">
          {KHP_CAPS.map(([name, body], i) => (
            <li key={name} className="cap">
              <div className="cap-top label" aria-hidden="true">
                <span>{pad(i + 1)}</span>
                <span className="arrow">{i === KHP_CAPS.length - 1 ? '↺' : '→'}</span>
              </div>
              <div><h3>{name}</h3><p>{body}</p></div>
            </li>
          ))}
        </ol>
        <div className="khp-foot">
          <p>{rich(c.foot, { span: (x) => <span>{x}</span> })}</p>
          <a className="btn btn-ghost" href={siteHref('dev', LAYERS[0].doc)}>How KHP works <span className="arr" aria-hidden="true">→</span></a>
        </div>
      </section>

      <section className="pg-sec wrap" aria-labelledby="khp-guarantees">
        <div className="pg-sec-head"><h2 className="d" id="khp-guarantees">{c.guarantees.title}</h2><span className="label">03</span></div>
        <ul className="kit-facts">
          {KHP_GUARANTEES.map((g) => (
            <li key={g.title} className="kit-fact"><h3>{g.title}</h3><p>{g.body}</p></li>
          ))}
        </ul>
      </section>

      <section className="pg-sec wrap" aria-labelledby="khp-under">
        <div className="pg-sec-head"><h2 className="d" id="khp-under">{c.under.title}</h2><span className="label">04</span></div>
        <div className="kit-facts">
          {([['KCA', c.under.kca], ['KDM', c.under.kdm]] as const).map(([id, s]) => (
            <div key={id} className="kit-fact">
              <h3>{s.title}</h3>
              <p>{s.body}</p>
              <a className="more" href={siteHref('dev', LAYERS.find((l) => l.id === id)!.doc)}>{s.more} <span aria-hidden="true">→</span></a>
            </div>
          ))}
        </div>
      </section>

      <section className="pg-sec wrap" aria-labelledby="khp-open">
        <div className="pg-sec-head"><h2 className="d" id="khp-open">{c.open.title}</h2><span className="label">05</span></div>
        <div className="kit-facts">
          <div className="kit-fact">
            <h3>An open protocol</h3>
            <p>{c.open.body}</p>
            <a className="more" href={SPEC} target="_blank" rel="noopener">{c.open.more} <span aria-hidden="true">↗</span></a>
            <a className="more" href="https://kitharness.org" target="_blank" rel="noopener">kitharness.org <span aria-hidden="true">↗</span></a>
          </div>
          <div className="kit-fact">
            <h3>{c.agents.title}</h3>
            <p>{c.agents.body}</p>
            <Link className="more" to="/agents">{c.agents.more} <span aria-hidden="true">→</span></Link>
          </div>
        </div>
      </section>
      <CompactCta placement="compact-khp-page" label="khp" say="Every kit speaks KHP. Get them all." />
    </div>
  )
}
