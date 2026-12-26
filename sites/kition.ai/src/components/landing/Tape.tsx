import { memo, type CSSProperties } from 'react'
import { KITS } from '@kition-websites/content/kits/kits'
import { KHP_CAPS } from '@kition-websites/content/pages/khp'
import { fmt } from '@kition-websites/content/locales/format'
import { useCopy } from '@kition-websites/ui/i18n/server'

const N = KITS.length

export type TapeWords = 'stats' | 'kits' | 'agent' | 'khp'


/**
 * A decorative ticker tape between sections: one or two tilted bands of words, each with a kit
 * colour chip. The marquee is pure CSS, so reduced motion (which stops CSS animation) leaves it still.
 */
export const Tape = memo(function Tape({ bands, pink = false }: { bands: TapeWords[]; pink?: boolean }) {
  const c = useCopy('home').tape
  // KHP's capabilities are the protocol's own words: never translated.
  const WORDS: Record<TapeWords, string[]> = {
    stats: c.stats.map((w) => fmt(w, { kits: N })),
    kits: KITS.map((k) => k.id),
    agent: [...c.agent],
    khp: KHP_CAPS.map(([cap]) => cap),
  }
  return (
    <div className="tape" aria-hidden="true">
      {bands.map((name, bi) => {
        const words = WORDS[name]
        const copies = words.length < 12 ? 4 : 2
        return (
          <div key={bi} className={`band${pink && bi === 0 ? ' pink' : ''}`}>
            <div className="track">
              {Array.from({ length: copies }, (_, c) => words.map((w, i) => {
                const kit = name === 'kits' ? KITS[i] : KITS[(i * 5 + bi * 3) % N]
                return <span key={`${c}-${i}`}>{w}<i style={{ '--c': kit.color } as CSSProperties} /></span>
              }))}
            </div>
          </div>
        )
      })}
    </div>
  )
})
