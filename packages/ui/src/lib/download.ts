// Kition Desktop's download buttons, on kition.ai: what they say (rendered into the static HTML)
// and what a click does (a few lines of browser script, initDownloads, run on every kition.ai page).
//
// Before the first published release (desktopReleased() false) there is nothing to download: every
// button says "Build from source" and opens the run-from-source guide, and the note beside it names
// the month of the first release. Once released, a button names the visitor's OS ("Download for
// macOS"), a click opens that OS's installer and goes on to /download/thanks. The installer is the
// latest release's file when GitHub's API names it, else the file of the release the site was built
// with (releases.ts BUILD_ASSET_MAP), so a button always downloads. On a Mac the Apple silicon build,
// unless the browser says the Mac has an Intel processor (detectMacArch); where it does not say (Safari,
// Firefox), both Mac installers are also links beside the main buttons and on /download/thanks
// (data-mac-downloads). A visitor whose OS has no
// installer (a phone or a tablet) is sent to the list of installers on /download instead.
//
// The markup: a button carries data-download="<placement>" and data-download-os="detected" (the
// visitor's OS), "other" (the other of Mac and Windows) or a platform; a span with
// data-download-text="label" or "otherLabel" inside it is filled in once the OS is known. The
// header's link (data-download-direct) downloads in one click on Mac and Windows only. A link to one
// installer (data-download-asset="<mac|macIntel|windows|linux>", the list on /download and
// /download/thanks) is a plain link to the build's file; the script points it at the latest
// release's file once the API answers, and counts the click. The thanks page's "click here" link
// (data-download-manual) is the visitor's installer.
import { BUILD_FROM_SOURCE, FIRST_RELEASE_MONTH, desktopReleased } from '@kition-websites/content/site/desktop-release'
import { fmt } from '@kition-websites/content/locales/format'
import EN from '@kition-websites/content/locales/en/chrome.json'
import { trackEvent } from './analytics'
import { PLATFORM_LABELS, detectCurrentPlatform, detectMacArch, type MacArch, type Platform } from './os-detect'
import { fetchAssetMap, resolveDownloadUrl, type AssetKey, type AssetMap } from './releases'

/** Where the header's button is wide enough to name the OS ("Download for Windows ↓" next to the menu button). */
export const HEADER_NAMES_OS = '(min-width: 640px)'

/** Where a visitor without an installer for their OS goes: the list of every installer. */
export const ALL_DOWNLOADS = '/download#installers'

/** What a button says, once the script knows the visitor has no installer (a phone, a tablet). */
export const ALL_DOWNLOADS_LABEL = EN.download.allDownloads

/**
 * The buttons' words (content/locales/en/chrome.json `download`), in the page's language
 * (docs/i18n.md). A page in another language states them for the script in
 * `<script type="application/json" data-download-words>` (SiteShell.astro); an island gets them as a prop.
 */
export type DownloadWords = typeof EN.download

let pageWords: DownloadWords | undefined
/** The page's download words: those it states, else English. */
export function pageDownloadWords(root: ParentNode | undefined = typeof document === 'undefined' ? undefined : document): DownloadWords {
  if (!root) return EN.download
  if (pageWords && root === document) return pageWords
  const el = root.querySelector('script[data-download-words]')
  const words = el?.textContent ? { ...EN.download, ...(JSON.parse(el.textContent) as Partial<DownloadWords>) } : EN.download
  if (root === document) pageWords = words
  return words
}

export interface DownloadView {
  released: boolean
  platform: Platform
  other: Platform
  label: string
  otherLabel: string
  /** The line beside the button before the first release; null once released. */
  note: string | null
  /** Whether a button for the other platform is offered: not to a visitor known to have no installer. */
  showOther: boolean
}

/**
 * What a download button says for a visitor on `platform` ('unknown' in the static HTML). `detected`:
 * the browser was asked, so an 'unknown' platform is a device with no installer (a phone, a tablet).
 */
export function downloadView(platform: Platform = 'unknown', detected = false, w: DownloadWords = EN.download): DownloadView {
  const released = desktopReleased()
  const other: Platform = platform === 'windows' ? 'mac' : 'windows'
  const none = released && detected && platform === 'unknown'
  return {
    released,
    platform,
    other,
    label: !released ? w.buildFromSource : none ? w.allDownloads : fmt(w.forOs, { os: platform === 'unknown' ? w.yourPlatform : PLATFORM_LABELS[platform] }),
    otherLabel: PLATFORM_LABELS[other],
    note: released ? null : fmt(w.firstRelease, { month: FIRST_RELEASE_MONTH }),
    showOther: released && !none,
  }
}

/** The attributes of a download button: its analytics placement and which OS it downloads. */
export function downloadAttrs(placement: string, os: 'detected' | 'other' | Platform = 'detected') {
  return { 'data-download': placement, 'data-download-os': os }
}

/** The installer for a platform: on a Mac, Intel only when the browser said so. */
export function installerFor(platform: Platform, arch: MacArch = null): AssetKey | 'unknown' {
  if (platform === 'mac') return arch === 'intel' ? 'macIntel' : 'mac'
  return platform
}

/**
 * A click on a download button: before the release, the run-from-source guide in a new tab; after
 * it, the platform's installer in a new tab and /download/thanks here; with no installer for the
 * platform, the list of installers.
 */
export function startDownload(platform: Platform, placement: string, map: AssetMap = {}, go: (path: string) => void = (p) => window.location.assign(p), arch: MacArch = null) {
  const params = { surface: 'site', platform, placement, content_id: window.location.pathname }
  if (!desktopReleased()) {
    trackEvent('build_from_source_click', params)
    window.open(BUILD_FROM_SOURCE.href, '_blank', 'noopener,noreferrer')
    return
  }
  if (platform === 'unknown') {
    go(ALL_DOWNLOADS)
    return
  }
  trackEvent('download_click', params)
  window.open(resolveDownloadUrl(map, installerFor(platform, arch)), '_blank', 'noopener,noreferrer')
  go('/download/thanks')
}

/**
 * A button inside a React island (Astro's `<astro-island>`) says what its component renders: the
 * component reads the visitor's OS after hydration (useDownloadView). Changing its words from here
 * would not match the server's HTML, and React would render the island again without the click.
 */
const inIsland = (el: Element) => !!el.closest('astro-island')

/**
 * The header's row (Header.astro `data-header-row`) holds its items inside its content box. None of
 * them shrinks, so in a row that does not fit the last one runs past the row's padding edge (its
 * scrollWidth does not tell: the overflow first fills the padding).
 */
const rowFits = (row: HTMLElement) => {
  const end = row.getBoundingClientRect().right - (parseFloat(getComputedStyle(row).paddingRight) || 0)
  return [...row.children].every((c) => c.getBoundingClientRect().right <= end + 0.5)
}

/**
 * Wires every download button under `root`: the click, and once released the OS-dependent words.
 * Resolves when the release's file list has loaded (immediately before the first release).
 */
export async function initDownloads(root: ParentNode = document, platform: Platform = detectCurrentPlatform(), archOf: () => Promise<MacArch> = detectMacArch): Promise<void> {
  const view = downloadView(platform, true, pageDownloadWords(root === document ? document : undefined))
  let map: AssetMap = {}
  let arch: MacArch = null
  const buttons = [...root.querySelectorAll<HTMLElement>('[data-download]')]
  for (const el of buttons) {
    const placement = el.dataset.download ?? 'site'
    const os = el.dataset.downloadOs ?? 'detected'
    const target: Platform = os === 'detected' ? view.platform : os === 'other' ? view.other : (os as Platform)
    if (el.hasAttribute('data-download-direct')) {
      // The header's link: a direct download on Mac and Windows once released; else the /download page.
      if (!view.released || (platform !== 'mac' && platform !== 'windows')) continue
      // It names the OS where the header has room: 640px and wider, and only while the header's row
      // still fits with the longer words (a long language beside the full nav does not); otherwise
      // it keeps its own words. Checked again whenever the window's width changes.
      el.querySelectorAll<HTMLElement>('[data-download-text="label"]').forEach((t) => {
        const own = t.textContent ?? ''
        const wide = typeof window.matchMedia === 'function' ? window.matchMedia(HEADER_NAMES_OS) : null
        const row = el.closest<HTMLElement>('[data-header-row]')
        const say = () => {
          t.textContent = !wide || wide.matches ? view.label : own
          if (t.textContent !== own && row && !rowFits(row)) t.textContent = own
        }
        say()
        wide?.addEventListener?.('change', say)
        if (row) window.addEventListener('resize', say)
      })
      el.addEventListener('click', (event) => { event.preventDefault(); startDownload(platform, placement, map, undefined, arch) })
      continue
    }
    if (view.released && !inIsland(el)) {
      // No installer for this device: the detected button lists them all, the "other" one goes.
      if (os === 'other' && !view.showOther) { el.hidden = true; continue }
      el.querySelectorAll<HTMLElement>('[data-download-text]').forEach((t) => { t.textContent = view[t.dataset.downloadText === 'otherLabel' ? 'otherLabel' : 'label'] })
      if (el.dataset.currentClass && el.dataset.otherClass) el.className = platform === target ? el.dataset.currentClass : el.dataset.otherClass
    }
    el.addEventListener('click', () => startDownload(target, placement, map, undefined, target === platform ? arch : null))
  }
  if (!view.released) return
  // A link to one installer: counted when clicked; the browser follows its href.
  const assetLinks = [...root.querySelectorAll<HTMLAnchorElement>('a[data-download-asset]')]
  for (const a of assetLinks) {
    a.addEventListener('click', () => trackEvent('download_click', { surface: 'site', platform: a.dataset.downloadAsset ?? 'unknown', placement: a.dataset.downloadPlacement ?? 'installer-list', content_id: window.location.pathname }))
  }
  const manual = [...root.querySelectorAll<HTMLAnchorElement>('[data-download-manual]')]
  if (platform === 'mac') {
    arch = await archOf()
    // The browser does not say which Mac it is: both installers, side by side (MacDownloads.tsx).
    if (!arch) root.querySelectorAll<HTMLElement>('[data-mac-downloads]').forEach((el) => { if (!inIsland(el)) el.hidden = false })
  }
  // Only a page with a download of its own asks GitHub for the latest release (the home page,
  // /download, /download/thanks): the header's link alone downloads the build's release, so the
  // other pages make no request (GitHub allows 60 an hour to a visitor's address).
  if (!buttons.some((b) => !b.hasAttribute('data-download-direct')) && !assetLinks.length && !manual.length) return
  map = await fetchAssetMap()
  // The thanks page's "click here": the visitor's installer (the list for a device without one).
  manual.forEach((a) => { a.href = platform === 'unknown' ? ALL_DOWNLOADS : resolveDownloadUrl(map, installerFor(platform, arch)) })
  // The installer links: the latest release's file where the API named one.
  assetLinks.forEach((a) => {
    const key = a.dataset.downloadAsset as AssetKey
    if (map[key]) a.href = map[key] as string
  })
}
