// How the sites say which systems the `kition` command line runs on, from the published release's
// facts (content/generated/sdk-release/release.json, written by tools/sync-sdk-release.mjs). Plain
// functions of that record, so the pages (content/kits/sdk-release.ts) and the llms files
// (packages/seo/src/site-public.mjs) say it in the same words.

/** A system's name and its possible builds, in the order the sites list them. */
const SYSTEMS = [
  { name: 'macOS', builds: [['darwin-arm64', 'Apple silicon'], ['darwin-x64', 'Intel']] },
  { name: 'Linux', builds: [['linux-x64', 'x64'], ['linux-arm64', 'arm64']] },
  { name: 'Windows', builds: [['win32-x64', 'x64'], ['win32-arm64', 'ARM']] },
]

const andList = (items) => (items.length <= 1 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items.at(-1)}`)

/** @param {{ cli: { platforms: { platform: string, libc: string[] }[] } }} release */
const platformsOf = (release) => release.cli.platforms.map((p) => p.platform)

/**
 * Each system with a build, and its builds: `[{ name: 'macOS', builds: ['Apple silicon', 'Intel'] }, …]`.
 * @returns {{ name: string, builds: string[] }[]}
 */
export function cliSystems(release) {
  const has = new Set(platformsOf(release))
  return SYSTEMS.map((s) => ({ name: s.name, builds: s.builds.filter(([p]) => has.has(p)).map(([, label]) => label) })).filter((s) => s.builds.length)
}

/**
 * The systems in one phrase: "macOS (Apple silicon and Intel), Linux (x64 and arm64, glibc) and
 * Windows (x64)". Linux builds say glibc when their packages require it (npm `libc`).
 */
export function cliSystemsText(release) {
  const glibc = release.cli.platforms.some((p) => p.platform.startsWith('linux-') && (p.libc ?? []).includes('glibc'))
  return andList(cliSystems(release).map((s) => `${s.name} (${andList(s.builds)}${s.name === 'Linux' && glibc ? ', glibc' : ''})`))
}

/** The builds a system with a build lacks, said plainly ("Windows on ARM has no build"); '' when none. */
export function cliMissingText(release) {
  const has = new Set(platformsOf(release))
  const listed = new Set(cliSystems(release).map((s) => s.name))
  const missing = SYSTEMS.filter((s) => listed.has(s.name)).flatMap((s) => s.builds.filter(([p]) => !has.has(p)).map(([, label]) => (label === 'Intel' ? 'an Intel Mac' : `${s.name} on ${label}`)))
  if (!missing.length) return ''
  return `${andList(missing)} ${missing.length > 1 ? 'have' : 'has'} no build`
}

/** The sentence a page puts where it says what `kition` runs on. */
export function cliRunsOn(release) {
  const missing = cliMissingText(release)
  return `kition ${release.packages['@kition/cli']} runs on ${cliSystemsText(release)}${missing ? `; ${missing}` : ''}.`
}

/** The Node.js floor of the npm install (`20`, from `engines.node` `>=20`). */
export const cliNode = (release) => String(release.cli.node ?? '').replace(/^>=\s*/, '')
