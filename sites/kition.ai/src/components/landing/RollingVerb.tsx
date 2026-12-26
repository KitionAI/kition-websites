import { useEffect, useState } from 'react'
import { KITS } from '@kition-websites/content/kits/kits'
import { verbCycle } from '../../lib/kit-layout'
import { prefersReducedMotion } from './motion'

const STEP_MS = 2600
/** After the reel lands on its copy of the first verb (the .reel transition is .75s), it snaps home. */
const SNAP_MS = 800
const SCRAMBLE_MS = 300
const FRAME_MS = 30
const GLYPHS = 'ABCDEFGHJKLMNPRSTUVWXYZ0123456789#%&/<>*+='

/** Each kit's verb, by id: the page's language's (the hero's props), English by default. */
export type Verbs = Record<string, string>

/** Every shipped kit's verb, in catalogue order, starting on the first shipped kit. */
function cycleOf(verbs?: Verbs) {
  return verbCycle(KITS).map((v) => ({ ...v, verb: verbs?.[v.id] ?? v.verb, index: KITS.findIndex((k) => k.id === v.id) }))
}
/** The reel ends on a copy of the first verb, so the last step still rolls upward. */
export const reelOf = (verbs?: Verbs) => {
  const cycle = cycleOf(verbs)
  return [...cycle, cycle[0]]
}
export const REEL = reelOf()

/** Random glyphs, with the first `fixed` characters (and spaces and dots) already settled. */
function mix(text: string, fixed: number) {
  return [...text]
    .map((ch, i) => (i < fixed || ch === ' ' || ch === '.' ? ch : GLYPHS[Math.floor(Math.random() * GLYPHS.length)]))
    .join('')
}

/**
 * Random glyphs settle into `text`, left to right, over ~300ms. The first frame is already a
 * scrambled `text`, so the previous word never shows again. Returns a cancel function.
 */
function scramble(text: string, onFrame: (shown: string) => void) {
  const steps = Math.ceil(SCRAMBLE_MS / FRAME_MS)
  let n = 0
  onFrame(mix(text, 0))
  const t = setInterval(() => {
    n++
    if (n >= steps) { clearInterval(t); onFrame(text); return }
    onFrame(mix(text, Math.floor((text.length * n) / steps)))
  }, FRAME_MS)
  return () => clearInterval(t)
}

/**
 * The reel position (0..CYCLE.length, the last being the copy of the first verb), the kit it
 * names, and the current word as shown (mid-scramble). `beat` counts steps and never wraps;
 * `snapping` marks the jump from the copy back to the first verb, which must not animate.
 * Steps every 2.6s while the tab is visible; static on the first verb under reduced motion.
 */
export function useRollingVerb(verbs?: Verbs) {
  const [REEL] = useState(() => reelOf(verbs))
  const CYCLE = REEL.slice(0, -1)
  const [reel, setReel] = useState({ pos: 0, beat: 0, snapping: false })
  const [shown, setShown] = useState(CYCLE[0].verb)
  useEffect(() => {
    if (prefersReducedMotion() || CYCLE.length < 2) return
    let pos = 0
    let beat = 0
    let cancel = () => {}
    let snap: ReturnType<typeof setTimeout> | undefined
    const t = setInterval(() => {
      if (document.hidden) return
      pos++
      beat++
      setReel({ pos, beat, snapping: false })
      cancel()
      // Started from the step's own timer, so the scramble runs on the same clock as the step.
      cancel = scramble(REEL[pos].verb, setShown)
      if (pos === CYCLE.length) {
        snap = setTimeout(() => { pos = 0; setReel({ pos: 0, beat, snapping: true }) }, SNAP_MS)
      }
    }, STEP_MS)
    return () => { clearInterval(t); clearTimeout(snap); cancel() }
  }, [])
  const cur = REEL[reel.pos]
  return { ...reel, reel: REEL, verb: cur.verb, shown, id: cur.id, index: cur.index, kit: KITS[cur.index] }
}
