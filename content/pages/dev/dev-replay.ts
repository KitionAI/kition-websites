import RECORDED from './replay/replays.json'
import noteMeeting1 from './replay/note-meeting-notes/1.webp?url'
import noteMeeting2 from './replay/note-meeting-notes/2.webp?url'
import noteMeeting3 from './replay/note-meeting-notes/3.webp?url'
import noteMeeting4 from './replay/note-meeting-notes/4.webp?url'
import sheetBudget1 from './replay/sheet-budget/1.webp?url'
import sheetBudget2 from './replay/sheet-budget/2.webp?url'
import sheetBudget3 from './replay/sheet-budget/3.webp?url'
import sheetBudget4 from './replay/sheet-budget/4.webp?url'
import sheetBudget5 from './replay/sheet-budget/5.webp?url'
import slideReview1 from './replay/slide-quarterly-review/1.webp?url'
import slideReview2 from './replay/slide-quarterly-review/2.webp?url'
import slideReview3 from './replay/slide-quarterly-review/3.webp?url'
import slideReview4 from './replay/slide-quarterly-review/4.webp?url'

export interface ReplayStep {
  /** The kit command. */
  c: string
  /** Its arguments, as the recorder abbreviated them. */
  a: string
}

export interface ReplayFrame {
  /** The picture the kit rendered after this group of commands. */
  img: string
  w: number
  h: number
  say: string
  steps: ReplayStep[]
}

export interface Replay {
  id: string
  kit: 'note' | 'sheet' | 'slide'
  title: string
  file: string
  sample: string
  goal: string
  commands: number
  /** The kition-showcase commit the content is from. */
  commit: string
  /** The published `@kition/kits` version the session was recorded with. */
  kits: string
  frames: ReplayFrame[]
}

/** Each picture's address, by the name the recording gives it. */
const PICTURES: Record<string, string> = {
  'note-meeting-notes/1.webp': noteMeeting1,
  'note-meeting-notes/2.webp': noteMeeting2,
  'note-meeting-notes/3.webp': noteMeeting3,
  'note-meeting-notes/4.webp': noteMeeting4,
  'sheet-budget/1.webp': sheetBudget1,
  'sheet-budget/2.webp': sheetBudget2,
  'sheet-budget/3.webp': sheetBudget3,
  'sheet-budget/4.webp': sheetBudget4,
  'sheet-budget/5.webp': sheetBudget5,
  'slide-quarterly-review/1.webp': slideReview1,
  'slide-quarterly-review/2.webp': slideReview2,
  'slide-quarterly-review/3.webp': slideReview3,
  'slide-quarterly-review/4.webp': slideReview4,
}

/** The recorded agent sessions, in the order the page offers them; `node tools/record-replays.mjs` records them again. */
export const REPLAYS: Replay[] = RECORDED.map((replay) => ({
  ...replay,
  kit: replay.kit as Replay['kit'],
  frames: replay.frames.map((frame) => ({ ...frame, img: PICTURES[frame.img] })),
}))
