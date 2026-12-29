/**
 * The developer content agents read, from the data synced into content/generated/ (no build step):
 * the SDK docs (`sdk-docs/`), the kit command reference (`commands/`), the general agent skill
 * (`skills/dev-skill/`) and the plugins' skills (`skills/agent-skills/`). kition.ai's llms.txt and
 * llms-full.txt read the command index and the skill from here (site-public.mjs); so will
 * developer.kition.ai's docs, reference, llms files and commands.jsonl.
 */
import { readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { releasedId, siteCommandKits, siteCommands, siteKit, siteSkills } from '@kition-websites/content/kits/next-release.mjs'

const HERE = dirname(fileURLToPath(import.meta.url))
const GENERATED = resolve(HERE, '../../../content/generated')

/** Where each group of synced data is under content/generated/. */
const GROUPS = { 'dev-docs-zh/': 'sdk-docs-zh/', 'dev-docs/': 'sdk-docs/', 'dev-commands/': 'commands/', 'dev-skill/': 'skills/dev-skill/', 'agent-skills/': 'skills/agent-skills/', 'sdk-release/': 'sdk-release/' }
const dataPath = (rel) => {
  const group = Object.keys(GROUPS).find((g) => rel.startsWith(g))
  if (!group) throw new Error(`dev-content: no synced data at ${rel}`)
  return join(GENERATED, GROUPS[group] + rel.slice(group.length))
}

const readJson = (rel) => JSON.parse(readFileSync(dataPath(rel), 'utf8'))

/** The published Kition SDK release's facts (tools/sync-sdk-release.mjs; content/kits/sdk-release.ts reads the same file). */
export const loadSdkRelease = () => readJson('sdk-release/release.json')

// ---------------------------------------------------------------------------------------------
// Paths

export const docHref = (slug) => (slug === 'overview' ? '/docs' : `/docs/${slug}`)
export const REFERENCE_HREF = '/docs/kits'
export const kitHref = (kit) => `/docs/kits/${kit}`
export const commandHref = (kit, id) => `/docs/kits/${kit}/commands/${encodeURIComponent(id)}`
/** The Markdown copy of a page (`/` → `/index.md`, `/docs/embed` → `/docs/embed.md`). */
export const markdownHref = (path) => (path === '/' ? '/index.md' : `${path.replace(/\/$/, '')}.md`)

// ---------------------------------------------------------------------------------------------
// Data

/** The docs in reading order, each with its Markdown body (the generated-file banner removed). */
export function loadDevDocs() {
  const index = readJson('dev-docs/index.json')
  const pages = [...index.pages].sort((a, b) => a.order - b.order)
  return {
    source: index.source,
    pages: pages.map((p) => ({ ...p, href: docHref(p.slug), body: readFileSync(dataPath(`dev-docs/${p.slug}.md`), 'utf8').replace(/^<!--[\s\S]*?-->\s*/, '') })),
  }
}

/**
 * The docs' figures (`images` of a page in dev-docs/index.json, and of a Chinese page in
 * dev-docs-zh/index.json): each SVG the sync copied into its group's images/, with the site address
 * it is served at (`/docs/images/<name>.svg`, a Chinese figure `/docs/images/zh-CN/<name>.svg`), once each.
 */
export function loadDevDocImages(docs = loadDevDocs()) {
  const seen = new Map()
  const add = (image, group) => {
    if (!image.src.startsWith('/docs/images/')) throw new Error(`dev-docs: an image outside /docs/images/: ${image.src}`)
    const name = image.src.slice('/docs/images/'.length).replace(/^zh-CN\//, '')
    if (!seen.has(image.src)) seen.set(image.src, { href: image.src, svg: readFileSync(dataPath(`${group}/images/${name}`), 'utf8') })
  }
  for (const page of docs.pages) for (const image of page.images ?? []) add(image, 'dev-docs')
  const zh = readJson('dev-docs-zh/index.json')
  for (const pages of Object.values(zh.versions ?? {})) for (const page of pages) for (const image of page.images ?? []) add(image, 'dev-docs-zh')
  return [...seen.values()]
}

/**
 * The kits and the agent commands of those in the reference snapshot. `published` in
 * dev-commands/index.json is the snapshot's own field: the kits it has commands for (Note and Table
 * when it was last synced); the others have no release yet (content/kits/next-release.mjs).
 */
export function loadDevCommands() {
  const index = readJson('dev-commands/index.json')
  const kits = siteCommandKits(index.kits).map((k) => {
    if (!k.published) return k
    const file = readJson(`dev-commands/${releasedId(k.kit)}.json`)
    return { ...k, list: siteCommands(k.kit, file.commands), editor: siteCommands(k.kit, file.editor ?? []) }
  })
  return { source: index.source, kits, published: kits.filter((k) => k.published), unpublished: kits.filter((k) => !k.published) }
}

/** The agent skill (verbatim) and the Claude Code plugin facts. */
export function loadDevSkill() {
  return { ...readJson('dev-skill/source.json'), text: readFileSync(dataPath('dev-skill/SKILL.md'), 'utf8') }
}

/**
 * Every agent skill, as developer.kition.ai serves it (content/kits/agent-skills.ts has the same list
 * for the pages): the general skill (dev-skill/, sync-dev-skill.mjs) first, then the plugins' skills
 * (agent-skills/, sync-agent-skills.mjs), each with its text, verbatim.
 */
export function loadAgentSkills(skill = loadDevSkill()) {
  const index = readJson('agent-skills/source.json')
  const general = {
    name: skill.skill.name,
    description: skill.skill.description,
    group: 'general',
    kit: null,
    from: skill.skill.from.replace(/^kition-sdk\s+/, ''),
    url: `/skills/${skill.skill.name}/SKILL.md`,
    harnesses: [],
    text: skill.text,
  }
  const order = ['kit', 'drafts', 'office']
  const plugin = siteSkills(index.skills)
    .map((s) => ({ ...s, text: readFileSync(dataPath(`agent-skills/${s.name}/SKILL.md`), 'utf8') }))
    .sort((a, b) => order.indexOf(a.group) - order.indexOf(b.group) || a.name.localeCompare(b.name))
  return { source: index.source, skills: [general, ...plugin] }
}

export const SKILLS_HREF = '/skills'
export const skillHref = (name) => `/skills/${name}`

/** A skill's text after its front matter and leading generator comment (as the skill page shows it). */
export function skillBody(markdown) {
  return markdown.replace(/^---\n[\s\S]*?\n---\n/, '').replace(/^\s*<!--[\s\S]*?-->\s*/, '').trimStart()
}

/**
 * A skill's links as its page (/skills/<name>) resolves them,
 * for a file read off the site: a fragment goes to the page (`self`), a kit command
 * (`/kits/<kit>/commands/<id>/`, written for the kits' documentation) to the Markdown copy of its
 * page in the reference when the reference has it, and any other site-relative link (no page on
 * any site) becomes its text. URLs and code are untouched.
 */
export function skillLinks(md, { origin, commands, self }) {
  const pages = new Set(commands.published.flatMap((k) => [...k.list, ...(k.editor ?? [])].map((c) => commandHref(k.kit, c.id))))
  const link = (_, text, href) => {
    if (href.startsWith('#')) return `[${text}](${self}${href})`
    const command = /^\/kits\/([a-z]+)\/commands\/([^/?#]+)\/?$/.exec(href)
    if (command) {
      const page = commandHref(siteKit(command[1]) ?? command[1], decodeURIComponent(command[2]))
      if (pages.has(page)) return `[${text}](${origin}${markdownHref(page)})`
    }
    return text
  }
  return splitFences(md)
    .map((part) => (part.code ? part.text : part.text.replace(/(?<!!)\[([^\]]*)\]\(([/#][^)\s]*)\)/g, link)))
    .join('\n')
}

/** Every prerendered reference path. */
export function referencePaths(commands = loadDevCommands()) {
  return [REFERENCE_HREF, ...commands.published.flatMap((k) => [kitHref(k.kit), ...k.list.map((c) => commandHref(k.kit, c.id)), ...(k.editor ?? []).map((c) => commandHref(k.kit, c.id))])]
}

// ---------------------------------------------------------------------------------------------
// Markdown helpers

/** Splits Markdown into prose and fenced code (fences of three or more backticks or tildes). */
export function splitFences(md) {
  const parts = []
  const lines = md.split('\n')
  let buffer = []
  let fence = null
  for (const line of lines) {
    if (!fence) {
      const open = line.match(/^ {0,3}(`{3,}|~{3,})/)
      if (open) {
        if (buffer.length) parts.push({ code: false, text: buffer.join('\n') })
        buffer = [line]
        fence = open[1]
        continue
      }
      buffer.push(line)
    } else {
      buffer.push(line)
      if (new RegExp(`^ {0,3}${fence[0]}{${fence.length},}\\s*$`).test(line)) {
        parts.push({ code: true, text: buffer.join('\n') })
        buffer = []
        fence = null
      }
    }
  }
  if (buffer.length) parts.push({ code: Boolean(fence), text: buffer.join('\n') })
  return parts
}

/**
 * Makes site-relative links absolute. A link to a page that has a Markdown copy (`mdPaths`)
 * points at the copy (`/docs/embed#drafts` → `<origin>/docs/embed.md#drafts`); a fragment
 * (`#drafts`) is prefixed with `self` when given. Code is untouched.
 */
export function absolutizeLinks(md, { origin, mdPaths = new Set(), self = null }) {
  const target = (href) => {
    // A fragment of the page itself, where the text is moved to another file (llms.txt).
    if (href.startsWith('#')) return self ? `${self}${href}` : href
    if (!href.startsWith('/') || href.startsWith('//')) return href
    const [pathAndQuery, hash] = href.split('#')
    const path = pathAndQuery.replace(/\/$/, '') || '/'
    const anchor = hash ? `#${hash}` : ''
    return mdPaths.has(path) ? `${origin}${markdownHref(path)}${anchor}` : `${origin}${href}`
  }
  return splitFences(md)
    .map((part) => (part.code ? part.text : part.text.replace(/(\]\()([/#][^)\s]*)(\))/g, (_, open, href, close) => `${open}${target(href)}${close}`)))
    .join('\n')
}

/** Moves every ATX heading outside code down `by` levels (at most to `######`). */
export function demoteHeadings(md, by = 1) {
  return splitFences(md)
    .map((part) => (part.code ? part.text : part.text.replace(/^(#{1,6}) /gm, (_, hashes) => `${'#'.repeat(Math.min(6, hashes.length + by))} `)))
    .join('\n')
}

const yaml = (value) => JSON.stringify(value ?? '')

/** The front matter and canonical line every generated `.md` starts with (as generate-markdown.mjs). */
export function frontMatter({ title, description, canonical, source }) {
  return [
    '---',
    `title: ${yaml(title)}`,
    `description: ${yaml(description)}`,
    `canonical: ${yaml(canonical)}`,
    ...(source ? [`source: ${yaml(source)}`] : []),
    '---',
    '',
    `> Canonical HTML: [${canonical}](${canonical})`,
    '',
  ].join('\n')
}

const cell = (text) => String(text ?? '').replace(/\|/g, '\\|').replace(/\s*\n\s*/g, ' ')

// ---------------------------------------------------------------------------------------------
// Docs

/** A docs page as Markdown from its source (front matter from the built page's head). */
export function docMarkdown(page, { origin, mdPaths, head }) {
  const canonical = head?.canonical ?? `${origin}${page.href}`
  const body = absolutizeLinks(page.body, { origin, mdPaths }).trim()
  return `${frontMatter({ title: head?.title ?? page.title, description: head?.description ?? page.description, canonical, source: page.source })}
# ${page.title}

${page.description}

${body}
`
}

// ---------------------------------------------------------------------------------------------
// Command reference

/** A JSON Schema as a short type (same as content/kits/dev-commands.ts schemaType). */
export function schemaType(schema) {
  if (!schema || typeof schema !== 'object') return 'any'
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

/** Table rows of an object schema's properties (same as content/kits/dev-commands.ts schemaRows). */
export function schemaRows(schema) {
  if (!schema?.properties) return []
  const required = new Set(schema.required ?? [])
  return Object.entries(schema.properties).map(([name, node]) => {
    const range = [node.minimum !== undefined ? `≥ ${node.minimum}` : '', node.maximum !== undefined ? `≤ ${node.maximum}` : ''].filter(Boolean).join(', ')
    return { name, type: range ? `${schemaType(node)} (${range})` : schemaType(node), required: required.has(name), description: node.description ?? '' }
  })
}

function schemaTable(schema) {
  const rows = schemaRows(schema)
  if (!rows.length) return null
  return ['| Name | Type | Required | Description |', '| --- | --- | --- | --- |', ...rows.map((r) => `| \`${r.name}\` | \`${cell(r.type)}\` | ${r.required ? 'yes' : 'no'} | ${cell(r.description)} |`)].join('\n')
}

const fileTypes = (kit) => kit.fileTypes ?? kit.extensions.join(', ')
const names = (list) => list.map((k) => k.name).join(', ')

/** The kit reference's one-line description (same as content/kits/dev-commands.ts kitReferenceDescription). */
export const kitDescription = (k) =>
  `The ${k.commands} commands an AI agent can run on ${fileTypes(k)} files with the ${k.name} kit (${k.version}) through ${k.prefix}_run: what each does, its parameters and its result.`

export function referenceIndexMarkdown(commands, { origin, head }) {
  const lines = [
    frontMatter({ title: head?.title ?? 'Kit command reference', description: head?.description ?? '', canonical: `${origin}${REFERENCE_HREF}` }),
    '# Kit command reference',
    '',
    'The commands an AI agent runs on a kit’s files: each step of `<prefix>_run` names one, with its parameters. Each command has a page with what it does, its parameters, its result and how to call it. Generated from the kits, never written by hand.',
    '',
    '## Kits in this reference',
    '',
    ...commands.published.map((k) => `- [${k.name} kit](${origin}${markdownHref(kitHref(k.kit))}): ${k.commands} commands for ${fileTypes(k)}, through \`${k.prefix}_run\`. Version ${k.version}.`),
    '',
    ...(commands.unpublished.length ? [
      '## Coming next',
      '',
      `${names(commands.unpublished)}. These kits are not released yet; their commands are listed here with their first release.`,
      '',
    ] : []),
    '## For agents and tools',
    '',
    `- [commands.jsonl](${origin}/commands.jsonl): every command above, one JSON object a line (kit, id, title, description, parameter and result schemas, page URL).`,
    `- [llms.txt](${origin}/llms.txt): the index of this site for AI readers.`,
    `- In a session, \`<prefix>_commands\` searches the same commands by keywords; see [Agents (MCP)](${origin}/docs/agent.md).`,
    '',
  ]
  return lines.join('\n')
}

export function kitMarkdown(kit, { origin, head }) {
  const kept = kit.catalogueCommands - kit.commands
  const groups = new Map()
  for (const c of kit.list) groups.set(c.id.split('.')[0], [...(groups.get(c.id.split('.')[0]) ?? []), c])
  const lines = [
    frontMatter({ title: head?.title ?? `${kit.name} kit commands`, description: head?.description ?? kitDescription(kit), canonical: `${origin}${kitHref(kit.kit)}` }),
    `# ${kit.name} kit commands`,
    '',
    kitDescription(kit),
    '',
    '## How an agent uses them',
    '',
    `\`${kit.prefix}_commands\` finds commands by keywords; \`${kit.prefix}_run\` runs them as steps, \`{ path, steps: [{ command, params }] }\`, then saves the file and answers each step’s result. With the server’s \`--unified\` tools the same commands go through \`kit_run\`. Setup: [Agents (MCP)](${origin}/docs/agent.md).`,
    '',
    ...(kept > 0 ? [`The kit’s catalogue has ${kit.catalogueCommands} commands. The other ${kept} are editor commands: Kition keeps them from agents (its manifest’s \`agent.editorOnly\` in \`kit.json\`, and what Kition closes in every kit), so \`${kit.prefix}_commands\` does not list them. They are listed under “Editor commands”, each with what an agent uses instead.`, ''] : []),
    '## Commands',
    '',
  ]
  for (const [ns, list] of groups) {
    lines.push(`### ${ns}`, '')
    for (const c of list) lines.push(`- [\`${c.id}\`](${origin}${markdownHref(commandHref(kit.kit, c.id))}): ${c.title ?? ''}${c.mutates ? ' (changes the document)' : ''}`)
    lines.push('')
  }
  if (kit.editor?.length) {
    lines.push('## Editor commands (not offered to agents)', '')
    for (const c of kit.editor) lines.push(`- [\`${c.id}\`](${origin}${markdownHref(commandHref(kit.kit, c.id))}): ${c.title ?? ''}${c.mutates ? ' (changes the document)' : ''}`)
    lines.push('')
  }
  lines.push(`Generated from ${kit.source.catalogue}, ${kit.source.manifest} and the kit itself (${kit.source.kit}). All of them as JSON Lines: [commands.jsonl](${origin}/commands.jsonl).`, '')
  return lines.join('\n')
}

export function commandMarkdown(kit, command, { origin, head }) {
  const required = command.params.required ?? []
  const optional = Object.keys(command.params.properties ?? {}).filter((n) => !required.includes(n))
  const params = schemaTable(command.params)
  const result = command.result ? schemaTable(command.result) : null
  const fence = (lang, text) => `\`\`\`${lang}\n${text}\n\`\`\``
  const lines = [
    frontMatter({
      title: head?.title ?? `${command.id}: ${command.title}`,
      description: head?.description ?? command.description ?? command.title ?? command.id,
      canonical: `${origin}${commandHref(kit.kit, command.id)}`,
    }),
    `# ${command.id}`,
    '',
    ...(command.title ? [`**${command.title}.** ${command.description ?? ''}`.trim(), ''] : command.description ? [command.description, ''] : []),
    `- Kit: ${kit.name} ${kit.version} (${fileTypes(kit)}); reference: [${kit.name} kit commands](${origin}${markdownHref(kitHref(kit.kit))})`,
    `- Changes the document: ${command.mutates ? 'yes' : 'no'}`,
    ...(command.targets ? [`- Acts on: \`${command.targets.param}\` (${command.targets.takes}), which a run step’s \`on\` fills`] : []),
    '',
    '## Parameters',
    '',
    params ?? 'None.',
    '',
    `## Call through ${kit.prefix}_run`,
    '',
    fence('text', command.call),
    '',
    `The required parameters, with placeholders for their types: not a tested example.${optional.length ? ` Optional: ${optional.map((n) => `\`${n}\``).join(', ')}.` : ''} ${kit.prefix}_run answers the step’s result in \`completed[i].result\`.`,
    '',
    '## Result',
    '',
    ...(command.result ? [result ?? '', '', fence('json', JSON.stringify(command.result, null, 2))] : ['The kit gives no result schema for this command.']),
    '',
    ...(params ? ['## Parameter schema', '', fence('json', JSON.stringify(command.params, null, 2)), ''] : []),
    `Generated from ${kit.source.catalogue} and the kit itself (${kit.source.kit}).`,
    '',
  ]
  return lines.join('\n')
}

/** An editor command's page (kept from agents): what it does, that agents are not offered it and what they use instead. */
export function editorCommandMarkdown(kit, command, { origin, head }) {
  const params = schemaTable(command.params)
  const result = command.result ? schemaTable(command.result) : null
  const description = command.description ?? command.title ?? command.id
  const lines = [
    frontMatter({
      title: head?.title ?? `${command.id}${command.title ? `: ${command.title}` : ''}`,
      description: head?.description ?? `${description} An editor command of the ${kit.name} kit, not offered to agents.`,
      canonical: `${origin}${commandHref(kit.kit, command.id)}`,
    }),
    `# ${command.id}`,
    '',
    ...(command.title ? [`**${command.title}.** ${command.description ?? ''}`.trim(), ''] : command.description ? [command.description, ''] : []),
    `- Kit: ${kit.name} ${kit.version} (${fileTypes(kit)}); reference: [${kit.name} kit commands](${origin}${markdownHref(kitHref(kit.kit))})`,
    `- Changes the document: ${command.mutates ? 'yes' : 'no'}`,
    ...(command.menu?.length ? [`- In the editor: ${command.menu.join(' › ')}${command.shortcut ? ` (${command.shortcut})` : ''}`] : []),
    '- Agents: not offered',
    '',
    '## Not offered to agents',
    '',
    command.instead
      ? `The kit’s manifest keeps this command for the editor (\`agent.editorOnly\` in \`kit.json\`), so \`${kit.prefix}_commands\` does not list it and \`${kit.prefix}_run\` does not run it. An agent uses instead: ${command.instead}`
      : `Kition keeps this command from agents in every kit, so \`${kit.prefix}_commands\` does not list it and \`${kit.prefix}_run\` does not run it. A host application can still run it through the editor.`,
    '',
    '## Parameters',
    '',
    params ?? 'None.',
    '',
    '## Result',
    '',
    command.result ? result ?? '' : 'The kit gives no result schema for this command.',
    '',
    `Generated from ${kit.source.catalogue} and ${kit.source.manifest}.`,
    '',
  ]
  return lines.join('\n')
}

/** The source Markdown of a reference page, or null for a path outside the reference. */
export function referenceMarkdown(urlPath, commands, options) {
  if (urlPath === REFERENCE_HREF) return referenceIndexMarkdown(commands, options)
  for (const kit of commands.published) {
    if (urlPath === kitHref(kit.kit)) return kitMarkdown(kit, options)
    for (const c of kit.list) if (urlPath === commandHref(kit.kit, c.id)) return commandMarkdown(kit, c, options)
    for (const c of kit.editor ?? []) if (urlPath === commandHref(kit.kit, c.id)) return editorCommandMarkdown(kit, c, options)
  }
  return null
}

/** /commands.jsonl: one self-contained JSON object per command of every published kit. */
export function commandsJsonl(commands, { origin }) {
  const lines = []
  for (const kit of commands.published) {
    for (const c of kit.list) {
      lines.push(
        JSON.stringify({
          kit: kit.kit,
          kit_name: kit.name,
          kit_version: kit.version,
          id: c.id,
          title: c.title,
          description: c.description,
          mutates: c.mutates,
          tool: `${kit.prefix}_run`,
          params: c.params,
          result: c.result,
          targets: c.targets,
          url: `${origin}${commandHref(kit.kit, c.id)}`,
          markdown: `${origin}${markdownHref(commandHref(kit.kit, c.id))}`,
        }),
      )
    }
  }
  return lines.join('\n') + '\n'
}

// ---------------------------------------------------------------------------------------------
// Agent guide (content/generated/sdk-docs/agent.md, from kition-sdk docs/sdk/agent.md)

/** The text of the `## <heading>` section of a Markdown body (without its heading), or null. */
export function section(md, heading) {
  const parts = splitFences(md)
  let out = null
  for (const part of parts) {
    if (part.code) {
      if (out !== null) out.push(part.text)
      continue
    }
    for (const line of part.text.split('\n')) {
      if (/^## /.test(line)) {
        if (out !== null) return out.join('\n').trim()
        if (line.slice(3).trim() === heading) out = []
        continue
      }
      if (out !== null) out.push(line)
    }
  }
  return out === null ? null : out.join('\n').trim()
}

/** The agent guide's introduction (before its first `##`), "Connect your agent", and its tool table. */
export function agentConnect(agentBody) {
  const intro = agentBody.split(/^## /m)[0].trim()
  const connect = section(agentBody, 'Connect your agent')
  if (!connect) throw new Error('dev-docs/agent.md: no "## Connect your agent" section')
  const server = section(agentBody, 'The server') ?? ''
  const table = server.match(/^\| Tool \| Does \|\n(?:^\|.*\|\n?)+/m)?.[0].trim() ?? null
  if (!table) throw new Error('dev-docs/agent.md: no "| Tool | Does |" table under "## The server"')
  return { intro, connect, table }
}
