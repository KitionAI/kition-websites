import INDEX from '../generated/commands/index.json'
import { siteCommandKits } from './next-release.mjs'


/** A JSON Schema node, as the kit answers it. */
export interface JsonSchema {
  type?: string | string[]
  description?: string
  properties?: Record<string, JsonSchema>
  required?: string[]
  items?: JsonSchema
  enum?: unknown[]
  const?: unknown
  anyOf?: JsonSchema[]
  oneOf?: JsonSchema[]
  minimum?: number
  maximum?: number
  additionalProperties?: boolean | JsonSchema
  [key: string]: unknown
}

export interface DevCommand {
  id: string
  title: string | null
  description: string | null
  /** The SDK catalogue marks it as changing the document. */
  mutates: boolean
  /** The parameters' JSON Schema. */
  params: JsonSchema
  /** The result's JSON Schema; null when the kit gives none. */
  result: JsonSchema | null
  /** What the command acts on: the parameter a run step's `on` fills. */
  targets: { param: string; takes: string } | null
  /** The call through `<prefix>_run`, required parameters as typed placeholders (not an example). */
  call: string
  url: string
}

/**
 * A command of the kit's catalogue that Kition keeps from agents (`agent.editorOnly` in its
 * `kit.json`, or a command Kition closes in every kit): the editor runs it; an agent is not offered
 * it and uses `instead`. Its page says so and shows no `<prefix>_run` call.
 */
export interface EditorCommand {
  id: string
  title: string | null
  description: string | null
  mutates: boolean
  params: JsonSchema
  result: JsonSchema | null
  /** The editor menus it is in, as the kit lists them. */
  menu: string[] | null
  shortcut: string | null
  /** What the manifest says an agent uses instead; null for a command Kition closes by default. */
  instead: string | null
  url: string
}

export interface PublishedCommandKit {
  kit: string
  name: string
  published: true
  version: string
  prefix: string
  fileTypes: string | null
  extensions: string[]
  /** Commands an agent can run. */
  commands: number
  /** Commands Kition keeps from agents (each has a page, marked as an editor command). */
  editorCommands: number
  /** Commands of the kit (its `command.list` to a host), those the manifest keeps from agents included. */
  catalogueCommands: number
  source: { catalogue: string; manifest: string; kit: string }
}

export interface UnpublishedCommandKit {
  kit: string
  name: string
  published: false
}

export type CommandKit = PublishedCommandKit | UnpublishedCommandKit

/** Where the reference data came from (`@kition/kits@<version> and @kition/cli@<version> (<platform>)`). */
export const DEV_COMMANDS_SOURCE: string = INDEX.source

/** Every kit of the sites, those in the snapshot first (by id), then any it lacks. */
export const COMMAND_KITS: CommandKit[] = siteCommandKits(INDEX.kits) as CommandKit[]

export const PUBLISHED_COMMAND_KITS = COMMAND_KITS.filter((k): k is PublishedCommandKit => k.published)
export const UNPUBLISHED_COMMAND_KITS = COMMAND_KITS.filter((k): k is UnpublishedCommandKit => !k.published)

export const commandKit = (kit: string): PublishedCommandKit | undefined => PUBLISHED_COMMAND_KITS.find((k) => k.kit === kit)

export const REFERENCE_HREF = '/docs/kits'
export const kitReferenceHref = (kit: string) => `/docs/kits/${kit}`
export const commandHref = (kit: string, id: string) => `/docs/kits/${kit}/commands/${encodeURIComponent(id)}`

/** The one-line description of a kit's reference (its page's meta description and lead). */
export function kitReferenceDescription(k: PublishedCommandKit): string {
  return `The ${k.commands} commands an AI agent can run on ${k.fileTypes ?? k.extensions.join(', ')} files with the ${k.name} kit (${k.version}) through ${k.prefix}_run: what each does, its parameters and its result.`
}

/** The namespace of a command id (`section.read` → `section`). */
export const commandNamespace = (id: string) => id.split('.')[0]

/** The machine-readable files developer.kition.ai serves for agents (written by packages/seo/src/site-public.mjs). */
export const MACHINE_FILES = {
  llms: '/llms.txt',
  llmsFull: '/llms-full.txt',
  commands: '/commands.jsonl',
  skill: '/skill/SKILL.md',
} as const

/** A JSON Schema as a short type: `string`, `integer`, `string[]`, `"lf" | "crlf"`, `object`. */
export function schemaType(schema: JsonSchema | undefined): string {
  if (!schema) return 'any'
  if ('const' in schema) return JSON.stringify(schema.const)
  if (Array.isArray(schema.enum)) return schema.enum.map((v) => JSON.stringify(v)).join(' | ')
  const union = schema.anyOf ?? schema.oneOf
  if (Array.isArray(union)) return union.map(schemaType).join(' | ')
  if (Array.isArray(schema.type)) return schema.type.join(' | ')
  if (schema.type === 'array') {
    const item = schemaType(schema.items)
    return /[ |]/.test(item) ? `(${item})[]` : `${item}[]`
  }
  if (schema.type) return schema.type
  if (schema.properties) return 'object'
  return 'any'
}

export interface SchemaRow {
  name: string
  type: string
  required: boolean
  description: string
}

/** The top-level properties of an object schema, as table rows (`min`/`max` noted in the type). */
export function schemaRows(schema: JsonSchema | null | undefined): SchemaRow[] {
  if (!schema?.properties) return []
  const required = new Set(schema.required ?? [])
  return Object.entries(schema.properties).map(([name, node]) => {
    const range = [node.minimum !== undefined ? `≥ ${node.minimum}` : '', node.maximum !== undefined ? `≤ ${node.maximum}` : ''].filter(Boolean).join(', ')
    return { name, type: range ? `${schemaType(node)} (${range})` : schemaType(node), required: required.has(name), description: node.description ?? '' }
  })
}
