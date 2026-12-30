#!/usr/bin/env node
/**
 * Writes developer.kition.ai's kit command reference data (content/generated/commands/): one JSON
 * file per kit with every command an agent can run through `<prefix>_run`, and `index.json` with the
 * kits and where the data came from. The published kits are the source of truth; the snapshot is
 * committed so the site build needs neither npm nor the kits.
 *
 *   node tools/sync-commands.mjs            # write
 *   node tools/sync-commands.mjs --check    # exit 1 if content/generated/commands differs (nothing written)
 *
 * Everything comes from what is published on npm, so nothing is compiled:
 * - the kit index `@kition/kits` (KITION_KITS_VERSION, else its latest version): every kit, its name,
 *   its newest version and its headless package for this machine (`@kition/<kit>-<platform>`);
 * - that package: the kit's manifest (`kit.json`: agent prefix, file types, `agent.editorOnly`) and
 *   its headless executable, asked twice:
 *   - as a host, over the Kit Process Protocol (`command.list`): every command of the kit with
 *     whether it changes the document (`mutates`), those kept from agents included;
 *   - as an agent, through the published command line (`@kition/cli-<platform>` at
 *     KITION_CLI_VERSION, else the latest; `kition mcp --kit <executable>`):
 *     `<prefix>_commands { detail: true }`, each command's title, description, parameter JSON
 *     Schema, result schema and targets, exactly as an agent sees them.
 *
 * The two must agree: the agent's commands must be exactly the kit's catalogue less what Kition
 * keeps from agents, with the same parameter names and required flags; otherwise the sync fails
 * (after every kit has been read, naming each disagreement). What Kition keeps from agents is the
 * rule of the Kition SDK (`kition_kit::schema::AGENT_CLOSED` and `editor_only_text`,
 * `kition-kits` `with_shared_types`), applied here to the manifest: a command the manifest's
 * `agent.editorOnly` keys (exactly, or by a family key `<namespace>.*`) is not listed; a parameter it
 * keys `<command>#<parameter>` is not listed; and Kition closes `file.inspect`, `file.render`,
 * `file.export`, the author, name and time of comments and the undo/redo `scope` in every kit unless the
 * manifest opens one with `false` (see AGENT_CLOSED below; who a comment is by stays closed). Nothing is invented: a command's call is
 * shown as a shape with typed placeholders, never as example values, and a missing result schema
 * stays null. The kits run in a scratch workspace with a scratch KITION_HOME; nothing outside them
 * is read or written.
 *
 * Options (with or without --check): `--out <dir>` writes (or checks) the group under `<dir>`
 * instead of this repository, e.g. to try a release without touching content/generated/;
 * `--kits a,b` reads only those kits (only with --out, since index.json would lack the others).
 */
import { randomBytes } from 'node:crypto'
import { spawn } from 'node:child_process'
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { connect } from 'node:net'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { SCOPE, isMain, latestVersion, newestVersion, npm, platformOf, runSync, unpack } from './lib/sync.mjs'

const TOOL = 'tools/sync-commands.mjs'
export const GROUP = 'content/generated/commands'

/** A command's reference page (`/docs/kits/note/commands/text.read`). */
export const commandHref = (kit, id) => `/docs/kits/${kit}/commands/${encodeURIComponent(id)}`

/** A JSON Schema as a short type: `string`, `integer`, `string[]`, `"lf" | "crlf"`, `object`. */
export function typeOf(schema) {
  if (!schema || typeof schema !== 'object') return 'any'
  if ('const' in schema) return JSON.stringify(schema.const)
  if (Array.isArray(schema.enum)) return schema.enum.map((v) => JSON.stringify(v)).join(' | ')
  const union = schema.anyOf ?? schema.oneOf
  if (Array.isArray(union)) return union.map(typeOf).join(' | ')
  if (Array.isArray(schema.type)) return schema.type.join(' | ')
  if (schema.type === 'array') {
    const item = typeOf(schema.items)
    return /[ |]/.test(item) ? `(${item})[]` : `${item}[]`
  }
  if (schema.type) return schema.type
  if (schema.properties) return 'object'
  if (schema.$ref) return schema.$ref.split('/').pop()
  return 'any'
}

/**
 * The call shape of one command through `<prefix>_run`: the required parameters with typed
 * placeholders (`<integer>`). Not JSON and not an example: it says what to fill in.
 */
export function callShape(prefix, extension, id, params) {
  const required = params?.required ?? []
  const fields = required.map((name) => `${JSON.stringify(name)}: <${typeOf(params.properties?.[name])}>`)
  const step = fields.length ? `{ "command": ${JSON.stringify(id)}, "params": { ${fields.join(', ')} } }` : `{ "command": ${JSON.stringify(id)} }`
  return `${prefix}_run {\n  "path": "<file>.${extension}",\n  "steps": [${step}]\n}`
}

/**
 * The commands and parameters (`<command>#<parameter>`) Kition closes to agents in every kit unless
 * the manifest opens one (`false` in `agent.editorOnly`): Kition SDK `kition_kit::schema::AGENT_CLOSED`.
 */
export const AGENT_CLOSED = [
  'file.inspect',
  'file.render',
  'file.export',
  'comment.add#author',
  'comment.add#created',
  'comment.add#name',
  'comment.reply#author',
  'comment.reply#created',
  'comment.reply#name',
  'comment.edit#author',
  'comment.resolve#author',
  'comment.resolve#name',
  'comment.move#author',
  'comment.delete#author',
  'comment.mark#author',
  'comment.mark#name',
  'comment.setReviewState#author',
  'comment.setReviewState#name',
  'edit.undo#scope',
  'edit.redo#scope',
]

/** Who a comment is by stays closed even where a manifest says `false`: Kition SDK `kition_kit::schema::stays_closed`. */
export const staysClosed = (key) => AGENT_CLOSED.includes(key) && key.startsWith('comment.') && /#(?:author|name)$/.test(key)

/**
 * The editor-only entries Kition applies to a kit (`[key, closed]`): the manifest's
 * `agent.editorOnly` (a text closes the key, `false` opens one of AGENT_CLOSED), then every key of
 * AGENT_CLOSED the manifest does not name. A manifest with the retired `agent.include` or
 * `agent.exclude` is refused, as the SDK refuses it.
 */
export function editorOnlyEntries(agent = {}) {
  for (const gone of ['include', 'exclude']) {
    if (agent && gone in agent) throw new Error(`kit.json has \`agent.${gone}\`: Kition keeps commands from agents with \`agent.editorOnly\` only`)
  }
  const declared = agent?.editorOnly ?? {}
  if (typeof declared !== 'object' || Array.isArray(declared)) throw new Error('kit.json: `agent.editorOnly` maps each command or parameter to what an agent uses instead')
  const entries = []
  for (const [key, instead] of Object.entries(declared)) {
    if (instead === false) {
      if (!AGENT_CLOSED.includes(key)) throw new Error(`kit.json: \`agent.editorOnly.${key}\` is false, which only opens one of ${AGENT_CLOSED.join(', ')}`)
      entries.push([key, staysClosed(key)])
    } else if (typeof instead === 'string' && instead.trim() && key) entries.push([key, true])
    else throw new Error(`kit.json: \`agent.editorOnly.${key}\` says what an agent uses instead`)
  }
  for (const key of AGENT_CLOSED) if (!(key in declared)) entries.push([key, true])
  return entries
}

/** The namespace a family key closes (`effect` of `effect.*`), else null. */
const familyNamespace = (key) => {
  const namespace = key.endsWith('.*') ? key.slice(0, -2) : null
  return namespace && !/[#*]/.test(namespace) ? namespace : null
}

/**
 * Whether the entries keep `command` (an id, or `<command>#<parameter>`) from agents: its exact key
 * decides (closed, or opened with `false`); else the longest family key `<namespace>.*` that closes
 * it (`effect.*` closes `effect.blur` and `effect.color.curves`, not `effects.list`); a key with `#`
 * is only matched exactly. Kition SDK `kition_kit::schema::editor_only_text`.
 */
export function editorOnly(entries, command) {
  let family = null
  for (const [key, closed] of entries) {
    if (key === command) return closed
    const namespace = familyNamespace(key)
    if (namespace && closed && !command.includes('#') && command.startsWith(`${namespace}.`) && command.length > namespace.length + 1 && (!family || namespace.length > family.length)) family = namespace
  }
  return Boolean(family)
}

/** The parameters of `command` Kition keeps from agents (closed `<command>#<parameter>` keys, not `#*`). */
export function withheldParams(entries, command) {
  return entries.filter(([key, closed]) => closed && key.startsWith(`${command}#`) && key !== `${command}#*`).map(([key]) => key.slice(command.length + 1))
}

/**
 * The kit's agent surface by Kition's rules: the catalogue's commands an agent is offered, each with
 * its parameter schema less the parameters kept from agents (`{ id, params }`).
 */
export function agentSurface(catalogue, agent) {
  const entries = editorOnlyEntries(agent)
  return catalogue
    .filter((record) => !editorOnly(entries, record.id))
    .map((record) => {
      const withheld = withheldParams(entries, record.id)
      if (!withheld.length || !record.params || typeof record.params !== 'object') return { id: record.id, params: record.params }
      const properties = Object.fromEntries(Object.entries(record.params.properties ?? {}).filter(([name]) => !withheld.includes(name)))
      const params = { ...record.params, properties }
      if (Array.isArray(record.params.required)) params.required = record.params.required.filter((name) => !withheld.includes(name))
      return { id: record.id, params }
    })
}

/**
 * Checks that what the kit offers agents (`live`, its `<prefix>_commands` through kition) agrees
 * with its whole catalogue (its `command.list` to a host) less what Kition keeps from agents
 * (`offered`, from agentSurface): the same ids, parameter names and required flags.
 */
export function checkAgreement(kit, offered, live) {
  const problems = []
  const liveIds = new Set(live.map((c) => c.id))
  const offeredIds = new Set(offered.map((c) => c.id))
  for (const { id } of offered) if (!liveIds.has(id)) problems.push(`${kit}: ${id} is in the catalogue and offered to agents, but the kit does not answer it`)
  for (const id of liveIds) if (!offeredIds.has(id)) problems.push(`${kit}: the kit answers ${id}, which the catalogue lacks or Kition keeps from agents`)
  const byId = new Map(offered.map((r) => [r.id, r]))
  for (const command of live) {
    const record = byId.get(command.id)
    if (!record) continue
    const names = (s) => Object.keys(s?.properties ?? {}).sort().join(',')
    const required = (s) => [...(s?.required ?? [])].sort().join(',')
    if (names(record.params) !== names(command.params)) problems.push(`${kit}: ${command.id}: parameters differ (catalogue ${names(record.params)}; kit ${names(command.params)})`)
    if (required(record.params) !== required(command.params)) problems.push(`${kit}: ${command.id}: required parameters differ (catalogue ${required(record.params)}; kit ${required(command.params)})`)
  }
  return problems
}

/**
 * What the manifest says an agent uses instead of an editor-only command: the text of its exact
 * `agent.editorOnly` key, else of the longest family key `<namespace>.*` that closes it (as
 * editorOnly matches); null for a command Kition closes by default (AGENT_CLOSED) with no text.
 */
export function editorOnlyInstead(agent, id) {
  const declared = agent?.editorOnly ?? {}
  if (typeof declared[id] === 'string') return declared[id]
  let best = null
  for (const [key, text] of Object.entries(declared)) {
    const namespace = key.endsWith('.*') ? key.slice(0, -2) : null
    if (!namespace || /[#*]/.test(namespace) || typeof text !== 'string') continue
    if (id.startsWith(`${namespace}.`) && id.length > namespace.length + 1 && (!best || namespace.length > best.namespace.length)) best = { namespace, text }
  }
  return best?.text ?? null
}

/**
 * One command of the kit's catalogue that Kition keeps from agents (an editor command): what the
 * kit answers a host (`command.list`), and what the manifest says an agent uses instead. It has a
 * reference page, marked as not offered to agents, and no `<prefix>_run` call.
 */
export function editorCommandRecord({ kit, agent }, record) {
  return {
    id: record.id,
    title: record.title ?? null,
    description: record.description ?? null,
    mutates: Boolean(record.mutates),
    params: record.params ?? { type: 'object', properties: {} },
    result: record.output ?? null,
    menu: Array.isArray(record.menu) ? record.menu : null,
    shortcut: record.shortcut ?? null,
    instead: editorOnlyInstead(agent, record.id),
    url: commandHref(kit, record.id),
  }
}

/** One command of the snapshot. */
export function commandRecord({ kit, prefix, extension }, record, live) {
  return {
    id: live.id,
    title: live.title ?? null,
    description: live.description ?? null,
    mutates: record.mutates,
    params: live.params ?? record.params,
    result: live.output ?? null,
    targets: live.targets ?? null,
    call: callShape(prefix, extension, live.id, live.params ?? record.params),
    url: commandHref(kit, live.id),
  }
}

/** The commands two snapshots of a kit differ by: `{ added, removed }`, each a sorted list of ids. */
export function commandChanges(before = [], after = []) {
  const a = new Set(before)
  const b = new Set(after)
  return { added: [...b].filter((id) => !a.has(id)).sort(), removed: [...a].filter((id) => !b.has(id)).sort() }
}

/**
 * Every command of the kit's headless executable as it answers a host: `command.list` over the
 * Kit Process Protocol, each with `mutates`, those the manifest keeps from agents included.
 *
 * A kit lists its commands without a document. One that cannot (html 0.2.3 answers `command.list`
 * with an error about a preview size when nothing is open) is asked again about a new, empty
 * document of its own format: `file.open` with `create` on a handle the sync serves from memory
 * (nothing is written), then `command.list` for that `documentId`. The list is the same catalogue
 * the kit gives a host; the empty document only gives it something to answer about.
 */
async function hostCommands(executable, env, format) {
  try {
    return await hostCommandList(executable, env, null)
  } catch (err) {
    if (!format) throw err
    try {
      return await hostCommandList(executable, env, format)
    } catch (again) {
      throw new Error(`${err.message}; with a new empty .${format} document open: ${again.message}`)
    }
  }
}

/** One host session: `kit.initialize`, then (with `format`) a new empty document, then `command.list`. */
async function hostCommandList(executable, env, format) {
  const dir = await mkdtemp(join(tmpdir(), 'kw-sync-khp-'))
  const endpoint = process.platform === 'win32' ? `\\\\.\\pipe\\kw-sync-${randomBytes(8).toString('hex')}` : join(dir, 'kit.sock')
  const token = randomBytes(32).toString('hex')
  const child = spawn(executable, ['--kition-kit'], {
    env: { ...env, KITION_KIT_PROTOCOL: '1', KITION_KIT_ENDPOINT: endpoint, KITION_KIT_TOKEN: token, KITION_KIT_SURFACE: 'headless' },
    stdio: ['ignore', 'pipe', 'pipe'],
  })
  // The handle of the new document: a file that does not exist yet, answered from memory.
  const blank = format ? { handle: 'kw-sync-blank', name: `blank.${format}`, kind: 'file', version: null, rights: ['read', 'create', 'write'] } : null
  let socket = null
  let stderr = ''
  child.stderr.on('data', (chunk) => (stderr += chunk))
  try {
    return await new Promise((resolveList, reject) => {
      const timer = setTimeout(() => reject(new Error(`${executable} did not answer command.list within 30 s`)), 30_000)
      const done = (error, value) => {
        clearTimeout(timer)
        if (error) reject(error)
        else resolveList(value)
      }
      child.on('error', done)
      child.on('exit', (code) => done(new Error(`${executable} exited (${code}): ${stderr.trim()}`)))
      // The kit says it is ready on stdout, then listens on the endpoint.
      child.stdout.once('data', () => {
        socket = connect(endpoint)
        socket.on('error', done)
        const send = (message) => socket.write(JSON.stringify({ jsonrpc: '2.0', ...message }) + '\n')
        let input = ''
        socket.on('data', (data) => {
          input += data
          let at
          while ((at = input.indexOf('\n')) >= 0) {
            const message = JSON.parse(input.slice(0, at))
            input = input.slice(at + 1)
            if (message.method) {
              // A request from the kit to the host (its storage services) or a notification.
              if (message.id === undefined) continue
              if (blank && message.method === 'storage.stat' && message.params?.handle === blank.handle) send({ id: message.id, result: blank })
              else if (blank && message.method === 'storage.read' && message.params?.handle === blank.handle) send({ id: message.id, result: { data: '', version: null, size: 0 } })
              else if (message.method === 'storage.release') send({ id: message.id, result: {} })
              else send({ id: message.id, error: { code: -32601, message: `the sync serves no ${message.method}` } })
              continue
            }
            if (message.error) return done(new Error(`${executable}: ${JSON.stringify(message.error)}`))
            if (message.id === 1 && blank) send({ id: 3, method: 'file.open', params: { file: blank.handle, create: { format } } })
            else if (message.id === 1) send({ id: 2, method: 'command.list', params: {} })
            if (message.id === 3) send({ id: 2, method: 'command.list', params: { documentId: message.result.documentId } })
            if (message.id === 2) return done(null, message.result.commands)
          }
        })
        const params = { protocolVersion: 1, token, role: 'host', client: { name: 'kition-websites sync-commands', version: '1' }, hostServices: [] }
        send({ id: 1, method: 'kit.initialize', params })
      })
    })
  } finally {
    socket?.destroy()
    child.kill()
    await rm(dir, { recursive: true, force: true })
  }
}

/** A minimal MCP client over the kits server's stdio. */
function mcpSession(command, args, env) {
  const child = spawn(command, args, { stdio: ['pipe', 'pipe', 'pipe'], env })
  const pending = new Map()
  let buffer = ''
  let stderr = ''
  let nextId = 1
  child.stderr.on('data', (chunk) => (stderr += chunk))
  child.stdout.on('data', (chunk) => {
    buffer += chunk
    let newline
    while ((newline = buffer.indexOf('\n')) >= 0) {
      const line = buffer.slice(0, newline).trim()
      buffer = buffer.slice(newline + 1)
      if (!line) continue
      const message = JSON.parse(line)
      const waiter = pending.get(message.id)
      if (!waiter) continue
      pending.delete(message.id)
      if (message.error) waiter.reject(new Error(`${message.error.message} (${message.error.code})`))
      else waiter.resolve(message.result)
    }
  })
  const exited = new Promise((resolveExit) => child.on('exit', resolveExit))
  child.on('exit', (code) => {
    for (const waiter of pending.values()) waiter.reject(new Error(`kition mcp exited (${code}): ${stderr.trim()}`))
    pending.clear()
  })
  const send = (message) => child.stdin.write(JSON.stringify({ jsonrpc: '2.0', ...message }) + '\n')
  return {
    request(method, params) {
      const id = nextId++
      return new Promise((resolveRequest, reject) => {
        pending.set(id, { resolve: resolveRequest, reject })
        send({ id, method, params })
      })
    },
    notify(method, params) {
      send({ method, params })
    },
    async close() {
      child.stdin.end()
      const timer = setTimeout(() => child.kill(), 2000)
      await exited
      clearTimeout(timer)
    },
  }
}

/** Every command the kit answers to `<prefix>_commands { detail: true }`, page by page. */
async function liveCommands({ cli, kitBinary, prefix, extension, creates, env }) {
  const workspace = await mkdtemp(join(tmpdir(), 'kw-sync-commands-'))
  const file = `probe.${extension}`
  // A kit that creates its files makes the probe (an empty .ktable is no SQLite file); a text kit
  // reads an empty file.
  if (!creates) await writeFile(join(workspace, file), '', 'utf8')
  const session = mcpSession(cli, ['mcp', '--workspace', workspace, '--kit', kitBinary, '--no-install', '--no-relay'], env)
  try {
    await session.request('initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'kition-websites sync-commands', version: '1' } })
    session.notify('notifications/initialized')
    if (creates) {
      const made = await session.request('tools/call', { name: `${prefix}_create`, arguments: { path: file } })
      if (made.isError) throw new Error(`${prefix}_create failed: ${JSON.stringify(made.content)}`)
    }
    const commands = []
    let cursor
    do {
      const result = await session.request('tools/call', { name: `${prefix}_commands`, arguments: { path: file, detail: true, limit: 200, ...(cursor ? { cursor } : {}) } })
      if (result.isError) throw new Error(`${prefix}_commands failed: ${JSON.stringify(result.content)}`)
      const answer = result.structuredContent
      commands.push(...answer.commands)
      cursor = answer.next
    } while (cursor)
    return commands
  } finally {
    await session.close()
    await rm(workspace, { recursive: true, force: true })
  }
}

/** The day a package version was published (`YYYY-MM-DD`), from the registry. */
export function publishedOn(name, version) {
  const time = JSON.parse(npm(['view', name, 'time', '--json']))
  if (!time[version]) throw new Error(`${name}@${version}: the registry has no publish time`)
  return time[version].slice(0, 10)
}

/** Reads the kit index and the command line this sync uses (shared with sync-viewer-formats). */
export async function publishedKits() {
  const platform = platformOf()
  const indexVersion = process.env.KITION_KITS_VERSION ?? latestVersion(`${SCOPE}/kits`)
  const index = await unpack(`${SCOPE}/kits@${indexVersion}`)
  const kitIndex = JSON.parse(await readFile(join(index.dir, 'kits-index.json'), 'utf8'))
  const kits = []
  for (const [kit, entry] of Object.entries(kitIndex.kits).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))) {
    const version = newestVersion(entry)
    const headless = entry.versions[version]?.platforms?.[platform]?.package
    if (!headless) throw new Error(`${kit}@${version}: ${SCOPE}/kits@${indexVersion} has no ${platform} package`)
    const spec = `${headless}@${version}`
    const pkg = await unpack(spec)
    const manifest = JSON.parse(await readFile(join(pkg.dir, 'kit.json'), 'utf8'))
    if (manifest.version !== version) throw new Error(`${spec}: its kit.json says version ${manifest.version}`)
    const packageJson = JSON.parse(await readFile(join(pkg.dir, 'package.json'), 'utf8'))
    kits.push({ kit, entry, version, spec, dir: pkg.dir, tarball: pkg.sha256, manifest, built: packageJson.kition?.build?.commit?.slice(0, 7) ?? null })
  }
  return { platform, indexVersion, indexTarball: index.sha256, kits }
}

/** The kits `--kits a,b` names (only with --out), else null for all. */
function onlyKits(argv = process.argv) {
  const at = argv.indexOf('--kits')
  if (at < 0) return null
  if (!argv.includes('--out')) throw new Error('--kits needs --out: the index of a partial sync must not replace content/generated/commands')
  return new Set((argv[at + 1] ?? '').split(',').filter(Boolean))
}

async function build() {
  const only = onlyKits()
  const published = await publishedKits()
  const { platform, indexVersion, indexTarball } = published
  const kits = only ? published.kits.filter((k) => only.has(k.kit)) : published.kits
  if (only && kits.length !== only.size) throw new Error(`--kits: ${[...only].filter((k) => !kits.some((x) => x.kit === k)).join(', ')} is not in ${SCOPE}/kits@${indexVersion}`)
  const cliVersion = process.env.KITION_CLI_VERSION ?? latestVersion(`${SCOPE}/cli`)
  const cliPackage = await unpack(`${SCOPE}/cli-${platform}@${cliVersion}`)
  const cli = join(cliPackage.dir, 'bin', process.platform === 'win32' ? 'kition.exe' : 'kition')
  const home = await mkdtemp(join(tmpdir(), 'kw-sync-home-'))
  // The kits and kition keep their state in a scratch home, never the person's ~/.kition.
  const env = { ...process.env, KITION_HOME: home }
  const files = {}
  const records = []
  // Every kit is read before the sync fails, so one run names every disagreement.
  const failures = []
  try {
    for (const { kit, entry, version, spec, dir, manifest, built } of kits) {
      const prefix = manifest.agent?.prefix ?? kit
      const extension = manifest.creates?.[0]?.extension ?? manifest.formats?.[0]?.extensions?.[0]
      const executable = join(dir, manifest.headless.executable)
      let catalogue, offered, live
      try {
        catalogue = await hostCommands(executable, env, extension)
      } catch (err) {
        failures.push(`${kit} ${version}: the published kit does not answer a host's command.list: ${err.message}`)
        continue
      }
      try {
        offered = agentSurface(catalogue, manifest.agent)
      } catch (err) {
        failures.push(`${kit} ${version}: ${err.message}`)
        continue
      }
      const creates = (manifest.creates ?? []).some((made) => made.extension === extension)
      try {
        live = await liveCommands({ cli, kitBinary: executable, prefix, extension, creates, env })
      } catch (err) {
        failures.push(`${kit} ${version}: ${prefix}_commands through ${SCOPE}/cli@${cliVersion} failed: ${err.message}`)
        continue
      }
      const problems = checkAgreement(kit, offered, live)
      if (problems.length) {
        failures.push(`${kit} ${version}: ${problems.length} disagreements between its catalogue (less what Kition keeps from agents) and ${SCOPE}/cli@${cliVersion}:\n${problems.join('\n')}`)
        console.error(`[sync-commands] ${kit} ${version}: ${problems.length} disagreements`)
        continue
      }
      const byId = new Map(catalogue.map((r) => [r.id, r]))
      const entries = editorOnlyEntries(manifest.agent)
      const editor = catalogue
        .filter((record) => editorOnly(entries, record.id))
        .map((record) => editorCommandRecord({ kit, agent: manifest.agent }, record))
        .sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0))
      const commands = live
        .map((command) => commandRecord({ kit, prefix, extension }, byId.get(command.id), command))
        .sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0))
      if (commands.length + editor.length !== catalogue.length) {
        failures.push(`${kit} ${version}: ${commands.length} agent commands and ${editor.length} editor commands do not make its catalogue of ${catalogue.length}`)
        continue
      }
      const from = built ? `${spec} (built from KitionAI/kition-${kit}@${built})` : spec
      records.push({
        kit,
        name: entry.name ?? manifest.name,
        published: true,
        version,
        prefix,
        fileTypes: manifest.agent?.describe?.fileTypes ?? null,
        extensions: (manifest.formats ?? []).flatMap((f) => f.extensions ?? []),
        commands: commands.length,
        editorCommands: editor.length,
        catalogueCommands: catalogue.length,
        source: {
          catalogue: `the command list of ${spec}`,
          manifest: 'its kit.json',
          kit: `${prefix}_commands through ${SCOPE}/cli@${cliVersion}${built ? `, built from KitionAI/kition-${kit}@${built}` : ''}`,
        },
      })
      const banner = `Generated by ${TOOL} from ${from} through ${SCOPE}/cli@${cliVersion}. Do not edit; re-run the tool.`
      files[`${kit}.json`] = JSON.stringify({ generated: banner, kit, commands, editor }, null, 2) + '\n'
      console.log(`[sync-commands] ${kit} ${version}: ${commands.length} agent commands, ${editor.length} editor commands (kit ${catalogue.length})`)
    }
  } finally {
    await rm(home, { recursive: true, force: true })
  }
  if (failures.length) throw new Error(`${failures.length} of ${kits.length} kits failed:\n\n${failures.join('\n\n')}`)
  const source = `${SCOPE}/kits@${indexVersion} and ${SCOPE}/cli@${cliVersion} (${platform})`
  files['index.json'] = JSON.stringify({
    generated: `Generated by ${TOOL}. Do not edit; re-run the tool.`,
    source,
    // The day the kit index was published: the commands are those of the kits it lists on that day.
    asOf: publishedOn(`${SCOPE}/kits`, indexVersion),
    generator: `each kit's ${SCOPE}/<kit>-${platform}: command.list to a host (Kit Process Protocol) and <prefix>_commands { detail: true } through kition mcp`,
    kits: records,
  }, null, 2) + '\n'
  const upstream = [
    `${SCOPE}/kits@${indexVersion} (npm, tarball sha256 ${indexTarball})`,
    `${SCOPE}/cli-${platform}@${cliVersion} (npm, tarball sha256 ${cliPackage.sha256})`,
    ...kits.map((k) => `${k.spec} (npm, tarball sha256 ${k.tarball})`),
  ]
  return [{ group: GROUP, files, upstream, tool: TOOL }]
}

if (isMain(import.meta.url)) {
  runSync('sync-commands', build).catch((err) => {
    console.error(err)
    process.exit(1)
  })
}
