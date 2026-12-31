#!/usr/bin/env node
/**
 * Writes developer.kition.ai's SDK docs (content/generated/sdk-docs/<page>.md and index.json) from
 * kition-sdk's developer guides (`docs/sdk/*.md`) at the Kition SDK release tag: the public
 * repository github.com/KitionAI/kition-sdk at `sdk-v<version>`, where `<version>` is
 * KITION_SDK_VERSION, else the latest published @kition/cli (the release it was published from); or
 * at the commit DOCS_LATEST pins, which also gives the docs groups (DOC_GROUPS: `docs/architecture/`,
 * `docs/standards/`, `docs/platform/`, each read whole). A commit with Kition Base as its submodule
 * `base/` has most of these pages there: they are read from github.com/KitionPkg/kition-base at the
 * commit it names, and the paths of both are one tree to this sync.
 *
 *   node tools/sync-sdk-docs.mjs            # write
 *   node tools/sync-sdk-docs.mjs --check    # exit 1 if the group differs (nothing written)
 *
 * What it does to each guide:
 * - drops its front matter header and the `# ` title (the page renders its own H1), and the passages
 *   listed in PAGES (notes for the SDK's maintainers);
 * - rewrites links: a synced page (`embed.md#drafts`, `../platform/sets/model.md#schema`) becomes
 *   its address (`/docs/embed#drafts`, `/docs/platform/sets/model#schema`), the README `/docs`;
 *   every other file (`../../examples/…`, a schema) points at GitHub, at the same tag or commit;
 * - records each `##` to `####` heading with a stable id (ANCHORS fixes the ones pages link to).
 *
 * The quick start is written for the site (content/pages/dev/sdk-quick-start.md); it is copied into
 * the group as `quick-start.md` so the docs pages read every page from one folder.
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import { join, posix } from 'node:path'
import { BASE_REPOSITORY, ROOT, SCOPE, SDK_REPOSITORY, isMain, latestVersion, runSync, sdkAt, sdkAtCommit, sdkTag, sha256, sinceTag } from './lib/sync.mjs'

/**
 * The docs version /docs shows (owner 2026-12-17: the docs ahead of the release are the default): the
 * guides and the groups (DOC_GROUPS) at a kition-sdk commit after the release, labelled with the next
 * version. The sync fails unless the commit
 * descends from the release's tag and the version is newer than the release; once that version is
 * released, set the pin to null and the release's tag is /docs again. The released version's guides
 * stay at /docs/<released>/<slug> (content/generated/sdk-docs-versions).
 *
 * With the released version itself (its number, a later commit) the pin is a later text of that
 * release's own docs: /docs keeps the release's number and there is no second version (in the group's
 * index.json `source` names the release the docs describe, and `text` the commit they were read at). The sync then
 * fails unless the commit changed nothing of the release but what describes or tests it (DOCS_ONLY).
 */
export const DOCS_LATEST = { version: '0.2.2026123007', commit: '2b0ed6e6d6c2d486bab3ec2fa17c76e8e207a076' }

/** What a commit may have changed since a release and still describe that release: its docs, its cases and its tools' tests. */
export const DOCS_ONLY = [/^docs\//, /^cases\//, /^features\.yaml$/, /^tools\/[^/]+\.test\.mjs$/]

/**
 * How `/docs` stands to the release: `released`, the release's tag (no pin); `ahead`, the docs of a
 * version after it; `same`, a later text of the release's own docs, for which `changed` lists the
 * files that differ from the tag. Fails on a pin that is none of them.
 */
export function pinKind(pin, released, changed = []) {
  if (!pin) return 'released'
  if (newer(pin.version, released)) return 'ahead'
  if (pin.version !== released) throw new Error(`DOCS_LATEST ${pin.version} is older than the released ${released}: set DOCS_LATEST to null`)
  const more = changed.filter((file) => !DOCS_ONLY.some((re) => re.test(file)))
  if (more.length) throw new Error(`DOCS_LATEST ${pin.commit} is not only the docs of ${released}; it also changes:\n${more.join('\n')}`)
  return 'same'
}

/** The Chinese translations of the guides (written in this repository; see docs/i18n.md). */
export const ZH_DIR = 'content/docs-zh'
export const ZH_LOCALE = 'zh-CN'
export const ZH_GROUP = 'content/generated/sdk-docs-zh'
export const VERSIONS_GROUP = 'content/generated/sdk-docs-versions'

/** Where the docs' images are on the site; the sync writes them into the group's `images/`. */
export const IMAGES_HREF = '/docs/images/'

/** An SVG's width and height (its `width`/`height` attributes, else its viewBox). */
export function svgSize(svg) {
  const tag = svg.match(/<svg\b[^>]*>/)?.[0] ?? ''
  const attr = (name) => Number(tag.match(new RegExp(`\\s${name}="([0-9.]+)"`))?.[1])
  let width = attr('width')
  let height = attr('height')
  if (!(width > 0 && height > 0)) {
    const box = tag.match(/viewBox="[0-9.-]+[ ,]+[0-9.-]+[ ,]+([0-9.]+)[ ,]+([0-9.]+)"/)
    width = Number(box?.[1])
    height = Number(box?.[2])
  }
  if (!(width > 0 && height > 0)) throw new Error('an SVG without width and height or a viewBox')
  return { width: Math.round(width), height: Math.round(height) }
}

const TOOL = 'tools/sync-sdk-docs.mjs'
/** The kition-sdk folders the sync reads: the guides and the groups (DOC_GROUPS). */
const DOCS_PATHS = ['docs/sdk/', 'docs/architecture/', 'docs/standards/', 'docs/platform/']
export const GROUP = 'content/generated/sdk-docs'
export const QUICK_START = 'content/pages/dev/sdk-quick-start.md'

/** The kition-sdk files on GitHub at a tag (`blob` for a file, `tree` for a folder); `repository`: another's, such as kition-base's. */
export const githubAt = (tag, kind = 'blob', repository = SDK_REPOSITORY) => `${repository}/${kind}/${tag}`

/** A file or folder of kition-sdk or kition-base at main, as the pages of one link to the other's: its path in `[1]`. */
const EITHER_AT_MAIN = /^https:\/\/github\.com\/(?:KitionAI\/kition-sdk|KitionPkg\/kition-base)\/(?:blob|tree)\/main\/([^#]+)(?:#(.*))?$/

/**
 * The docs, in reading order. `source` is the file under kition-sdk `docs/sdk/` (none: written
 * for the site). `cut`: passages removed, each an exact string or `{ from, to }` (from the exact
 * text `from` up to, not including, the exact text `to`, which must follow it); `swap`: exact
 * [from, to] rewrites. A cut or swap that no longer matches fails the sync, so a changed guide is
 * reviewed.
 */
export const PAGES = [
  {
    slug: 'overview',
    source: 'README.md',
    title: 'Kition SDK developer docs',
    nav: 'Overview',
    description:
      'The Kition SDK puts real editors for docx, xlsx, pptx, PDF, PSD and more in your product: embed them, script them, run them headless, or hand them to an AI agent.',
    cut: [
      'The two examples do exactly this, and one end-to-end test runs them together:\n\n```sh\npnpm example:embed                                   # the page (examples/embed-app)\nEMBED_WORKSPACE=<folder> node examples/embed-app/serve.mjs   # the page keeping files in <folder>\npnpm example:agent <folder>                          # the agent (examples/agent-mcp)\npnpm test:sdk:exit                                   # both, end to end\n```\n\n',
    ],
  },
  {
    slug: 'architecture',
    source: 'architecture.md',
    title: 'Architecture: how an integration fits together, and why',
    nav: 'Architecture',
    description:
      'The pieces of a Kition SDK integration (the embed, the kit editor in an iframe, the Kit UI protocol, your providers, the kition command line and the kits’ executables), how they talk when a document is opened, edited and saved, and why each is built so.',
  },
  {
    slug: 'one-way',
    source: 'one-way.md',
    title: 'One way for each thing: the ideas behind Kition’s architecture',
    nav: 'The ideas behind it',
    description:
      'Why 16 editors share one engine for browser and server, one set of commands, one kind of change, one name for each concept and one list of errors: for each idea what goes wrong without it, what it costs, and what keeps it true.',
  },
  // Kition's three layers, one page each.
  {
    slug: 'agents-why',
    source: 'agents-why.md',
    title: 'Why agents work well with Kition: the principles',
    nav: 'Why agents work well',
    description:
      'Why an AI agent creates, edits and checks documents through Kition’s kits more reliably than by clicking through an editor or rewriting a file’s bytes: each principle with the problem it solves, what Kition does instead, the mechanism behind it and a real example.',
  },
  {
    slug: 'khp',
    source: 'khp.md',
    title: 'KHP: how an agent talks to a kit',
    nav: 'KHP',
    description:
      'The Kit Harness Protocol, the top of Kition’s three layers: the open protocol by which an AI agent uses a kit, what it promises the agent and the person who started it, how Kition implements it, and why it is built so.',
  },
  {
    slug: 'kca',
    source: 'kca.md',
    title: 'KCA: what an agent can read and change',
    nav: 'KCA',
    description:
      'The Kit Control API, the middle of Kition’s three layers: each kit’s commands, object types and fields, the one vocabulary for their values across the 16 kits, the checks that keep its names stable, and why each rule is what it is.',
  },
  {
    slug: 'kdm',
    source: 'kdm.md',
    title: 'KDM: how a document is stored',
    nav: 'KDM',
    description:
      'The Kit Data Model, the bottom of Kition’s three layers: a document as objects, every change a transaction with an author, undo and drafts on those changes, what goes into the person’s file and what the host keeps beside it, and why.',
  },
  {
    slug: 'quick-start',
    title: 'Quick start: a real editor in your page',
    nav: 'Quick start',
    description:
      'Install @kition/sdk, put the kit package (static files: the editor and its WebAssembly engine) on your own CDN, mount the editor on an element and save through your own storage: a working document editor in four steps.',
  },
  // The two ways to embed, side by side and named as a pair: in your page, by link.
  {
    slug: 'embed',
    source: 'embed.md',
    title: 'Embed in your page: kit editors with @kition/sdk/embed',
    nav: 'Embed: in your page',
    description:
      'Mount a kit’s editor with KitionEmbed.mount over your storage and your users (the editor and its WebAssembly engine load from your CDN), check the document, and review an agent’s draft or let your agent work in the open editor.',
    swap: [
      [
        "  kit: { id: 'kit.note', url: 'https://kits.example.com/note-ui/' }, // the kit package you host",
        "  kit: {\n    id: 'kit.note',\n    // static files on your CDN: the editor and its WebAssembly engine\n    url: 'https://cdn.example.com/kition/note-ui/',\n  },",
      ],
    ],
  },
  {
    slug: 'url',
    source: 'url.md',
    title: 'Embed by link: a kit editor in a signed iframe (@kition/sdk/embed/server)',
    nav: 'Embed: by link',
    description:
      'Run @kition/sdk/embed/server, mint a signed iframe URL on your server for one person and one file, and answer the HMAC-signed callbacks that read and save the file in your storage. Single-user, free, no key.',
    swap: [
      [
        "  kitsUrl: 'https://kits.example.com/',  // kit packages, on another origin (or kitsDir + kitsPort)",
        "  kitsUrl: 'https://cdn.example.com/kition/',  // kit packages: static files on your CDN (or kitsDir + kitsPort)",
      ],
    ],
  },
  // The read-only form of the embed: one viewer for many kinds of file (the /viewer page).
  {
    slug: 'viewer',
    source: 'viewer.md',
    title: 'Viewer: preview files read-only, and ask your assistant about them',
    nav: 'Viewer',
    description:
      'Open an attachment read-only with no toolbar: the file name picks the kit, your storage only reads, and your assistant answers questions about the open document without being able to change it.',
  },
  // What an embedded editor keeps with your product: comment threads, and the document's data beside its file.
  {
    slug: 'comments',
    source: 'comments.md',
    title: 'Comments: threads in the document, people from your product',
    nav: 'Comments',
    description:
      "Comment threads in every kit wired to your product's people at three levels, with permissions, anchors, stored data, commands, errors and a reference.",
  },
  {
    slug: 'document-data',
    source: 'document-data.md',
    title: 'Document data: what a document keeps beside its file',
    nav: 'Document data',
    description:
      'What a document keeps beside its file: the file id you give, its parts (KDM state, comments), one commit per version, unreadable data, workspaces.',
  },
  {
    slug: 'script',
    source: 'script.md',
    title: 'Script documents with the object model',
    nav: 'Script',
    description:
      'Read and edit a document as typed objects with @kition/sdk/script: the same script runs in a page, in Node or against a headless kit.',
  },
  {
    slug: 'headless',
    source: 'headless.md',
    title: 'Headless kits: no page, no window',
    nav: 'Headless',
    description:
      'Run a kit’s native engine with no window to open, edit, render and save files on servers, in batch jobs and in tests, from code or from an agent. Free, no key.',
  },
  // The command line that installs and runs the kits (the /cli page), and the host it runs for
  // programs in any language (kition serve).
  {
    slug: 'cli',
    source: 'cli.md',
    title: 'The kition command line: kits on demand',
    nav: 'kition CLI',
    description:
      'kition installs kits from the kit index into a local store and runs them on a workspace folder, as Docker pulls and runs images: kit install, upgrade, add and pack, agent add, mcp, serve, gateway and doctor. Free, no key.',
  },
  {
    slug: 'hosts',
    source: 'hosts.md',
    title: 'Hosts in any language: kition serve',
    nav: 'Hosts (kition serve)',
    description:
      'Start kition serve on a workspace folder and open, edit, check and save files in any kit by sending JSON lines on its standard input, from Python, Node, Go or any language.',
  },
  {
    slug: 'agent',
    source: 'agent.md',
    title: 'Agents: kit tools over MCP',
    nav: 'Agents (MCP)',
    description:
      'kition mcp (npm install -g @kition/cli) gives Claude, Cursor or any MCP client each kit’s tools on a workspace: inspect, run, query, batch and check, with drafts a person reviews and merges.',
    cut: [
      // Notes for kit authors (receipts, replacements, premises, guards). They are in the
      // call-context guide, which the kept paragraph "Kit authors should follow the call-context
      // guide …" links.
      { from: 'Receipts and `others` expose public model changes.', to: 'Kit authors should follow the' },
    ],
  },
  // What a failed call says, for every way in: an agent's call, kition serve, the embed, the host's services.
  {
    slug: 'errors',
    source: 'errors.md',
    title: 'Errors: one list of codes for every kit',
    nav: 'Errors',
    description:
      'Every error code of the Kition SDK with what to do next: the nineteen codes of an agent’s call, the reasons of kition serve, the codes an embedded editor rejects with and the ones your services answer, and why all 16 kits share one list.',
  },
  {
    slug: 'collab',
    source: 'collab.md',
    title: 'Co-editing: part of Kition One',
    nav: 'Co-editing',
    description:
      'The Kition SDK is single-user; co-editing is provided by Kition One. The sync protocol kition-sync/1 and its client and types stay open for hosts that build co-editing themselves.',
  },
  {
    slug: 'distribution',
    source: 'distribution.md',
    title: 'Distribution: the SDK release and the kit packages',
    nav: 'Distribution',
    description:
      'What a Kition SDK release holds: kition on npm (@kition/cli), the TypeScript libraries in @kition/sdk, every kit as @kition/<kit> and @kition/<kit>-<platform>, and the kit index @kition/kits; how to verify and install them.',
    cut: [
      // The npm package `kition`, a short name of @kition/cli, is not on npm: until it is, nobody can
      // install it, and the workflow that publishes it is the maintainers'.
      { from: 'The npm package `kition` (`install/npm`) is the short name of `@kition/cli`', to: 'Without Node.js, `install.sh` and `install.ps1` install the same `kition`' },
      { from: '`.github/workflows/npm-name.yml`, run with a released version', to: '`.github/workflows/npm-deprecate.yml`, run by hand' },
      // The maintainers' own release procedure (workflow inputs, npm token secrets, the rehearsal
      // on another npm scope): nothing a reader of the site runs, and that scope is not for
      // installing from.
      { from: 'The release is rehearsed on such a scope by', to: 'The files are those of the kit' },
      { from: '## Releasing and rehearsing\n', to: '## When a release stops half-way' },
    ],
    swap: [
      // The two links into the section cut above.
      [', which also rehearses the release on another npm scope\n([below](#releasing-and-rehearsing)).', '.'],
      ['the release publishes it with them, after `@kition/cli` ([below](#releasing-and-rehearsing)).', 'the release publishes it with them, after `@kition/cli`.'],
    ],
  },
]

/**
 * Fixed ids for headings the way-in pages link to (`/docs/<page>#<id>`), or whose slug cannot be used;
 * others are slugged. Keys are
 * the heading as the page shows it (headingText); a key no heading has fails the sync. A guide's
 * link to such a heading by its GitHub slug (`embed.md#two-modes-an-editor-…`) is pointed at the id.
 */
export const ANCHORS = {
  embed: {
    "The agent's draft, reviewed in your page": 'drafts',
    'Your agent in the open editor (editor.agentPort)': 'agent-port',
    'Two modes: an editor, or a read-only viewer with your assistant': 'two-modes',
  },
  agent: { Drafts: 'drafts', 'Open embed (agentPort)': 'agent-port' },
  // Its slug would name a private repository (the private-strings test).
  'platform/kits/implementations': { 'Licence issuing (Kition Console)': 'licence-issuing' },
}

/**
 * The groups of kition-sdk's layered documentation the site shows beside the guides, each read whole
 * from its folder (`docs/<id>/`, every `*.md`, subfolders included) at the latest docs version's
 * commit, so a page added there appears after a re-sync with no change here. `root`: the address of
 * the group's `README.md`/`index.md` (`/docs/<root>`). The architecture map is
 * /docs/architecture/map: /docs/architecture is the guide architecture.md. A group the commit does
 * not have yet has no pages.
 */
/**
 * kition-sdk files that are not synced as a page of their own, by the page that stands for them on the
 * site: its docs folder's entry page is the site's /docs (the overview). A link to one goes there.
 */
export const DOC_ALIASES = { 'docs/README.md': 'overview' }

export const DOC_GROUPS = [
  { id: 'architecture', root: 'architecture/map' },
  { id: 'standards', root: 'standards' },
  { id: 'platform', root: 'platform' },
]

/**
 * The group pages that have no front matter (generated pages), with the description the site gives
 * them. Any other page without one fails the sync.
 */
export const HEADERLESS = {
  'platform/shared-types.md': 'Every shared type a Kition document stores, with its members, in the description language of KitModel: generated from kition-sdk schemas/shared-types.json.',
}

/**
 * A page's front matter: the flat `key: value` lines between two `---` lines at its top (`layer`,
 * `summary`, `read-when`, `rules`, `checked-by`, `deeper`), and the page without it. `meta` is null
 * when the page has none.
 */
export function frontMatter(raw) {
  const text = raw.replace(/\r\n/g, '\n')
  const m = /^---\n([\s\S]*?)\n---\n/.exec(text)
  if (!m) return { meta: null, body: text }
  const meta = {}
  for (const line of m[1].split('\n')) {
    if (!line.trim()) continue
    const kv = /^([A-Za-z][\w-]*):\s*(.*)$/.exec(line)
    if (!kv) throw new Error(`front matter: a line that is not "key: value": ${line}`)
    meta[kv[1]] = kv[2].trim()
  }
  return { meta, body: text.slice(m[0].length).replace(/^\n+/, '') }
}

/** A group page's address under /docs (`platform`, `platform/sets/model`): lower case, no `.md`; a README or index is its folder. */
export function groupSlug(group, rel) {
  const g = DOC_GROUPS.find((x) => x.id === group)
  if (!g) throw new Error(`no docs group ${group}`)
  const parts = rel.replace(/\.md$/i, '').toLowerCase().split('/')
  if (/^(readme|index)$/.test(parts.at(-1))) parts.pop()
  const slug = parts.length ? `${group}/${parts.join('/')}` : g.root
  if (!/^[a-z0-9][a-z0-9._-]*(\/[a-z0-9][a-z0-9._-]*)*$/.test(slug)) throw new Error(`docs/${group}/${rel}: not a usable address (${slug})`)
  return slug
}

const isIndex = (rel) => /^(readme|index)\.md$/i.test(rel)

/**
 * The reading order of a group's pages (paths relative to its folder): its index page, then the pages
 * in the order the index links them, then the rest alphabetically.
 */
export function orderGroup(rels, indexBody) {
  const top = rels.find(isIndex)
  const rest = new Set(rels.filter((r) => r !== top))
  const out = top ? [top] : []
  for (const part of (indexBody ?? '').split(/(```[\s\S]*?```)/g)) {
    if (part.startsWith('```')) continue
    for (const [, href] of part.matchAll(/\]\(([^)\s#]+)(?:#[^)\s]*)?\)/g)) {
      if (/^[a-z]+:/i.test(href)) continue
      const rel = posix.normalize(href)
      if (rest.delete(rel)) out.push(rel)
    }
  }
  return [...out, ...[...rest].sort()]
}

/** GitHub's heading slug: lower case, punctuation dropped, spaces to hyphens. */
export function githubSlug(text) {
  return text.toLowerCase().replace(/[^\p{L}\p{N}\s_-]/gu, '').replace(/\s/g, '-')
}

export function slugify(text) {
  return text
    .toLowerCase()
    .replace(/[`’'"()]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

/** The id a page gives a fragment a guide wrote (`#open-embed-agentport` → `#agent-port`). */
function anchorId(slug, hash) {
  for (const [text, id] of Object.entries(ANCHORS[slug] ?? {})) {
    if (hash === githubSlug(text) || hash === slugify(text)) return id
  }
  return hash
}

/**
 * The id on page `slug` for a fragment a page wrote: the id itself, a fixed one (ANCHORS), or the
 * heading whose GitHub slug it is (`#51-where-…` → `5-1-where-…`). Unknown fragments stay as they
 * are, for deadLinks to report.
 */
function resolveAnchor(slug, headings, hash) {
  if (headings?.some((h) => h.id === hash)) return hash
  const fixed = anchorId(slug, hash)
  if (fixed !== hash) return fixed
  return headings?.find((h) => githubSlug(h.text) === hash)?.id ?? hash
}

/** Heading text as the page shows it: inline code and emphasis markers dropped. */
export function headingText(md) {
  return md.replace(/`([^`]*)`/g, '$1').replace(/\*\*([^*]+)\*\*/g, '$1').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').trim()
}

/**
 * The site's one kit-package address (content/kits/dev-snippets.ts KIT_CDN; a test keeps them
 * equal): on the site a kit's URL is the reader's CDN and says what is there.
 */
export const KIT_CDN = 'https://cdn.example.com/kition/'

const BY_SOURCE = Object.fromEntries(PAGES.filter((p) => p.source).map((p) => [p.source, p.slug]))

/** A link labelled with a guide's file name (`[embed.md](embed.md)`) reads as the guide's name. */
export function linkLabel(label) {
  const slug = BY_SOURCE[label]
  return slug ? PAGES.find((p) => p.slug === slug).nav : label
}

/** A docs page's address: the overview is /docs, every other page /docs/<slug>. */
export const docHref = (slug) => (slug === 'overview' ? '/docs' : `/docs/${slug}`)

/** The guides as a site map (kition-sdk path → page), for a link resolved with no version at hand. */
const GUIDE_SITE = new Map(PAGES.filter((p) => p.source).map((p) => [`docs/sdk/${p.source}`, { slug: p.slug }]))

/** The kition-sdk file a page comes from (the site's own quick start: as if beside the guides). */
const guideFile = (slug) => `docs/sdk/${PAGES.find((p) => p.slug === slug)?.source ?? `${slug}.md`}`

/**
 * Resolves one Markdown link target of a page. `ctx`: `file`, the page's kition-sdk path; `site`, the
 * synced pages of the version (kition-sdk path → { slug, headings }); `images`, a Map that collects the
 * figures it links (site name → kition-sdk path). A synced page becomes its site address (anchor
 * included), an SVG under docs/ its address under /docs/images/, anything else the file on GitHub at
 * `tag`, or, on a page of kition-base's (`base`, its commit), there. With `split`, a commit whose pages
 * are in both repositories, a link by address to a page of either is that page here too. Answers { href, target } (`target`: the synced page, if any).
 */
function resolveLink(href, self, tag, ctx) {
  const [, other, fragment = ''] = (ctx.split && EITHER_AT_MAIN.exec(href)) || []
  const there = other && ctx.site.get(other)
  if (there) return { href: `${docHref(there.slug)}${fragment ? `#${resolveAnchor(there.slug, there.headings, fragment)}` : ''}`, target: other }
  if (/^(https?:|mailto:)/.test(href)) return { href }
  const at = href.indexOf('#')
  const path = at < 0 ? href : href.slice(0, at)
  const hash = at < 0 ? '' : href.slice(at + 1)
  if (!path) return { href: self ? `#${resolveAnchor(self, ctx.site.get(ctx.file)?.headings, hash)}` : href }
  const file = posix.normalize(posix.join(posix.dirname(ctx.file), path)).replace(/\/$/, '')
  if (file.startsWith('..')) return { href }
  const page = ctx.site.get(file)
  if (page) return { href: `${docHref(page.slug)}${hash ? `#${resolveAnchor(page.slug, page.headings, hash)}` : ''}`, target: file }
  if (file.startsWith('docs/') && /\.(svg|png|jpe?g|gif|webp)$/i.test(file)) {
    if (!/\.svg$/i.test(file)) throw new Error(`${self}: only SVG images are synced: ${file}`)
    const name = file.startsWith('docs/sdk/images/') ? file.slice('docs/sdk/images/'.length) : file.slice('docs/'.length)
    ctx.images?.set(name, file)
    return { href: `${IMAGES_HREF}${name}` }
  }
  const isDir = !/\.[a-z0-9]+$/i.test(file)
  const github = ctx.base ? githubAt(ctx.base, isDir ? 'tree' : 'blob', BASE_REPOSITORY) : githubAt(tag, isDir ? 'tree' : 'blob')
  return { href: `${github}/${file}${hash ? `#${hash}` : ''}` }
}

/** Rewrites one Markdown link target; `self` is the slug of the page it is on, `tag` the ref GitHub links name. */
export function rewriteLink(href, self, tag, ctx = { file: guideFile(self), site: GUIDE_SITE }) {
  return resolveLink(href, self, tag, ctx).href
}

/** Rewrites every link of a page's Markdown outside fenced code (a guide's file name as label becomes its name). */
function rewriteLinks(md, self, tag, ctx) {
  return md
    .split(/(```[\s\S]*?```)/g)
    .map((part) =>
      part.startsWith('```')
        ? part
        : part.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, label, href) => {
            const { href: to, target } = resolveLink(href, self, tag, ctx)
            return `[${target && target === `docs/sdk/${label}` ? linkLabel(label) : label}](${to})`
          }),
    )
    .join('')
}

/** A page's Markdown before its links are rewritten: front matter, title, cuts and swaps applied; and its headings. */
function prepare(page, raw, tag) {
  let md = frontMatter(raw).body
  for (const cut of page.cut ?? []) {
    if (typeof cut === 'string') {
      if (!md.includes(cut)) throw new Error(`${page.slug}: cut no longer matches:\n${cut.slice(0, 120)}`)
      md = md.replace(cut, '')
      continue
    }
    const start = md.indexOf(cut.from)
    const end = start < 0 ? -1 : md.indexOf(cut.to, start + cut.from.length)
    if (start < 0 || end < 0) throw new Error(`${page.slug}: cut no longer matches:\n${cut.from.slice(0, 120)} … ${cut.to.slice(0, 60)}`)
    md = md.slice(0, start) + md.slice(end)
  }
  for (const [from, to] of page.swap ?? []) {
    if (!md.includes(from)) throw new Error(`${page.slug}: swap no longer matches:\n${from.slice(0, 120)}`)
    md = md.replace(from, to)
  }
  // The published guides predate the corrected install examples and single-user wording.
  // Scope these corrections to that tag so a subsequent release uses its own examples.
  if (tag === 'sdk-v0.2.1') {
    const version = tag.slice('sdk-v'.length)
    if (page.slug === 'overview') md = md.replace('on a headless kit, or on a co-edited room.', 'or on a headless kit.')
    if (page.slug === 'cli') {
      md = md
        .replace('Kits Service, the same programs as `kition-kits-mcp` and `kition-kits serve` with the same flags,\nrunning the kits in the store.', 'Kits Service. They run the kits in the store.')
        .replace(' `kition-kits-mcp` still needs `--workspace`.', '')
        .replace('sh -s -- 0.1.0', `sh -s -- ${version}`)
        .replace('cli-0.1.0.tgz', `cli-${version}.tgz`)
        .replace('v=0.1.0 p=', `v=${version} p=`)
        .replace('"schemaVersion": 2,', '"schemaVersion": 1,')
    }
    if (page.slug === 'distribution') {
      md = md
        .replace(
          'mkdir -p public/kits && tar -xzf kits/kition-note-<v>.tgz -C public/kits   # → public/kits/note-ui/',
          'archive=$(npm pack @kition/note --silent)\nmkdir -p public/kits\ntar -xzf "$archive" -C public/kits --strip-components=1 package/note-ui   # → public/kits/note-ui/',
        )
        .replace('v=0.1.0 p=', `v=${version} p=`)
        .replace('npm install ./npm/kition-sdk-<v>.tgz', 'npm install "./npm/kition-sdk-$v.tgz"')
        .replace('bin/<platform>/kition-kits-mcp --workspace <folder>', 'mkdir -p workspace\n"bin/$p/kition-kits-mcp" --workspace "$PWD/workspace"')
        .replace('bin/<platform>/kition-kits serve', '"bin/$p/kition-kits" serve')
        .replace('Using it:', 'Using the standalone executables in the downloaded bundle. For a regular CLI installation use `kition mcp` or `kition serve`.')
    }
  }
  // Every other kit address in the guide's examples is the reader's CDN too (KIT_CDN).
  md = md.replaceAll('https://kits.example.com/', KIT_CDN)
  md = md.replace(/^# .*\n+/, '')
  const headings = []
  const used = new Set()
  for (const part of md.split(/(```[\s\S]*?```)/g)) {
    if (part.startsWith('```')) continue
    // `##` to `####`: the pages link `####` headings too (the sidebar and the search take `##` and `###`).
    for (const m of part.matchAll(/^(#{2,4}) (.+)$/gm)) {
      const text = headingText(m[2])
      let id = ANCHORS[page.slug]?.[text] ?? slugify(text)
      while (used.has(id)) id += '-2'
      used.add(id)
      headings.push({ depth: m[1].length, text, id })
    }
  }
  for (const text of Object.keys(ANCHORS[page.slug] ?? {})) {
    if ((page.source || page.group) && !headings.some((h) => h.text === text)) throw new Error(`${page.slug}: ANCHORS heading no longer matches:\n${text}`)
  }
  return { md, headings }
}

/**
 * Applies a page's front matter removal, cuts, swaps and link rewrites; returns the body and its
 * headings. `ctx` as rewriteLink takes it (default: the guides, from the page's own file).
 */
export function transform(page, raw, tag, ctx = { file: guideFile(page.slug), site: GUIDE_SITE }) {
  const { md, headings } = prepare(page, raw, tag)
  return { body: rewriteLinks(md, page.slug, tag, ctx).trim() + '\n', headings }
}

/**
 * The docs links of the pages that point nowhere: `/docs/<slug>` with no such page, or a `#id`
 * (on the page itself or on another) that the page has no heading for. Code is not read.
 */
export function deadLinks(pages) {
  const ids = new Map(pages.map((p) => [docHref(p.slug), new Set(p.headings.map((h) => h.id))]))
  const dead = []
  for (const page of pages) {
    const self = docHref(page.slug)
    for (const part of page.body.split(/(```[\s\S]*?```)/g)) {
      if (part.startsWith('```')) continue
      for (const [, href] of part.matchAll(/\]\(((?:\/docs(?:\/[a-z0-9._-]+)*)?(?:#[^)\s]*)?)\)/g)) {
        if (!href) continue
        const [path, hash] = href.split('#')
        if (path === '/docs/kits' || path.startsWith('/docs/kits/') || path.startsWith(IMAGES_HREF)) continue
        const target = ids.get(path || self)
        if (!target || (hash && !target.has(hash))) dead.push(`${page.slug}: ${href}`)
      }
    }
  }
  return dead
}

/** Version order: `0.2.7` > `0.2.6`. */
const newer = (a, b) => {
  const x = a.split('.').map(Number)
  const y = b.split('.').map(Number)
  for (let i = 0; i < Math.max(x.length, y.length); i++) if ((x[i] ?? 0) !== (y[i] ?? 0)) return (x[i] ?? 0) > (y[i] ?? 0)
  return false
}

/** The repository a file of a checkout is in: kition-base for one of its submodule's (withBase), else kition-sdk. */
const repositoryOf = (sdk, file) => (sdk.base?.has(file) ? 'kition-base' : 'kition-sdk')

/**
 * A group's pages at a checkout, in reading order (orderGroup): each with its kition-sdk path, slug,
 * title (its first `# ` heading), nav label (the title up to its first colon) and description (its
 * front matter's `summary`). A page with no front matter fails, unless HEADERLESS names it.
 */
async function groupSources(sdk, group) {
  const rels = (await sdk.list(`docs/${group.id}`)).filter((r) => r.endsWith('.md'))
  if (!rels.length) return []
  const raw = {}
  for (const rel of rels) raw[rel] = await sdk.read(`docs/${group.id}/${rel}`)
  const top = rels.find(isIndex)
  const missing = []
  const out = []
  for (const rel of orderGroup(rels, top ? frontMatter(raw[top]).body : '')) {
    const key = `${group.id}/${rel}`
    const { meta, body } = frontMatter(raw[rel])
    if (!meta && !(key in HEADERLESS)) {
      missing.push(`docs/${key}`)
      continue
    }
    const description = meta ? meta.summary : HEADERLESS[key]
    if (!description) throw new Error(`docs/${key}: its front matter has no summary`)
    let heading = null
    for (const part of body.split(/(```[\s\S]*?```)/g)) if (!heading && !part.startsWith('```')) heading = part.match(/^# (.+)$/m)?.[1]
    if (!heading) throw new Error(`docs/${key}: no "# " title`)
    const title = headingText(heading)
    out.push({ file: `docs/${key}`, raw: raw[rel], page: { slug: groupSlug(group.id, rel), group: group.id }, entry: { title, nav: title.split(':')[0].trim(), description, source: `${repositoryOf(sdk, `docs/${key}`)} docs/${key}`, group: group.id } })
  }
  if (missing.length) throw new Error(`pages without a front matter header (layer, summary, read-when; or list a generated page in HEADERLESS):\n${missing.join('\n')}`)
  return out
}

/**
 * One version's pages from a checkout (`sdk.read`, `sdk.list`): the guides it has, in PAGES order (a
 * guide the checkout lacks is left out of that version), then with `groups` the pages of each of
 * DOC_GROUPS it has; their Markdown files and their index entries. `ref` is the tag or commit GitHub
 * links point at; `prefix` the version's docs address (`/docs`, `/docs/0.2.6`); `images`: copy each
 * page's figures into the group (the latest version only). Answers also `site`, the synced pages by
 * kition-sdk path, which the Chinese pages resolve their links with.
 */
export async function buildVersion({ sdk, label, ref, prefix, images, groups = false, pages = PAGES }) {
  const sources = []
  for (const page of pages) {
    const entry = { title: page.title, nav: page.nav, description: page.description, source: page.source ? `kition-sdk docs/sdk/${page.source}` : null }
    if (page.source) {
      const raw = await sdk.read(`docs/sdk/${page.source}`).catch(() => null)
      if (raw !== null) sources.push({ file: `docs/sdk/${page.source}`, raw, page, entry })
    } else sources.push({ file: null, raw: await readFile(join(ROOT, QUICK_START), 'utf8'), page, entry })
  }
  if (groups) for (const group of DOC_GROUPS) sources.push(...(await groupSources(sdk, group)))
  const seen = new Set()
  for (const s of sources) {
    if (seen.has(s.page.slug)) throw new Error(`two docs pages at /docs/${s.page.slug}`)
    seen.add(s.page.slug)
    Object.assign(s, prepare(s.page, s.raw, ref))
  }
  // The version's pages by kition-sdk path: a link to one of them stays on the site.
  const site = new Map(sources.filter((s) => s.file).map((s) => [s.file, { slug: s.page.slug, headings: s.headings }]))
  // kition-sdk's docs/README.md (the entry page of its whole docs folder) is no page of the site: /docs is.
  for (const [file, slug] of Object.entries(DOC_ALIASES)) if (site.has(guideFile(slug)) && !site.has(file)) site.set(file, site.get(guideFile(slug)))
  const files = {}
  const index = []
  for (const s of sources) {
    const { slug } = s.page
    const shown = new Map()
    const from = s.file ? repositoryOf(sdk, s.file) : 'kition-sdk'
    const body = rewriteLinks(s.md, slug, ref, { file: s.file ?? guideFile(slug), site, images: shown, split: !!sdk.base, base: from === 'kition-base' ? sdk.base.commit : null }).trim() + '\n'
    const entry = { slug, ...s.entry }
    if (s.file) {
      files[`${slug}.md`] = `<!-- Generated by ${TOOL} from ${from} ${s.file} (${label}). Do not edit; edit ${from} and re-run. -->\n\n${versionLinks(body, prefix)}`
      const list = []
      for (const [name, file] of shown) {
        const svg = await sdk.read(file)
        if (images) files[`images/${name}`] = svg
        list.push({ src: `${IMAGES_HREF}${name}`, ...svgSize(svg) })
      }
      if (list.length) entry.images = list
    } else files[`${slug}.md`] = prefix === '/docs' ? s.raw : versionLinks(s.raw, prefix)
    index.push({ ...entry, order: index.length, headings: s.headings, body })
  }
  // Nothing is written when a page links to a docs page or heading that does not exist.
  const dead = deadLinks(index)
  if (dead.length) throw new Error(`${label}: links to no docs page or heading:\n${dead.join('\n')}`)
  // The order: an entry's place in reading order, then its fields as the pages read them.
  return {
    files,
    site,
    index: index.map(({ slug, order, title, nav, description, source, group, headings, images }) => ({ slug, order, title, nav, description, source, ...(group ? { group } : {}), headings, ...(images ? { images } : {}) })),
  }
}

/** Links of an older version's pages stay in that version: /docs/<slug> → /docs/<version>/<slug> (not the command reference). */
export function versionLinks(md, prefix) {
  if (!prefix || prefix === '/docs') return md
  return md
    .split(/(```[\s\S]*?```)/g)
    .map((part) => (part.startsWith('```') ? part : part.replace(/\]\(\/docs(?:(?=[#)])|\/(?!kits(?:[/#)])|images\/))/g, (m) => m.replace('](/docs', `](${prefix}`))))
    .join('')
}

/** The page a Chinese file translates: the guide of the same file name, or <slug>.md for a page written for the site (quick-start.md). */
const zhTwin = (index, name) => index.find((p) => p.source === `kition-sdk docs/sdk/${name}`) ?? index.find((p) => !p.source && `${p.slug}.md` === name)

/**
 * The Chinese pages (content/docs-zh/<name>.md, the translation of the guide <name>.md), for every
 * version whose English is the text it was translated from (the sha256 in its top comment); a
 * translation of no version's English goes to the latest, marked stale. Its headings keep the
 * English page's ids (paired in order); its figures are content/docs-zh/images/<name>.svg, served at
 * /docs/images/zh-CN/<name>.svg. `versions`: [{ id, prefix, index, split, read(name) }], the latest first
 * (`split`: a link to `main` of kition-sdk or kition-base that names a page of the version goes to that page).
 */
async function buildZh(versions) {
  const files = {}
  const out = {}
  const dir = join(ROOT, ZH_DIR)
  const names = existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith('.md')).sort() : []
  for (const name of names) {
    const raw = (await readFile(join(dir, name), 'utf8')).replace(/\r\n/g, '\n')
    const from = raw.match(/sha256 ([0-9a-f]{64})/)?.[1]
    if (!from) throw new Error(`${ZH_DIR}/${name}: no "sha256 <hash>" of the English it translates in its top comment`)
    const homes = []
    for (const v of versions) {
      const en = zhTwin(v.index, name)
      if (!en) continue
      const text = await (en.source ? v.read(name) : readFile(join(ROOT, QUICK_START), 'utf8')).catch(() => null)
      // The hash names the English text: the whole file, or the page without its front matter header.
      if (text !== null && (sha256(text) === from || sha256(frontMatter(text).body) === from)) homes.push({ v, en, stale: false })
    }
    if (!homes.length) {
      const v = versions[0]
      const en = zhTwin(v.index, name)
      if (!en) throw new Error(`${ZH_DIR}/${name}: no English guide of that name`)
      console.warn(`[sync-sdk-docs] ${ZH_DIR}/${name} translates an English text no version has; shown in ${v.id}, marked stale`)
      homes.push({ v, en, stale: true })
    }
    for (const { v, en, stale } of homes) {
      const given = raw.match(/^\s*<!--[\s\S]*?^description: (.+)$[\s\S]*?-->/m)?.[1]?.trim()
      let md = raw.replace(/^\s*<!--[\s\S]*?-->\s*/, '').replace(/<!-- site-cut -->[\s\S]*?<!-- \/site-cut -->\n*/g, '')
      const title = (md.match(/^# (.+)$/m)?.[1] ?? en.title).trim()
      md = md.replace(/^# .*\n+/, '')
      const para = given ?? md.split(/\n\s*\n/).find((b) => b.trim() && !/^[!#|`<-]/.test(b.trim())) ?? ''
      if (para && !given) md = md.replace(para, '')
      const page = PAGES.find((p) => p.slug === en.slug)
      // The English page's swaps (they rewrite code, which the Chinese keeps as it is) and its CDN address.
      for (const [a, b] of page?.swap ?? []) if (md.includes(a)) md = md.replace(a, b)
      md = md.replaceAll('https://kits.example.com/', KIT_CDN)
      const images = []
      const parts = md.split(/(```[\s\S]*?```)/g)
      md = parts
        .map((part) =>
          part.startsWith('```')
            ? part
            : part.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, label, href) => {
                if (href.startsWith('images/')) {
                  const file = href.slice('images/'.length)
                  const svg = readFileSync(join(dir, 'images', file), 'utf8')
                  files[`images/${file}`] = svg
                  const src = `${IMAGES_HREF}${ZH_LOCALE}/${file}`
                  if (!images.some((i) => i.src === src)) images.push({ src, ...svgSize(svg) })
                  return `[${label}](${src})`
                }
                if (href.startsWith('/')) return `[${label}](${href})`
                // Its links resolve as the English page's do: a synced page of the version stays on the site (in English where it has no Chinese).
                const { href: to, target } = resolveLink(href, en.slug, v.ref, { file: en.source ? `docs/sdk/${name}` : guideFile(en.slug), site: v.site, split: v.split })
                return `[${target && target === `docs/sdk/${label}` ? linkLabel(label) : label}](${to})`
              }),
        )
        .join('')
      // The Chinese keeps the English page's `##` and `###` headings one for one.
      const twins = en.headings.filter((h) => h.depth <= 3)
      const headings = []
      let n = 0
      for (const part of parts) {
        if (part.startsWith('```')) continue
        for (const m of part.matchAll(/^(#{2,3}) (.+)$/gm)) {
          const twin = twins[n++]
          if (!twin || twin.depth !== m[1].length) throw new Error(`${ZH_DIR}/${name}: heading ${n} ("${m[2]}") has no English twin at depth ${m[1].length}`)
          headings.push({ depth: m[1].length, text: headingText(m[2]), id: twin.id })
        }
      }
      if (n !== twins.length) throw new Error(`${ZH_DIR}/${name}: ${n} headings, the English page ${twins.length}`)
      files[`${v.id}/${en.slug}.md`] = `<!-- Generated by ${TOOL} from ${ZH_DIR}/${name}, the Chinese of kition-sdk docs/sdk/${en.source ? name : `(this repository's ${QUICK_START})`}. Do not edit; edit the translation and re-run. -->\n\n${versionLinks(md.trim() + '\n', v.prefix)}`
      ;(out[v.id] ??= []).push({ slug: en.slug, order: en.order, title, nav: title.split(/[：:]/)[0].trim(), description: para.replace(/\s+/g, ' ').replace(/[*`]/g, '').trim(), source: `${ZH_DIR}/${name}`, stale, headings, ...(images.length ? { images } : {}) })
    }
  }
  files['index.json'] = JSON.stringify({ locale: ZH_LOCALE, versions: out }, null, 2) + '\n'
  return { group: ZH_GROUP, files, upstream: [`this repository: ${ZH_DIR}/ (the translations), against kition-sdk docs/sdk/ of each docs version`], tool: TOOL }
}

async function build() {
  const released = process.env.KITION_SDK_VERSION ?? latestVersion(`${SCOPE}/cli`)
  const tag = sdkTag(released)
  const sdk = await sdkAt(tag, DOCS_PATHS)
  const short = sdk.commit.slice(0, 7)
  const releasedSource = `kition-sdk@${tag} (${short})`
  const pin = DOCS_LATEST
  const since = pin ? sinceTag(tag, pin.commit) : null
  if (pin && since.release !== sdk.commit) throw new Error(`${tag} is at ${since.release} now, and the cache has it at ${sdk.commit}: delete ${sdk.dir} and run this again`)
  if (pin && !since.descends) throw new Error(`DOCS_LATEST ${pin.commit} does not descend from ${tag}`)
  const ahead = pinKind(pin, released, since?.changed) === 'ahead'
  const latestSdk = pin ? await sdkAtCommit(pin.commit, DOCS_PATHS) : sdk
  const latestId = pin ? pin.version : released
  const latestLabel = pin ? `${pin.version}, ${pin.commit.slice(0, 7)}, after ${tag}` : `${tag}, ${short}`
  const latest = await buildVersion({ sdk: latestSdk, label: latestLabel, ref: pin ? pin.commit : tag, prefix: '/docs', images: true, groups: true })
  const latestSource = pin ? `kition-sdk@${pin.commit.slice(0, 7)} (${pin.version}, after ${tag})` : releasedSource
  const files = { ...latest.files, 'index.json': JSON.stringify({ ...(pin && !ahead ? { source: releasedSource, text: latestSource } : { source: latestSource }), ...(ahead ? { released: releasedSource } : {}), pages: latest.index }, null, 2) + '\n' }
  const sharedFrom = latestSdk.base ? [`github.com/KitionPkg/kition-base at ${latestSdk.base.commit}: ${DOCS_PATHS.join(', ')}`] : []
  const upstream = pin
    ? [`github.com/KitionAI/kition-sdk at ${tag} (${sdk.commit}) and its descendant ${pin.commit} (docs ${pin.version}): ${DOCS_PATHS.join(', ')}`, ...sharedFrom, `this repository: ${QUICK_START} (as quick-start.md)`]
    : [`github.com/KitionAI/kition-sdk at ${tag} (${sdk.commit}): ${DOCS_PATHS.join(', ')}`, ...sharedFrom, `this repository: ${QUICK_START} (as quick-start.md)`]
  // The older versions: the release, when /docs shows a later commit.
  const versions = [{ id: latestId, label: latestId, released: !ahead, latest: true, source: latestSource, ...(latestSdk.base ? { base: latestSdk.base.commit } : {}) }]
  const vfiles = {}
  const zhVersions = [{ id: latestId, prefix: '', ref: pin ? pin.commit : tag, index: latest.index, site: latest.site, split: !!latestSdk.base, read: (name) => latestSdk.read(`docs/sdk/${name}`) }]
  if (ahead) {
    const prefix = `/docs/${released}`
    const old = await buildVersion({ sdk, label: `${tag}, ${short}`, ref: tag, prefix, images: false })
    for (const [name, text] of Object.entries(old.files)) vfiles[`${released}/${name}`] = text
    versions.push({ id: released, label: released, released: true, latest: false, source: releasedSource, pages: old.index })
    zhVersions.push({ id: released, prefix, ref: tag, index: old.index, site: old.site, split: !!sdk.base, read: (name) => sdk.read(`docs/sdk/${name}`) })
  }
  vfiles['index.json'] = JSON.stringify({ latest: latestId, versions }, null, 2) + '\n'
  return [
    { group: GROUP, files, upstream, tool: TOOL },
    { group: VERSIONS_GROUP, files: vfiles, upstream: [`github.com/KitionAI/kition-sdk at ${tag} (${sdk.commit}): docs/sdk/ (the versions /docs/<version> shows)`], tool: TOOL },
    await buildZh(zhVersions),
  ]
}

if (isMain(import.meta.url)) {
  runSync('sync-sdk-docs', build).catch((err) => {
    console.error(err)
    process.exit(1)
  })
}
