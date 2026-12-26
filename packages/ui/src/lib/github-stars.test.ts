import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { GITHUB_STARS_BUILD, GITHUB_STARS_FALLBACK, formatStars } from '@kition-websites/content/site/github'
import { GITHUB_STARS_SESSION_KEY, loadGithubStars, refreshGithubStars, servesGithubStars } from './github-stars'

const answer = (body: unknown, status = 200) =>
  Promise.resolve(new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } }))

/** The header badge as Header.astro renders it with the baked count. */
const badge = () => {
  document.body.innerHTML = `<a data-github-stars aria-label="Kition on GitHub, ${GITHUB_STARS_BUILD} stars"><span data-github-stars-count>${formatStars(GITHUB_STARS_BUILD)}</span></a>`
  return document.querySelector('a')!
}

beforeEach(() => window.sessionStorage.clear())
afterEach(() => {
  vi.unstubAllGlobals()
  document.body.innerHTML = ''
})

describe('formatStars', () => {
  it('prints counts as GitHub does', () => {
    expect([0, 674, 999, 1000, 1049, 1234, 1250, 9999, 12345, 999_949, 999_950, 1_500_000].map(formatStars))
      .toEqual(['0', '674', '999', '1k', '1k', '1.2k', '1.3k', '10k', '12.3k', '999.9k', '1M', '1.5M'])
  })
})

describe('github stars', () => {
  it('bakes the fallback in outside builds', () => {
    expect(GITHUB_STARS_BUILD).toBe(GITHUB_STARS_FALLBACK)
  })

  it('asks the server only on kition.ai', () => {
    expect(servesGithubStars('kition.ai')).toBe(true)
    expect(servesGithubStars('www.kition.ai')).toBe(true)
    for (const host of ['localhost', '127.0.0.1', 'one.kition.ai.example.com', 'notkition.ai']) expect(servesGithubStars(host)).toBe(false)
  })

  it('keeps the baked count off kition.ai, with no request', async () => {
    const fetch = vi.fn()
    vi.stubGlobal('fetch', fetch)
    const a = badge()
    await refreshGithubStars(document, 'localhost')
    expect(a).toHaveTextContent(formatStars(GITHUB_STARS_BUILD))
    expect(fetch).not.toHaveBeenCalled()
  })

  it('shows the session count on kition.ai', async () => {
    vi.stubGlobal('fetch', vi.fn(() => answer({ data: { stars: 12345 } })))
    const a = badge()
    await refreshGithubStars(document, 'kition.ai')
    expect(a).toHaveTextContent('12.3k')
    expect(a).toHaveAttribute('aria-label', 'Kition on GitHub, 12,345 stars')
  })

  it('fetches the same-origin endpoint once and caches it for the session', async () => {
    const fetch = vi.fn(() => answer({ data: { repo: 'KitionAI/kition', stars: 1234, url: 'https://github.com/KitionAI/kition' } }))
    vi.stubGlobal('fetch', fetch)
    const [a, b] = await Promise.all([loadGithubStars(), loadGithubStars()])
    expect([a, b]).toEqual([1234, 1234])
    expect(await loadGithubStars()).toBe(1234)
    expect(fetch).toHaveBeenCalledTimes(1)
    expect(fetch).toHaveBeenCalledWith('/api/public/github', expect.anything())
    expect(window.sessionStorage.getItem(GITHUB_STARS_SESSION_KEY)).toBe('1234')
  })

  it('gives nothing on failures, without throwing', async () => {
    for (const reply of [
      () => answer({ error: 'nope' }, 503),
      () => answer({ data: { stars: 'many' } }),
      () => Promise.reject(new TypeError('offline')),
    ]) {
      vi.stubGlobal('fetch', vi.fn(reply))
      expect(await loadGithubStars()).toBeNull()
    }
    expect(window.sessionStorage.getItem(GITHUB_STARS_SESSION_KEY)).toBeNull()
  })
})
