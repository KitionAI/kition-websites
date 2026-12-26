import DESKTOP from '../generated/desktop-release/desktop.json' with { type: 'json' }

// Kition Desktop's published release: the one place its version and installers are written. The
// pages, the download buttons, the JSON-LD, llms.txt and the docs all read them from here.
//
// The installer links never name a version: they are `releases/latest/download/<file>`, where <file>
// is the installer's name without the version (`Kition-macos-arm64.dmg`), a copy the release workflow
// of KitionAI/kition attaches to every release (src-tauri/scripts/stage-release-assets.mjs). GitHub
// sends such a link to the latest published release, so the buttons download the newest installer the
// day it is published, without a change here. DESKTOP_VERSION and DESKTOP_RELEASE_DATE are only the
// words the pages say ("Kition Desktop 0.2.9"), read from the release by tools/sync-desktop.mjs at a
// build; on the live pages the Worker puts the latest release's in their place (`latestDesktop` in
// content/site/edge.yaml), so a new release needs no change here either.

/** The repository whose GitHub releases publish Kition Desktop. */
export const DESKTOP_REPO = 'KitionAI/kition'

/** The version of the latest published release. */
export const DESKTOP_VERSION = DESKTOP.version

/** The day that release was published (YYYY-MM-DD). */
export const DESKTOP_RELEASE_DATE = DESKTOP.date

export const DESKTOP_TAG = `v${DESKTOP_VERSION}`

/** The release's page on GitHub. */
export const DESKTOP_RELEASE_PAGE = `https://github.com/${DESKTOP_REPO}/releases/tag/${DESKTOP_TAG}`

/** The page GitHub sends to the latest release: for a page that names no version. */
export const DESKTOP_LATEST_PAGE = `https://github.com/${DESKTOP_REPO}/releases/latest`

/**
 * @typedef {object} DesktopInstaller
 * @property {'mac' | 'macIntel' | 'windows' | 'linux'} id  'mac' is Apple silicon, the Mac a button downloads unless the browser says Intel.
 * @property {'mac' | 'windows' | 'linux'} platform
 * @property {string} system  What it runs on, as the download page names it.
 * @property {string} kind    The kind of file.
 * @property {string} file    The asset's file name, without the version.
 * @property {string} url     The asset's download address: the latest release's file.
 */

const asset = (file) => `https://github.com/${DESKTOP_REPO}/releases/latest/download/${file}`

/** @type {DesktopInstaller[]} The four installers of the latest release, in the order the download page lists them. */
export const DESKTOP_INSTALLERS = [
  { id: 'mac', platform: 'mac', system: 'macOS, Apple silicon (M1 and later)', kind: 'Disk image (.dmg)', file: `Kition-macos-arm64.dmg` },
  { id: 'macIntel', platform: 'mac', system: 'macOS, Intel processor', kind: 'Disk image (.dmg)', file: `Kition-macos-x64.dmg` },
  { id: 'windows', platform: 'windows', system: 'Windows, x64', kind: 'Installer (.exe)', file: `Kition-windows-x64-setup.exe` },
  { id: 'linux', platform: 'linux', system: 'Linux, x64', kind: 'AppImage', file: `Kition-linux-x64.AppImage` },
].map((i) => ({ ...i, url: asset(i.file) }))
