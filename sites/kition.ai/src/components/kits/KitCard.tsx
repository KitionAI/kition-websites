import type { CSSProperties } from 'react'
import { kitPath, STATUS_LABEL, type Kit } from '@kition-websites/content/kits/kits'
import { pad } from '../../lib/kit-layout'

/** The shared kit colour card: the hero block row renders this. It opens the kit's showcase page. */
export function KitCard({ kit, index, blurb = false, href }: {
  kit: Kit
  index: number
  blurb?: boolean
  /** Where the card goes; the kit's page on the showcase (kitPath) when not set. */
  href?: string
}) {
  const soon = kit.status === 'soon'
  const cardStyle: CSSProperties = { ['--c' as string]: kit.color }
  const className = `kl-kcard${soon ? ' is-soon' : ''}`
  const badge = STATUS_LABEL[kit.status]
  const ariaLabel = `${kit.id} kit${soon ? ' (not released yet)' : badge ? ` (${badge.toLowerCase()})` : ''}`
  const content = (
    <>
      <span className="kl-kc-top">
        <span className="kl-kc-n">{pad(index + 1)}</span>
        {badge && <span className="kl-kc-badge">{badge}</span>}
      </span>
      <span className="kl-kc-name">{kit.id}</span>
      {blurb && <span className="kl-kc-blurb">{kit.blurb}</span>}
    </>
  )
  return (
    <a href={href ?? kitPath(kit.id)} className={className} style={cardStyle} aria-label={ariaLabel}>
      {content}
    </a>
  )
}
