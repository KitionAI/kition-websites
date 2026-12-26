import '../../styles/sites.css'

export interface CtaAction {
  label: string
  /** Root-relative path on this site, or an absolute URL to another site. */
  to: string
  /** Overrides the pair's `placement` for this action's analytics attribute. */
  placement?: string
}

/** A primary + secondary CTA pair. Every action is a plain `<a>`: a static site has no client router. */
export function CtaPair({
  primary,
  secondary,
  placement = 'cta-pair',
  className,
}: {
  primary: CtaAction
  secondary?: CtaAction
  placement?: string
  className?: string
}) {
  const renderAction = (action: CtaAction, variant: 'primary' | 'ghost') => {
    const cls = `btn btn-${variant}`
    const dataPlacement = action.placement ?? placement
    return (
      <a className={cls} href={action.to} data-analytics-placement={dataPlacement}>
        {action.label}
      </a>
    )
  }

  return (
    <div className={['cta-pair', className].filter(Boolean).join(' ')}>
      {renderAction(primary, 'primary')}
      {secondary && renderAction(secondary, 'ghost')}
    </div>
  )
}
