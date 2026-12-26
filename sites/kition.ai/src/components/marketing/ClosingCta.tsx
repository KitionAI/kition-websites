import { Link } from '@kition-websites/ui/routed/router'
import { useLocale } from '@kition-websites/ui/routed/i18n'
import '@kition-websites/ui/styles/landing.css'
import '../../styles/pages.css'
import { siteHref } from '@kition-websites/ui/site'
import { SITE_LINKS } from '@kition-websites/content/site/site-links'
import { desktopReleased } from '@kition-websites/content/site/desktop-release'
import { useCopy } from '@kition-websites/ui/i18n/server'
import { rich } from '@kition-websites/ui/i18n/rich'

/**
 * The close of most kition.ai pages (the pages Google lists under kition.ai among them): the three
 * ways in, by who is reading (owner 2026-12-09): the desktop app, Kition in the agent you already
 * use (kition.ai/agents), and the SDK (developer.kition.ai); then the showcase.
 */
export function ClosingCta() {
  const { t, path } = useLocale()
  const chrome = useCopy('chrome')
  const c = chrome.closing
  const ways = [
    {
      eyebrow: c.yourselfEyebrow,
      title: 'Kition Desktop',
      text: c.yourselfText,
      cta: desktopReleased() ? t.hero.ctaPrimary : chrome.download.getDesktop,
      to: path('/download'),
      primary: true,
    },
    {
      eyebrow: c.agentEyebrow,
      title: c.agentTitle,
      text: c.agentText,
      cta: c.agentCta,
      to: path('/agents'),
    },
    {
      eyebrow: c.productEyebrow,
      title: c.productTitle,
      text: c.productText,
      cta: 'developer.kition.ai',
      href: siteHref('dev', '/'),
    },
  ]
  return (
    <div className="kl kl-flush">
      <section className="pg-sec wrap cc" aria-labelledby="closing-cta-title">
        <div className="pg-sec-head">
          <h2 className="d" id="closing-cta-title">{rich(c.title)}</h2>
        </div>
        <p className="cc-lede">{t.meta.description}</p>
        <ul className="kit-facts cc-ways">
          {ways.map((w) => (
            <li key={w.title} className="kit-fact">
              <span className="label">{w.eyebrow}</span>
              <h3 className="ft-h3">{w.title}</h3>
              <p>{w.text}</p>
              {w.to ? (
                <Link to={w.to} className={w.primary ? 'btn btn-primary' : 'btn btn-ghost'}>{w.cta} <span className="arr" aria-hidden="true">→</span></Link>
              ) : (
                <a href={w.href} className="btn btn-ghost">{w.cta} <span className="arr" aria-hidden="true">→</span></a>
              )}
            </li>
          ))}
        </ul>
        <p className="cc-foot">
          {rich(c.seeFirst, { a1: (x) => <a href={path(SITE_LINKS.showcase)} className="more">{x}</a> })}
          {' · '}
          <Link to={path('/pricing')} className="more">{t.nav.pricing}</Link>
        </p>
      </section>
    </div>
  )
}
