import { LIVE_KITS, type LiveKitId } from './kits-origin'
import { NOTE_PACKAGE, hasScriptTypings } from './published-kits'


/**
 * Where the snippets put a kit package: the reader's own CDN (a reserved example domain), never
 * Kition's kits origin, which only this site may frame. One base for every snippet on the site.
 */
export const KIT_CDN = 'https://cdn.example.com/kition/'
/** A kit editor's folder on the reader's CDN. */
export const kitCdnUrl = (kit: string) => `${KIT_CDN}${kit}-ui/`
/** The comment over `kit.url` in every mount snippet: what is at that address. */
export const KIT_URL_COMMENT = '// static files on your CDN: the editor and its WebAssembly engine'

/** The kit and file a mount snippet names: a live demo's default sample, or for Note the docs' own (kition-sdk README, docs/sdk/embed.md). */
const MOUNT_FILES: Record<LiveKitId, { id: string; file: string; name: string }> = {
  ...(Object.fromEntries(
    Object.entries(LIVE_KITS).map(([kit, pkg]) => [kit, { id: pkg.id, file: pkg.sample.slug, name: pkg.sample.file }]),
  ) as Record<LiveKitId, { id: string; file: string; name: string }>),
  note: { id: 'kit.note', file: 'plan-2026', name: 'Plan.md' },
}

/** kition-sdk docs/sdk/embed.md (the mount call), with the kit and file of a live demo or Note. */
export function mountSnippet(kit: LiveKitId): string {
  const m = MOUNT_FILES[kit]
  return `import { KitionEmbed } from '@kition/sdk/embed'

const editor = await KitionEmbed.mount(element, {
  kit: {
    id: '${m.id}',
    ${KIT_URL_COMMENT}
    url: '${kitCdnUrl(kit)}',
  },
  file: { id: '${m.file}', name: '${m.name}' },
  // your StorageProvider:
  // read, stamp, write (versioned), create, documentData
  storage,
  // your IdentityProvider:
  // user, users, permissions
  identity,
})`
}

export const WAYS_NPM = `npm i @kition/sdk

import { KitionEmbed } from '@kition/sdk/embed'
const editor = await KitionEmbed.mount(element, { kit, file, storage })
await editor.save()`

/** kition-sdk docs/sdk/script.md. */
export const HEADLESS = `import { openHeadless } from '@kition/sdk/script/node'
import '@kition/sdk/script/kits/note'

// the kit's executable: kition kit info note
const file = await openHeadless(
  process.env.KITION_KIT_NOTE_BINARY!,
  'Review.md',
  { executable: 'kition' },
)
const note = await file.model()
// ... edit through typed proxies, then:
await file.save()
await file.shutdown()`

/** kition-sdk docs/sdk/agent.md ("By hand"). */
export const MCP_COMMAND = `npm install -g @kition/cli
kition mcp --workspace <folder>
# with nothing installed: npx -y @kition/cli mcp --workspace <folder>`

/** kition-sdk examples/sdk-scripts/review.mjs (the first half of the script). */
export const REVIEW_SCRIPT = `/** Adds a review section with a task, puts "Q3 " before its heading, and checks the task off. */
export async function quarterlyReview(note) {
  return note.run(async (context) => {
    // A command with domain logic: the kit appends a section at the end of the note.
    context.commands.run('block.append', {
      markdown: '## Quarterly review\\n\\n- [ ] Share the revenue numbers',
    })
    const root = context.root
    root.load(['body'])
    await context.sync()
    // ... find the section, insert "Q3 " before its heading,
    // check its task off, then sync
  })
}`

/** The Command API, as an agent calls it over MCP (kition-sdk examples/agent-mcp/run.mjs). */
export const COMMAND_API = `note_run {
  "path": "Notes.md",
  "steps": [{
    "command": "section.insert",
    "params": {
      "markdown": "## Review\\n\\n- [ ] Check the numbers"
    }
  }]
}

note_check { "path": "Notes.md" }`

/** The Script API: the first task of a note's first section, checked off (run with @kition/sdk and @kition/note 0.2.8). */
export const SCRIPT_API = `const note = await file.model()
await note.run(async (context) => {
  const sections = context.root.sections.load()
  await context.sync()
  const tasks = sections.at(0).tasks.load()
  await context.sync()
  tasks.at(0).checked = true
  await context.sync()
})
await file.save()`

export const SAME_SCRIPT = [
  {
    label: 'In a page',
    lang: 'main.ts · @kition/sdk/embed',
    code: `// an editor mounted with KitionEmbed.mount
const note = await editor.document(noteKit, {
  origin: {
    kind: 'extension',
    principal: 'example:quarterly-review',
  },
})
const result = await quarterlyReview(note)
note.close()`,
  },
  {
    label: 'In Node',
    lang: 'run-node.mjs · WebAssembly engine',
    code: `import { openKitPackage } from '@kition/sdk/script/node'

const notes = await openKitPackage(join(kits, 'note-ui'))
const file = notes.create('Review.md')
const note = await file.model()
const done = await quarterlyReview(note)
const bytes = file.save()`,
  },
  {
    label: 'Headless',
    lang: 'run-headless.mjs · native kition-note',
    code: `import { openHeadless } from '@kition/sdk/script/node'

// kition-note, through kition serve
const file = await openHeadless(binary, path, { executable: 'kition' })
const note = await file.model()
const done = await quarterlyReview(note)
await file.save()
await file.shutdown()`,
  },
]

/** kition-sdk examples/embed-app/src/storage.ts: a StorageProvider (here over a Map). */
export const STORAGE = `const storage = {
  read: async (fileId) => {
    const file = files.get(fileId)
    return { bytes: file.bytes.slice(), version: \`v\${file.version}\` }
  },
  stamp: async (fileId) =>
    files.has(fileId) ? \`v\${files.get(fileId).version}\` : null,
  write: async (fileId, bytes, { expectedVersion }) => {
    const file = files.get(fileId)
    const current = \`v\${file.version}\`
    if (expectedVersion !== null && expectedVersion !== current)
      throw new EmbedConflictError(fileId, current)
    files.set(fileId, { ...file, bytes: bytes.slice(), version: file.version + 1 })
    return { version: \`v\${file.version + 1}\` }
  },
  // an export or a copy: keep it, answer { fileId, name, version }
  create: async (name, bytes) => { /* … */ },
}`

/**
 * The document's data, kept beside the file (kition-sdk docs/sdk/document-data.md, "One commit, one
 * version", condensed; `DocumentDataStore`): the comment threads, and the state the kit keeps.
 */
export const DOCUMENT_DATA = `// encode, decode: your encoding of the parts in one body
const documentData = {
  // the parts asked for, and the data's version
  read: async (fileId, parts) => {
    const res = await fetch(\`/api/files/\${fileId}/data?parts=\${parts.join(',')}\`)
    if (res.status === 404) return { version: null } // nothing kept yet
    if (!res.ok) throw new Error(\`data of \${fileId}: \${res.status}\`)
    return { ...decode(await res.arrayBuffer()), version: res.headers.get('ETag') }
  },
  // every part given, in one step: null deletes a part, one left out stays
  commit: async (fileId, parts, { fileVersion, expected }) => {
    const res = await fetch(\`/api/files/\${fileId}/data\`, {
      method: 'PUT',
      headers: {
        ...(expected ? { 'If-Match': expected } : { 'If-None-Match': '*' }),
        'X-File-Version': fileVersion,
      },
      body: encode(parts),
    })
    // someone else commented since: write nothing, say so
    if (res.status === 412) throw new EmbedConflictError(fileId, res.headers.get('ETag'))
    if (!res.ok) throw new Error(\`data of \${fileId}: \${res.status}\`)
    return { version: res.headers.get('ETag') }
  },
}

const editor = await KitionEmbed.mount(element, {
  kit, file, identity,
  storage: { read, stamp, write, create, documentData },
})
// the threads, for your inbox, unread counts or search
editor.on('comments', (threads) => showThreads(threads))
// a thread made, a reply, an edit, a resolve
editor.on('commentChanged', ({ kind, threadId, mentions }) => notify(kind, threadId, mentions))`

/** Your product's templates in the editor (\`EmbedOptions.templates\`, \`template\`; kition-sdk packages/embed/src/types.ts). */
export const TEMPLATES = `// File ▸ New… in the editor lists them
const templates = {
  list: async () => [{ id: 'offer', name: 'Offer letter', category: 'Sales' }],
  read: async (id) => ({ name: 'Offer letter.docx', bytes: await templateBytes(id) }),
  save: async (name, bytes) => ({ id: await keepTemplate(name, bytes) }),
}

// or open a new document made from one
const editor = await KitionEmbed.mount(element, {
  kit, storage, identity, templates,
  template: { id: 'offer' }, // instead of file
})
// its first save calls storage.create`

/** kition-sdk docs/sdk/embed.md: the agent's draft, reviewed in the page. */
export const DRAFT_REVIEW = `editor.on('draft', async ({ state }) => {
  if (state !== 'ready') return hideReview()
  const { summary, before, after } = await editor.draft.compare({ maxSize: 640 })
  // created / changed / deleted objects, and PNGs of both sides
  showReview(summary, before, after)
})
// one undo step of the person's, its changes the agent's
mergeButton.onclick = () => editor.draft.merge()
// the document stays as it is
discardButton.onclick = () => editor.draft.discard()`

/** kition-sdk examples/agent-mcp/run.mjs: an agent adds a section to a note over MCP, then has the kit check it. */
export const AGENT_EXAMPLE = `const server = await connect(mcp, ['--workspace', workspace, '--kit', note])

// The note: one more section, with a task under it.
const before = inspected(await call('note_inspect', { path: file, preview: false })).details.headings
await call('note_run', {
  path: file,
  steps: [{
    command: 'section.insert',
    params: { markdown: \`## Agent review \${before + 1}\\n\\n- [ ] Check the numbers\` },
  }],
})
const after = inspected(await call('note_inspect', { path: file, preview: false })).details

// Verify: the kit checks its own file.
const answer = await server.call('note_check', { path: file })
const diagnostics = answer.structuredContent?.diagnostics ?? []
const errors = diagnostics.filter((item) => item.severity === 'error')`

/** kition-sdk docs/sdk/agent.md (Drafts): drafts a person merges, from your page's server. */
export const DRAFTS_NODE = `import { workspaceDrafts } from '@kition/sdk/script/node'

// the drafts of your agent's workspace, through kition mcp
const drafts = workspaceDrafts({
  server: 'kition', serverArgs: ['mcp'], workspace,
})
// { path, state: 'ready', stale, mode, … }
const [draft] = await drafts.list()
// { diff, summary, previews }
const comparison = await drafts.compare(draft.path, { previews: true })
// the person approved: the draft becomes the file
await drafts.merge(draft.path)`

/**
 * kition-sdk docs/sdk/agent.md (Drafts table): the person's side on the command line. `kition mcp`
 * runs the kits in ~/.kition/kits (docs/sdk/cli.md), so `drafts` needs no --kits-dir.
 */
export const DRAFTS_CLI = `kition mcp drafts list --workspace .
kition mcp drafts compare notes/plan.md --previews --workspace .
# refused as stale if the file or its comments changed since the draft forked
kition mcp drafts merge notes/plan.md --workspace .
kition mcp drafts discard notes/plan.md --workspace .`

/** kition-sdk docs/sdk/agent.md ("Connect your agent", options): the default, one set of tools per kit. */
export const TOOLS_PER_KIT = `$ kition mcp --workspace .
# tools/list: each kit's own, named by its prefix
note_inspect       note_commands
note_run           note_check
note_query         note_create
note_export
note_draft_ready   note_draft_reopen
# + sheet_*, slide_*, doc_* … for each kit installed
# + kit_inspect, which installs a kit on its first file`

/** How many tools a kit offers an agent: the names listed above. */
export const TOOL_COUNT = new Set(TOOLS_PER_KIT.match(/\bnote_\w+/g)).size

/** The same, with --unified: one set for every kit, routed by the file's extension. */
export const TOOLS_UNIFIED = `$ kition mcp --workspace . --unified
# tools/list: one set, however many kits
kit_inspect        kit_commands
kit_run            kit_check
kit_query          kit_create
kit_export
kit_draft_ready    kit_draft_reopen
# notes/plan.md → note · deck.pptx → slide`

/** kition-sdk docs/sdk/skill/SKILL.md: the loop an agent follows. */
export const CHECK_LOOP = `_inspect  { path }                 # look first
_commands { path, query }          # real command ids, never guessed
_run      { path, steps: [...] }   # edit, then save
_check    { path }                 # fix each error, then warning
          ↻ until _check is clean
_draft_ready { path }              # with drafts: hand it to the person`

/** kition-sdk examples/sdk-scripts/run-headless.mjs: open, edit, save, then reopen in a new process. */
export const HEADLESS_EXAMPLE = `import { openHeadless } from '@kition/sdk/script/node'
import { quarterlyReview } from './review.mjs'

// kition-note, reached through the Kits Service
const file = await openHeadless(binary, path, { stderr: 'inherit' })
let done
try {
  const note = await file.model({
    origin: { kind: 'extension', principal: 'example:quarterly-review' },
  })
  const described = await note.describe()
  assert.equal(described.capability, 'KitObjectModel 1.0')
  assert.equal(described.root, 'Note')
  assert.ok(described.commands.some((command) => command.id === 'block.append'))
  done = await quarterlyReview(note)
  assert.equal(done.heading, 'Q3 Quarterly review')
  await file.save()
} finally {
  await file.shutdown()
}

// The kit took the edits: they are in the saved file,
// which a new kit process reads.
assert.equal(readFileSync(path, 'utf8'), done.text)
const again = await openHeadless(binary, path, { stderr: 'inherit' })`

/** The playground's "copy as code" (kition-sdk examples/embed-app/src/main.ts, the mount it makes). */
export function playgroundSnippet(kit: LiveKitId, name: string): string {
  const pkg = LIVE_KITS[kit]
  return `import { KitionEmbed } from '@kition/sdk/embed'

// The same editor as the playground's, in your page.
const editor = await KitionEmbed.mount(element, {
  kit: {
    id: '${pkg.id}',
    ${KIT_URL_COMMENT}
    url: '${kitCdnUrl(kit)}',
  },
  file: { id: file.id, name: ${JSON.stringify(name)} },
  // your StorageProvider:
  // read, stamp, write (versioned), create, documentData
  storage,
  locale: 'en-US',
  theme: { colorScheme: 'dark' },
})
await editor.ready()

// "Download" here: save through your storage,
// then read the bytes it wrote.
await editor.save()`
}

/**
 * The playground's "@kition/sdk/script script" for the open kit (kition-sdk examples/sdk-scripts/run-node.mjs:
 * `openKitPackage`, `open(name, bytes)`, `model()`, `save()`), with that kit's package and file.
 */
export function playgroundScript(kit: LiveKitId, name: string): string {
  const typings = hasScriptTypings(kit) ? `import '@kition/sdk/script/kits/${kit}'\n` : ''
  return `// In the folder containing your document, run:
//   npm install @kition/sdk
//   npx -y @kition/cli kit export ${kit} --out kition
import { readFileSync, writeFileSync } from 'node:fs'
import { openKitPackage } from '@kition/sdk/script/node'
${typings}
// The same ${LIVE_KITS[kit].name} engine as the editor, in Node, with no page.
const kit = await openKitPackage('./kition/${kit}-ui')
const file = kit.open(${JSON.stringify(name)}, readFileSync(${JSON.stringify(name)}))
const doc = await file.model()
// the object model and every command
const described = await doc.describe()
// ... edit through typed proxies (doc.run), then:
writeFileSync(${JSON.stringify(name)}, file.save())`
}

/** kition-sdk examples/embed-app/src/main.ts (c200a0a): the example page's mount and the events it listens to. */
export const EMBED_EXAMPLE = `const editor = await KitionEmbed.mount(element.querySelector('.frame'), {
  kit: { id: found.kit.id, url: found.kit.url },
  file: { id: file.id, name: file.name },
  storage,
  identity,
  locale: 'en-US',
  theme: { colorScheme: 'light', tokens: { '--kit-primary': '#5645d4' } },
  // The page's own button in the editor, and the person's own hides kept with the page.
  ui: {
    add: [{ id: 'example.submit', place: 'action', label: { 'en-US': 'Submit for review' }, icon: 'send' }],
    personal: { hide: hides()[found.kit.id] ?? [] },
    customize: ({ hide }) => localStorage.setItem(HIDES, JSON.stringify({ ...hides(), [found.kit.id]: hide })),
  },
})
editor.on('comments', (threads) => { /* the document's comment threads */ })
editor.on('action', ({ id }) => { /* one of the page's own buttons (ui.add) */ })
editor.on('error', report)
editor.on('notify', (notice) => { /* a message the kit asks the page to show */ })
// The agent's draft, for the person to review: Merge and Discard run only on their click.
editor.on('draft', (info) => { /* show the review bar when info.state is 'ready' */ })
saveButton.addEventListener('click', () => void editor.save().catch(report))
editor.ready().then(() => (element.dataset.ready = 'true'), (error) => { report(error); closeFile(file.id) })`

/** What run-headless.mjs prints after it reopens the saved file (its assertions). */
export const HEADLESS_OUTPUT = `$ KITION_KITS=…/kition-kits \\
  KITION_KIT_NOTE_BINARY=…/kition-note \\
    node examples/sdk-scripts/run-headless.mjs
{
  "heading": "Q3 Quarterly review",
  "level": 2,
  "task": {
    "text": "Share the revenue numbers",
    "checked": true
  },
  "text": "# Team notes\\n\\nRevenue grew in the north.\\n…- [x] Share the revenue numbers\\n"
}
saved and reopened headless: {"headings":["Team notes",
  "Q3 Quarterly review"],"tasks":[{"text":
  "Share the revenue numbers","done":true}]}`

/** URL embedding (D5): the iframe the integrator's page holds (kition-sdk docs/sdk/url.md). */
export const URL_IFRAME = `<iframe
  src="https://docs.example.com/v1/open?token=ko1.…"
  allow="clipboard-read; clipboard-write; fullscreen"></iframe>`

/** URL embedding (D5): the embed server, run on your machines (kition-sdk packages/embed-server/README.md). */
export const URL_SERVER = `import { startEmbedServer } from '@kition/sdk/embed/server'

const service = await startEmbedServer({
  id: 'docs-example',                     // the \`aud\` your open tokens name
  secret: process.env.DOC_SESSION_SECRET!, // at least 32 characters, signs the page's sessions
  integrators: [{
    iss: 'acme.app',                       // the \`iss\` your open tokens name
    keys: [{ kid: 'acme-1', publicKey: '<base64url Ed25519>', tenant: 'acme', iss: 'acme.app' }],
    callbackUrl: 'https://app.acme.com/kition',
    secret: process.env.ACME_CALLBACK_SECRET!, // shared with your server; signs every callback
    origins: ['https://app.acme.com'],     // who may frame the editor
  }],
  kits: [{ id: 'kit.note', path: 'note-ui/', extensions: ['.md'] }], // one entry per kit package you serve
  kitsUrl: '${KIT_CDN}', // the kit packages: static files on your CDN (or kitsDir and kitsPort)
  host: '0.0.0.0',                         // default 127.0.0.1
  port: 8080,
})
console.log(service.url)

// or, from a config file with those options:
// npx -p @kition/sdk kition-embed-server ./embed-server.config.mjs`

export const URL_TOKEN = `import { signOpenToken } from '@kition/sdk/sync/openToken'

const token = await signOpenToken({
  iss: 'acme.app', aud: 'docs-example', tenant: 'acme',
  sub: user.id, name: user.name,
  file: 'res-42',            // your immutable file id
  version: 'v7',             // the version you open
  doc_key: 'res-42.g3',      // the file's generation: change it when the file is replaced
  perms: { edit: true, comment: true, download: true, share: false, export: true },
  watermark: null,           // or { text: 'Ann · Confidential' }
  iat: now, exp: now + 300,  // at most an hour; a few minutes is enough
}, 'acme-1', privateKey)
const src = \`https://docs.example.com/v1/open?token=\${encodeURIComponent(token)}\``

/** In your page, the smallest form: kition-sdk README ("Embed a kit's editor in your app"), with the kit's URL on your CDN. */
export const EMBED_MIN = `import { KitionEmbed } from '@kition/sdk/embed'

const editor = await KitionEmbed.mount(element, {
  kit: {
    id: 'kit.note',
    ${KIT_URL_COMMENT}
    url: '${kitCdnUrl('note')}',
  },
  file: { id: 'plan-2026', name: 'Plan.md' },
  storage,  // yours: read, stamp, write (versioned), create, documentData
  identity, // yours: user, users, permissions
})`

export const URL_MIN = `// your server: a link for one person and one file
import { signOpenToken } from '@kition/sdk/sync/openToken'
const token = await signOpenToken({ iss, aud, tenant, sub, name,
  file, version, doc_key, perms, iat, exp }, 'acme-1', privateKey)

<!-- your page: frame it -->
<iframe src="https://docs.example.com/v1/open?token=ko1.…"
  allow="clipboard-read; clipboard-write; fullscreen"></iframe>`

export function liveMountSnippet(kitsOrigin: string, file: string): string {
  return `import { KitionEmbed } from '${kitsOrigin}/embed/index.js'

// this page: the Note editor on an element
const editor = await KitionEmbed.mount(element, {
  kit: {
    id: 'kit.note',
    // this site's static kits origin; in your product, your own CDN
    url: '${kitsOrigin}/note-ui/',
  },
  file: { id: 'sample-note', name: '${file}' },
  storage, // read, stamp, write: the note's bytes in this tab
  locale: 'en-US',
  theme: { colorScheme: 'dark' },
})`
}

/** Way 2's one line in this page: the link the demo server signed, its token elided (`tokenNote` says how long it is). */
export function liveIframeSnippet(shownUrl: string, tokenNote?: string): string {
  return `${tokenNote ? `<!-- ${tokenNote} -->\n` : ''}<iframe src="${shownUrl}"
  allow="clipboard-read; clipboard-write; fullscreen"></iframe>`
}

export function liveSignSnippet(embedOrigin: string): string {
  return `import { signOpenToken } from '@kition/sdk/sync/openToken'

// POST /demo/link: a link to this visitor's copy of the note
const token = await signOpenToken({
  iss: 'developer.kition.ai', aud: 'kition-embed-demo', tenant: 'demo',
  sub: 'visitor', name: 'Visitor',
  file: id, version: \`v\${copy.version}\`, doc_key: \`\${id}.g1\`,
  perms: { edit: true, comment: true, download: true, share: false, export: true },
  watermark: null, iat, exp: iat + 120,
}, 'demo-1', privateKey)
const url = \`${embedOrigin}/v1/open?token=\${encodeURIComponent(token)}\``
}

/** The hosting instructions shared by the home page, /embed and the quick start. */
export const NOTE_KIT_HOST = `# 1. Write the Note editor and the fonts it uses into a new folder, kition/.
npx -y @kition/cli kit export ${NOTE_PACKAGE.spec} --out kition

# 2. Upload note-ui/ and resources/ from kition/ side by side to your CDN.
#    For example, ${kitCdnUrl('note')} should serve the editor's index.html.

# 3. Check the engine on your host. For the example above its URL would be
#    ${kitCdnUrl('note')}${NOTE_PACKAGE.wasm}
printf 'Enter the URL of your hosted note-ui/ folder: '
IFS= read -r kit_url
curl -fsSI "\${kit_url%/}/${NOTE_PACKAGE.wasm}" | grep -i '^content-type:'
# content-type: application/wasm`

/**
 * Kition Viewer (developer.kition.ai/viewer): one call opens a file read-only in the kit its name
 * picks, with no toolbar. kition-sdk `KitionViewer.mount` (KitEmbed EM32,
 * packages/embed/src/viewer.ts, docs/sdk/viewer.md): `kits` are the packages you host, each with
 * the extensions it opens (with their dot, in the order you prefer); `storage` needs only read and
 * stamp. `relayAgentPort` carries the agent port's messages to your server (docs/sdk/embed.md).
 */
export const VIEWER_MIN = `import { KitionViewer, relayAgentPort } from '@kition/sdk/embed'

const viewer = await KitionViewer.mount(element, {
  // the file name picks the kit
  file: { id: 'contract-118', name: 'Contract.docx' },
  // the kit packages you host, and what each opens
  ${KIT_URL_COMMENT}
  kits: [
    { id: 'kit.doc', extensions: ['.docx'],
      url: '${kitCdnUrl('doc')}' },
    { id: 'kit.sheet', extensions: ['.xlsx', '.csv'],
      url: '${kitCdnUrl('sheet')}' },
    { id: 'kit.pdf', extensions: ['.pdf'],
      url: '${kitCdnUrl('pdf')}' },
  ],
  storage, // yours: read and stamp are enough, a viewer writes nothing
})

// Optional: your assistant reads the open document through the agent port;
// your page shows the chat, your server runs the model.
void relayAgentPort(viewer.agentPort({ label: 'Assistant' }), transport)`

/**
 * "Your permissions decide" (kition-sdk docs/sdk/embed.md, Identity and permissions; EM9): the mode
 * is the stricter of the `permissions` option and `identity.permissions(fileId)`, asked each time
 * the document opens. The toolbar is a setting of its own.
 */
export const VIEWER_BY_PERMISSION = `// your server's answer, for this person and this file
// 'edit' | 'comment' | 'view'
const { mode } = await api.permissions(file.id)

const opened = await KitionEmbed.mount(element, {
  kit, file, storage,
  identity: { ...identity, permissions: async () => ({ mode }) },
  // people who may only read get the viewer: no ribbon tabs
  ...(mode === 'view' ? { ui: { toolbar: 'none' } } : {}),
})

// Granted edit since? Close it and mount again as an editor.
opened.destroy()`

/**
 * What a viewer may take out (kition-sdk packages/embed/src/types.ts `EmbedDisplay`; Kit UI protocol
 * `document.permissions`, `document.watermark`): `export` also covers Print. Display permissions:
 * your server still decides which bytes it serves.
 */
export const VIEWER_DISPLAY = `// a contract, previewed: a watermark, nothing to take out
const viewer = await KitionViewer.mount(element, {
  file, kits, storage,
  display: {
    // export also covers Print
    permissions: { download: false, export: false, share: false, copy: false },
    watermark: { text: 'Ann Lee · Confidential' },
  },
})`

/** The demo on /viewer: the mount it really makes (LiveKit with `view`), against this site's kits origin. */
export function liveViewerSnippet(kitsOrigin: string, kit: LiveKitId, file: string): string {
  return `import { KitionEmbed } from '${kitsOrigin}/embed/index.js'

// the kit, picked by this page from the file's extension
const viewer = await KitionEmbed.mount(element, {
  kit: {
    id: '${LIVE_KITS[kit].id}',
    // this site's static kits origin; in your product, your own CDN
    url: '${kitsOrigin}${LIVE_KITS[kit].path}',
  },
  file: { id: 'sample-${kit}', name: '${file}' },
  storage, // read and stamp: the sample's bytes in this tab
  permissions: { mode: 'view' },
  ui: { toolbar: 'none' },
  locale: 'en-US',
  theme: { colorScheme: 'dark' },
})
const port = viewer.agentPort({ label: 'Mock AI', draft: false })`
}
