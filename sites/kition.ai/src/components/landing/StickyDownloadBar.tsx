import { useEffect, useState, type CSSProperties } from 'react'
import { downloadAttrs, type DownloadWords } from '@kition-websites/ui/lib/download'
import { fmt } from '@kition-websites/content/locales/format'
import HOME from '@kition-websites/content/locales/en/home.json'
import CHROME from '@kition-websites/content/locales/en/chrome.json'
import { useDownloadView } from '@kition-websites/ui/lib/use-download-view'
import { latinNames } from '@kition-websites/ui/i18n/latin-names'

const CHIPS = ['#8b7cf0', '#ff64c8', '#ff9a55', '#4ccbf0']

/** The bar shows once the hero has scrolled away, and hides while the finale or the footer is on screen. */
export function stickyBarVisible({ heroGone, finaleVisible, footerVisible }: {
  heroGone: boolean
  finaleVisible: boolean
  footerVisible: boolean
}) {
  return heroGone && !finaleVisible && !footerVisible
}

/** A slim download bar fixed to the bottom of the screen between the hero and the finale. */
/** The bar's words in the page's language (an island: its props carry them). */
export interface StickyCopy { title: string; dl: DownloadWords }

export function StickyDownloadBar({ copy = { title: HOME.sticky.title, dl: CHROME.download } }: { copy?: StickyCopy }) {
  const dl = useDownloadView(copy.dl)
  const [on, setOn] = useState(false)

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return
    const hero = document.querySelector<HTMLElement>('.kl .hero')
    const finale = document.querySelector<HTMLElement>('.kl .dl')
    const footer = document.querySelector<HTMLElement>('footer')
    if (!hero) return
    const seen = new Map<Element, boolean>()
    const io = new IntersectionObserver((es) => {
      es.forEach((e) => seen.set(e.target, e.isIntersecting))
      setOn(stickyBarVisible({
        heroGone: !seen.get(hero) && hero.getBoundingClientRect().bottom < 0,
        finaleVisible: !!finale && !!seen.get(finale),
        footerVisible: !!footer && !!seen.get(footer),
      }))
    })
    for (const el of [hero, finale, footer]) if (el) io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <aside className={`dbar${on ? ' on' : ''}`} aria-label="Kition Desktop" aria-hidden={!on} inert={!on}>
      <span className="chips" aria-hidden="true">
        {CHIPS.map((c) => <i key={c} style={{ '--c': c } as CSSProperties} />)}
      </span>
      <span className="txt">
        <b>{copy.title}</b>
        <span className="label">{latinNames(fmt(copy.dl.meta, { note: dl.note ?? copy.dl.noAccount }))}</span>
      </span>
      <button type="button" className="btn btn-primary" {...downloadAttrs('sticky-bar')}>
        <span data-download-text="label">{dl.label}</span> <span className="arr" aria-hidden="true">{dl.released ? '↓' : '→'}</span>
      </button>
    </aside>
  )
}
