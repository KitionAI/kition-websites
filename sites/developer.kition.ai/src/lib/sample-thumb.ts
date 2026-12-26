// The pixel size of a sample's thumbnail (kition-showcase `thumb.png`, served by the kits origin), for
// `<img width height>`: sample-thumbs.json, written from the files by tools/sync-sample-thumbs.mjs.
import type { KitSample } from '@kition-websites/content/kits/kits-origin'
import sizes from './sample-thumbs.json'

const SIZES: Record<string, { width: number; height: number }> = sizes

/** `{ width, height }` of the sample's thumbnail, or nothing for a sample the file does not list. */
export function thumbSize(sample: Pick<KitSample, 'kit' | 'slug'>): { width?: number; height?: number } {
  return SIZES[`${sample.kit}/${sample.slug}`] ?? {}
}
