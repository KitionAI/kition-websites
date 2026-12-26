import HOME from '@kition-websites/content/locales/en/home.json'
import { LAYERS } from '@kition-websites/content/pages/khp'
import { rich } from '@kition-websites/ui/i18n/rich'
import { useEffect, useRef, useState } from 'react'
import { Link } from '@kition-websites/ui/routed/router'
import { pad } from '../../lib/kit-layout'
import { canAnimate } from './motion'

/** The KHP section: Kition's three layers, with a highlight walking them while the grid is on screen. */
/** The section's words in the page's language (an island: its props carry them). The layers' names are never translated. */
export type KhpCopy = typeof HOME.khp

export function KhpSection({ copy = HOME.khp }: { copy?: KhpCopy }) {
  const ref = useRef<HTMLElement>(null)
  const gridRef = useRef<HTMLDivElement>(null)
  const [pulse, setPulse] = useState(-1)

  useEffect(() => {
    const grid = gridRef.current
    if (!grid || !canAnimate()) return
    let timer: ReturnType<typeof setInterval> | undefined
    let c = 0
    const stop = () => { clearInterval(timer); timer = undefined }
    const io = new IntersectionObserver((es) => {
      if (es[0]?.isIntersecting) {
        if (timer) return
        const tick = () => {
          if (document.hidden) return
          setPulse(c)
          c = (c + 1) % LAYERS.length
        }
        tick()
        timer = setInterval(tick, 1100)
      } else stop()
    })
    io.observe(grid)
    return () => {
      io.disconnect()
      stop()
    }
  }, [])

  return (
    <section id="khp" className="pad-y wrap" aria-labelledby="khp-title" ref={ref}>
      <div className="grid sec-head" data-rv="">
        <div className="label">{copy.label}</div>
        <h2 className="d" id="khp-title">{rich(copy.title)}</h2>
        <p className="lede">{copy.lede}</p>
      </div>
      <div className="khp-grid layers" ref={gridRef}>
        {LAYERS.map((layer, i) => (
          <article key={layer.id} className={`cap layer${i === pulse ? ' pulse' : ''}`}>
            <div className="cap-top label" translate="no">
              <span>{layer.name}</span>
              <span aria-hidden="true">{pad(i + 1)}</span>
            </div>
            <div><h3 translate="no">{layer.id}</h3><p>{copy.layers[layer.id]}</p></div>
          </article>
        ))}
      </div>
      <div className="khp-foot" data-rv="">
        <p>{rich(copy.foot, { span: (x) => <span>{x}</span> })}</p>
        <Link to="/khp" className="btn btn-ghost">{copy.more} <span className="arr" aria-hidden="true">→</span></Link>
      </div>
    </section>
  )
}
