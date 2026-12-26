import { afterEach, describe, expect, it, vi } from 'vitest'
import { fetchSignedIn, showAccount, wireMobileMenu } from './header-script'

const answer = (status: number, body: unknown) =>
  vi.fn(async () => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })) as unknown as typeof fetch

describe('the header account link (signed-in state from /api/auth/me)', () => {
  afterEach(() => { document.body.innerHTML = '' })

  it('asks /api/auth/me with the session cookie', async () => {
    const fetchImpl = answer(200, { data: { id: 1 } })
    expect(await fetchSignedIn(fetchImpl)).toBe(true)
    expect(fetchImpl).toHaveBeenCalledWith('/api/auth/me', expect.objectContaining({ credentials: 'include' }))
  })

  it('treats no user, an error status and a failed request as signed out', async () => {
    expect(await fetchSignedIn(answer(200, {}))).toBe(false)
    expect(await fetchSignedIn(answer(401, { error: 'unauthorized' }))).toBe(false)
    expect(await fetchSignedIn(vi.fn(async () => { throw new Error('offline') }) as unknown as typeof fetch)).toBe(false)
  })

  it('reads Console for a signed-in visitor and stays Sign in otherwise', async () => {
    document.body.innerHTML = '<a data-account-link data-signed-in="Console" href="/app">Sign in</a><a data-account-link data-signed-in="Console" href="/app">Sign in</a>'
    await showAccount(document, answer(401, {}))
    expect([...document.querySelectorAll('a')].map((a) => a.textContent)).toEqual(['Sign in', 'Sign in'])
    await showAccount(document, answer(200, { data: { id: 1 } }))
    expect([...document.querySelectorAll('a')].map((a) => a.textContent)).toEqual(['Console', 'Console'])
  })

  it('does not ask when the page has no account link (one.kition.ai, developer.kition.ai)', async () => {
    const fetchImpl = answer(200, { data: { id: 1 } })
    await showAccount(document, fetchImpl)
    expect(fetchImpl).not.toHaveBeenCalled()
  })
})

describe('the mobile menu', () => {
  it('opens and closes from its button, and closes when a link is followed', () => {
    document.body.innerHTML = `
      <button data-menu-button aria-expanded="false" aria-label="Open menu"><span data-menu-open></span><span data-menu-close hidden></span></button>
      <div id="mobile-menu" hidden><a href="/pricing">Pricing</a></div>`
    wireMobileMenu(document)
    const button = document.querySelector('button')!
    const menu = document.getElementById('mobile-menu')!
    button.click()
    expect(menu.hidden).toBe(false)
    expect(button.getAttribute('aria-expanded')).toBe('true')
    expect(button.getAttribute('aria-label')).toBe('Close menu')
    menu.querySelector('a')!.addEventListener('click', (e) => e.preventDefault())
    menu.querySelector('a')!.click()
    expect(menu.hidden).toBe(true)
    expect(button.getAttribute('aria-label')).toBe('Open menu')
  })
})
