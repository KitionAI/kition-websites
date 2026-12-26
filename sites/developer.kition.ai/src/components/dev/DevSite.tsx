import type { CSSProperties, ReactNode } from 'react'
import { Link } from '@kition-websites/ui/routed/router'
import { ArrowRightIcon, CheckIcon } from '@kition/tessera/icons/react'
import { claim, isShown } from '@kition-websites/content/claims/claims'
import { FLAGS } from '@kition-websites/content/claims/flags'
import { docPath, type DocGuide } from '@kition-websites/content/kits/dev-docs'
import { CopyCommand } from '@kition-websites/ui/components/sites/CopyCommand'
import './dev-site.css'

/** Claim ids switched on for this build. */
export const shownClaims = (ids: string[]) => ids.filter((id) => isShown(claim(id)))

/** A checked list of registered claims; hidden claims drop out. */
export function ClaimChecks({ ids, className }: { ids: string[]; className?: string }) {
  const shown = shownClaims(ids)
  if (!shown.length) return null
  return (
    <ul className={['dv-checks', className].filter(Boolean).join(' ')}>
      {shown.map((id) => (
        <li key={id} data-claim={id}>
          <CheckIcon size={16} aria-hidden="true" />
          <span>{claim(id).text}</span>
        </li>
      ))}
    </ul>
  )
}

export const npmNote = () => (FLAGS.npmPublic ? undefined : 'Available at launch: the packages are not on npm yet.')

export function DevCta({ placement, command = 'npm i @kition/sdk', secondary }: { placement: string; command?: string; secondary?: { label: string; to: string } }) {
  const second = secondary ?? { label: 'Open playground', to: '/playground' }
  return (
    <div className="dv-cta">
      <CopyCommand command={command} placement={placement} note={npmNote()} />
      <div className="dv-cta-row">
        <Link className="btn btn-ghost btn-sm" to={second.to} data-analytics-placement={placement}>
          {second.label} <span className="arr" aria-hidden="true">→</span>
        </Link>
      </div>
    </div>
  )
}

/** The closing band of a dev page. */
export function DevClose({ title, text, placement, command }: { title: string; text?: ReactNode; placement: string; command?: string }) {
  return (
    <section className="pg-sec wrap dv-close-sec" aria-labelledby={`${placement}-close`}>
      <div className="dv-close">
        <h2 className="d" id={`${placement}-close`}>{title}</h2>
        {text && <p className="dv-close-text">{text}</p>}
        <DevCta placement={placement} command={command} />
      </div>
    </section>
  )
}

/** "More" link with an arrow. */
export function More({ to, children }: { to: string; children: ReactNode }) {
  return <Link className="dv-more" to={to}>{children} <ArrowRightIcon size={16} aria-hidden="true" /></Link>
}

export interface ApiCall {
  call: string
  does: ReactNode
  guide?: DocGuide
  anchor?: string
}

/** The calls that matter on a way-in page, each linked to its docs once they exist. */
export function ApiList({ calls }: { calls: ApiCall[] }) {
  return (
    <ul className="dv-api">
      {calls.map((c) => {
        const href = c.guide ? docPath(c.guide, c.anchor) : null
        return (
          <li key={c.call}>
            {href ? <Link to={href}><code>{c.call}</code></Link> : <code>{c.call}</code>}
            <span>{c.does}</span>
          </li>
        )
      })}
    </ul>
  )
}

export interface FlowStep {
  label: string
  title: string
  text: ReactNode
  hot?: boolean
}

/** "How it works": boxes joined by arrows. */
export function Flow({ steps, label }: { steps: FlowStep[]; label: string }) {
  return (
    <ol className="dv-flow" style={{ '--n': steps.length } as CSSProperties} aria-label={label}>
      {steps.map((s) => (
        <li key={s.title} className={['dv-flow-step', s.hot ? 'hot' : ''].filter(Boolean).join(' ')}>
          <span className="label">{s.label}</span>
          <b>{s.title}</b>
          <p>{s.text}</p>
        </li>
      ))}
    </ol>
  )
}

/**
 * A section head in the HUD style of the sibling sites: a numbered mono eyebrow ("01 · Paths")
 * over the title, and an optional link on the right.
 */
export function SecHead({ id, n, eyebrow, title, more }: { id: string; n?: string; eyebrow: string; title: ReactNode; more?: ReactNode }) {
  return (
    <div className="pg-sec-head dv-head">
      <div className="dv-head-t">
        <p className="dv-eyebrow"><i aria-hidden="true" />{n ? `${n} · ${eyebrow}` : eyebrow}</p>
        <h2 className="d" id={id}>{title}</h2>
      </div>
      {more ? <div className="dv-head-more">{more}</div> : null}
    </div>
  )
}

/**
 * A small Copy button for a code block. Static markup: lib/copy-buttons.ts copies the block's code
 * and says "Copied" (or "Select to copy") for 1.5 s.
 */
export function CopyButton({ className }: { className?: string }) {
  return (
    <button type="button" className={['dv-copybtn', className].filter(Boolean).join(' ')} data-copy-code="">
      Copy
    </button>
  )
}

/** A code block with its source named; `copy` adds a Copy button. */
export function Code({ file, code, className, copy }: { file: string; code: string; className?: string; copy?: boolean }) {
  return (
    <div className={['code dv-code', copy ? 'has-copy' : '', className].filter(Boolean).join(' ')}>
      <span className="file">{file}</span>
      {copy ? <CopyButton /> : null}
      <pre><code>{code}</code></pre>
    </div>
  )
}

/** Plain list with a dash marker (limits and requirements). */
export function Limits({ items }: { items: ReactNode[] }) {
  return (
    <ul className="dv-list">
      {items.map((item, i) => (
        <li key={i}><ArrowRightIcon size={14} aria-hidden="true" /><span>{item}</span></li>
      ))}
    </ul>
  )
}

/** The SDK is free; co-editing comes with Kition One (home teaser and /pricing; claims D16, D12, O21). */
export function DevPriceCards() {
  return (
    <div className="prices dv-prices" data-claim="D12">
      <article className="price">
        <div><p className="label">Every way in</p><h3>Kition SDK</h3></div>
        <div><p className="big">Free</p><p className="unit">embed (in your page or by link), script, headless, MCP · no key</p></div>
      </article>
      <article className="price feat">
        <div><p className="label">Co-editing, up to 10 connections</p><h3>Kition One</h3></div>
        <div><p className="big sm">Free</p><p className="unit">every feature, no licence key</p></div>
      </article>
      <article className="price" data-claim="O21">
        <div><p className="label">Co-editing, more connections</p><h3>Kition One</h3></div>
        <div><p className="big sm">$240</p><p className="unit">per concurrent connection per year, beyond the first 10</p></div>
      </article>
    </div>
  )
}
