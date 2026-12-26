import { KIT_VERSIONS } from './sdk-release'

/**
 * The kits whose kit packages are published, mirroring kition-sdk `published-kits.json` (read by
 * kition-sdk tools/published-kits.mjs; all 16 since kition-sdk ef73eb2). Every kit is open source
 * (Apache-2.0, KitionAI/kition-<kit> on GitHub) and on npm (@kition/<kit>, the editor, and
 * @kition/<kit>-<platform>, the headless executable; kition-sdk docs/sdk/distribution.md). Update
 * this list, and claim D35, when that file changes.
 */
export const PUBLISHED_KITS: readonly string[] = [
  'board', 'cad', 'design', 'doc', 'film', 'html', 'layout', 'motion',
  'note', 'pdf', 'photo', 'scene', 'sheet', 'slide', 'table', 'vector',
]

/** @kition/sdk exports a script/kits/<kit> module with typings for every published kit. */
export const SCRIPT_TYPED_KITS = PUBLISHED_KITS

/** Note at the version in the published kit index, as `kition kit export` names it, and its engine in the folder that writes. */
export const NOTE_PACKAGE = {
  spec: `note@${KIT_VERSIONS.note}`,
  wasm: 'engine/kition_note_kit_bg.wasm',
} as const

/** Whether a kit's package is published (`id` is the kit's short id: `note`, `sheet`, …). */
export const isPublishedKit = (id: string): boolean => PUBLISHED_KITS.includes(id)

/** Whether the snippets import typings for a kit (`import '@kition/sdk/script/kits/<kit>'`). */
export const hasScriptTypings = (id: string): boolean => SCRIPT_TYPED_KITS.includes(id)
