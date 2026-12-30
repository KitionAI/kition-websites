import { useEffect, useState } from 'react'
import { desktopReleased } from '@kition-websites/content/site/desktop-release'
import { downloadView, type DownloadView, type DownloadWords } from './download'
import EN from '@kition-websites/content/locales/en/chrome.json'
import { detectCurrentPlatform, detectMacArch } from './os-detect'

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

/** Whether the visitor has a Mac whose processor the browser does not tell: the island then shows both Mac installers (MacDownloads). */
export function useWhichMac(): boolean {
  const [unknown, setUnknown] = useState(false)
  useEffect(() => {
    if (!desktopReleased() || detectCurrentPlatform() !== 'mac') return
    let alive = true
    void detectMacArch().then((arch) => { if (alive) setUnknown(arch === null) })
    return () => { alive = false }
  }, [])
  return unknown
}
