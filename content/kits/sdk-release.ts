import RELEASE from '../generated/sdk-release/release.json'
import { cliMissingText, cliNode, cliRunsOn, cliSystems, cliSystemsText } from './sdk-release-text.mjs'

/**
 * The published Kition SDK release, as the sites state it: every version of `@kition/cli`,
 * `@kition/sdk`, `@kition/dsh-kits` and the kit index, and the systems the `kition` command line
 * runs on, read from content/generated/sdk-release/release.json (tools/sync-sdk-release.mjs, from
 * npm and the release tag). A page that names one of these reads it here; none types it.
 */

/** The Kition SDK release (`0.1.2`): @kition/cli, @kition/sdk and @kition/dsh-kits share it. */
export const SDK_VERSION: string = RELEASE.sdk.version
/** Its tag in github.com/KitionAI/kition-sdk (`sdk-v0.1.2`) and the commit the tag names. */
export const SDK_TAG: string = RELEASE.sdk.tag
export const SDK_COMMIT: string = RELEASE.sdk.commit
/** The release's page on GitHub. */
export const SDK_RELEASE_URL: string = RELEASE.sdk.release

const PACKAGES = RELEASE.packages as Record<string, string>
export const CLI_VERSION: string = PACKAGES['@kition/cli']
export const SDK_PACKAGE_VERSION: string = PACKAGES['@kition/sdk']
export const DSH_KITS_VERSION: string = PACKAGES['@kition/dsh-kits']
/** The kit index `@kition/kits` the command reference and the kit versions were read from. */
export const KITS_INDEX_VERSION: string = PACKAGES['@kition/kits']

/** Whether the published DeepSeek Harness plugin carries the Office router skills. */
export const DSH_KITS_HAS_OFFICE_SKILLS: boolean = RELEASE.dshKits.officeSkills

/** Each kit's newest version in the kit index. */
export const KIT_VERSIONS: Record<string, string> = Object.fromEntries(RELEASE.kits.map((k) => [k.kit, k.version]))

/** The Node.js floor of the npm install (`20`). */
export const CLI_NODE: string = cliNode(RELEASE)

/** The command line's install commands without Node.js, as its own install scripts give them. */
export const CLI_INSTALL_SH: string = RELEASE.cli.install.sh
export const CLI_INSTALL_PS1: string = RELEASE.cli.install.ps1

/** The `@kition/cli-<platform>` packages: the systems `kition` has a build for. */
export const CLI_PLATFORMS: string[] = RELEASE.cli.platforms.map((p) => p.platform)

/** Each system with a build, with its builds. */
export const CLI_SYSTEMS: { name: string; builds: string[] }[] = cliSystems(RELEASE)
/** "macOS (Apple silicon and Intel), Linux (x64 and arm64, glibc) and Windows (x64)". */
export const CLI_SYSTEMS_TEXT: string = cliSystemsText(RELEASE)
/** "Windows on ARM has no build", or '' when every listed system has every build. */
export const CLI_MISSING_TEXT: string = cliMissingText(RELEASE)
/** "kition 0.1.2 runs on …; Windows on ARM has no build." */
export const CLI_RUNS_ON: string = cliRunsOn(RELEASE)
