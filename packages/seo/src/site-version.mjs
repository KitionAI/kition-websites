// What a build was made from: `/version.json` of each site, which packages/checks/src/check-fresh.mjs
// reads to tell whether the live sites are behind the published releases or this repository.
import { execFileSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { DESKTOP_VERSION } from '@kition-websites/content/site/desktop-installers.mjs'
import { loadSdkRelease } from './dev-content.mjs'

const git = process.env.GIT || (existsSync('/usr/bin/git') ? '/usr/bin/git' : 'git')

/** The commit the build ran at, or null outside a checkout. */
function head() {
  try {
    return execFileSync(git, ['-C', fileURLToPath(new URL('.', import.meta.url)), 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim()
  } catch {
    return null
  }
}

/** `{ site, commit, desktop, sdk, kits }`: the site, its commit, and the released versions its pages state. */
export function siteVersion(site) {
  const release = loadSdkRelease()
  return { site, commit: head(), desktop: DESKTOP_VERSION, sdk: release.sdk.version, kits: release.packages['@kition/kits'] }
}
