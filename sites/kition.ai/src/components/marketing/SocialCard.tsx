import type { ReactNode } from 'react'

interface SocialCardProps {
  title: string
  desc: string
  cta: string
  /** Null when the account isn't set yet — renders a disabled card. */
  href: string | null
  icon?: ReactNode
  /** Shown in the link after its label (the GitHub card's star count). */
  badge?: ReactNode
}

export function SocialCard({ title, desc, cta, href, icon, badge }: SocialCardProps) {
  return (
    <div className="flex flex-col rounded-2xl border border-white/10 bg-white/[0.03] p-6">
      {icon ? <div className="mb-4 flex justify-center text-ink">{icon}</div> : null}
      <h3 className="text-h5 text-ink">{title}</h3>
      <p className="mt-2 mb-4 text-sm leading-relaxed text-white/50">{desc}</p>
      {href ? (
        <a
          href={href}
          target="_blank"
          rel="noopener"
          className="mt-auto inline-flex items-center gap-2 self-center rounded-lg bg-white/10 px-3 py-1.5 text-sm font-medium text-ink hover:bg-white/15"
        >
          <span>{cta} →</span>
          {badge}
        </a>
      ) : (
        <span className="mt-auto inline-block self-center rounded-lg bg-white/5 px-3 py-1.5 text-sm text-white/30">
          {cta}
        </span>
      )}
    </div>
  )
}
