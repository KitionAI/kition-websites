
export const GITHUB_STARS_REPO = 'KitionAI/kition'

export const GITHUB_STARS_FALLBACK = 674

declare const __KITION_GITHUB_STARS__: number | undefined

export const GITHUB_STARS_BUILD: number =
  typeof __KITION_GITHUB_STARS__ === 'number' && Number.isFinite(__KITION_GITHUB_STARS__)
    ? __KITION_GITHUB_STARS__
    : GITHUB_STARS_FALLBACK

/** A star count as GitHub prints it: 674, 1k, 1.2k, 12.3k, 1.5M. */
export function formatStars(n: number): string {
  if (!Number.isFinite(n) || n < 0) return '0'
  if (n < 1000) return String(Math.floor(n))
  const short = (value: number, unit: string) => `${(Math.round(value * 10) / 10).toFixed(1).replace(/\.0$/, '')}${unit}`
  if (n < 999_950) return short(n / 1000, 'k')
  return short(n / 1_000_000, 'M')
}
