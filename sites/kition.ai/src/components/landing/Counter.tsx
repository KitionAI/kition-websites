import HOME from '@kition-websites/content/locales/en/home.json'
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { canAnimate } from './motion'
import type { CountRow } from './counter-rows'
const DIGITS = Array.from({ length: 30 }, (_, j) => j % 10)
// useLayoutEffect warns during prerender; there it is never needed.
const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect

/**
 * One odometer: each digit is a reel that rolls up to its value once `go` is set; a thousands
 * comma and the suffix (×, /30) stand still beside the reels.
 */
function Odo({ n, suffix, c, go }: { n: number; suffix?: string; c: string; go: boolean }) {
  const chars = [...n.toLocaleString('en-US')]
  const reels = chars.filter((ch) => /\d/.test(ch)).length
  let at = 0
  return (
    <div className={`odo${go ? ' go' : ''}`} style={{ '--c': c } as CSSProperties} aria-hidden="true" translate="no">
      {chars.map((ch, i) => {
        if (!/\d/.test(ch)) return <span key={i} className="fix">{ch}</span>
        const d = Number(ch)
        const delay = (reels - 1 - at++) * 0.25
        return (
          <span
            key={i}
            className="col"
            style={{
              transitionDelay: `${delay}s`,
              transform: go ? `translateY(${(-(20 + d) * 0.86).toFixed(2)}em)` : 'translateY(0)',
            }}
          >
            {DIGITS.map((j, k) => <span key={k}>{j}</span>)}
          </span>
        )
      })}
      {suffix && <span className="fix sfx">{suffix}</span>}
    </div>
  )
}

/**
 * The numbers (`rows`: counter-rows.ts, counted when the page is built). Prerendered and under
 * reduced motion they read as their final values.
 */
/** The section's words in the page's language (an island: its props carry them); the rows carry their own. */
export interface CounterCopy { label: string; title: string; numbers: string }

export function Counter({ rows: ROWS, copy = { label: HOME.numbers.label, title: HOME.numbers.title, numbers: 'en-US' } }: { rows: CountRow[]; copy?: CounterCopy }) {
  const secRef = useRef<HTMLElement>(null)
  const rowRefs = useRef<(HTMLDivElement | null)[]>([])
  const [go, setGo] = useState<boolean[]>(() => ROWS.map(() => true))

  useIsoLayoutEffect(() => {
    if (!canAnimate()) return
    // Rewind the reels only while they are still below the fold, so nothing visibly rolls back.
    const below = rowRefs.current.map((el) => !!el && el.getBoundingClientRect().top > window.innerHeight)
    if (!below.some(Boolean)) return
    setGo(below.map((b) => !b))
    const timers: ReturnType<typeof setTimeout>[] = []
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return
      io.unobserve(e.target)
      const i = rowRefs.current.indexOf(e.target as HTMLDivElement)
      timers.push(setTimeout(() => setGo((g) => g.map((v, j) => v || j === i)), i * 200))
    }), { threshold: 0.4 })
    rowRefs.current.forEach((el, i) => { if (el && below[i]) io.observe(el) })
    return () => {
      io.disconnect()
      timers.forEach(clearTimeout)
    }
  }, [])

  return (
    <section id="numbers" className="pad-y wrap" aria-labelledby="num-title" ref={secRef}>
      <div className="grid sec-head" data-rv="">
        <div className="label">{copy.label}</div>
        <h2 className="d" id="num-title">{copy.title}</h2>
      </div>
      <div className="counts">
        {ROWS.map((r, i) => (
          <div key={r.word} className="count-row" ref={(el) => { rowRefs.current[i] = el }} data-claim={r.claim}>
            <Odo n={r.n} suffix={r.suffix} c={r.c} go={go[i]} />
            <div className="count-txt">
              <h3 className={`d dc${r.word.includes(' ') ? ' long' : ''}`}>
                <span className="sr">{r.n.toLocaleString(copy.numbers)}{r.suffix} </span>{r.word}
              </h3>
              <p className="label">{r.note}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
