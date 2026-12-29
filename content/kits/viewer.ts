import FORMATS from '../generated/viewer-formats/viewer-formats.json'
import { KIT_ORDER } from './kit-groups.mjs'
import { siteFormats } from './next-release.mjs'
import { LIVE_KITS, type LiveKitId } from './kits-origin'

export interface ViewerFormatsRow {
  kit: string
  id: string
  name: string
  /** Extensions the kit opens and saves (role `edit`), without the dot. */
  edit: string[]
  /** Extensions the kit opens read-only only (role `view`), without the dot. */
  view: string[]
  /** Extensions the kit exports, without the dot. */
  exports: string[]
  /** The KHP level its manifest claims (`basic`, `agent-ready`, `agent-ready-complete`). */
  level: string
  /** `kition-<kit>@<commit>` the row was read from. */
  source: string
}

/** Every kit's row, in the site's kit order. */
export const VIEWER_FORMATS: ViewerFormatsRow[] = (siteFormats(FORMATS.kits) as ViewerFormatsRow[]).sort((a, b) => KIT_ORDER.indexOf(a.kit) - KIT_ORDER.indexOf(b.kit))

/** The kits at each KHP level, by name, from the kits' manifests. */
export const kitsAtLevel = (level: string): string[] => VIEWER_FORMATS.filter((row) => row.level === level).map((row) => row.name)

export type ViewerTier = 'tested' | 'opens'

/**
 * The kits whose files kition-sdk's viewer example opens in its end-to-end test: read-only, no
 * ribbon tabs, the assistant reads the file and is refused a write (docs/sdk/viewer.md, "The files
 * it opens"). The other kits open read-only too; how they look in a viewer has not been reviewed.
 */
export const VIEWER_TESTED = ['doc', 'sheet', 'slide', 'pdf', 'note']

export const TIER_LABEL: Record<ViewerTier, string> = {
  tested: 'Tested from end to end',
  opens: 'Opens read-only, look not reviewed yet',
}

/** The table's rows, tier by tier, each tier in the site's kit order. */
export function viewerRows(): (ViewerFormatsRow & { tier: ViewerTier })[] {
  const order: ViewerTier[] = ['tested', 'opens']
  return VIEWER_FORMATS.map((row) => ({ ...row, tier: VIEWER_TESTED.includes(row.kit) ? 'tested' as const : 'opens' as const })).sort((a, b) => order.indexOf(a.tier) - order.indexOf(b.tier))
}

export const NOT_YET = ['.doc', '.ppt', 'images (.png, .jpg)', 'plain text (.txt)']

/** A file of the live demo: a live kit's default sample (kits-origin.ts), opened read-only. */
export interface ViewerFile {
  kit: LiveKitId
  /** What the switcher calls it. */
  label: string
}

/** The demo's switcher, attachments first: the five kits live on the kits origin today. */
export const VIEWER_FILES: ViewerFile[] = [
  { kit: 'doc', label: 'Proposal' },
  { kit: 'sheet', label: 'Budget' },
  { kit: 'slide', label: 'Review deck' },
  { kit: 'note', label: 'Meeting notes' },
  { kit: 'photo', label: 'Poster' },
]

/**
 * This page's own choice of kit by file name, among the kits live here: what `KitionViewer.mount`
 * does with its `kits` list. Answers null for a file no live kit opens.
 */
export function liveKitFor(name: string): LiveKitId | null {
  const ext = name.toLowerCase().match(/\.([a-z0-9]+)$/)?.[1]
  if (!ext) return null
  for (const kit of Object.keys(LIVE_KITS) as LiveKitId[]) {
    const row = VIEWER_FORMATS.find((r) => r.kit === kit)
    if (row && (row.edit.includes(ext) || row.view.includes(ext))) return kit
  }
  return null
}

/** Editor and Viewer side by side (kition-sdk docs/platform/sets/embed.md EM9, EM10, EM18; packages/embed/src). */
export interface ViewerCompareRow {
  row: string
  editor: string
  viewer: string
}

export const VIEWER_COMPARE: ViewerCompareRow[] = [
  {
    row: 'The person',
    editor: 'Reads and edits, with the kit’s full ribbon and panels',
    viewer: 'Reads, selects, zooms, pans and copies; every change is refused',
  },
  {
    row: 'You pass',
    editor: 'KitionEmbed.mount with one kit, the file, your storage and your identity',
    viewer: 'The file and the list of kit packages you host; the file’s name picks the kit',
  },
  {
    row: 'Toolbar',
    editor: 'The kit’s ribbon tabs, or the ones you keep with ui',
    viewer: 'None: ui: { toolbar: \'none\' } hides the ribbon tabs',
  },
  {
    row: 'Your assistant',
    editor: 'Reads and edits through editor.agentPort(); its edits go to a draft the person merges or discards',
    viewer: 'Reads through the agent port (_inspect, _query, _check) and runs the commands that only read; every write is refused with read-only, and there is no draft',
  },
  {
    row: 'Your storage',
    editor: 'read, stamp, write (versioned), create, documentData',
    viewer: 'read and stamp only: a viewer writes nothing',
  },
  {
    row: 'What loads',
    editor: 'The kit package from your CDN the first time, then from the browser’s cache',
    viewer: 'The same package: the viewer is the editor opened read-only, so a kit loads once for both',
  },
]
