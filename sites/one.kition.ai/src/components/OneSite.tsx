import type { CSSProperties, ReactNode } from 'react'
import { CheckIcon } from '@kition/tessera/icons/react'
import { claim, isShown } from '@kition-websites/content/claims/claims'
import { FLAGS } from '@kition-websites/content/claims/flags'
import { ONE_CONNECTION_PRICE, usd } from '@kition-websites/content/pages/one/one-compare'
import { CtaPair, type CtaAction } from '@kition-websites/ui/components/sites/CtaPair'
import { ClaimText, useClaimText } from '@kition-websites/ui/components/sites/ClaimText'
import { useHref } from '@kition-websites/ui/i18n/locale-context'
import { useOneCommon, type OneCommonCopy } from './one-copy'

// The One pages' shared parts. Safe in the browser (islands use ClaimList): the words come from
// one-copy.ts and ClaimText's claims copy, in the page's language.

/** one.kition.ai's primary/secondary calls to action: the primary depends on `FLAGS.onePublic`. */
export function oneCta(t: OneCommonCopy['cta']): { primary: CtaAction; secondary: CtaAction } {
  return {
    primary: FLAGS.onePublic
      ? { label: t.deploy, to: '/self-hosting' }
      : { label: t.earlyAccess, to: '/demo?kind=early-access' },
    secondary: { label: t.demo, to: '/demo' },
  }
}

export function OneCta({ placement, className }: { placement: string; className?: string }) {
  const href = useHref()
  const { primary, secondary } = oneCta(useOneCommon().cta)
  return (
    <CtaPair
      primary={{ ...primary, to: href(primary.to) }}
      secondary={{ ...secondary, to: href(secondary.to) }}
      placement={placement}
      className={className}
    />
  )
}

/** Claim ids that are switched on for this build. */
export const shownClaims = (ids: string[]) => ids.filter((id) => isShown(claim(id)))

/** A checked list of registered claims; hidden claims drop out. */
export function ClaimList({ ids, className, cols }: { ids: string[]; className?: string; cols?: 2 | 3 }) {
  const text = useClaimText()
  const shown = shownClaims(ids)
  if (!shown.length) return null
  return (
    <ul className={['op-checks', cols ? `op-checks-${cols}` : '', className].filter(Boolean).join(' ')}>
      {shown.map((id) => (
        <li key={id} data-claim={id}>
          <CheckIcon size={16} aria-hidden="true" />
          <span>{text(id)}</span>
        </li>
      ))}
    </ul>
  )
}

/** The closing band of every One page: a headline and the CTA pair. */
export function CloseCta({ title, text, placement }: { title: string; text?: ReactNode; placement: string }) {
  return (
    <section className="pg-sec wrap op-close-sec" aria-labelledby={`${placement}-close`}>
      <div className="op-close">
        <h2 className="d" id={`${placement}-close`}>{title}</h2>
        {text && <p className="op-close-text">{text}</p>}
        <OneCta placement={placement} />
      </div>
    </section>
  )
}

/** A small coloured dot used on module chips and tiles. */
export const Dot = ({ color }: { color: string }) => <i className="op-dot" style={{ '--c': color } as CSSProperties} aria-hidden="true" />

/** The three plan cards (home teaser and /pricing). With `buy`, the paid card gets that call to action. */
export function PriceCards({ buy }: { buy?: { href: string; label: string } } = {}) {
  const t = useOneCommon().prices
  return (
    <div className="prices op-prices">
      <article className="price">
        <div>
          <p className="label">{t.small.label}</p>
          <h3>{t.small.title}</h3>
        </div>
        <div>
          <p className="big">{t.small.price}</p>
          <p className="unit">{t.small.unit}</p>
        </div>
      </article>
      <article className="price feat">
        <div>
          <p className="label">{t.growing.label}</p>
          <h3>{t.growing.title}</h3>
        </div>
        <div>
          <p className="big">{usd(ONE_CONNECTION_PRICE)}</p>
          <p className="unit">{t.growing.unit}</p>
          {buy && (
            <a className="btn btn-primary btn-sm" href={buy.href} data-analytics-placement="one-pricing-card" style={{ marginTop: 16 }}>
              {buy.label}
            </a>
          )}
        </div>
      </article>
      <article className="price">
        <div>
          <p className="label">{t.large.label}</p>
          <h3>{t.large.title}</h3>
        </div>
        <div>
          <p className="big" style={{ fontSize: 'clamp(40px, 4.4vw, 72px)' }}>{t.large.price}</p>
          <p className="unit"><ClaimText id="O57" /></p>
        </div>
      </article>
    </div>
  )
}
