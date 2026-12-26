import BOARD from '../generated/commands/board.json'
import CAD from '../generated/commands/cad.json'
import DESIGN from '../generated/commands/design.json'
import DOC from '../generated/commands/doc.json'
import FILM from '../generated/commands/film.json'
import HTML from '../generated/commands/html.json'
import LAYOUT from '../generated/commands/layout.json'
import MOTION from '../generated/commands/motion.json'
import NOTE from '../generated/commands/note.json'
import PDF from '../generated/commands/pdf.json'
import PHOTO from '../generated/commands/photo.json'
import SCENE from '../generated/commands/scene.json'
import SHEET from '../generated/commands/sheet.json'
import SLIDE from '../generated/commands/slide.json'
import TABLE from '../generated/commands/table.json'
import VECTOR from '../generated/commands/vector.json'
import { PUBLISHED_COMMAND_KITS, REFERENCE_HREF, commandHref, kitReferenceHref, type DevCommand, type EditorCommand } from './dev-commands'

const COMMANDS: Record<string, DevCommand[]> = {
  board: BOARD.commands as unknown as DevCommand[],
  cad: CAD.commands as unknown as DevCommand[],
  design: DESIGN.commands as unknown as DevCommand[],
  doc: DOC.commands as unknown as DevCommand[],
  film: FILM.commands as unknown as DevCommand[],
  html: HTML.commands as unknown as DevCommand[],
  layout: LAYOUT.commands as unknown as DevCommand[],
  motion: MOTION.commands as unknown as DevCommand[],
  note: NOTE.commands as unknown as DevCommand[],
  pdf: PDF.commands as unknown as DevCommand[],
  photo: PHOTO.commands as unknown as DevCommand[],
  scene: SCENE.commands as unknown as DevCommand[],
  sheet: SHEET.commands as unknown as DevCommand[],
  slide: SLIDE.commands as unknown as DevCommand[],
  table: TABLE.commands as unknown as DevCommand[],
  vector: VECTOR.commands as unknown as DevCommand[],
}

/** A kit's agent commands, by id. */
export const kitCommands = (kit: string): DevCommand[] => COMMANDS[kit] ?? []

const FILES: Record<string, object> = { board: BOARD, cad: CAD, design: DESIGN, doc: DOC, film: FILM, html: HTML, layout: LAYOUT, motion: MOTION, note: NOTE, pdf: PDF, photo: PHOTO, scene: SCENE, sheet: SHEET, slide: SLIDE, table: TABLE, vector: VECTOR }

/** A kit's editor commands (kept from agents), by id. */
export const kitEditorCommands = (kit: string): EditorCommand[] => ((FILES[kit] as { editor?: unknown[] } | undefined)?.editor ?? []) as EditorCommand[]

export const getCommand = (kit: string, id: string): DevCommand | undefined => kitCommands(kit).find((c) => c.id === id)

/** What a kit's list needs of each command (the kit page's loader data). */
export type DevCommandSummary = Pick<DevCommand, 'id' | 'title' | 'description' | 'mutates'>

/** A kit's commands as its list shows them: no schemas, so the kit page stays small. */
export const kitCommandList = (kit: string): DevCommandSummary[] =>
  kitCommands(kit).map(({ id, title, description, mutates }) => ({ id, title, description, mutates }))

/** A kit's editor commands as its list shows them. */
export const kitEditorCommandList = (kit: string): DevCommandSummary[] =>
  kitEditorCommands(kit).map(({ id, title, description, mutates }) => ({ id, title, description, mutates }))

/** One agent command's page: the command and the ids of the agent commands before and after it. */
export type AgentCommandPage = { editor: false; command: DevCommand; prev: string | null; next: string | null }
/** One editor command's page: the command and the ids of the editor commands before and after it. */
export type EditorCommandPage = { editor: true; command: EditorCommand; prev: string | null; next: string | null }

/** One command's page, an agent command or an editor command, with its neighbours in its own list. */
export function commandPage(kit: string, id: string): AgentCommandPage | EditorCommandPage | null {
  const list = kitCommands(kit)
  const i = list.findIndex((c) => c.id === id)
  if (i >= 0) return { editor: false, command: list[i], prev: list[i - 1]?.id ?? null, next: list[i + 1]?.id ?? null }
  const editor = kitEditorCommands(kit)
  const j = editor.findIndex((c) => c.id === id)
  if (j < 0) return null
  return { editor: true, command: editor[j], prev: editor[j - 1]?.id ?? null, next: editor[j + 1]?.id ?? null }
}

/** A command id named `namespace.action`: two or three lower-camel-case parts, the namespace first. */
export const NAMED_COMMAND_ID = /^[a-z][a-zA-Z0-9]*(\.[a-z][a-zA-Z0-9]*){1,2}$/

/**
 * The figures the blueprint's Commands chapter states (its `{{name}}` tokens, content/blueprint/blueprint.ts),
 * counted in this snapshot when the page is prerendered, so they follow the next sync: the kits, the
 * commands they offer agents, how many of those are named `namespace.action`, and for each of `ids`
 * how many kits' catalogs have it (`kits:<id>`, editor commands included).
 */
export function commandFacts(ids: readonly string[]): Record<string, string> {
  const n = (count: number) => count.toLocaleString('en-US')
  // A kit has an id when its catalog has it: offered to agents or kept for its editor.
  const kits = PUBLISHED_COMMAND_KITS.map((k) => new Set([...kitCommands(k.kit), ...kitEditorCommands(k.kit)].map((c) => c.id)))
  const all = PUBLISHED_COMMAND_KITS.flatMap((k) => kitCommands(k.kit))
  return {
    kits: n(kits.length),
    agentCommands: n(all.length),
    namedCommands: n(all.filter((c) => NAMED_COMMAND_ID.test(c.id)).length),
    ...Object.fromEntries(ids.map((id) => [`kits:${id}`, n(kits.filter((has) => has.has(id)).length)])),
  }
}

/** Every prerendered reference path: the index, each kit, each of its commands (agent, then editor). */
export function devCommandPaths(): string[] {
  return [
    REFERENCE_HREF,
    ...PUBLISHED_COMMAND_KITS.flatMap((k) => [
      kitReferenceHref(k.kit),
      ...kitCommands(k.kit).map((c) => commandHref(k.kit, c.id)),
      ...kitEditorCommands(k.kit).map((c) => commandHref(k.kit, c.id)),
    ]),
  ]
}
