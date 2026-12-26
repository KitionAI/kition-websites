import { render, screen } from '@testing-library/react'
import { MemoryRouter } from '@kition-websites/ui/routed/router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { LocaleProvider } from '@kition-websites/ui/routed/i18n'
import { FLAGS } from '@kition-websites/content/claims/flags'
import { CHANGELOG, getChangelog } from '@kition-websites/content/pages/changelog'
import { DESKTOP_RELEASE_DATE, DESKTOP_VERSION } from '@kition-websites/content/site/desktop-release'
import Changelog from './Changelog'

vi.mock('@kition-websites/content/pages/changelog', async (orig) => {
  const actual = await orig<typeof import('@kition-websites/content/pages/changelog')>()
  return { ...actual, getChangelog: vi.fn(() => actual.CHANGELOG) }
})

/** FLAGS.githubReleases: Kition Desktop has a published release. */
const flags = FLAGS as { githubReleases: boolean }
const realReleases = flags.githubReleases
afterEach(() => { flags.githubReleases = realReleases })

const renderPage = () => render(<LocaleProvider><MemoryRouter><Changelog /></MemoryRouter></LocaleProvider>)

describe('marketing changelog page', () => {
  it('has an entry for the latest release, linked to its release on GitHub', () => {
    expect(CHANGELOG[0]).toMatchObject({ version: DESKTOP_VERSION, date: DESKTOP_RELEASE_DATE })
    renderPage()
    expect(screen.getByRole('heading', { level: 2, name: `v${DESKTOP_VERSION}` })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: `Release and source for v${DESKTOP_VERSION}` }))
      .toHaveAttribute('href', `https://github.com/KitionAI/kition/releases/tag/v${DESKTOP_VERSION}`)
    expect(screen.queryByTestId('changelog-empty')).toBeNull()
  })

  it('says there is no release yet, and when the first comes, while none is published', () => {
    flags.githubReleases = false
    vi.mocked(getChangelog).mockReturnValueOnce([])
    renderPage()
    expect(screen.getByTestId('changelog-empty')).toHaveTextContent('first public release of Kition Desktop comes in December 2026')
    expect(screen.queryByRole('heading', { level: 2 })).toBeNull()
    expect(document.body.textContent).not.toMatch(/0\.2\.0|DMG|AppImage/)
  })
})
