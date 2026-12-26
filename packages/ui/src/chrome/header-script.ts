// The header's browser side: the mobile menu, and on kition.ai the signed-in state of the account
// link, the GitHub badge's count and the download buttons (the header's and the page's). Plain DOM
// code; the header itself is static HTML.
import { CHOICE_KEY } from '../lib/language-choice'

/** The visitor's account, as `GET /api/auth/me` answers it (`{ data: user }`), or null. */
export async function fetchSignedIn(fetchImpl: typeof fetch = fetch): Promise<boolean> {
  try {
    const res = await fetchImpl('/api/auth/me', { credentials: 'include', headers: { 'Content-Type': 'application/json' } })
    if (!res.ok) return false
    const payload = (await res.json()) as { data?: unknown }
    return Boolean(payload.data)
  } catch {
    return false
  }
}

/**
 * The account links (`[data-account-link]`) read "Sign in" in the static HTML; a signed-in visitor
 * gets the link's `data-signed-in` label ("Console") once `/api/auth/me` answers. Both go to /app.
 */
export async function showAccount(root: ParentNode = document, fetchImpl: typeof fetch = fetch): Promise<void> {
  const links = root.querySelectorAll<HTMLAnchorElement>('[data-account-link]')
  if (!links.length) return
  if (!(await fetchSignedIn(fetchImpl))) return
  for (const link of links) link.textContent = link.dataset.signedIn ?? link.textContent
}

/** Opens and closes the mobile menu; it closes again when a link in it is followed. */
export function wireMobileMenu(root: ParentNode = document): void {
  const button = root.querySelector<HTMLButtonElement>('[data-menu-button]')
  const menu = root.querySelector<HTMLElement>('#mobile-menu')
  if (!button || !menu) return
  const set = (open: boolean) => {
    menu.hidden = !open
    button.setAttribute('aria-expanded', String(open))
    // The labels in the page's language (Header.astro), English when the markup has none.
    button.setAttribute('aria-label', open ? (button.dataset.labelClose ?? 'Close menu') : (button.dataset.labelOpen ?? 'Open menu'))
    button.querySelector<HTMLElement>('[data-menu-open]')!.hidden = open
    button.querySelector<HTMLElement>('[data-menu-close]')!.hidden = !open
  }
  button.addEventListener('click', () => set(menu.hasAttribute('hidden')))
  menu.addEventListener('click', (event) => {
    if (event.target instanceof Element && event.target.closest('a')) set(false)
  })
}

/**
 * The language switch: its button opens the list of languages (a popover under the header, #lang-menu);
 * a click outside it or Escape closes it. A language picked there, or in the mobile menu, is the
 * visitor's choice (the language banner then stays away; lib/language-banner.ts).
 */
export function wireLanguageSwitch(root: Document = document, remember: (id: string) => void = rememberLanguage): void {
  const button = root.querySelector<HTMLButtonElement>('[data-lang-toggle]')
  const menu = root.querySelector<HTMLElement>('[data-lang-menu]')
  const set = (open: boolean) => {
    if (!button || !menu) return
    menu.hidden = !open
    button.setAttribute('aria-expanded', String(open))
  }
  root.addEventListener('click', (event) => {
    const target = event.target instanceof Element ? event.target : null
    const a = target?.closest<HTMLAnchorElement>('a[data-lang-choice]')
    if (a?.dataset.langChoice) remember(a.dataset.langChoice)
    if (button && target && button.contains(target)) set(menu?.hidden === true)
    else if (menu && !menu.hidden && !(target && menu.contains(target))) set(false)
  })
  root.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || !menu || menu.hidden) return
    set(false)
    button?.focus()
  })
}

function rememberLanguage(id: string): void {
  try {
    window.localStorage.setItem(CHOICE_KEY, id)
  } catch {
    // Storage blocked: nothing to remember.
  }
}

export function initHeader(): void {
  wireMobileMenu()
  wireLanguageSwitch()
  void showAccount()
  // kition.ai only: loaded when the page has a badge or a download button, so the other sites skip them.
  if (document.querySelector('[data-github-stars]')) void import('../lib/github-stars').then((m) => m.refreshGithubStars())
  if (document.querySelector('[data-download]')) void import('../lib/download').then((m) => m.initDownloads())
}
