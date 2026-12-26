import { downloadAttrs, downloadView } from '@kition-websites/ui/lib/download'
import { fmt } from '@kition-websites/content/locales/format'
import { useCopy } from '@kition-websites/ui/i18n/server'
import { rich } from '@kition-websites/ui/i18n/rich'

/**
 * A slim download strip repeated after the major sections. Its small mono label is decorative:
 * the section name, taken from the placement unless given. Static: its entrance is lib/reveal.ts,
 * its button the download script.
 */
export function CompactCta({ placement, label, say }: { placement: string; label?: string; say?: string }) {
  const c = useCopy('home').compact
  const words = useCopy('chrome').download
  const dl = downloadView('unknown', false, words)
  const SAY = c as unknown as Record<string, string>
  const LABELS = c.labels as Record<string, string>
  return (
    <div className="cta-inline wrap">
      <div className="cta-in" data-rv="">
        <p className="cta-say">
          <span className="label" aria-hidden="true">{label ?? LABELS[placement] ?? placement.replace(/^compact-/, '')}<span className="tcur" /></span>
          {say ?? SAY[placement] ?? c.fallback}
        </p>
        <span className="cta-acts">
          <button type="button" className="btn btn-primary" {...downloadAttrs(placement)}>
            <span data-download-text="label">{dl.label}</span> <span className="arr" aria-hidden="true">{dl.released ? '↓' : '→'}</span>
          </button>
          {dl.released ? (
            <button type="button" className="alt-os" aria-label={fmt(c.otherLabel, { os: dl.otherLabel })} {...downloadAttrs(placement, 'other')}>
              {rich(c.or, { os: <span data-download-text="otherLabel">{dl.otherLabel}</span> })}
            </button>
          ) : (
            <span className="alt-os">{dl.note}</span>
          )}
        </span>
      </div>
    </div>
  )
}
