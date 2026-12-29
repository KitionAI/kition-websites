import { KIT_ORDER } from './kit-groups.mjs'
import { NAMES, NPM_AHEAD, RELEASED_AS, UNRELEASED, onNpm } from './next-release.mjs'
import { KIT_VERSIONS } from './sdk-release'

/**
 * The sites' kits in the released kit index (@kition/kits), which `kition` installs from, each under
 * its name here (next-release.mjs: the index has Mockup as `design`, and neither Design nor Music).
 * Every kit is open source (Apache-2.0, KitionAI/kition-<kit> on GitHub), and one in the index is on
 * npm (@kition/<kit>, the editor, and @kition/<kit>-<platform>, the headless executable; kition-sdk
 * docs/sdk/distribution.md); the packages of some are there before the index has them (NPM_AHEAD).
 * tests/next-release.test.mjs holds this list to the synced releases.
 */
export const PUBLISHED_KITS: readonly string[] = KIT_ORDER.filter((id) => !UNRELEASED.includes(id))

const names = (kits: readonly string[]) => kits.map((id) => NAMES[id as keyof typeof NAMES]).join(' and ')

/** The kits the index does not have, in words: "Design and Music" (none after their release). */
const UNPUBLISHED = names(UNRELEASED)

/** The kits with no package on npm, and those of UNPUBLISHED whose packages are there. */
const NOT_ON_NPM = names(KIT_ORDER.filter((id) => !onNpm(id)))
const AHEAD = names(UNRELEASED.filter((id) => NPM_AHEAD.includes(id)))

/** Which kits are published, for the texts that tell an AI: all of them, or all but which. */
export const PUBLISHED_LINE = UNPUBLISHED
  ? `${PUBLISHED_KITS.length} of the ${KIT_ORDER.length} Kition kits are published, all but ${UNPUBLISHED}.`
  : `All ${KIT_ORDER.length} Kition kits are published.`

/**
 * Which kits are on npm and which `kition` installs, for the texts that tell a developer or an AI
 * what to install: a kit the index lacks, or has under another id, is named.
 */
export const NPM_KITS = [
  NOT_ON_NPM ? `every kit but ${NOT_ON_NPM} is on npm` : 'every kit is on npm',
  ' (its editor as @kition/<kit>, its headless executable as @kition/<kit>-<platform>)',
  ...Object.entries(RELEASED_AS).map(([kit, id]) => `; the kit index that kition installs from has ${NAMES[kit as keyof typeof NAMES]} as ${id} (kition kit install ${id}, and tools that start with ${id}_)`),
  AHEAD ? `; the index does not have ${AHEAD}` : '',
].join('')

/** The same as claim D35 says it: published is on GitHub, on npm and in the kit index. */
export const PUBLISHED_CLAIM = UNPUBLISHED
  ? `${PUBLISHED_KITS.length} of the ${KIT_ORDER.length} kits are published, on GitHub and on npm: all but ${UNPUBLISHED}.${AHEAD ? ` Published means in the kit index that kition installs from: the packages of ${AHEAD} are on npm too, but the index does not list them yet.` : ''}`
  : `All ${KIT_ORDER.length} kits are published, on GitHub and on npm.`

/** @kition/sdk exports a script/kits/<kit> module with typings for every published kit. */
export const SCRIPT_TYPED_KITS = PUBLISHED_KITS

/** Note at the version in the published kit index, as `kition kit export` names it, and its engine in the folder that writes. */
export const NOTE_PACKAGE = {
  spec: `note@${KIT_VERSIONS.note}`,
  wasm: 'engine/kition_note_kit_bg.wasm',
} as const

/** Whether the snippets import typings for a kit (`import '@kition/sdk/script/kits/<kit>'`). */
export const hasScriptTypings = (id: string): boolean => SCRIPT_TYPED_KITS.includes(id)
