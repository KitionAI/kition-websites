import { PLATFORM_LABELS, type Platform } from '@kition-websites/ui/lib/os-detect'
import { downloadAttrs, downloadView, type DownloadWords } from '@kition-websites/ui/lib/download'
import EN from '@kition-websites/content/locales/en/chrome.json'
import { SITE_LINKS } from '@kition-websites/content/site/site-links'
import { MacDownloads } from './MacDownloads'
import { OsIcon } from './os-icons'

const OS_ROW: Platform[] = ['mac', 'windows', 'linux']

/** `words`: the page's language's (content/locales `chrome` download). */
export function DownloadButton({ words = EN.download }: { words?: DownloadWords }) {
  const { released, platform, label, note } = downloadView('unknown', false, words)

  return (
    <div className="inline-flex flex-col items-center gap-3">
      <div className="flex flex-wrap items-center justify-center gap-3">
        <button className="btn-primary" data-analytics-tracked="true" {...downloadAttrs('download-primary')}>
          <span data-download-text="label">{label}</span>
        </button>
        <a
          href={SITE_LINKS.githubRepo}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-outline-dark"
        >
          {words.viewOnGithub}
        </a>
      </div>
      {released ? <MacDownloads placement="download-primary" words={words} className="text-sm text-white/70" /> : null}
      {released ? <div className="flex items-center gap-5">
        {OS_ROW.map((p) => (
          <button
            key={p}
            {...downloadAttrs('download-primary', p)}
            data-current-class="transition text-white/90"
            data-other-class="transition text-white/40 hover:text-white/80"
            aria-label={PLATFORM_LABELS[p]}
            title={PLATFORM_LABELS[p]}
            className={`transition ${
              platform === p ? 'text-white/90' : 'text-white/40 hover:text-white/80'
            }`}
          >
            <OsIcon platform={p} className="h-5 w-5" />
          </button>
        ))}
      </div> : null}
      <p className="text-xs text-white/40">
        {words.platforms}{note ? ` · ${note}` : null}
      </p>
    </div>
  )
}
