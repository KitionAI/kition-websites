import '@kition-websites/ui/styles/landing.css'
import { visualLength } from '@kition-websites/content/locales/format'
import '../../styles/pages.css'
import type { ReactNode } from 'react'
import { Inline } from '@kition-websites/ui/components/Inline'

interface PageHeaderProps {
  eyebrow?: string
  title: string
  subtitle?: string
  children?: ReactNode
  /** Kept for the pages that pass it; every header has the landing design now (owner 2026-12-09). */
  tone?: 'light' | 'navy'
}

/** A content page's header in the home page's design: mono label, display headline, lede. */
export function PageHeader({ eyebrow, title, subtitle, children }: PageHeaderProps) {
  return (
    <div className="kl kl-flush">
      <header className="pg-hero wrap">
        {eyebrow && <p className="label">{eyebrow}</p>}
        <h1 className={visualLength(title) > 32 ? 'd pg-h1-long' : 'd'}>{title}</h1>
        {subtitle && <p className="pg-lede"><Inline text={subtitle} /></p>}
        {children && <div className="ph-actions">{children}</div>}
      </header>
    </div>
  )
}
