import type { CSSProperties } from 'react'
import { kitPath, type Kit } from '@kition-websites/content/kits/kits'
import { pad } from '../../lib/kit-layout'

/** The shared kit colour card: the hero block row renders this. It opens the kit's showcase page. */
export function KitCard({ kit, index, blurb = false, href }: {
  kit: Kit
  index: number
  blurb?: boolean
  /** Where the card goes; the kit's page on the showcase (kitPath) when not set. */
  href?: string
}) {
  const cardStyle: CSSProperties = { ['--c' as string]: kit.color }
  const content = (
    <>
      <span className="kl-kc-top">
        <span className="kl-kc-n">{pad(index + 1)}</span>
      </span>
      <span className="kl-kc-name">{kit.id}</span>
      {blurb && <span className="kl-kc-blurb">{kit.blurb}</span>}
    </>
  )
  return (
    <a href={href ?? kitPath(kit.id)} className="kl-kcard" style={cardStyle} aria-label={`${kit.id} kit`}>
      {content}
    </a>
  )
}
