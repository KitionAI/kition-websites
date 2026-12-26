import type { ReactNode } from 'react'
import { claim, isShown } from '@kition-websites/content/claims/claims'

export interface StatTile {
  /** The registered claim: its text starts with `big`, the rest is the caption. */
  claim: string
  big: string
  /** A HUD label above the number. */
  label: string
  more?: ReactNode
}

/**
 * A big number that counts up the first time it scrolls into view. The server renders the final
 * value; lib/count-up.ts counts (a tile that is already on screen when the page starts, or under
 * prefers-reduced-motion, keeps it).
 */
function CountUp({ big }: { big: string }) {
  // The final value sizes the box, so counting never moves the layout.
  return (
    <span className="dv-stat-n" data-count-up={big} translate="no">
      <span className="dv-stat-ghost" aria-hidden="true">{big}</span>
      <span className="dv-stat-val">{big}</span>
    </span>
  )
}

/** The proof band under the hero: big numbers, each a registered claim with its evidence. */
export function StatBand({ tiles, label }: { tiles: StatTile[]; label: string }) {
  const shown = tiles.filter((t) => isShown(claim(t.claim)))
  return (
    <ul className="dv-proof" aria-label={label}>
      {shown.map((t) => {
        const text = claim(t.claim).text
        const caption = text.startsWith(t.big) ? text.slice(t.big.length).replace(/^[:\s]+/, '') : text
        return (
          <li key={t.claim} className="dv-proof-tile" data-claim={t.claim}>
            <span className="dv-proof-label" aria-hidden="true">{t.label}</span>
            <CountUp big={t.big} />
            <span className="dv-proof-cap">{caption}</span>
            {t.more ? <span className="dv-proof-more">{t.more}</span> : null}
          </li>
        )
      })}
    </ul>
  )
}
