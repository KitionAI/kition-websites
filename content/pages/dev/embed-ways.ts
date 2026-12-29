import { EMBED_MIN, URL_MIN } from '../../kits/dev-snippets'
import { EMBED_MODULE_KB, LIVE_KITS } from '../../kits/kits-origin'

/**
 * The two ways to embed a kit's editor (claim D45), as developer.kition.ai/embed presents them: the
 * chooser cards and the comparison table. Every row says only what kition-sdk's docs say; its
 * `source` names where (kition-sdk at sdk-v0.2.11). A difference the docs do not settle has no row.
 */

export type EmbedWayId = 'page' | 'link'

/** One place in "what loads from where": where it lives, what it is, how it gets there. */
export interface EmbedLoad {
  /** "Your page", "Your CDN", "Your storage". */
  where: string
  what: string
  /** `what` is a package name (shown as code). */
  pkg?: boolean
  detail: string
  /** The place the reader most needs to see (way 1: the CDN with the wasm). */
  hot?: boolean
}

export interface EmbedWay {
  id: EmbedWayId
  /** "In your page", "By link". */
  name: string
  pkg: string
  /** One sentence: what it is. */
  what: string
  install: string
  snippet: { file: string; code: string }
  /** What loads from where, three places, left to right; `loadsClaim` is the line under them. */
  loads: [EmbedLoad, EmbedLoad, EmbedLoad]
  loadsClaim: 'D50' | 'D51'
  /** "Choose this when …", at most three. */
  when: string[]
  /** Where the card leads: on /embed (an anchor) or /url. */
  go: { to: string; label: string }
  guide: { to: string; label: string }
}

export const EMBED_WAYS: EmbedWay[] = [
  {
    id: 'page',
    name: 'In your page',
    pkg: '@kition/sdk/embed',
    // README ("Mount a kit's editor in an element of your page. It runs from its own origin in a sandboxed frame; files stay in your storage, people come from your identity system").
    what: 'Mount a kit’s editor on an element of your page. It runs sandboxed from its own origin and reads and saves through your storage, for the people in your identity system.',
    install: 'npm i @kition/sdk',
    snippet: { file: 'embed.ts · after the kition-sdk README', code: EMBED_MIN },
    loads: [
      { where: 'Your page', what: '@kition/sdk/embed', pkg: true, detail: `from npm, about ${EMBED_MODULE_KB} KB` },
      { where: 'Your CDN', what: 'The kit package', detail: `the editor and its WebAssembly engine, static files: a download of about ${LIVE_KITS.note.sizeMb} MB on first open, then cached`, hot: true },
      { where: 'Your storage', what: 'The file’s bytes', detail: 'read and written through your callbacks' },
    ],
    loadsClaim: 'D50',
    when: [
      // packages/embed/README.md ("Framework-free").
      'Your page can run a JavaScript module, with any framework or none.',
      // docs/sdk/embed.md (editor.agentPort).
      'Your agent works in the document someone has open.',
      // docs/platform/reference/embed.md (events, check, draft).
      'You want the editor’s events, checks and draft review in your own UI.',
    ],
    go: { to: '#in-your-page', label: 'Embed in your page' },
    guide: { to: '/docs/quick-start', label: 'Quick start' },
  },
  {
    id: 'link',
    name: 'By link',
    pkg: '@kition/sdk/embed/server',
    // docs/sdk/url.md (intro): "your server mints a URL, your page frames it, and the embed server … reads and writes the document through HTTP callbacks to your server".
    what: 'Run the embed server; your server signs a link for one person and one file, and your page frames it. The file is read and saved through signed callbacks to your storage.',
    install: 'npm i @kition/sdk',
    snippet: { file: 'server.ts + page.html · condensed from docs/sdk/url.md', code: URL_MIN },
    // docs/sdk/url.md (the iframe; startEmbedServer, kitsUrl; HEAD, GET, PUT /files/{file}), claim D51.
    loads: [
      { where: 'Your page', what: 'One iframe', detail: 'no module, no editor code' },
      { where: 'Your server', what: '@kition/sdk/embed/server', pkg: true, detail: 'the editor page and its sessions; the kit package from your CDN' },
      { where: 'Your storage', what: 'Signed callbacks', detail: 'HEAD, GET and PUT to your server' },
    ],
    loadsClaim: 'D51',
    when: [
      // docs/platform/url-embedding.md ("An integrator that cannot run @kition/sdk/embed in its own page (a CMS, a low-code tool, a mail client's web view)").
      'Your page cannot run a module: a CMS, a low-code tool, a mail client’s web view.',
      // docs/sdk/url.md ("Single-user").
      'One person edits a file at a time.',
      'You would rather keep the integration on your server: sign a link, answer file callbacks.',
    ],
    go: { to: '/url', label: 'Embed by link' },
    guide: { to: '/docs/url', label: 'Read the guide' },
  },
]

export interface EmbedCompareRow {
  row: string
  page: string
  link: string
  /** Where kition-sdk says so (sdk-v0.2.11). */
  source: string
}

export const EMBED_COMPARE: EmbedCompareRow[] = [
  {
    row: 'What you add to your page',
    page: '@kition/sdk/embed and one KitionEmbed.mount(element, …) call',
    link: 'One <iframe src=…>; no module, no JavaScript integration',
    source: 'README; docs/sdk/embed.md; docs/sdk/url.md (top: the iframe; "for integrators that cannot run @kition/sdk/embed in their own page")',
  },
  {
    row: 'What you run',
    page: 'The kit package (static files: the editor and its WebAssembly engine) on your CDN, an origin apart from your page',
    link: 'The embed server (Node 20.6 or later), and the kit packages on your CDN; your server signs the links and answers the callbacks',
    source: 'docs/sdk/embed.md (Kit packages); docs/platform/reference/embed.md §3; docs/sdk/url.md §1–3; docs/platform/url-embedding.md D-U5',
  },
  {
    row: 'Where the editor runs',
    page: 'In a sandboxed frame from the kit’s origin, inside your page',
    link: 'On the embed server’s page, which your page frames; the kit loads from another origin',
    source: 'README ("runs from its own origin in a sandboxed frame"); docs/platform/url-embedding.md D-U5',
  },
  {
    row: 'Files',
    page: 'Your StorageProvider in the page: read, stamp, write (versioned), create',
    link: 'HMAC-signed HTTP callbacks to your server: HEAD, GET and PUT /files/{file} with If-Match. The embed server keeps no document and creates no files',
    source: 'docs/sdk/embed.md (Storage); docs/sdk/url.md §3 and Security notes; docs/platform/url-embedding.md Scope (the session refuses create)',
  },
  {
    row: 'Comments',
    page: 'In every kit but Design and Music. storage.documentData keeps the threads a .md, .html, .dxf or .svg file cannot hold; your page hears comments and commentChanged',
    link: 'In every kit but Design and Music. GET and PUT /files/{file}/data keep the threads; without them, comments on a .md, .html, .dxf or .svg file last only the session',
    source: 'docs/sdk/embed.md (Document data); docs/sdk/comments.md (L0); docs/sdk/url.md §3 (the /data callbacks)',
  },
  {
    row: 'Templates',
    page: 'Your own templates in File ▸ New…, or a new document opened from one: templates and template',
    link: 'No: a link opens a file your storage already has',
    source: 'packages/embed/src/types.ts (EmbedOptions.templates, template; KitEmbed 1.11, EM35); docs/platform/url-embedding.md Scope (the session refuses create)',
  },
  {
    row: 'People and permissions',
    page: 'Your IdentityProvider: edit, comment or view per person and file',
    link: 'Signed into the link: the person, edit, comment or view, and download, export, share and a watermark',
    source: 'docs/sdk/embed.md (Identity and permissions); docs/sdk/url.md §2 (perms table)',
  },
  {
    row: 'Co-editing',
    page: 'No: single-user; real-time co-editing is part of Kition One',
    link: 'No: single-user, one editor per link',
    source: 'docs/sdk/collab.md (the SDK is single-user; co-editing is part of Kition One); docs/sdk/url.md ("Single-user"); docs/platform/url-embedding.md D-U6',
  },
  {
    row: 'Your agent in the open document',
    page: 'editor.agentPort(): its edits go to a draft the person compares and merges or discards in your page',
    link: 'Not in the framed page: it offers no agent port and no draft review',
    source: 'docs/sdk/embed.md (agent port; drafts, KitEmbed 1.3); packages/embed-server/src/page.ts (mounts with storage, identity, permissions and display only)',
  },
  {
    // Kition Viewer (developer.kition.ai/viewer).
    row: 'Read-only preview',
    page: "permissions: { mode: 'view' } and ui: { toolbar: 'none' }: Kition Viewer, where your agent only reads",
    link: 'A link with neither edit nor comment opens view only; the embed server refuses its writes',
    source: 'docs/platform/sets/embed.md EM9 (view), EM10 (toolbar none), EM18 (writes refused with read-only); docs/sdk/url.md §2 (perms: neither, "View only; the embed server refuses its writes (403)")',
  },
  {
    row: 'Events and API',
    page: 'The full editor API: saved, changed, conflict, draft, comments and other events; save(), check(), the object model',
    link: 'Two messages to your page: ready, and saved with the new version',
    source: 'docs/platform/reference/embed.md (Editor, Events); docs/sdk/url.md §4',
  },
  {
    row: 'Best for',
    page: 'Apps that can run a module and want agents or their own controls around the editor',
    link: 'Pages that cannot run a module, where one person edits one file',
    source: 'docs/platform/url-embedding.md (What it is); docs/sdk/url.md',
  },
]
