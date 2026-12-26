import { Link } from '@kition-websites/ui/routed/router'
import { siteHref } from '@kition-websites/ui/site'
import { desktopReleased } from '@kition-websites/content/site/desktop-release'
import { useCopy } from '@kition-websites/ui/i18n/server'
import { useHref } from '@kition-websites/ui/i18n/locale-context'

/** The three front doors (D15): one card, one action each. */
export function ThreeDoors() {
  const c = useCopy('home').doors
  const chrome = useCopy('chrome')
  const here = useHref()
  const DOORS = [
    { who: c.desktopWho, name: 'Kition Desktop', line: c.desktopLine, cta: desktopReleased() ? chrome.download.free : chrome.download.getDesktop, href: '/download', internal: true },
    { who: c.oneWho, name: 'Kition One', line: c.oneLine, cta: c.oneCta, href: here(siteHref('one')), internal: false },
    { who: c.devWho, name: 'Kition SDK', line: c.devLine, cta: c.devCta, href: siteHref('dev'), internal: false },
  ]
  return (
    <section className="pg-sec wrap" aria-labelledby="doors-title">
      <div className="pg-sec-head">
        <h2 className="d" id="doors-title">{c.title}</h2>
      </div>
      <div className="kit-facts">
        {DOORS.map((d) => (
          <article key={d.name} className="kit-fact">
            <p className="label">{d.who}</p>
            <h3 className="text-h4 text-ink mt-2">{d.name}</h3>
            <p className="mt-2 text-sm text-white/70">{d.line}</p>
            {d.internal ? (
              <Link to={d.href} className="more">{d.cta} →</Link>
            ) : (
              <a href={d.href} className="more">{d.cta} →</a>
            )}
          </article>
        ))}
      </div>
    </section>
  )
}
