import type { Kit } from '@kition-websites/content/kits/kits'

/** Zero-pads a kit index for the "01", "02", ... labels painted on kit cards. */
export const pad = (n: number) => String(n).padStart(2, '0')

export function heroRows(n: number, viewport: 'desktop' | 'mobile') {
  const rows = viewport === 'desktop' ? (n <= 20 ? 1 : 2) : Math.ceil(n / 8)
  return { rows, cols: Math.ceil(n / rows) }
}

/** Columns so cells come out near-square to landscape with few empty cells. */
export function pickFanGrid(n: number, width: number, height: number, targetRatio: number, gap = 4) {
  let best: { cols: number; rows: number; cellW: number; cellH: number; score: number } | null = null
  for (let c = 1; c <= n; c++) {
    const r = Math.ceil(n / c)
    if (c > 1 && Math.ceil(n / (c - 1)) === r) continue
    const cellW = (width - (c - 1) * gap) / c
    const cellH = (height - (r - 1) * gap) / r
    const score = Math.abs(Math.log(cellW / cellH / targetRatio)) + ((c * r - n) / n) * 1.5
    if (!best || score < best.score) best = { cols: c, rows: r, cellW, cellH, score }
  }
  const picked = best!
  return { cols: picked.cols, rows: picked.rows, cellW: picked.cellW, cellH: picked.cellH }
}

/** Available (beta or preview) kits' verbs in catalogue order, so the cycle starts on the first available kit. */
export function verbCycle(kits: Kit[]) {
  return kits.filter((k) => k.status !== 'soon').map((k) => ({ verb: k.verb, id: k.id }))
}

const ONES = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen']
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety']
export function countWord(n: number) {
  const w = n < 20 ? ONES[n] : TENS[Math.floor(n / 10)] + (n % 10 ? '-' + ONES[n % 10] : '')
  return w[0].toUpperCase() + w.slice(1)
}
