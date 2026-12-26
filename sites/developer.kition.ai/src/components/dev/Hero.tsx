import type { ReactNode } from 'react'
import { Link } from '@kition-websites/ui/routed/router'
import { claim } from '@kition-websites/content/claims/claims'
import { CopyCommand } from '@kition-websites/ui/components/sites/CopyCommand'
import { HeroStage } from '../islands/HeroStage'
import { npmNote } from './DevSite'

/** The headline (claim D41), its second sentence in the Tessera gradient. */
function Headline() {
  const text = claim('D41').text
  const cut = text.indexOf('. ') + 1
  return (
    <h1 className="d dv-hero-h1" data-claim="D41">
      <span>{text.slice(0, cut)}</span> <span className="dv-grad">{text.slice(cut + 1)}</span>
    </h1>
  )
}

/** The calls to action: copy the install line; connect an agent; open the playground. */
export function HeroCta({ placement }: { placement: string }) {
  return (
    <div className="dv-hero-cta">
      <CopyCommand command="npm i @kition/sdk" placement={placement} note={npmNote()} className="dv-hero-copy-cmd" />
      <div className="dv-cta-row">
        <Link className="btn btn-primary btn-sm" to="/agents" data-analytics-placement={placement}>
          Connect your agent <span className="arr" aria-hidden="true">→</span>
        </Link>
        <Link className="btn btn-ghost btn-sm" to="/playground" data-analytics-placement={placement}>
          Open playground <span className="arr" aria-hidden="true">→</span>
        </Link>
      </div>
    </div>
  )
}

/** The hero: the copy, and beside it the stage (an island, which the page file places in `stage`). */
export function DevHero({ stage }: { stage?: ReactNode }) {
  return (
    <header className="pg-hero wrap dv-hero">
      <div className="dv-hero-glow" aria-hidden="true" />
      <div className="dv-hero-grid">
        <div className="dv-hero-copy">
          <p className="dv-eyebrow"><i aria-hidden="true" />Kition SDK · for developers and their agents</p>
          <Headline />
          <p className="pg-lede" data-claim="D42">{claim('D42').text}</p>
          <HeroCta placement="dev-home-hero" />
        </div>
        {stage ?? <HeroStage />}
      </div>
    </header>
  )
}
