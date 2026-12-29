import { KIT_ORDER } from './kit-groups.mjs'
import { NAMES, RELEASED_AS, UNRELEASED } from './next-release.mjs'
import { KIT_VERSIONS } from './sdk-release'

/**
 * The sites' kits whose packages are published, after kition-sdk `published-kits.json` (read by
 * kition-sdk tools/published-kits.mjs), each under its name here (next-release.mjs: Mockup is
 * published as `design`; Design and Music are not published yet). Every kit is open source
 * (Apache-2.0, KitionAI/kition-<kit> on GitHub), and a published one is on npm (@kition/<kit>, the
 * editor, and @kition/<kit>-<platform>, the headless executable; kition-sdk
 * docs/sdk/distribution.md). tests/next-release.test.mjs holds this list to the synced releases.
 */
export const PUBLISHED_KITS: readonly string[] = KIT_ORDER.filter((id) => !UNRELEASED.includes(id))

/** The kits without a published package, in words: "Design and Music" (none after their release). */
const UNPUBLISHED = UNRELEASED.map((id) => NAMES[id as keyof typeof NAMES]).join(' and ')

/** Which kits are published, for the texts that tell an AI: all of them, or all but which. */
export const PUBLISHED_LINE = UNPUBLISHED
  ? `${PUBLISHED_KITS.length} of the ${KIT_ORDER.length} Kition kits are published, all but ${UNPUBLISHED}.`
  : `All ${KIT_ORDER.length} Kition kits are published.`

/**
 * Where the published kits are on npm and which are, for the texts that tell a developer or an AI
 * what to install: a kit the sites name otherwise than its package is named with it.
 */
export const NPM_KITS = [
  UNPUBLISHED ? `every kit but ${UNPUBLISHED} is on npm` : 'every kit is on npm',
  ' (its editor as @kition/<kit>, its headless executable as @kition/<kit>-<platform>)',
  ...Object.entries(RELEASED_AS).map(([kit, id]) => `; ${NAMES[kit as keyof typeof NAMES]} is there as ${id}: @kition/${id}, kition kit install ${id}, and tools that start with ${id}_`),
].join('')

/** The same as claim D35 says it. */
export const PUBLISHED_CLAIM = UNPUBLISHED
  ? `${PUBLISHED_KITS.length} of the ${KIT_ORDER.length} kits are published, on GitHub and on npm: all but ${UNPUBLISHED}.`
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
