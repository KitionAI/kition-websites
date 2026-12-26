import { FLAGS } from '@kition-websites/content/claims/flags'
import { DESKTOP_INSTALLERS } from '@kition-websites/content/site/desktop-release'
import { SITE_LINKS } from '@kition-websites/content/site/site-links'

export interface ReleaseAsset {
  name: string
  browser_download_url: string
}

/** A download address per installer: `mac` is Apple silicon, `macIntel` the Intel Mac. */
export type AssetKey = 'mac' | 'macIntel' | 'windows' | 'linux'
export type AssetMap = Partial<Record<AssetKey, string>>

/** Pick the primary download URL per platform from a release's assets. */
export function mapAssets(assets: ReleaseAsset[]): AssetMap {
  const find = (re: RegExp) => assets.find((a) => re.test(a.name))?.browser_download_url
  return {
    // Prefer arm64 dmg, else any dmg.
    mac: find(/arm64.*\.dmg$/i) ?? find(/\.dmg$/i),
    macIntel: find(/(x64|x86_64|intel).*\.dmg$/i),
    windows: find(/\.exe$/i),
    linux: find(/\.appimage$/i),
  }
}

/**
 * The latest release's installers by their names without the version
 * (`releases/latest/download/...`, content/site/desktop-installers.mjs): what a button downloads
 * when GitHub's API does not answer, is rate-limited or lacks a file.
 */
export const BUILD_ASSET_MAP: AssetMap = Object.fromEntries(DESKTOP_INSTALLERS.map((i) => [i.id, i.url]))

const API = `https://api.github.com/repos/${SITE_LINKS.githubApiRepo}/releases/latest`
let cache: AssetMap | null = null
let inFlight: Promise<AssetMap> | null = null

async function requestAssetMap(): Promise<AssetMap> {
  try {
    const res = await fetch(API, { headers: { Accept: 'application/vnd.github+json' } })
    if (!res.ok) return {}
    const json = (await res.json()) as { assets?: ReleaseAsset[] }
    cache = mapAssets(json.assets ?? [])
    return cache
  } catch {
    return {}
  } finally {
    inFlight = null
  }
}

/**
 * Fetch + cache the latest release asset map. Returns {} on any failure.
 * Concurrent callers share one in-flight request instead of each hitting the
 * GitHub API; a failed request is not cached, so a later call retries.
 * While FLAGS.githubReleases is off there is no release to look up: no request, {}.
 */
export async function fetchAssetMap(): Promise<AssetMap> {
  if (!FLAGS.githubReleases) return {}
  if (cache) return cache
  if (!inFlight) inFlight = requestAssetMap()
  return inFlight
}

/**
 * Resolve an installer's download URL: the latest release's file when the API named one, else its
 * versionless latest link (BUILD_ASSET_MAP), else the releases page. Never a dead link.
 */
export function resolveDownloadUrl(map: AssetMap, key: AssetKey | 'unknown'): string {
  if (key === 'unknown') return SITE_LINKS.releases
  return map[key] ?? (FLAGS.githubReleases ? BUILD_ASSET_MAP[key] : undefined) ?? SITE_LINKS.releases
}
