import HOME from '@kition-websites/content/locales/en/home.json'
import CHROME from '@kition-websites/content/locales/en/chrome.json'
import { rich } from '@kition-websites/ui/i18n/rich'
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { downloadAttrs, type DownloadWords } from '@kition-websites/ui/lib/download'
import { useDownloadView, useWhichMac } from '@kition-websites/ui/lib/use-download-view'
import { MacDownloads } from '../marketing/MacDownloads'
import { canAnimate } from './motion'
import { graphemes } from '../../lib/graphemes'

const HOP = ['#ff64c8', '#ffd84a', '#7dffb2', '#8fd8ff', '#ff64c8']

/** The entrance lasts DUR ms; the class is removed a little after it ends. */
const DUR = 1000

/**
 * The closing download: one screen of purple ending on "Download free." and both platforms (before
 * the first release: "Out in December." and "Build from source"). It
 * scrolls like any other section. The first time it comes into view a small purple button grows
 * into the full panel, once, in about a second. The prerendered page and reduced motion show the
 * full panel.
 */
/** The section's words in the page's language (an island: its props carry them). */
export interface FinaleCopy { finale: typeof HOME.finale; dl: DownloadWords }

export function DownloadFinale({ copy = { finale: HOME.finale, dl: CHROME.download } }: { copy?: FinaleCopy }) {
  const f = copy.finale
  const dl = useDownloadView(copy.dl)
  const whichMac = useWhichMac()
  const [lead, word] = dl.released ? [f.lead, f.word] : [f.leadBefore, f.wordBefore]
  const secRef = useRef<HTMLElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const wordRef = useRef<HTMLDivElement>(null)
  const h2Ref = useRef<HTMLHeadingElement>(null)
  const [full, setFull] = useState(true)

  useEffect(() => {
    const sec = secRef.current
    const stage = stageRef.current
    const h2 = h2Ref.current
    const word = wordRef.current
    if (!sec || !stage || !h2 || !word) return
    let alive = true
    let resizeT: ReturnType<typeof setTimeout> | undefined
    let doneT: ReturnType<typeof setTimeout> | undefined
    let io: IntersectionObserver | undefined

    // Fits the headline to the stage and sizes the starting button (used by the entrance).
    const layout = () => {
      const W = stage.clientWidth
      const H = stage.clientHeight
      h2.style.fontSize = '100px'
      const w = h2.scrollWidth
      const h = h2.offsetHeight
      if (!W || !H || !w || !h) { h2.style.fontSize = ''; return }
      h2.style.fontSize = `${Math.min((100 * W * 0.9) / w, (100 * H * 0.58) / h)}px`
      const tw = h2.scrollWidth
      const th = h2.offsetHeight
      const s0 = Math.min(0.2, 150 / tw)
      sec.style.setProperty('--s0', s0.toFixed(4))
      sec.style.setProperty('--bx', ((tw * s0 + 52) / W).toFixed(4))
      sec.style.setProperty('--by', ((th * s0 + 34) / H).toFixed(4))
    }

    const finish = () => {
      sec.classList.remove('enter', 'go')
      if (alive) setFull(true)
    }

    const full = () => { if (alive) layout() }
    const onResize = () => {
      clearTimeout(resizeT)
      resizeT = setTimeout(full, 120)
    }
    layout()
    void document.fonts?.ready.then(full)
    window.addEventListener('resize', onResize)

    // Play only for a finale still below the fold, so nothing on screen shrinks.
    if (canAnimate() && sec.getBoundingClientRect().top > window.innerHeight) {
      sec.classList.add('enter')
      setFull(false)
      // The button sits mid-stage: start once it is well inside the viewport.
      io = new IntersectionObserver((es) => {
        if (!es.some((e) => e.isIntersecting)) return
        io?.disconnect()
        sec.classList.add('go')
        doneT = setTimeout(finish, DUR + 80)
      }, { rootMargin: '0px 0px -15% 0px' })
      io.observe(word)
    }

    return () => {
      alive = false
      io?.disconnect()
      window.removeEventListener('resize', onResize)
      clearTimeout(resizeT)
      clearTimeout(doneT)
      finish()
    }
  }, [])

  return (
    <section id="download" className="dl" aria-labelledby="dl-title" ref={secRef}>
      <div className="dl-stage" ref={stageRef}>
        <div className="dl-pre">
          <span className="label">{f.label}</span>
          <p>{f.pre}{dl.note ? ` ${dl.note}.` : null}</p>
        </div>
        <div className={`dl-panel${full ? ' full' : ''}`}>
          <div className="dl-bg" aria-hidden="true" />
          <div className="dl-word" ref={wordRef}>
            <h2 id="dl-title" ref={h2Ref}>
              <span>{lead}</span>{' '}
              <span className="free">
                {graphemes(word).map((ch, i) => <i key={i} style={{ '--i': i, '--c': HOP[i % HOP.length] } as CSSProperties}>{ch}</i>)}
              </span>
            </h2>
          </div>
          <div className="dl-after" inert={!full}>
            <ul>{f.points.map((p) => <li key={p}>{p}</li>)}</ul>
            <div className="btns">
              <button type="button" className="btn btn-white" {...downloadAttrs('finale')}>
                <span data-download-text="label">{dl.label}</span> <span className="arr" aria-hidden="true">{dl.released ? '↓' : '→'}</span>
              </button>
              {dl.showOther ? (
                <button type="button" className="btn btn-line" {...downloadAttrs('finale', 'other')}>
                  {rich(f.other, { os: <span data-download-text="otherLabel">{dl.otherLabel}</span> })} <span className="arr" aria-hidden="true">↓</span>
                </button>
              ) : null}
              {dl.released ? <MacDownloads placement="finale" words={copy.dl} show={whichMac} className="dl-mac" /> : null}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
