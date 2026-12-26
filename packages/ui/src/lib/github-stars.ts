// The GitHub badge in kition.ai's header: it starts from the count baked into the build
// (content/site/github.ts GITHUB_STARS_BUILD) and, on kition.ai, shows the session's newer count from
// the server's GET /api/public/github. Visitors' browsers never call GitHub themselves.
import { formatStars } from '@kition-websites/content/site/github'

/** sessionStorage key of the last count from /api/public/github, so each page doesn't refetch. */
export const GITHUB_STARS_SESSION_KEY = 'kition:github-stars'

let inflight: Promise<number | null> | null = null

const valid = (n: unknown): n is number => typeof n === 'number' && Number.isInteger(n) && n >= 0

function readSession(): number | null {
  try {
    const raw = window.sessionStorage.getItem(GITHUB_STARS_SESSION_KEY)
    const n = raw === null ? NaN : Number(raw)
    return valid(n) ? n : null
  } catch {
    return null
  }
}

async function fetchStars(): Promise<number | null> {
  try {
    const res = await fetch('/api/public/github', { headers: { Accept: 'application/json' } })
    if (!res.ok) return null
    const payload = (await res.json()) as { data?: { stars?: unknown } }
    const stars = payload.data?.stars
    if (!valid(stars)) return null
    try {
      window.sessionStorage.setItem(GITHUB_STARS_SESSION_KEY, String(stars))
    } catch { /* storage off: refetch next page */ }
    return stars
  } catch {
    return null
  }
}

/** Only kition.ai's server answers /api/public/github; previews and dev builds keep the baked count. */
export const servesGithubStars = (hostname: string) => /(^|\.)kition\.ai$/.test(hostname)

/**
 * The latest count for this session: sessionStorage's, else one request to /api/public/github
 * shared by every caller. null when the server has none to give (the caller keeps its count).
 */
export function loadGithubStars(): Promise<number | null> {
  const cached = readSession()
  if (cached !== null) return Promise.resolve(cached)
  inflight ??= fetchStars().finally(() => { inflight = null })
  return inflight
}

/** The badge's star: Tessera's star path, stroke only (Tessera's StarIcon also fills an accent). */
export const GITHUB_STAR_SVG = '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round" aria-hidden="true"><path d="M12 3L14.5 9.5H21L15.5 13.5L17.5 20L12 16.5L6.5 20L8.5 13.5L3 9.5H9.5z"></path></svg>'

/** The badge's accessible name for a count. */
export const githubStarsLabel = (stars: number) => `Kition on GitHub, ${stars.toLocaleString('en-US')} stars`

/** Shows `stars` in every badge under `root` (`[data-github-stars]`, its count in `[data-github-stars-count]`). */
export function showGithubStars(stars: number, root: ParentNode = document): void {
  for (const badge of root.querySelectorAll<HTMLElement>('[data-github-stars]')) {
    badge.setAttribute('aria-label', githubStarsLabel(stars))
    const count = badge.querySelector('[data-github-stars-count]')
    if (count) count.textContent = formatStars(stars)
  }
}

/** On kition.ai, replaces the baked count with the session's (loadGithubStars); else does nothing. */
export async function refreshGithubStars(root: ParentNode = document, hostname = window.location.hostname): Promise<void> {
  if (!root.querySelector('[data-github-stars]') || !servesGithubStars(hostname)) return
  const n = await loadGithubStars()
  if (n !== null) showGithubStars(n, root)
}
