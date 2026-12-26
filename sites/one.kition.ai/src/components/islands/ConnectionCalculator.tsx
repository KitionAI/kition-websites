import { useId, useState } from 'react'
import { liveReadersFor, oneCapacity, ONE_MAX_SELF_SERVE_CONNECTIONS as MAX } from '@kition-websites/content/pages/one/one-capacity'
import { claim, isShown } from '@kition-websites/content/claims/claims'
import { ONE_CONNECTION_PRICE, ONE_FREE_CONNECTIONS, oneYearly, usd } from '@kition-websites/content/pages/one/one-compare'
import { fmt } from '@kition-websites/content/locales/format'
import { calculator as CALCULATOR_EN } from '@kition-websites/content/locales/en/one-pricing.json'

/** Yearly Kition One price for `connections`: the first 10 are free, then $240 each (claim O21). */
export const connectionPrice = oneYearly

/** A call to action for a licence of `connections` concurrent connections. */
export interface SizedCta {
  href: (connections: number) => string
  label: (connections: number) => string
}

const PRESETS = [10, 25, 50, 100]

/** The calculator's words in the page's language (its props; docs/i18n.md): `one-pricing`'s `calculator`, and claim O55's text. */
export interface ConnectionCalculatorCopy {
  text: typeof CALCULATOR_EN
  /** Claim O55 (what uses neither allowance); without it, the register's English. */
  freeClaim?: string
}

export function ConnectionCalculator({ initial = 25, buy, copy = { text: CALCULATOR_EN } }: { initial?: number; buy?: SizedCta; copy?: ConnectionCalculatorCopy }) {
  const t = copy.text
  const id = useId()
  const [editing, setEditing] = useState(String(initial))
  const [reading, setReading] = useState('0')
  const editors = editing === '' ? NaN : Number(editing)
  const readers = /^\d+$/.test(reading) ? Number(reading) : NaN
  const plan = oneCapacity(editors, readers)
  const maxReaders = liveReadersFor(MAX)
  const n = plan?.connections ?? 0
  const paid = plan?.paid ?? 0
  const total = connectionPrice(n)
  const free = claim('O55')

  return (
    <div className="op-calc">
      <div className="op-calc-in">
        <label htmlFor={`${id}-n`}>{t.editing}</label>
        <div className="op-calc-field">
          <input
            id={`${id}-n`}
            type="number"
            min={0}
            max={MAX}
            value={editing}
            aria-invalid={!Number.isSafeInteger(editors) || editors < 0 || editors > MAX}
            onChange={(e) => setEditing(e.target.value)}
          />
          <span className="op-small">{t.connections}</span>
        </div>
        <input
          type="range"
          min={0}
          max={250}
          value={Math.min(editors || 0, 250)}
          aria-label={t.range}
          onChange={(e) => setEditing(e.target.value)}
        />
        <div className="op-calc-presets" role="group" aria-label={t.presets}>
          {PRESETS.map((p) => (
            <button key={p} type="button" className={p === editors ? 'on' : undefined} onClick={() => setEditing(String(p))}>
              {fmt(t.preset, { connections: p })}
            </button>
          ))}
        </div>
        <label htmlFor={`${id}-read`}>{t.reading}</label>
        <div className="op-calc-field">
          <input
            id={`${id}-read`}
            type="text"
            inputMode="numeric"
            pattern="[0-9]+"
            value={reading}
            aria-invalid={!Number.isSafeInteger(readers) || readers > maxReaders}
            onChange={(e) => setReading(e.target.value)}
          />
          <span className="op-small">{t.readers}</span>
        </div>
        <p className="op-small">
          {t.note}{isShown(free) ? ` ${copy.freeClaim ?? free.text}` : ''}
        </p>
      </div>
      <div className="op-calc-out" aria-live="polite">
        <span className="label">{t.yearly}</span>
        <p className="op-calc-total" data-testid="connection-total">{plan ? usd(total) : '—'}</p>
        <p className="op-calc-break">
          {!plan
            ? fmt(t.invalid, { maxEditing: MAX, maxReaders })
            : paid === 0
              ? fmt(t.free, { free: ONE_FREE_CONNECTIONS })
              : fmt(t.breakdown, { connections: n, free: ONE_FREE_CONNECTIONS, paid, price: usd(ONE_CONNECTION_PRICE) })}
        </p>
        {plan && <p className="op-small">{fmt(t.includes, { connections: n, readers: plan.readers })}</p>}
        {paid > 0 && <p className="op-small">{fmt(t.monthly, { price: usd(Math.round(total / 12)) })}</p>}
        {paid > 0 && buy && (
          <a className="btn btn-primary btn-sm" href={buy.href(n)} data-analytics-placement="one-pricing-calculator" data-testid="connection-buy">
            {buy.label(n)}
          </a>
        )}
      </div>
    </div>
  )
}

export default ConnectionCalculator
