// The replay player (stage.js), loaded only when a replay is about to play.

export interface StageState {
  at: number
  commands: number
  paused: boolean
}
export interface Beat {
  at: number
  commands: string[]
}
export interface Trace {
  commands: number
  beats: Beat[]
}
export interface Stage {
  load(replay: string, trace?: Trace): Promise<{ trace: Trace }>
  play(restart?: boolean): void
  pause(): void
  playing(): boolean
  seek(beat: number): void
  setSkin(skin: string): void
  relayout(): void
  destroy(): void
}
export interface StageOptions {
  skin: string
  colors: string[]
  color?: string
  hud?: HTMLElement | null
  cap?: HTMLElement | null
  note?: string
  loop?: boolean
  actors?: number
  dpr?: number
  onBeat?: (j: number, beat: Beat, trace: Trace) => void
  onEnd?: () => boolean
  onHud?: (state: StageState) => void
}
export type KitionStage = (box: HTMLElement, img: HTMLImageElement, opts: StageOptions) => Stage

let loading: Promise<KitionStage> | null = null
export function loadStage(): Promise<KitionStage> {
  loading ??= import('./stage.js').then(() => (window as unknown as { KitionStage: KitionStage }).KitionStage)
  return loading
}

/** The kits' colours for the actors, from the page's body (`data-colors`). */
export const palette = (): string[] => (document.body.dataset.colors || '').split(',').filter(Boolean)

export const REPLAY_NOTE = "A replay of this sample's build: the kit's own renders after each group of commands."
