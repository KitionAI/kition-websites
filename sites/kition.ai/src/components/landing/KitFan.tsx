import HOME from '@kition-websites/content/locales/en/home.json'
import { fmt } from '@kition-websites/content/locales/format'
import { rich } from '@kition-websites/ui/i18n/rich'
import { memo, useEffect, useRef, type CSSProperties } from 'react'
import { KITS, kitPath } from '@kition-websites/content/kits/kits'
import { countWord, pad, pickFanGrid } from '../../lib/kit-layout'
import { canAnimate, clamp } from './motion'

const N = KITS.length

/** One glyph per kit id; a kit without one gets the plus. */
const GLYPHS: Record<string, string> = {
  note: '<path d="M10 20h80M10 45h80M10 70h55" stroke="currentColor" stroke-width="10"/>',
  doc: '<rect x="15" y="5" width="70" height="90" fill="none" stroke="currentColor" stroke-width="10"/>',
  sheet: '<path d="M5 35h90M5 65h90M35 5v90M65 5v90" stroke="currentColor" stroke-width="8"/>',
  slide: '<rect x="5" y="20" width="90" height="60" fill="currentColor"/>',
  pdf: '<path d="M20 5h45l20 20v70H20z" fill="currentColor"/>',
  table: '<path d="M5 25h90M5 50h90M5 75h90" stroke="currentColor" stroke-width="12"/>',
  board: '<circle cx="35" cy="40" r="25" fill="currentColor"/><rect x="50" y="55" width="40" height="40" fill="currentColor"/>',
  html: '<path d="M35 20 10 50l25 30M65 20l25 30-25 30" fill="none" stroke="currentColor" stroke-width="10"/>',
  photo: '<circle cx="50" cy="50" r="42" fill="none" stroke="currentColor" stroke-width="10"/><circle cx="50" cy="50" r="16" fill="currentColor"/>',
  design: '<path d="M12 6h50v88H12z" fill="none" stroke="currentColor" stroke-width="9"/><path d="M24 26h26M24 42h16" stroke="currentColor" stroke-width="8"/><rect x="70" y="48" width="26" height="26" fill="currentColor"/>',
  mockup: '<rect x="10" y="10" width="80" height="80" rx="16" fill="none" stroke="currentColor" stroke-width="10"/>',
  film: '<path d="M25 10v80l60-40z" fill="currentColor"/>',
  motion: '<path d="M50 5l12 33h35l-28 20 11 35-30-21-30 21 11-35L3 38h35z" fill="currentColor"/>',
  music: '<path d="M34 76V18l48-10v56" fill="none" stroke="currentColor" stroke-width="9"/><circle cx="22" cy="78" r="15" fill="currentColor"/><circle cx="70" cy="66" r="15" fill="currentColor"/>',
  cad: '<path d="M10 90V10h80M10 90l80-80" stroke="currentColor" stroke-width="8" fill="none"/>',
  scene: '<path d="M50 5 92 28v44L50 95 8 72V28z" fill="none" stroke="currentColor" stroke-width="9"/><path d="M8 28l42 22 42-22M50 50v45" stroke="currentColor" stroke-width="9"/>',
}
const PLUS = '<path d="M50 20v60M20 50h60" stroke="currentColor" stroke-width="10"/>'

// The prerendered grid: a typical desktop stage, replaced by the measured one on mount.
const FIRST = pickFanGrid(N, 800, 640, 1.3)
const GRID_STYLE = { '--fc': FIRST.cols, '--fr': FIRST.rows } as CSSProperties

/** The entrance: each card leaves the deck STEP ms after the one before and lands in DUR ms. */
const STEP = 32
const DUR = 560
const TOTAL = (N - 1) * STEP + DUR

/**
 * The kits section. It scrolls like any other section; the first time it comes into view the
 * cards are dealt from a deck at the middle of the grid into their cells, once, in about a
 * second. The prerendered page and reduced motion show the settled grid.
 */
/** The section's words and each kit's line, in the page's language (an island: its props carry them). */
/** `blurbs`: each kit's line in a language other than English (English: the kits' own, with a full stop). */
export interface KitFanCopy { fan: typeof HOME.fan; blurbs?: Record<string, string> }
const KIT_FAN_EN: KitFanCopy = { fan: HOME.fan }

export const KitFan = memo(function KitFan({ copy = KIT_FAN_EN }: { copy?: KitFanCopy }) {
  const f = copy.fan
  const gridRef = useRef<HTMLDivElement>(null)
  const numRef = useRef<HTMLSpanElement>(null)
  const barRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const grid = gridRef.current
    if (!grid) return
    let alive = true
    let resizeT: ReturnType<typeof setTimeout> | undefined
    let doneT: ReturnType<typeof setTimeout> | undefined
    let frame = 0
    let io: IntersectionObserver | undefined

    // Sizes the grid to its box and points every card at the deck (used while dealing).
    const layout = () => {
      const gw = grid.clientWidth
      const gh = grid.clientHeight
      if (gw <= 0 || gh <= 0) return
      const g = pickFanGrid(N, gw, gh, gw < 500 ? 0.95 : 1.3)
      grid.style.setProperty('--fc', String(g.cols))
      grid.style.setProperty('--fr', String(g.rows))
      const ftp = Math.round(clamp(Math.min(g.cellW, g.cellH) * 0.09, 6, 16))
      const fs = Math.max(10, Math.min(50, (g.cellW - 2 * ftp) / 3.4, g.cellH * 0.3))
      grid.style.setProperty('--ftp', `${ftp}px`)
      grid.style.setProperty('--kc-fs', `${fs.toFixed(1)}px`)
      grid.classList.toggle('dense', g.cellH < 150 || g.cellW < 140)
      grid.classList.toggle('tiny', g.cellW < 80 || g.cellH < 70)
      ;([...grid.children] as HTMLElement[]).forEach((t, i) => {
        const u = N > 1 ? i / (N - 1) - 0.5 : 0
        const dx = gw / 2 - (t.offsetLeft + t.offsetWidth / 2)
        const dy = gh * 0.56 - (t.offsetTop + t.offsetHeight / 2) - i * 1.5
        t.style.setProperty('--dx', `${dx.toFixed(1)}px`)
        t.style.setProperty('--dy', `${dy.toFixed(1)}px`)
        t.style.setProperty('--rot', `${(u * 26).toFixed(1)}deg`)
      })
    }

    const setMeter = (placed: number) => {
      if (numRef.current) numRef.current.textContent = pad(placed)
      if (barRef.current) barRef.current.style.transform = `scaleX(${placed / N})`
    }

    const finish = () => {
      if (frame) cancelAnimationFrame(frame)
      frame = 0
      grid.classList.remove('deal', 'go')
      setMeter(N)
    }

    const deal = () => {
      grid.classList.add('go')
      let t0 = -1
      const tick = (now: number) => {
        if (t0 < 0) t0 = now
        const t = now - t0
        // A card counts as dealt once it is most of the way into its cell.
        setMeter(Math.max(0, Math.min(N, Math.floor((t - DUR * 0.7) / STEP) + 1)))
        frame = t < TOTAL ? requestAnimationFrame(tick) : 0
      }
      frame = requestAnimationFrame(tick)
      doneT = setTimeout(finish, TOTAL + 60)
    }

    const full = () => { if (alive) layout() }
    const onResize = () => {
      clearTimeout(resizeT)
      resizeT = setTimeout(full, 120)
    }
    layout()
    void document.fonts?.ready.then(full)
    window.addEventListener('resize', onResize)

    // Deal only a grid that is still below the fold, so nothing on screen disappears.
    if (canAnimate() && grid.getBoundingClientRect().top > window.innerHeight) {
      grid.classList.add('deal')
      grid.style.setProperty('--deal-step', `${STEP}ms`)
      grid.style.setProperty('--deal-dur', `${DUR}ms`)
      setMeter(0)
      io = new IntersectionObserver((es) => {
        if (!es.some((e) => e.isIntersecting)) return
        io?.disconnect()
        deal()
      }, { rootMargin: '0px 0px -25% 0px' })
      io.observe(grid)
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
    <section id="kits" className="fan" aria-labelledby="kits-title">
      <div className="fan-stage">
        <div className="fan-copy">
          <div>
            <div className="label">{f.label}</div>
            <h2 className="d" id="kits-title">{rich(fmt(f.title, { kits: copy.blurbs ? N : countWord(N) }), { span: (x) => <span className="em">{x}</span> })}</h2>
            <p>{f.lede}</p>
          </div>
          <div>
            <div className="fan-meter">
              <span className="num" ref={numRef}>{pad(N)}</span>
              <span className="of label">{rich(fmt(f.dealt, { kits: N }))}</span>
            </div>
            <div className="fan-bar"><i ref={barRef} style={{ transform: 'scaleX(1)' }} /></div>
          </div>
        </div>
        <div className="fan-grid" ref={gridRef} style={GRID_STYLE}>
          {KITS.map((kit, i) => {
            const soon = kit.status === 'soon'
            return (
              <article
                key={kit.id}
                className={`kl-kcard ft${soon ? ' is-soon' : ''}`}
                style={{ '--c': kit.color, '--i': i, zIndex: i + 1 } as CSSProperties}
              >
                <div className="kl-kc-top">
                  <span className="kl-kc-n">N°{pad(i + 1)}</span>
                  {soon
                    ? <span className="kl-kc-badge">{f.soon}</span>
                    : <svg viewBox="0 0 100 100" aria-hidden="true" dangerouslySetInnerHTML={{ __html: GLYPHS[kit.id] ?? PLUS }} />}
                </div>
                <div>
                  <h3 className="kl-kc-name"><a href={kitPath(kit.id)}>{kit.id}</a></h3>
                  <span className="kl-kc-blurb">{copy.blurbs?.[kit.id] ?? kit.blurb}{copy.blurbs ? '' : '.'}</span>
                </div>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
})
