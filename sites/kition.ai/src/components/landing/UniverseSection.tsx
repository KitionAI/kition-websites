import HOME from '@kition-websites/content/locales/en/home.json'
import { rich } from '@kition-websites/ui/i18n/rich'
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { KITS } from '@kition-websites/content/kits/kits'
import { SITE_LINKS } from '@kition-websites/content/site/site-links'
import { pad } from '../../lib/kit-layout'
import { prefersReducedMotion } from './motion'
import { latinNames } from '@kition-websites/ui/i18n/latin-names'

const N = KITS.length
const STAR = '<path d="M50 4l11 35h37L68 60l11 36-29-22-29 22 11-36L2 39h37z" fill="currentColor"/>'
const FOOT = 40 // the bottom strip that holds the universe.kition.ai label

type Ring = { rx: number; ry: number; ids: number[]; dir: number; speed: number; off: number }
type Orbit = { W: number; H: number; CY: number; cw: number; chh: number; sw: number; rings: Ring[] }

/** Rings sized from the stage and the kit count; each ring gets kits in proportion to its length. */
function orbit(W: number, H: number): Orbit {
  const small = W < 600
  const cw = small ? 44 : 64
  const chh = small ? 28 : 40
  const sw = small ? 58 : 84
  const CY = (H - FOOT) / 2
  const RX = W / 2 - cw / 2 - 12
  const RY = CY - chh / 2 - 10
  const ringN = N <= 12 ? 1 : N <= 26 ? 2 : 3
  const inner = Math.max((sw / 2 + chh) / RY, 0.38)
  const fr = Array.from({ length: ringN }, (_, j) => (ringN === 1 ? 0.82 : inner + ((1 - inner) * j) / (ringN - 1)))
  const per = fr.map((f) => 2 * Math.PI * Math.sqrt(((RX * f) ** 2 + (RY * f) ** 2) / 2))
  const tot = per.reduce((a, b) => a + b, 0)
  const counts = per.map((p) => Math.max(1, Math.round((N * p) / tot)))
  let diff = N - counts.reduce((a, b) => a + b, 0)
  for (let j = ringN - 1; diff !== 0; j = (j + ringN - 1) % ringN) {
    const d = Math.sign(diff)
    if (counts[j] + d >= 1) { counts[j] += d; diff -= d }
  }
  let at = 0
  const rings = fr.map((f, j) => {
    const ids = Array.from({ length: counts[j] }, (_, m) => at + m)
    at += counts[j]
    return { rx: RX * f, ry: RY * f, ids, dir: j % 2 ? -1 : 1, speed: 0.05 + 0.03 * (ringN - 1 - j), off: j * 0.7 }
  })
  return { W, H, CY, cw, chh, sw, rings }
}

/** Card centres at time t, in stage pixels. */
function positions(o: Orbit, t: number) {
  const out: { x: number; y: number; z: number }[] = []
  o.rings.forEach((r) => r.ids.forEach((id, m) => {
    const th = r.off + (m / r.ids.length) * Math.PI * 2 + r.dir * r.speed * t
    out[id] = { x: o.W / 2 + r.rx * Math.cos(th), y: o.CY + r.ry * Math.sin(th), z: Math.round(100 + Math.sin(th) * 50) }
  }))
  return out
}

// The prerendered stage: a typical desktop size, drawn in percentages so it scales to any width.
const FIRST = orbit(800, 480)
const FIRST_POS = positions(FIRST, 0)

/** The family link: the kit cards orbit a KHP star block, and the whole stage opens Kition Universe. */
/** The section's words in the page's language (an island: its props carry them). */
export type UniverseCopy = typeof HOME.universe

export function UniverseSection({ copy = HOME.universe }: { copy?: UniverseCopy }) {
  const secRef = useRef<HTMLElement>(null)
  const stageRef = useRef<HTMLAnchorElement>(null)
  const cardRefs = useRef<(HTMLSpanElement | null)[]>([])
  const [rings, setRings] = useState<Orbit>(FIRST)

  useEffect(() => {
    const stage = stageRef.current
    if (!stage) return
    let o: Orbit | null = null
    let t = 0
    let last = 0
    let frame = 0
    let resizeT: ReturnType<typeof setTimeout> | undefined
    const draw = () => {
      if (!o) return
      const { cw, chh } = o
      positions(o, t).forEach((p, i) => {
        const el = cardRefs.current[i]
        if (!el) return
        el.style.transform = `translate(${(p.x - cw / 2).toFixed(1)}px, ${(p.y - chh / 2).toFixed(1)}px)`
        el.style.zIndex = String(p.z)
      })
    }
    const layout = () => {
      const W = stage.clientWidth
      const H = stage.clientHeight
      if (!W || !H) return
      o = orbit(W, H)
      stage.style.setProperty('--uw', `${o.cw}px`)
      stage.style.setProperty('--uh', `${o.chh}px`)
      stage.style.setProperty('--ufs', `${W < 600 ? 10 : 13}px`)
      stage.style.setProperty('--sw', `${o.sw}px`)
      setRings(o)
      // From here on the cards are placed by transform alone; their prerendered offsets go once.
      cardRefs.current.forEach((el) => {
        if (!el) return
        el.style.left = '0px'
        el.style.top = '0px'
      })
      draw()
    }
    const loop = (now: number) => {
      if (last) t += Math.min(0.05, (now - last) / 1000)
      last = now
      draw()
      frame = requestAnimationFrame(loop)
    }
    const stop = () => { cancelAnimationFrame(frame); frame = 0; last = 0 }
    const onResize = () => { clearTimeout(resizeT); resizeT = setTimeout(layout, 120) }
    layout()
    window.addEventListener('resize', onResize)
    let io: IntersectionObserver | undefined
    if (!prefersReducedMotion() && typeof IntersectionObserver !== 'undefined') {
      io = new IntersectionObserver((es) => {
        if (es[0]?.isIntersecting) { if (!frame) frame = requestAnimationFrame(loop) } else stop()
      })
      io.observe(stage)
    }
    return () => {
      io?.disconnect()
      stop()
      clearTimeout(resizeT)
      window.removeEventListener('resize', onResize)
    }
  }, [])

  const pct = (v: number, of: number) => `${((v / of) * 100).toFixed(2)}%`
  return (
    <section id="universe" className="pad-y wrap" aria-labelledby="uni-title" ref={secRef}>
      <div className="grid uni">
        <div className="uni-copy" data-rv="">
          <div className="label uni-kicker">{latinNames(copy.label)}</div>
          <h2 className="d" id="uni-title">{rich(copy.title)}</h2>
          <p>{copy.lede}</p>
          <a href={SITE_LINKS.universe} className="btn btn-primary" rel="noopener">
            {copy.enter} <span className="arr" aria-hidden="true">↗</span>
          </a>
          <span className="url label" aria-hidden="true">universe.kition.ai</span>
        </div>
        <a className="uni-stage" data-rv="" ref={stageRef} href={SITE_LINKS.universe} rel="noopener" aria-label={copy.stage}>
          <svg className="rings" viewBox={`0 0 ${rings.W} ${rings.H}`} preserveAspectRatio="none" aria-hidden="true">
            {rings.rings.map((r, i) => <ellipse key={i} cx={rings.W / 2} cy={rings.CY} rx={r.rx} ry={r.ry} />)}
          </svg>
          <span aria-hidden="true">
            {KITS.map((kit, i) => (
              <span
                key={kit.id}
                ref={(el) => { cardRefs.current[i] = el }}
                className={`kl-kcard${kit.status === 'soon' ? ' is-soon' : ''}`}
                style={{
                  '--c': kit.color,
                  left: pct(FIRST_POS[i].x, FIRST.W),
                  top: pct(FIRST_POS[i].y, FIRST.H),
                  transform: 'translate(-50%, -50%)',
                  zIndex: FIRST_POS[i].z,
                } as CSSProperties}
              >
                <span className="kl-kc-top"><span className="kl-kc-n">{pad(i + 1)}</span></span>
                <span className="kl-kc-name">{kit.id}</span>
              </span>
            ))}
            <span className="kl-kcard star" style={{ left: '50%', top: `calc(50% - ${FOOT / 2}px)`, '--st': 'translate(-50%, -50%)', transform: 'var(--st)' } as CSSProperties}>
              <span className="kl-kc-name">KHP</span>
              <svg viewBox="0 0 100 100" aria-hidden="true" dangerouslySetInnerHTML={{ __html: STAR }} />
            </span>
          </span>
          <span className="go label">universe.kition.ai ↗</span>
        </a>
      </div>
    </section>
  )
}
