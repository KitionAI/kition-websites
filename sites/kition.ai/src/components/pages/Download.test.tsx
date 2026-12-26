import { render, screen, within } from '@testing-library/react'
import type { ReactNode } from 'react'
import { MemoryRouter } from '@kition-websites/ui/routed/router'
import { afterEach, describe, expect, it } from 'vitest'
import { LocaleProvider } from '@kition-websites/ui/routed/i18n'
import { softwareApplicationJsonLd } from '@kition-websites/ui/routed/seo'
import { FLAGS } from '@kition-websites/content/claims/flags'
import { DESKTOP_INSTALLERS, DESKTOP_VERSION } from '@kition-websites/content/site/desktop-release'
import { SITE_LINKS } from '@kition-websites/content/site/site-links'
import { GITHUB_STARS_BUILD, formatStars } from '@kition-websites/content/site/github'
import Download from './Download'
import DownloadThanks from './DownloadThanks'

/** FLAGS.githubReleases: Kition Desktop has a published release. */
const flags = FLAGS as { githubReleases: boolean }
const realReleases = flags.githubReleases
afterEach(() => { flags.githubReleases = realReleases })

const renderPage = (page: ReactNode) => render(<LocaleProvider><MemoryRouter>{page}</MemoryRouter></LocaleProvider>)

describe('the download page', () => {
  it('lists every installer of the release as a link to its file, with the version', () => {
    flags.githubReleases = true
    const { container } = renderPage(<Download />)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Download Kition Desktop')
    const list = container.querySelector('#installers')
    expect(list).not.toBeNull()
    expect(list).toHaveTextContent(`Kition Desktop ${DESKTOP_VERSION}`)
    const links = within(list as HTMLElement).getAllByRole('link').filter((a) => a.hasAttribute('data-download-asset'))
    expect(links.map((a) => a.getAttribute('href'))).toEqual(DESKTOP_INSTALLERS.map((i) => i.url))
    expect(links.map((a) => a.textContent)).toEqual(DESKTOP_INSTALLERS.map((i) => i.file))
    expect(document.body.textContent).not.toMatch(/build it from source|first public release/i)
  })

  it('names the same version and files in its SoftwareApplication JSON-LD', () => {
    flags.githubReleases = true
    expect(softwareApplicationJsonLd()).toMatchObject({
      softwareVersion: DESKTOP_VERSION,
      downloadUrl: DESKTOP_INSTALLERS.map((i) => i.url),
      operatingSystem: 'macOS, Windows, Linux',
      offers: { price: '0' },
    })
  })

  it('says when the first release comes, with no installer, before it', () => {
    flags.githubReleases = false
    const { container } = renderPage(<Download />)
    expect(container.querySelector('#installers')).toBeNull()
    expect(document.body.textContent).toMatch(/The first public release comes in December 2026/)
    expect(softwareApplicationJsonLd()).not.toHaveProperty('softwareVersion')
    expect(softwareApplicationJsonLd().downloadUrl).toBe('https://kition.ai/download')
  })
})

describe('the thanks page', () => {
  it('links every installer below "click here", which goes to the list until the script names the file', () => {
    flags.githubReleases = true
    renderPage(<DownloadThanks />)
    expect(screen.getByRole('link', { name: 'click here' })).toHaveAttribute('href', '/download#installers')
    for (const i of DESKTOP_INSTALLERS) expect(document.querySelector(`a[data-download-asset="${i.id}"]`)).toHaveAttribute('href', i.url)
    expect(screen.getByRole('link', { name: 'macOS, Intel' })).toBeInTheDocument()
  })

  it('asks the visitor to star the repository, follow on X, join Reddit and Discord, in that order, each in a new tab', () => {
    flags.githubReleases = true
    const { container } = renderPage(<DownloadThanks />)
    const cards = [...container.querySelectorAll('h3')].map((h) => h.closest('div')!)
    expect(cards.map((c) => c.querySelector('h3')!.textContent)).toEqual(['GitHub', 'X', 'Reddit', 'Discord'])
    const links = cards.map((c) => c.querySelector('a')!)
    expect(links.map((a) => a.getAttribute('href'))).toEqual([SITE_LINKS.githubRepo, SITE_LINKS.x, SITE_LINKS.reddit, SITE_LINKS.discord])
    expect(links.map((a) => a.querySelector('span')!.textContent)).toEqual(['Star on GitHub →', 'Follow @KitionAI →', 'Join r/Kition →', 'Join the Discord →'])
    for (const a of links) expect([a.getAttribute('target'), a.getAttribute('rel')]).toEqual(['_blank', 'noopener'])
    // The star count is the header badge's: the build's, which the header's one request refreshes.
    expect(links[0].querySelector('[data-github-stars] [data-github-stars-count]')!.textContent).toBe(formatStars(GITHUB_STARS_BUILD))
    expect(document.body.textContent).not.toMatch(/\d[\d,.]*k?\s*(members|followers)/i)
    // Discussions is the line under the cards.
    expect(screen.getByRole('link', { name: 'GitHub Discussions' })).toHaveAttribute('href', SITE_LINKS.githubDiscussions)
    expect(screen.queryByText('Join Discussions →')).toBeNull()
  })

  it('says what to do first once the app is installed: open a file, turn on AI, try a task', () => {
    flags.githubReleases = true
    const { container } = renderPage(<DownloadThanks />)
    expect([...container.querySelectorAll('ol a')].map((a) => a.getAttribute('href'))).toEqual(['/docs/open-workspace', '/docs/configure-provider', '/use-cases'])
  })
})
