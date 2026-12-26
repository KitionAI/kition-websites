import { useEffect, useState } from 'react'
import { downloadView, type DownloadView, type DownloadWords } from './download'
import EN from '@kition-websites/content/locales/en/chrome.json'
import { detectCurrentPlatform } from './os-detect'

/**
 * A download button's words in a React island: the static words (downloadView()) while it is
 * prerendered and hydrated, so hydration matches the server's HTML, then the visitor's OS once the
 * component has mounted. `words`: the page's language's (an island gets them in its props; docs/i18n.md). The click is the download script's (initDownloads), which leaves an
 * island's words to this hook.
 */
export function useDownloadView(words: DownloadWords = EN.download): DownloadView {
  const [view, setView] = useState<DownloadView>(() => downloadView('unknown', false, words))
  useEffect(() => { setView(downloadView(detectCurrentPlatform(), true, words)) }, [words])
  return view
}
