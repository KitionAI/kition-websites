import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { MemoryRouter } from '@kition-websites/ui/routed/router'
import { afterEach, describe, it, expect, vi, beforeEach } from 'vitest'
import { FLAGS } from '@kition-websites/content/claims/flags'

const trackEvent = vi.fn()
vi.mock('@kition-websites/ui/lib/analytics', () => ({ trackEvent: (...a: unknown[]) => trackEvent(...a) }))
vi.mock('@kition-websites/ui/lib/releases', () => ({
  fetchAssetMap: async () => ({ mac: 'https://x/mac.dmg', windows: 'https://x/win.exe' }),
  resolveDownloadUrl: (m: Record<string, string>, p: string) => m[p] ?? 'https://releases',
}))
vi.mock('@kition-websites/ui/lib/os-detect', async (orig) => ({
  ...(await orig<typeof import('@kition-websites/ui/lib/os-detect')>()),
  detectCurrentPlatform: () => 'mac',
}))

import { initDownloads } from '@kition-websites/ui/lib/download'
import { DownloadButton } from './DownloadButton'

/** FLAGS.githubReleases: Kition Desktop has a published release. */
const flags = FLAGS as { githubReleases: boolean }
const realReleases = flags.githubReleases
beforeEach(() => trackEvent.mockClear())
afterEach(() => { flags.githubReleases = realReleases })

describe('DownloadButton', () => {
  it('builds from source before the first release: no download, the release month beside it', async () => {
    flags.githubReleases = false
    const openSpy = vi.spyOn(window, 'open').mockImplementation(() => null)
    render(<MemoryRouter><DownloadButton /></MemoryRouter>)
    await initDownloads()
    expect(screen.queryByText(/download for/i)).toBeNull()
    expect(screen.queryByRole('button', { name: 'macOS' })).toBeNull()
    expect(screen.getByText(/First release: December 2026/)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Build from source' }))
    expect(openSpy).toHaveBeenCalledWith('https://github.com/KitionAI/kition/blob/main/.github/CONTRIBUTING.md#run-from-source', '_blank', 'noopener,noreferrer')
    expect(trackEvent).toHaveBeenCalledWith('build_from_source_click', expect.objectContaining({ placement: 'download-primary' }))
    openSpy.mockRestore()
  })

  it('shows the detected platform and tracks a click', async () => {
    flags.githubReleases = true
    const openSpy = vi.spyOn(window, 'open').mockImplementation(() => null)
    render(<MemoryRouter><DownloadButton /></MemoryRouter>)
    await initDownloads()
    await waitFor(() => expect(screen.getByText(/download for macos/i)).toBeInTheDocument())
    fireEvent.click(screen.getByText(/download for macos/i))
    expect(trackEvent).toHaveBeenCalledWith('download_click', {
      surface: 'site',
      platform: 'mac',
      placement: 'download-primary',
      content_id: '/',
    })
    expect(openSpy).toHaveBeenCalledWith('https://x/mac.dmg', '_blank', 'noopener,noreferrer')
  })
})
