import { fireEvent, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { FLAGS } from '@kition-websites/content/claims/flags'

const trackEvent = vi.fn()
vi.mock('./analytics', () => ({ trackEvent: (...a: unknown[]) => trackEvent(...a) }))
// The latest release as the API names it (x/...); without the API's answer the real
// resolveDownloadUrl downloads the build's release (BUILD_ASSET_MAP).
vi.mock('./releases', async (orig) => ({
  ...(await orig<typeof import('./releases')>()),
  fetchAssetMap: vi.fn(async () => ({ mac: 'https://x/mac.dmg', macIntel: 'https://x/mac-intel.dmg', windows: 'https://x/win.exe', linux: 'https://x/linux.AppImage' })),
}))

import { BUILD_ASSET_MAP } from './releases'
import { ALL_DOWNLOADS, HEADER_NAMES_OS, downloadAttrs, downloadView, initDownloads, startDownload } from './download'

/** FLAGS.githubReleases: Kition Desktop has a published release. */
const flags = FLAGS as { githubReleases: boolean }
const realReleases = flags.githubReleases

/** The header's download link as Header.astro renders it. */
const headerLink = () => {
  const v = downloadView()
  document.body.innerHTML = `<a href="/download" class="btn-download" data-download="nav" data-download-direct><span data-download-text="label">${v.released ? 'Download free' : 'Get Kition Desktop'}</span></a>`
}

/** The window's width as the header's media query reads it (the test setup's matchMedia matches nothing). */
let wide = true
const realMatchMedia = window.matchMedia
beforeEach(() => {
  flags.githubReleases = true
  trackEvent.mockClear()
  wide = true
  window.matchMedia = ((query: string) => ({ ...realMatchMedia(query), matches: query === HEADER_NAMES_OS && wide })) as typeof window.matchMedia
})
afterEach(() => {
  window.matchMedia = realMatchMedia
  flags.githubReleases = realReleases
  document.body.innerHTML = ''
})

describe('the header download link', () => {
  it('names the visitor\'s OS and downloads directly on Mac', async () => {
    const openSpy = vi.spyOn(window, 'open').mockImplementation(() => null)
    headerLink()
    await initDownloads(document, 'mac')
    const dl = screen.getByRole('link', { name: /download for macos/i })
    expect(dl).toHaveAttribute('href', '/download')
    fireEvent.click(dl)
    // The header's link alone asks no API: it downloads the build's release.
    expect(openSpy).toHaveBeenCalledWith(BUILD_ASSET_MAP.mac, '_blank', 'noopener,noreferrer')
    expect(trackEvent).toHaveBeenCalledWith('download_click', expect.objectContaining({ platform: 'mac', placement: 'nav' }))
    openSpy.mockRestore()
  })

  it('keeps its own words on a narrow screen, where the OS\'s name does not fit, and still downloads directly', async () => {
    wide = false
    const openSpy = vi.spyOn(window, 'open').mockImplementation(() => null)
    headerLink()
    await initDownloads(document, 'windows')
    fireEvent.click(screen.getByRole('link', { name: /download free/i }))
    expect(openSpy).toHaveBeenCalledWith(BUILD_ASSET_MAP.windows, '_blank', 'noopener,noreferrer')
    openSpy.mockRestore()
  })

  it('keeps its own words where the header\'s row would not fit the OS\'s name, and names it again once the row has room', async () => {
    document.body.innerHTML = `<div data-header-row><a href="/download" class="btn-download" data-download="nav" data-download-direct><span data-download-text="label">Download free</span></a></div>`
    const row = document.querySelector<HTMLElement>('[data-header-row]')!
    let room = 1000
    // The row ends at `room`; its last item, the button, at 1100 while it names the OS, else at 900.
    const box = (right: number) => ({ left: 0, right, top: 0, bottom: 64, width: right, height: 64, x: 0, y: 0, toJSON: () => ({}) }) as DOMRect
    row.getBoundingClientRect = () => box(room)
    row.querySelector('a')!.getBoundingClientRect = () => box(/windows/i.test(row.textContent ?? '') ? 1100 : 900)
    await initDownloads(document, 'windows')
    expect(screen.getByRole('link')).toHaveTextContent(/^Download free$/)
    room = 1200
    window.dispatchEvent(new Event('resize'))
    expect(screen.getByRole('link')).toHaveTextContent(/download for windows/i)
    room = 1000
    window.dispatchEvent(new Event('resize'))
    expect(screen.getByRole('link')).toHaveTextContent(/^Download free$/)
  })

  it('keeps "Download free" and the download page where the OS has no direct build', async () => {
    const openSpy = vi.spyOn(window, 'open').mockImplementation(() => null)
    headerLink()
    await initDownloads(document, 'linux')
    const dl = screen.getByRole('link', { name: /download free/i })
    fireEvent.click(dl)
    expect(openSpy).not.toHaveBeenCalled()
    expect(trackEvent).not.toHaveBeenCalled()
    openSpy.mockRestore()
  })

  it('promises no download before the first release, even on a Mac: the download page, which says when', async () => {
    flags.githubReleases = false
    const openSpy = vi.spyOn(window, 'open').mockImplementation(() => null)
    headerLink()
    await initDownloads(document, 'mac')
    expect(screen.queryByRole('link', { name: /download/i })).toBeNull()
    const dl = screen.getByRole('link', { name: 'Get Kition Desktop' })
    expect(dl).toHaveAttribute('href', '/download')
    fireEvent.click(dl)
    expect(openSpy).not.toHaveBeenCalled()
    openSpy.mockRestore()
  })
})

describe('a page download button', () => {
  const button = (os: 'detected' | 'other') => {
    const attrs = Object.entries(downloadAttrs('compact-kits', os)).map(([k, v]) => `${k}="${v}"`).join(' ')
    document.body.innerHTML = `<button type="button" ${attrs}><span data-download-text="${os === 'other' ? 'otherLabel' : 'label'}">${downloadView().label}</span></button>`
  }

  it('builds from source before the first release', async () => {
    flags.githubReleases = false
    const openSpy = vi.spyOn(window, 'open').mockImplementation(() => null)
    button('detected')
    await initDownloads(document, 'windows')
    fireEvent.click(screen.getByRole('button', { name: 'Build from source' }))
    expect(openSpy).toHaveBeenCalledWith('https://github.com/KitionAI/kition/blob/main/.github/CONTRIBUTING.md#run-from-source', '_blank', 'noopener,noreferrer')
    expect(trackEvent).toHaveBeenCalledWith('build_from_source_click', expect.objectContaining({ placement: 'compact-kits', platform: 'windows' }))
    openSpy.mockRestore()
  })

  it('downloads the other OS from an "other" button once released, then shows the thanks page', async () => {
    const openSpy = vi.spyOn(window, 'open').mockImplementation(() => null)
    const go = vi.fn()
    button('other')
    await initDownloads(document, 'windows')
    expect(screen.getByRole('button')).toHaveTextContent('macOS')
    const { startDownload } = await import('./download')
    startDownload('mac', 'compact-kits', { mac: 'https://x/mac.dmg' }, go)
    expect(openSpy).toHaveBeenCalledWith('https://x/mac.dmg', '_blank', 'noopener,noreferrer')
    expect(go).toHaveBeenCalledWith('/download/thanks')
    openSpy.mockRestore()
  })
})

describe('a Mac with an Intel processor', () => {
  it('downloads the Intel build where the browser says Intel, the Apple silicon one otherwise', async () => {
    const openSpy = vi.spyOn(window, 'open').mockImplementation(() => null)
    headerLink()
    await initDownloads(document, 'mac', async () => 'intel')
    fireEvent.click(screen.getByRole('link', { name: /download for macos/i }))
    expect(openSpy).toHaveBeenLastCalledWith(BUILD_ASSET_MAP.macIntel, '_blank', 'noopener,noreferrer')
    headerLink()
    await initDownloads(document, 'mac', async () => null)
    fireEvent.click(screen.getByRole('link', { name: /download for macos/i }))
    expect(openSpy).toHaveBeenLastCalledWith(BUILD_ASSET_MAP.mac, '_blank', 'noopener,noreferrer')
    openSpy.mockRestore()
  })

  it('points the thanks page\'s "click here" at the Intel build', async () => {
    document.body.innerHTML = '<a href="/download#installers" data-download-manual>click here</a>'
    await initDownloads(document, 'mac', async () => 'intel')
    expect(screen.getByRole('link', { name: 'click here' })).toHaveAttribute('href', 'https://x/mac-intel.dmg')
  })
})

describe('a phone or a tablet', () => {
  const buttons = () => {
    const attrs = (os: 'detected' | 'other') => Object.entries(downloadAttrs('finale', os)).map(([k, v]) => `${k}="${v}"`).join(' ')
    document.body.innerHTML = `<button type="button" ${attrs('detected')}><span data-download-text="label">${downloadView().label}</span></button>`
      + `<button type="button" ${attrs('other')}>Download for <span data-download-text="otherLabel">Windows</span></button>`
  }

  it('offers no installer: the button lists them all, the other platform\'s goes', async () => {
    const openSpy = vi.spyOn(window, 'open').mockImplementation(() => null)
    buttons()
    await initDownloads(document, 'unknown')
    expect(screen.getByRole('button', { name: 'See all downloads' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /windows/i })).toBeNull()
    const go = vi.fn()
    startDownload('unknown', 'finale', {}, go)
    expect(go).toHaveBeenCalledWith(ALL_DOWNLOADS)
    expect(openSpy).not.toHaveBeenCalled()
    expect(trackEvent).not.toHaveBeenCalled()
    openSpy.mockRestore()
  })

  it('keeps "Download free" and the download page in the header', async () => {
    headerLink()
    await initDownloads(document, 'unknown')
    expect(screen.getByRole('link', { name: /download free/i })).toHaveAttribute('href', '/download')
  })
})

describe('the installer links', () => {
  it('point at the latest release\'s file once the API answers, and count the click', async () => {
    document.body.innerHTML = '<a href="https://build/linux.AppImage" data-download-asset="linux" data-download-placement="installer-list">Linux</a>'
    await initDownloads(document, 'windows')
    const a = screen.getByRole('link', { name: 'Linux' })
    expect(a).toHaveAttribute('href', 'https://x/linux.AppImage')
    a.addEventListener('click', (e) => e.preventDefault())
    fireEvent.click(a)
    expect(trackEvent).toHaveBeenCalledWith('download_click', expect.objectContaining({ platform: 'linux', placement: 'installer-list' }))
  })
})

describe('a button in a React island', () => {
  it('leaves its words to the component (useDownloadView), so hydration matches, and still downloads on a click', async () => {
    const openSpy = vi.spyOn(window, 'open').mockImplementation(() => null)
    const attrs = Object.entries(downloadAttrs('hero')).map(([k, v]) => `${k}="${v}"`).join(' ')
    document.body.innerHTML = `<astro-island ssr><button type="button" ${attrs}><span data-download-text="label">${downloadView().label}</span></button></astro-island>`
    await initDownloads(document, 'windows')
    expect(screen.getByRole('button')).toHaveTextContent('Download for your platform')
    fireEvent.click(screen.getByRole('button'))
    expect(openSpy).toHaveBeenLastCalledWith('https://x/win.exe', '_blank', 'noopener,noreferrer')
    openSpy.mockRestore()
  })
})

describe('the GitHub API request', () => {
  it('is made only on a page with a download of its own, not for the header\'s link alone', async () => {
    const { fetchAssetMap } = await import('./releases')
    vi.mocked(fetchAssetMap).mockClear()
    headerLink()
    await initDownloads(document, 'mac')
    expect(fetchAssetMap).not.toHaveBeenCalled()
    const attrs = Object.entries(downloadAttrs('finale')).map(([k, v]) => `${k}="${v}"`).join(' ')
    document.body.insertAdjacentHTML('beforeend', `<button type="button" ${attrs}><span data-download-text="label">x</span></button>`)
    await initDownloads(document, 'mac')
    expect(fetchAssetMap).toHaveBeenCalledTimes(1)
  })
})
