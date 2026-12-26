import type { ReactNode } from 'react'
import '../../styles/sites.css'

/**
 * A window frame for illustrations and live kits: a title bar with three dots and an optional
 * URL/title, rounded corners, a soft shadow. `tone: 'browser'` colours the dots and shows `url`
 * in an address-bar pill; `tone: 'app'` shows a plain centred title.
 */
export function ProductFrame({
  title,
  url,
  tone = 'app',
  className,
  children,
}: {
  title: string
  url?: string
  tone?: 'app' | 'browser'
  className?: string
  children: ReactNode
}) {
  return (
    <div className={['pf', `pf-${tone}`, className].filter(Boolean).join(' ')}>
      <div className="pf-bar">
        <span className="pf-dots" aria-hidden="true"><i /><i /><i /></span>
        {tone === 'browser' && url ? <span className="pf-url">{url}</span> : <span className="pf-title">{title}</span>}
      </div>
      <div className="pf-body">{children}</div>
    </div>
  )
}
