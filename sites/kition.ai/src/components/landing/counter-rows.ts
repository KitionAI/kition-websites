// The home page's numbers (Counter.tsx), counted when the page is built: the kits, and the one toolset
// they share (claim D86). No command count is shown here (websites-refresh-1222).
import { KITS } from '@kition-websites/content/kits/kits'
import { claim } from '@kition-websites/content/claims/claims'

export type CountRow = { n: number; suffix?: string; c: string; word: string; note: string; claim?: string }

const N = KITS.length
/** The rows in a language: `words` (the home page's `numbers`) and the claim D86 in it. */
export const counterRows = (words: { kits: string; kitsNote: string; tools: string } = { kits: 'kits', kitsNote: 'Animation, film, photo, slides, vector, 3D, sheets, docs and more', tools: 'toolset' }, d86 = claim('D86').text): CountRow[] => [
  { n: N, c: '#8b7cf0', word: words.kits, note: words.kitsNote },
  { n: 1, c: '#ededf2', word: words.tools, note: d86, claim: 'D86' },
]
export const COUNTER_ROWS: CountRow[] = counterRows()
