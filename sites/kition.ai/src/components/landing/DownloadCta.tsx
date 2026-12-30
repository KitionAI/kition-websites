import type { ReactNode } from 'react'
import { downloadAttrs, type DownloadWords } from '@kition-websites/ui/lib/download'
import { useDownloadView, useWhichMac } from '@kition-websites/ui/lib/use-download-view'
import { MacDownloads } from '../marketing/MacDownloads'
import { fmt } from '@kition-websites/content/locales/format'
import { rich } from '@kition-websites/ui/i18n/rich'
import EN from '@kition-websites/content/locales/en/chrome.json'
import { latinNames } from '@kition-websites/ui/i18n/latin-names'

/**
 * The strongest action on the page: the OS-detected download, the other OS, and the terms. Before
 * the first release (useDownload `released` false): "Build from source" and the release month.
 */
export function DownloadCta({ placement, children, words = EN.download }: { placement: string; children?: ReactNode; words?: DownloadWords }) {
  const dl = useDownloadView(words)
  const whichMac = useWhichMac()
  return (
    <div className="ctas">
      <button type="button" className="btn btn-primary btn-xl btn-glow" {...downloadAttrs(placement)}>
        <span className="os">
          {dl.released ? (
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 3v12m0 0-5-5m5 5 5-5M4 20h16" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          ) : null}
          <span data-download-text="label">{dl.label}</span>
        </span>
        <span className="arr" aria-hidden="true">{dl.released ? '↓' : '→'}</span>
      </button>
      {dl.released ? <MacDownloads placement={placement} words={words} show={whichMac} className="dl-mac" /> : null}
      <div className="dl-meta label">{latinNames(fmt(words.meta, { note: dl.note ?? words.noAccount }))}</div>
      <div className="cta-row">
        {dl.showOther ? <button type="button" className="alt-os" {...downloadAttrs(placement, 'other')}>{rich(words.alsoFor, { os: <span data-download-text="otherLabel">{dl.otherLabel}</span> })}</button> : null}
        {children}
      </div>
    </div>
  )
}
