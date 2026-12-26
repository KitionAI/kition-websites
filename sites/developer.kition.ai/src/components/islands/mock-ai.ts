import type { EmbedAgentPort } from './embed-loader'
import type { LiveKitId } from '@kition-websites/content/kits/kits-origin'


/** One tool call the mock made, as the chat shows it. */
export interface MockCall {
  tool: string
  args: Record<string, unknown>
  /** The first line of the tool's text answer (its summary). */
  summary: string
  /** The port's refusal or failure, when the call failed. */
  error?: { code: string; message: string }
}

export interface MockAnswer {
  text: string
  calls: MockCall[]
}

export type PresetId = 'about' | 'count' | 'find' | 'change'

export interface Preset {
  id: PresetId
  question: string
}

type Structured = Record<string, unknown>
type Json = Record<string, any>

/** Calls one tool through the agent port, the way an MCP client would, and records it. */
export async function callTool(port: EmbedAgentPort, calls: MockCall[], tool: string, args: Record<string, unknown>): Promise<Structured> {
  const answer = await port.handle({ jsonrpc: '2.0', id: calls.length + 1, method: 'tools/call', params: { name: tool, arguments: args } })
  if (!answer || answer.error) {
    const message = answer?.error?.message ?? 'no answer'
    calls.push({ tool, args, summary: message, error: { code: 'failed', message } })
    throw new MockToolError(tool, 'failed', message)
  }
  const result = answer.result as { content?: { type: string; text?: string }[]; structuredContent?: Structured; isError?: boolean }
  const text = result.content?.find((c) => c.type === 'text')?.text ?? ''
  const structured = result.structuredContent ?? {}
  if (result.isError) {
    const error = (structured.error ?? { code: 'failed', message: text }) as { code: string; message: string }
    calls.push({ tool, args, summary: text.split('\n')[0], error })
    throw new MockToolError(tool, error.code, error.message)
  }
  calls.push({ tool, args, summary: text.split('\n')[0] })
  return structured
}

export class MockToolError extends Error {
  constructor(
    readonly tool: string,
    readonly code: string,
    message: string,
  ) {
    super(message)
  }
}

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`
const quote = (s: string, max = 120) => {
  const t = s.replace(/\s+/g, ' ').trim()
  return `“${t.length > max ? `${t.slice(0, max - 1)}…` : t}”`
}
const list = (items: string[]) => (items.length <= 1 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`)

/** The kit's word for its parts, for the count question. */
const PARTS: Record<LiveKitId, string> = { doc: 'pages', sheet: 'sheets', slide: 'slides', note: 'sections', photo: 'layers' }

/** The "find something" question, per kit: what each sample holds that is worth finding. */
const FIND: Record<LiveKitId, string> = {
  doc: 'Find the amounts and dates',
  sheet: 'Find the largest amount',
  slide: 'Find the numbers on the slides',
  note: 'Find the open action items',
  photo: 'Find the text on the image',
}

export function presets(kit: LiveKitId): Preset[] {
  return [
    { id: 'about', question: 'What is this file about?' },
    { id: 'count', question: `How many ${PARTS[kit]} does it have?` },
    { id: 'find', question: `${FIND[kit]}.` },
    { id: 'change', question: 'Change the title for me.' },
  ]
}

const details = (inspected: Structured): Json => ((inspected.document as Json | undefined)?.details ?? {}) as Json

/** The text of a document's blocks (Doc `_inspect` details.blocks), empty ones left out. */
const docTexts = (d: Json): string[] => ((d.blocks ?? []) as Json[]).map((b) => String(b.text ?? '').replace(/\t/g, ' ').trim()).filter(Boolean)

/** A note's Markdown (Note `_query` of the root: its `body`). */
async function noteBody(port: EmbedAgentPort, calls: MockCall[], kit: string, path: string): Promise<string> {
  const read = await callTool(port, calls, `${kit}_query`, { path, fields: ['body'] })
  const objects = (read.objects ?? []) as Json[]
  return String(objects[0]?.fields?.body ?? '')
}

/** Cell ids of a used range (`A1:E12`) on sheet `n` (from 1), as the Sheet object model names them, at most `max`. */
export function rangeCells(range: string, sheet = 1, max = 200): string[] {
  const m = /^([A-Z]+)(\d+)(?::([A-Z]+)(\d+))?$/.exec(range.trim())
  if (!m) return []
  const col = (s: string) => [...s].reduce((n, c) => n * 26 + c.charCodeAt(0) - 64, 0)
  const name = (n: number) => {
    let s = ''
    for (; n > 0; n = Math.floor((n - 1) / 26)) s = String.fromCharCode(65 + ((n - 1) % 26)) + s
    return s
  }
  const [c1, r1, c2, r2] = [col(m[1]), Number(m[2]), col(m[3] ?? m[1]), Number(m[4] ?? m[2])]
  const out: string[] = []
  for (let r = r1; r <= r2; r++) for (let c = c1; c <= c2; c++) if (out.length < max) out.push(`cell:${sheet}!${name(c)}${r}`)
  return out
}

/** A cell of a Sheet `_query`: its address, its text (rich text runs) or its number; formulas are left out. */
export interface CellRead {
  at: string
  col: string
  row: number
  text: string
  number: number | null
}

/** A cell's address and what it holds, from a Sheet `_query` object (`text` runs, or a number `input`). */
export function cellValue(object: Json): CellRead | null {
  const at = String(object.id ?? '').split('!')[1] ?? ''
  const m = /^([A-Z]+)(\d+)$/.exec(at)
  if (!m) return null
  const f = (object.fields ?? {}) as Json
  const runs = Array.isArray(f.text) ? f.text.map((r: Json) => (typeof r.insert === 'string' ? r.insert : '')).join('') : ''
  if (runs.trim()) return { at, col: m[1], row: Number(m[2]), text: runs.trim(), number: null }
  // `input` is what was typed: a number (as the kit writes it, "1450.0"), other text, or a formula ("=…", left out).
  const input = typeof f.input === 'number' ? String(f.input) : typeof f.input === 'string' ? f.input.trim() : ''
  if (!input || input.startsWith('=')) return null
  const number = /^-?\d+(\.\d+)?$/.test(input) ? Number(input) : null
  return { at, col: m[1], row: Number(m[2]), text: number === null ? input : number.toLocaleString('en-US'), number }
}

/** Where a number sits: its row's label (column A) and its column's heading (the nearest label above it). */
export function cellPlace(cell: CellRead, cells: CellRead[]): string {
  const row = cells.find((c) => c.row === cell.row && c.col === 'A' && c.number === null)?.text
  const head = cells.filter((c) => c.col === cell.col && c.row < cell.row && c.number === null).sort((a, b) => b.row - a.row)[0]?.text
  return [row, head].filter(Boolean).join(', ')
}

async function sheetCells(port: EmbedAgentPort, calls: MockCall[], path: string, used: string) {
  const ids = rangeCells(used)
  if (!ids.length) return []
  const read = await callTool(port, calls, 'sheet_query', { path, objects: ids, limit: ids.length })
  return ((read.objects ?? []) as Json[]).map(cellValue).filter((c): c is CellRead => c !== null)
}

/** The plain text of a rich text field: the `insert`s of its runs. */
export const runsText = (text: unknown): string =>
  Array.isArray(text) ? text.map((r) => (r && typeof r === 'object' && typeof (r as Json).insert === 'string' ? (r as Json).insert : '')).join('') : typeof text === 'string' ? text : ''

/**
 * Every line of text on a deck's first slides (Slide `_query`, following each slide's shapes to
 * their text body's paragraphs), at most 3 slides and 12 shapes a slide.
 */
async function slideTexts(port: EmbedAgentPort, calls: MockCall[], path: string, slides: number): Promise<string[]> {
  const texts: string[] = []
  for (let i = 0; i < Math.min(slides, 3); i++) {
    const shapes = await callTool(port, calls, 'slide_query', { path, follow: `slides.${i}.shapes`, fields: ['name', 'body'], limit: 50 })
    const withText = ((shapes.objects ?? []) as Json[]).map((o, j) => (o.fields?.body ? j : -1)).filter((j) => j >= 0).slice(0, 12)
    for (const j of withText) {
      const paragraphs = await callTool(port, calls, 'slide_query', { path, follow: `slides.${i}.shapes.${j}.body.paragraphs`, fields: ['text'], limit: 50 })
      for (const o of (paragraphs.objects ?? []) as Json[]) {
        const line = runsText(o.fields?.text).trim()
        if (line) texts.push(line)
      }
    }
  }
  return texts
}

const MONEY = /([$£€]\s?\d[\d,.]*\s?(?:k|m|million|bn)?|\d[\d,.]*\s?(?:kW|MW|kWh|MWh|%)|\b(?:January|February|March|April|May|June|July|August|September|October|November|December)\s+\d{4}\b)/gi

/** Answers one preset from real reads of the open document. */
export async function answer(port: EmbedAgentPort, kit: LiveKitId, path: string, preset: PresetId): Promise<MockAnswer> {
  const calls: MockCall[] = []
  try {
    return { text: await answerText(port, calls, kit, path, preset), calls }
  } catch (error) {
    if (error instanceof MockToolError) {
      const text =
        error.code === 'read-only'
          ? `I can’t: the document is open read-only here, so the agent port refused the change (${error.code}: “${error.message}”). In a viewer your assistant reads and answers; it never edits, and there is no draft.`
          : `The ${error.tool} call failed (${error.code}): ${error.message}`
      return { text, calls }
    }
    throw error
  }
}

async function answerText(port: EmbedAgentPort, calls: MockCall[], kit: LiveKitId, path: string, preset: PresetId): Promise<string> {
  if (preset === 'change') {
    // Find a real command that changes the document, then try it: the port refuses every write.
    const found = await callTool(port, calls, `${kit}_commands`, { path, query: kit === 'sheet' ? 'rename sheet' : kit === 'photo' ? 'layer' : 'title' })
    const command = ((found.commands ?? []) as Json[]).find((c) => c.mutates === true)?.id ?? 'edit.delete'
    await callTool(port, calls, `${kit}_run`, { path, steps: [{ command }], draft: false })
    return 'The kit ran the change. (A viewer should never get here.)'
  }

  const inspected = await callTool(port, calls, `${kit}_inspect`, { path, preview: false })
  const d = details(inspected)

  if (kit === 'doc') {
    const texts = docTexts(d)
    const pages = Array.isArray(d.pages) ? d.pages.length : null
    if (preset === 'about') return `It opens with ${quote(texts.slice(0, 2).join(' · '))}, then: ${quote(texts[2] ?? '', 200)} ${pages ? `It runs to ${plural(pages, 'page')}` : 'It has'} and ${plural(Number(d.words ?? 0), 'word')}.`
    if (preset === 'count') return `${pages !== null ? `${plural(pages, 'page')}, ` : ''}${plural(texts.length, 'paragraph')} with text and ${plural(Number(d.words ?? 0), 'word')}.`
    const hits = texts.filter((t) => t.match(MONEY))
    if (!hits.length) return 'I found no amounts or dates in the text.'
    return `${plural(hits.length, 'paragraph')} name amounts or dates:\n${hits.slice(0, 5).map((t) => `• ${quote(t, 160)}`).join('\n')}`
  }

  if (kit === 'note') {
    const outline = ((d.outline ?? []) as Json[]).map((h) => (h.path as string[]).at(-1) ?? '')
    const tasks = (d.tasks ?? { done: 0, open: 0 }) as { done: number; open: number }
    if (preset === 'about') return `${quote(String(d.heading ?? outline[0] ?? ''))}: a note of ${plural(Number(d.words ?? 0), 'word')} with the sections ${list(outline.slice(1).map((h) => quote(h)))}. It has ${plural(tasks.open + tasks.done, 'task')}, ${tasks.done} done.`
    if (preset === 'count') return `${plural(outline.length, 'heading')} (${list(outline.map((h) => quote(h)))}), ${plural(Number(d.tables?.length ?? 0), 'table')} and ${plural(tasks.open + tasks.done, 'task')}.`
    const body = await noteBody(port, calls, kit, path)
    const open = body.split('\n').filter((l) => /^\s*[-*] \[ \]/.test(l)).map((l) => l.replace(/^\s*[-*] \[ \]\s*/, ''))
    if (!open.length) return 'Every task in the note is done.'
    return `${plural(open.length, 'open item')}:\n${open.map((t) => `• ${t}`).join('\n')}`
  }

  if (kit === 'photo') {
    const layers = (d.layers ?? []) as Json[]
    const text = layers.filter((l) => l.text?.text).map((l) => `${quote(String(l.text.text))} (layer ${quote(String(l.name), 40)})`)
    if (preset === 'about') return `An image of ${d.width} × ${d.height} pixels with ${plural(layers.length, 'layer')}. Its text reads ${list(layers.filter((l) => l.text?.text).map((l) => quote(String(l.text.text), 60))) || 'nothing'}.`
    if (preset === 'count') {
      const kinds = new Map<string, number>()
      for (const l of layers) kinds.set(String(l.kind ?? 'Pixel'), (kinds.get(String(l.kind ?? 'Pixel')) ?? 0) + 1)
      return `${plural(layers.length, 'layer')}: ${list([...kinds].map(([k, n]) => `${n} ${k.toLowerCase()}`))}.`
    }
    return text.length ? `${plural(text.length, 'text layer')}:\n${text.map((t) => `• ${t}`).join('\n')}` : 'The image has no text layers.'
  }

  if (kit === 'sheet') {
    const tabs = ((d.tabs ?? []) as Json[]).map((t) => String(t.name))
    const used = String(d.used ?? '')
    if (preset === 'count') return `${plural(tabs.length, 'sheet')} (${list(tabs.map((t) => quote(t)))})${used ? `; the data on ${quote(String(d.sheet ?? tabs[0]))} fills ${used}` : ''}.`
    const cells = await sheetCells(port, calls, path, used)
    if (preset === 'about') {
      const labels = cells.filter((c) => c.number === null).map((c) => c.text)
      return `A workbook with ${plural(tabs.length, 'sheet')}. It is headed ${quote(labels[0] ?? String(d.content ?? ''))}, and its labels include ${list(labels.slice(1, 7).map((l) => quote(l, 40)))}.`
    }
    const numbers = cells.filter((c) => c.number !== null).sort((a, b) => (b.number ?? 0) - (a.number ?? 0))
    if (!numbers.length) return 'I found no numbers in the used range.'
    const where = (c: CellRead) => `${c.at}${cellPlace(c, cells) ? ` (${cellPlace(c, cells)})` : ''}`
    const top = numbers[0]
    const same = numbers.filter((c) => c.number === top.number)
    const next = numbers.filter((c) => c.number !== top.number).slice(0, 2)
    return `The largest amount typed in is ${top.text}: ${list(same.map(where))}.${next.length ? ` Then ${list(next.map((c) => `${c.text} in ${where(c)}`))}.` : ''} Cells with formulas, such as totals, are left out: this mock reads what each cell holds, not what it computes.`
  }

  // slide
  const slides = Array.isArray(d.slides) ? d.slides.length : 0
  if (preset === 'count') return `${plural(slides, 'slide')}, ${slides ? `${d.slideSize?.width} × ${d.slideSize?.height} points each` : ''}.`
  const texts = await slideTexts(port, calls, path, slides)
  if (preset === 'about') return `${quote(String(d.title ?? ''))}: ${plural(slides, 'slide')}. It reads ${list(texts.slice(0, 3).map((t) => quote(t, 80)))}.`
  const numbers = texts.filter((t) => /\d/.test(t))
  return numbers.length ? `${plural(numbers.length, 'text')} with numbers:\n${numbers.slice(0, 6).map((t) => `• ${quote(t, 120)}`).join('\n')}` : 'I found no numbers on the slides.'
}
