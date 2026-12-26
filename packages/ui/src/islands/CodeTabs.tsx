import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'
import CODE_TABS_EN from '@kition-websites/content/locales/en/code-tabs.json'
import '../styles/sites.css'

export interface CodeTab {
  label: string
  lang: string
  code: string
}

type CopyStatus = 'idle' | 'copied' | 'error'

/** The tabs' own words (the `code-tabs` namespace): the tab list's label and the copy button's three states. */
export type CodeTabsCopy = typeof CODE_TABS_EN

/** Tabbed code snippets: keyboard-accessible tabs (arrow keys, Home/End), a copy button, the existing `.code` look. */
export function CodeTabs({ tabs, className, copy: t = CODE_TABS_EN }: { tabs: CodeTab[]; className?: string; /** Its words in the page's language; English by default. */ copy?: CodeTabsCopy }) {
  const copyLabel: Record<CopyStatus, string> = { idle: t.copy, copied: t.copied, error: t.failed }
  const [active, setActive] = useState(0)
  const [copyStatus, setCopyStatus] = useState<CopyStatus>('idle')
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([])
  const resetTimer = useRef<number | undefined>(undefined)
  const baseId = useId()

  useEffect(() => () => window.clearTimeout(resetTimer.current), [])

  const select = (index: number, focus: boolean) => {
    const next = (index + tabs.length) % tabs.length
    setActive(next)
    setCopyStatus('idle')
    if (focus) tabRefs.current[next]?.focus()
  }

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); select(active + 1, true) }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); select(active - 1, true) }
    else if (e.key === 'Home') { e.preventDefault(); select(0, true) }
    else if (e.key === 'End') { e.preventDefault(); select(tabs.length - 1, true) }
  }

  const copy = async () => {
    let status: CopyStatus = 'copied'
    try {
      await navigator.clipboard.writeText(tabs[active].code)
    } catch {
      status = 'error'
    }
    setCopyStatus(status)
    window.clearTimeout(resetTimer.current)
    resetTimer.current = window.setTimeout(() => setCopyStatus('idle'), 1500)
  }

  return (
    <div className={['code-tabs', className].filter(Boolean).join(' ')}>
      <div className="code-tabs-head">
        <div className="code-tabs-list" role="tablist" aria-label={t.label} onKeyDown={onKeyDown}>
          {tabs.map((t, i) => (
            <button
              key={t.label}
              ref={(el) => { tabRefs.current[i] = el }}
              id={`${baseId}-tab-${i}`}
              role="tab"
              type="button"
              aria-selected={i === active}
              aria-controls={`${baseId}-panel-${i}`}
              tabIndex={i === active ? 0 : -1}
              className={i === active ? 'active' : undefined}
              onClick={() => select(i, false)}
            >
              {t.label}
            </button>
          ))}
        </div>
        <button type="button" className="code-tabs-copy" onClick={copy}>{copyLabel[copyStatus]}</button>
      </div>
      {tabs.map((t, i) => (
        <div
          key={t.label}
          id={`${baseId}-panel-${i}`}
          role="tabpanel"
          aria-labelledby={`${baseId}-tab-${i}`}
          className="code"
          hidden={i !== active}
        >
          <span className="file">{t.lang}</span>
          <pre><code>{t.code}</code></pre>
        </div>
      ))}
    </div>
  )
}
