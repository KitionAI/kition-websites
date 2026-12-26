// The star count kition.ai's header badge starts from (content/site/github.ts GITHUB_STARS_BUILD):
// asked of GitHub once per build process, with a short timeout; GITHUB_STARS_FALLBACK when GitHub
// does not answer (offline, rate-limited) and outside `astro build` (dev, check). KITION_GITHUB_STARS=<n>
// pins it.
import { GITHUB_STARS_FALLBACK, GITHUB_STARS_REPO } from '@kition-websites/content/site/github.ts'

/** @param {{ argv?: string[], env?: Record<string, string | undefined>, fetchImpl?: typeof fetch }} [options] */
export async function githubStarsAtBuild({ argv = process.argv, env = process.env, fetchImpl = fetch } = {}) {
  const pinned = Number(env.KITION_GITHUB_STARS)
  if (env.KITION_GITHUB_STARS && Number.isInteger(pinned) && pinned >= 0) return pinned
  if (!argv.includes('build')) return GITHUB_STARS_FALLBACK
  try {
    const res = await fetchImpl(`https://api.github.com/repos/${GITHUB_STARS_REPO}`, {
      headers: { Accept: 'application/vnd.github+json', 'User-Agent': 'kition-websites-build' },
      signal: AbortSignal.timeout(4000),
    })
    if (!res.ok) throw new Error(`GitHub answered ${res.status}`)
    const n = (await res.json()).stargazers_count
    if (typeof n === 'number' && Number.isInteger(n) && n >= 0) return n
    throw new Error('no stargazers_count')
  } catch (err) {
    console.warn(`github stars: ${err instanceof Error ? err.message : String(err)}; using ${GITHUB_STARS_FALLBACK}`)
    return GITHUB_STARS_FALLBACK
  }
}
