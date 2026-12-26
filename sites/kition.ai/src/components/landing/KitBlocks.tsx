import { memo, useEffect, useState, type CSSProperties } from 'react'
import { KITS } from '@kition-websites/content/kits/kits'
import { heroRows } from '../../lib/kit-layout'
import { KitCard } from '../kits/KitCard'
import { prefersReducedMotion } from './motion'

const N = KITS.length
const DESKTOP = heroRows(N, 'desktop')
const MOBILE = heroRows(N, 'mobile')
const STEP_D = Math.min(0.05, 0.8 / N)
const GRID_STYLE = {
  '--rows': DESKTOP.rows,
  '--cols': DESKTOP.cols,
  '--cols-m': MOBILE.cols,
  '--bh-m': `${MOBILE.rows <= 2 ? 70 : MOBILE.rows === 3 ? 62 : 56}px`,
} as CSSProperties
const GRID_CLASS = `blocks ready${DESKTOP.rows > 1 ? ' two' : ''}${MOBILE.rows > 2 ? ' many' : ''}`

/** The hero's row of kit colour cards; the active kit is raised and lit. Memoised so the verb's scramble frames skip it. */
export const KitBlocks = memo(function KitBlocks({ activeId, label = `The ${N} Kition kits` }: { activeId: string; label?: string }) {
  const [lit, setLit] = useState(false)
  useEffect(() => {
    if (prefersReducedMotion()) return
    const t = setTimeout(() => setLit(true), 1700)
    return () => clearTimeout(t)
  }, [])
  return (
    <div className={`${GRID_CLASS}${lit ? ' lit' : ''}`} style={GRID_STYLE} role="list" aria-label={label}>
      {KITS.map((kit, i) => (
        <div
          key={kit.id}
          className={`blk${kit.id === activeId ? ' on' : ''}`}
          role="listitem"
          style={{ '--d': `${(0.5 + i * STEP_D).toFixed(3)}s` } as CSSProperties}
        >
          <KitCard kit={kit} index={i} />
        </div>
      ))}
    </div>
  )
})
