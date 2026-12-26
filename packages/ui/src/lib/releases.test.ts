import { afterEach, describe, it, expect, vi } from 'vitest'
import { BUILD_ASSET_MAP, mapAssets, resolveDownloadUrl, type ReleaseAsset } from './releases'
import { DESKTOP_INSTALLERS, DESKTOP_VERSION } from '@kition-websites/content/site/desktop-release'

const assets: ReleaseAsset[] = [
  { name: 'Kition-1.2.0-arm64.dmg', browser_download_url: 'https://x/mac-arm.dmg' },
  { name: 'Kition-1.2.0.dmg', browser_download_url: 'https://x/mac-intel.dmg' },
  { name: 'Kition-Setup-1.2.0.exe', browser_download_url: 'https://x/win.exe' },
  { name: 'Kition-1.2.0.AppImage', browser_download_url: 'https://x/linux.AppImage' },
]

describe('mapAssets', () => {
  it('maps each platform to its primary asset url', () => {
    const m = mapAssets(assets)
    expect(m.mac).toBe('https://x/mac-arm.dmg')       // prefers arm64
    expect(m.windows).toBe('https://x/win.exe')
    expect(m.linux).toBe('https://x/linux.AppImage')
  })
  it('maps the published release\'s file names, the Intel Mac\'s too, and never a signature file', () => {
    const v = '0.1.2'
    const files = [`Kition-${v}-linux-x64.AppImage`, `Kition-${v}-linux-x64.AppImage.sig`, `Kition-${v}-macos-arm64.app.tar.gz`, `Kition-${v}-macos-arm64.dmg`,
      `Kition-${v}-macos-x64.app.tar.gz`, `Kition-${v}-macos-x64.dmg`, `Kition-${v}-windows-x64-setup.exe`, `Kition-${v}-windows-x64-setup.exe.sig`, 'latest.json']
    const m = mapAssets(files.map((name) => ({ name, browser_download_url: `https://x/${name}` })))
    expect(m).toEqual({
      mac: `https://x/Kition-${v}-macos-arm64.dmg`,
      macIntel: `https://x/Kition-${v}-macos-x64.dmg`,
      windows: `https://x/Kition-${v}-windows-x64-setup.exe`,
      linux: `https://x/Kition-${v}-linux-x64.AppImage`,
    })
  })
  it('leaves a platform undefined when no asset matches', () => {
    expect(mapAssets([]).windows).toBeUndefined()
  })
})

describe('the build\'s release', () => {
  it('links each installer of the latest release by its name without the version, never a pinned tag', () => {
    const base = 'https://github.com/KitionAI/kition/releases/latest/download/'
    expect(BUILD_ASSET_MAP).toEqual({
      mac: `${base}Kition-macos-arm64.dmg`,
      macIntel: `${base}Kition-macos-x64.dmg`,
      windows: `${base}Kition-windows-x64-setup.exe`,
      linux: `${base}Kition-linux-x64.AppImage`,
    })
    for (const url of Object.values(BUILD_ASSET_MAP)) expect(url).not.toContain(DESKTOP_VERSION)
    expect(DESKTOP_INSTALLERS.map((i) => i.id)).toEqual(['mac', 'macIntel', 'windows', 'linux'])
  })
  it('downloads the build\'s file when the API named none (it failed, was rate-limited or lacks the file)', () => {
    expect(resolveDownloadUrl({}, 'mac')).toBe(BUILD_ASSET_MAP.mac)
    expect(resolveDownloadUrl({}, 'macIntel')).toBe(BUILD_ASSET_MAP.macIntel)
    expect(resolveDownloadUrl({ mac: 'https://x/newer.dmg' }, 'windows')).toBe(BUILD_ASSET_MAP.windows)
    expect(resolveDownloadUrl({ mac: 'https://x/newer.dmg' }, 'mac')).toBe('https://x/newer.dmg')
    expect(resolveDownloadUrl({}, 'unknown')).toBe('https://github.com/KitionAI/kition/releases/latest')
  })
})

describe('fetchAssetMap', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.doUnmock('@kition-websites/content/claims/flags')
    vi.resetModules()
  })

  it('makes no request while the public repo has no GitHub releases', async () => {
    // The module the file imported above read the real flag (on): load it again with the flag off.
    vi.resetModules()
    vi.doMock('@kition-websites/content/claims/flags', () => ({ FLAGS: { githubReleases: false } }))
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)

    const { fetchAssetMap } = await import('./releases')

    expect(await fetchAssetMap()).toEqual({})
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('shares one in-flight request between every concurrent caller', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ assets: [] }),
    })
    vi.stubGlobal('fetch', fetchMock)
    vi.doMock('@kition-websites/content/claims/flags', () => ({ FLAGS: { githubReleases: true } }))

    const { fetchAssetMap } = await import('./releases')
    await Promise.all(Array.from({ length: 9 }, () => fetchAssetMap()))

    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  it('retries on a later call after a failed request instead of caching the failure', async () => {
    const fetchMock = vi
      .fn()
      .mockRejectedValueOnce(new Error('network down'))
      .mockResolvedValueOnce({ ok: true, json: async () => ({ assets: [] }) })
    vi.stubGlobal('fetch', fetchMock)
    vi.doMock('@kition-websites/content/claims/flags', () => ({ FLAGS: { githubReleases: true } }))

    const { fetchAssetMap } = await import('./releases')

    expect(await fetchAssetMap()).toEqual({})
    expect(await fetchAssetMap()).toEqual({})
    expect(fetchMock).toHaveBeenCalledTimes(2)
  })
})
