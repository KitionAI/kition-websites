// What an embed (/showcase/embed/<kit>) tells the page that frames it, so that page can show the
// frame once it has something to show rather than wait for its `load` event (which waits for every
// file the frame fetches). Only a page of the embed's own origin hears it: the message goes to
// that origin alone, and the listener takes it only from there and only from its own frame.
//
//   playing   the stage drew the replay's first picture and plays
//   still     the stage shows its still picture (reduced motion, the effect off, no replay)

export const EMBED_MESSAGE = 'kition:embed'
export type EmbedState = 'playing' | 'still'
export interface EmbedSignal {
  type: typeof EMBED_MESSAGE
  kit: string
  state: EmbedState
}

/** Says `state` on the embed's root (`data-embed`, for the checks) and to a same-origin parent. */
export function signalParent(kit: string, state: EmbedState, win: Window = window): void {
  win.document.documentElement.dataset.embed = state
  if (win.parent === win) return
  try {
    win.parent.postMessage({ type: EMBED_MESSAGE, kit, state } satisfies EmbedSignal, win.location.origin)
  } catch {
    // An opaque origin (a file opened from disk) has no target to name.
  }
}

/** The embed's signal in a message event, or null when it is not one from this origin. */
export function readSignal(e: MessageEvent, origin: string = location.origin): EmbedSignal | null {
  if (e.origin !== origin) return null
  const d = e.data as Partial<EmbedSignal> | null
  if (!d || d.type !== EMBED_MESSAGE || typeof d.kit !== 'string' || (d.state !== 'playing' && d.state !== 'still')) return null
  return { type: EMBED_MESSAGE, kit: d.kit, state: d.state }
}
