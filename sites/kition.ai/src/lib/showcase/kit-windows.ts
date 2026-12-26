// The pictures of kition.ai's kit windows (components/landing/KitWindows.tsx): for each kit, the
// first sample its embed plays (/showcase/embed/<kit>, the kit's reel), as that embed shows it.
import type { KitWindowPosters } from '../../components/landing/KitWindows'
import { showcase } from './showcase'

interface StageSample {
  poster: string
  thumbSize: [number, number]
  alt: string
}

export async function kitWindowPosters(ids: readonly string[]): Promise<KitWindowPosters> {
  const data = await showcase()
  const out: KitWindowPosters = {}
  for (const id of ids) {
    const first = (data.kitById[id]?.reel as StageSample[] | undefined)?.[0]
    if (!first) throw new Error(`kit windows: the showcase has no stage for ${id}`)
    out[id] = { src: first.poster, width: first.thumbSize[0], height: first.thumbSize[1], alt: first.alt }
  }
  return out
}
