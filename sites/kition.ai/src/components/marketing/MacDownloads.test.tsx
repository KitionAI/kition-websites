import { act, cleanup, render } from '@testing-library/react'
import { createElement } from 'react'
import { MemoryRouter } from '@kition-websites/ui/routed/router'
import { LocaleProvider } from '@kition-websites/ui/routed/i18n'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { FLAGS } from '@kition-websites/content/claims/flags'
import type { MacArch, Platform } from '@kition-websites/ui/lib/os-detect'

/** The visitor: their OS, and what the browser tells of a Mac's processor (Safari and Firefox: nothing). */
let platform: Platform = 'mac'
let arch: MacArch = null
vi.mock('@kition-websites/ui/lib/os-detect', async (orig) => ({
  ...(await orig<typeof import('@kition-websites/ui/lib/os-detect')>()),
  detectCurrentPlatform: () => platform,
  detectMacArch: async () => arch,
}))
vi.mock('@kition-websites/ui/lib/releases', async (orig) => ({
  ...(await orig<typeof import('@kition-websites/ui/lib/releases')>()),
  fetchAssetMap: async () => ({}),
}))

import { initDownloads } from '@kition-websites/ui/lib/download'
import { DownloadCta } from '../landing/DownloadCta'
import { DownloadFinale } from '../landing/DownloadFinale'
import { DownloadButton } from './DownloadButton'
import DownloadThanks from '../pages/DownloadThanks'

const flags = FLAGS as { githubReleases: boolean }
const realReleases = flags.githubReleases
beforeEach(() => { flags.githubReleases = true })
afterEach(() => { flags.githubReleases = realReleases; cleanup() })

/** What a visitor sees of the pair, its two links' words and files; null while it is hidden. */
const pair = () => {
  const el = document.querySelector<HTMLElement>('[data-mac-downloads]')
  return !el || el.hidden ? null : [...el.querySelectorAll('a')].map((a) => [a.textContent, a.getAttribute('href')!.split('/').pop()])
}
const BOTH = [['Apple silicon (M1 and later)', 'Kition-macos-arm64.dmg'], ['Intel', 'Kition-macos-x64.dmg']]
const wrap = (el: React.ReactNode) => <LocaleProvider><MemoryRouter>{el}</MemoryRouter></LocaleProvider>

/** As Astro wraps an island: the download script leaves it to its component. */
const island = (el: React.ReactNode) => createElement('astro-island', null, el)
// The island components show the pair themselves; the static ones are shown by the download script.
const PLACES: [string, React.ReactNode][] = [
  ['the hero', island(<DownloadCta placement="hero" />)],
  ['the finale', island(<DownloadFinale />)],
  ['the download page', <DownloadButton />],
  ['the thanks page', <DownloadThanks />],
]
describe.each(PLACES)('%s', (_name, element) => {
  const open = async (on: Platform, processor: MacArch) => {
    platform = on
    arch = processor
    render(wrap(element))
    await act(async () => { await initDownloads(document, on, async () => processor) })
    return pair()
  }
  it('shows both Mac installers, side by side, when the browser does not say which Mac it is', async () => {
    expect(await open('mac', null)).toEqual(BOTH)
  })
  it('does not when the browser says it, nor on another system', async () => {
    for (const [on, processor] of [['mac', 'arm'], ['mac', 'intel'], ['windows', null], ['unknown', null]] as const) {
      expect(await open(on, processor), `${on} ${processor}`).toBeNull()
      cleanup()
    }
  })
  it('hides them in the static HTML, and has none before the first release', () => {
    platform = 'windows'
    render(wrap(element))
    expect(document.querySelector<HTMLElement>('[data-mac-downloads]')!.hidden).toBe(true)
    cleanup()
    flags.githubReleases = false
    render(wrap(element))
    expect(document.querySelector('[data-mac-downloads]')).toBeNull()
  })
})
