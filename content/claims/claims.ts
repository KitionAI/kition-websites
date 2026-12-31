import { FLAGS } from './flags'
import { KIT_COMMANDS, KIT_COMMANDS_AS_OF } from '../kits/kit-commands'
import { EMBED_MODULE_KB, LIVE_KITS } from '../kits/kits-origin'
import { KIT_SKILL_COUNT } from '../kits/agent-skills'
import { PUBLISHED_CLAIM, PUBLISHED_KITS } from '../kits/published-kits'
import { DSH_KITS_HAS_OFFICE_SKILLS, DSH_KITS_VERSION, SDK_TAG } from '../kits/sdk-release'
import { fmt } from '../locales/format'

/**
 * Claims whose text has numbers from the data, as a template and its values: the register's text is
 * the template filled in, and a translation translates the template (docs/i18n.md), so a number is
 * never typed into a translation.
 */
export const CLAIM_TEMPLATES: Record<string, { text: string; values: Record<string, string | number> }> = {
  D83: { text: 'An editing skill for each of the {kits} published kits, in the Claude Code and DeepSeek Harness plugins.', values: { kits: KIT_SKILL_COUNT } },
}
const filled = (id: string) => fmt(CLAIM_TEMPLATES[id].text, CLAIM_TEMPLATES[id].values)

/** Every kit's command count, summed (claim D37). */
export const TOTAL_COMMANDS = Object.values(KIT_COMMANDS).reduce((a, b) => a + b, 0)

export type ClaimStatus = 'now' | 'launch' | 'later' | 'hidden'

export interface Claim {
  id: string
  /** The statement as shown on the page. */
  text: string
  status: ClaimStatus
}

export const CLAIMS: Record<string, Claim> = Object.fromEntries(
  (
    [
      // one.kition.ai (O1–O21)
      ['O1', 'Self-hosted: runs on your own servers.', 'now'],
      ['O2', 'Free for up to 10 concurrent connections.', 'now'],
      ['O3', 'No telemetry: nothing phones home.', 'now'],
      ['O4', 'All 16 kinds of professional file open natively.', 'now'],
      ['O5', 'New files are created with each kit’s own engine.', 'now'],
      ['O6', 'Several people edit the same file at once, in every kind that opens today, each in their own colour. Typing merges; the cell, shape or layer someone is changing stays theirs until they finish.', 'now'],
      ['O83', 'People who can only view a file follow it live, and see each change as it happens.', 'now'],
      ['O84', 'Version history names who changed each version, in their colour; open any kept version read-only.', 'now'],
      ['O85', 'A server restart loses no acknowledged edit.', 'now'],
      ['O7', 'Interface in English and Simplified Chinese.', 'now'],
      ['O8', 'Inherited permissions, restricted folders and expiring grants.', 'now'],
      ['O9', 'Audit log with export.', 'now'],
      ['O10', 'Daily scheduled backups set in Admin, a history of every run, and restore from any backup.', 'now'],
      ['O11', 'Single sign-on with OIDC or SAML 2.0.', 'now'],
      ['O12', 'Offline licence: no phone-home to activate.', 'launch'],
      ['O13', 'When editing is full, a tab follows live and retries if a reader slot is available. Otherwise it shows the last saved version.', 'launch'],
      ['O14', 'Real-time collaboration built in.', 'now'],
      ['O15', 'AI edits a draft; a person compares and merges.', 'now'],
      ['O16', 'Bring your own model key, or a private endpoint.', 'now'],
      ['O17', 'AI reads only the files the person can open.', 'now'],
      ['O18', 'Install in 10 minutes with Docker Compose.', 'hidden'],
      ['O19', 'Comparison facts are dated and sourced from public pages.', 'now'],
      ['O20', 'Built only on the Kition SDK.', 'now'],
      ['O21', '$240 per connection per year beyond the first 10.', 'now'],
      ['O86', 'An editing tab uses one connection, and so does an AI agent while it works. The first 10 connections and 10 live read-only tabs are free. Each paid connection also adds 10 live read-only tabs.', 'now'],

      // one.kition.ai module, security, self-hosting and pricing pages (Tasks 6–7)
      ['O22', 'Real .docx files: opened, edited and saved as Word, with no conversion.', 'now'],
      ['O23', 'Comments anchored to a selection in notes, documents, sheets and slides, with @mentions.', 'now'],
      ['O24', 'Comment threads on every file, with replies, reactions and resolve.', 'now'],
      ['O25', 'Start new files from your team’s templates.', 'now'],
      ['O26', 'Version history: open any earlier version and restore it.', 'now'],
      ['O27', 'Markdown notes and PDF open in the same spaces as Office files.', 'now'],
      ['O28', 'Real .xlsx workbooks: formulas, formatting and charts stay Excel.', 'now'],
      ['O29', 'PowerPoint decks (.pptx) open and edit in the browser.', 'now'],
      ['O30', 'Typed columns, and grid and kanban views of the same records.', 'now'],
      ['O31', 'Import a CSV into a new table.', 'now'],
      ['O32', 'An infinite canvas: shapes, sticky notes, connectors, frames and cards that link to other files.', 'now'],
      ['O33', 'Previews for images and text files; downloads checked against permissions.', 'now'],
      ['O34', 'Trash with restore.', 'now'],
      ['O35', 'Resumable uploads of files up to 10 GiB.', 'now'],
      ['O36', 'Search every file you can open by name.', 'now'],
      ['O37', 'Share links for people outside the team, with an expiry date.', 'now'],
      ['O38', 'Access requests, reviewed by the file’s manager.', 'now'],
      ['O39', 'Personal and team spaces with nested folders.', 'now'],
      ['O40', 'Wiki pages in a tree, with backlinks from comment mentions.', 'now'],
      ['O41', 'Archive a team space: it turns read-only and stays searchable.', 'now'],
      ['O42', 'Any MCP agent can connect to the file a person has open.', 'now'],
      ['O43', 'Email and password sign-in, with optional MFA.', 'now'],
      ['O44', 'MFA is required for owners and administrators.', 'now'],
      ['O66', 'SAML: IdP-initiated sign-in, encrypted assertions and single logout.', 'later'],
      ['O45', 'Separate duties: audit readers and operators are not content admins.', 'now'],
      ['O46', 'Admin roles never grant access to private content.', 'now'],
      ['O47', 'HTTPS behind your own proxy, and verified TLS to a MySQL on another machine.', 'now'],
      ['O48', 'A diagnostic download for support, with no file contents.', 'now'],
      ['O49', 'Upgrade with one command: a backup first, and back to the previous version if the new one does not become healthy.', 'hidden'],
      ['O50', 'An instance status page for health checks.', 'now'],
      ['O51', 'Container images for x86_64 and ARM64.', 'hidden'],
      ['O52', 'An install script that installs, upgrades, backs up and restores.', 'hidden'],
      ['O53', 'Invite members one by one or from a CSV.', 'now'],
      ['O54', 'Storage quotas per team space.', 'now'],
      ['O55', 'Saved previews and ordinary API calls use neither allowance.', 'now'],
      ['O56', 'Every feature is in every plan.', 'now'],
      ['O57', 'Enterprise: contracts, invoices, security questionnaires and a support SLA.', 'now'],
      ['O58', 'Design partners get a discounted first year, a direct line to the founder and a say in the roadmap.', 'now'],
      ['O59', 'No SOC 2 or ISO 27001 certification yet.', 'now'],
      ['O60', 'Backups stay on your server: copy them off-site with your own tools.', 'now'],
      ['O61', 'Report vulnerabilities through security.txt; we reply within two working days.', 'now'],
      ['O62', 'The audit log records sign-ins, sharing, permission changes, file events and admin actions, never file or comment contents.', 'now'],
      ['O63', 'Encryption at rest comes from your host: the disk or volume encryption you already control.', 'now'],
      ['O64', 'One instance per organisation: your data never shares a database with another customer.', 'now'],

      ['O67', 'Suggestion mode: propose edits that the author accepts or rejects.', 'later'],
      ['O68', 'AI fields in tables: a column a model fills in from another field.', 'later'],
      ['O69', 'Webhooks: signed deliveries of changes to your own services, with retries and a delivery log.', 'now'],
      ['O70', 'API keys for your scripts, scoped to reading files, writing files or commenting, acting with the person’s own access.', 'now'],
      ['O71', 'Keep files on the server’s disk or in S3-compatible object storage, such as AWS S3, MinIO, Ceph or Cloudflare R2.', 'now'],
      ['O72', 'Ask your knowledge bases a question: AI answers from the pages you can read and cites each source.', 'now'],
      ['O73', 'An inbox for @mentions and replies, with e-mail notifications through your own mail server and a digest when there are many.', 'now'],
      ['O74', 'Your organization’s name, colour and logo on the workspace and the sign-in page.', 'now'],
      ['O75', 'Retention you set: how long the trash keeps files, how much each team space’s past versions may take, and older versions thinned out over time.', 'now'],
      ['O76', 'Interface designs, 3D scenes and web pages open in their own editors too; Figma and Sketch files open read-only.', 'now'],
      ['O77', 'Built on the open-source Kition kits and the Kition SDK: Apache-2.0, on GitHub.', 'now'],
      ['O78', 'Kition Desktop is open source too, under Apache-2.0.', 'now'],
      ['O79', 'Kition One itself is not open source: it is free for up to 10 concurrent connections, with a licence for more.', 'now'],
      ['O80', 'Search the words inside files, kit documents included, among the files you can open.', 'now'],
      ['O81', 'Upload links: people outside the team add files to one folder.', 'now'],

      // developer.kition.ai (D1–D14)
      ['D1', '16 kits.', 'now'],
      ['D2', 'npm i @kition/sdk.', 'now'],
      ['D3', 'Works with React, Vue, Svelte, plain JS, Node, Next.js and any MCP client.', 'now'],
      ['D4', 'One npm package mounts the editor in your page; the same engines run your scripts and a local MCP server for your agents.', 'now'],
      ['D5', 'Embed by link: run the embed server on your server, then frame one signed iframe link.', 'now'],
      ['D6', 'Headless is free, no key.', 'now'],
      ['D7', 'Retouch a layer in Photo, trim a clip in Film or revise a paragraph in Doc.', 'now'],
      ['D8', 'The same script runs in a page, in Node, and headless.', 'now'],
      ['D9', 'Every kit is an MCP server at the Agent-ready tier of the Kit Harness Protocol (KHP).', 'now'],
      ['D12', 'Real-time co-editing is part of Kition One.', 'now'],
      ['D14', 'Kition One is built on the Kition SDK.', 'now'],

      ['D16', 'Every use of the Kition SDK is free, in development and in production, and needs no key.', 'now'],

      ['D29', 'kiv is Git for kit files: object-level diffs, three-way merges through the kit, and a merge queue for agents working in parallel worktrees.', 'now'],
      ['D30', 'kiv v0 works with slide files only: .pptx and .kslide.', 'now'],
      ['D31', 'kiv runs each kit through its own headless executable, the same kition-<kit> the MCP server and the SDK use.', 'now'],
      ['D32', 'Every kiv command takes --json, with fixed exit codes: 0 done, 1 conflicts, 2 a check failed, 4 usage or environment error.', 'now'],
      ['D33', 'kiv is open source under Apache-2.0, with prebuilt binaries.', 'launch'],
      ['D34', 'kiv drivers for notes, tables, boards and film.', 'later'],

      // developer.kition.ai: which kit packages are published (PUBLISHED_KITS, content/kits/published-kits.ts)
      ['D35', PUBLISHED_CLAIM, 'now'],

      ['D36', '16 kits: an editor, its engine and agent tools for each kind of file.', 'now'],
      ['D37', `${TOTAL_COMMANDS.toLocaleString('en-US')} commands across the ${PUBLISHED_KITS.length} published kits, as of ${KIT_COMMANDS_AS_OF}.`, 'now'],
      ['D39', 'Free: no key, in development and in production.', 'now'],
      ['D40', 'Apache-2.0: the Kition SDK and all 16 kits are open source, on GitHub.', 'now'],
      ['D41', 'Real editors in your app. The same files for your AI agents.', 'now'],
      ['D42', 'Embed a kit’s editor in your page with one npm package or by a signed iframe link, script the same files in Node or headless, and let agents edit them over MCP: one engine per kit, free, no key.', 'now'],
      ['D43', 'A recording, not a live agent: a script sent these commands to the published kit over MCP, in a draft, and the kit drew each picture. The content is a kition-showcase sample.', 'now'],

      ['D45', 'Two ways to embed a kit’s editor: in your page with @kition/sdk/embed, or by link with @kition/sdk/embed/server. Both are free, open source and need no key.', 'now'],
      ['D46', 'Both ways are single-user. Your agent in the open document and draft review come with @kition/sdk/embed in your page, not by link.', 'now'],

      ['D47', 'The by-link demo keeps nothing on disk: your edits stay in your own copy of the note, in the demo server’s memory, for an hour.', 'now'],
      // While FLAGS.embedDemoLive is off (no public demo embed server yet), the by-link side points at the SDK example instead.
      ['D48', 'Run the same by-link setup on your machine: node examples/url-embed/serve.mjs in kition-sdk starts an integrator page, the embed server and the kit packages.', 'now'],

      ['D49', 'A kit package is static files, the editor and its WebAssembly engine, that you host on your own CDN, on an origin apart from your page. The browser downloads it from there when someone opens a file, not from a Kition server.', 'now'],
      ['D50', 'No Kition server is in that path.', 'now'],
      ['D51', 'No Kition server is in that path either: you run the embed server, and it loads the kit package from an origin you host.', 'now'],
      [
        'D52',
        `In your page, @kition/sdk/embed is about ${EMBED_MODULE_KB} KB. The Note kit package is a download of about ${LIVE_KITS.note.sizeMb} MB the first time someone opens a note, most of it the WebAssembly engine and fonts, then it comes from the browser’s cache.`,
        'now'
      ],

      ['D53', 'Kition Viewer opens a file read-only, with no toolbar: the person reads, selects, zooms and copies, and every change is refused.', 'now'],
      ['D54', 'In a viewer your assistant reads the open document through the agent port (_inspect, _query, _check) and can run the commands that only read; every write is refused with read-only, and there is no draft.', 'now'],
      ['D55', 'KitionViewer.mount takes the kit packages you host and picks the kit from the file’s extension; a file no kit opens fails with unsupported-file, so your page can offer a download instead.', 'now'],
      ['D56', 'Every kit opens its files read-only in the viewer. Doc, Sheet, Slide, PDF and Note are tested there from end to end: the file opens read-only, the assistant reads it, and a write is refused. The look of the other kits in a viewer has not been reviewed yet.', 'now'],
      ['D57', 'The assistant here is a mock AI: there is no model. Its answers come from fixed rules over real reads of the open document through the agent port; in your product, your own model answers.', 'now'],
      ['D58', 'You decide what a viewer may take out: download, export and print, share, and copy, and a watermark drawn over the document. They are display permissions: your server still decides which bytes it serves.', 'now'],
      ['D59', 'The same file opens as an editor for the people who may edit it and as a viewer for everyone else, from your server’s answer for each person and file.', 'now'],

      // developer.kition.ai playground: the samples it opens (kits.kition.ai /samples/, from kition-showcase)
      ['D44', 'The samples are kition-showcase documents: each made with the kit’s own commands, and pictured by the kit’s own renderer.', 'now'],

      ['D60', 'Ask your agent to update a cell, move a layer or trim a clip, then check the result.', 'now'],
      ['D61', 'For Claude Code, Codex and Cursor: npm i -g @kition/cli && kition agent add claude (or codex, cursor).', 'now'],

      ['D62', 'Each kit has an editor command catalog. Your agent can search the actions available to it and check its work.', 'now'],
      ['D64', 'Each kit has a native executable that opens, edits, renders and saves its files.', 'now'],
      ['D65', 'Run it from a script, on your machine or on your servers.', 'now'],
      ['D66', 'Your agent uses the same engine a person edits with, and can ask it for a rendered preview.', 'now'],
      ['D67', 'Claude Code, Codex and Cursor: kition agent add claude, codex or cursor. DeepSeek Harness: the plugin @kition/dsh-kits opens the kits’ editors in its sidebar, and its agents get the kit tools. Any MCP client: kition mcp.', 'now'],
      ['D68', 'Kits share command names for common actions: in every kit, edit.undo undoes a change and file.inspect reads the structure of the file.', 'now'],
      ['D69', 'Every command an agent can call has a public reference page, with its parameters.', 'now'],
      ['D70', 'Each sample includes the steps used to build it and the file the kit saved. Selected samples also have a replay.', 'now'],
      // kition.ai /blueprint/commands (D71-D77): the Commands chapter, English and zh-CN. Its counts are
      // `{{name}}` tokens filled from content/generated/commands when the page is prerendered (commandFacts).
      ['D71', 'Commands have an id, a title, a description and parameters defined by JSON Schema. Agents can search the commands available to them in each kit.', 'now'],
      ['D72', 'A command id is namespace.action, each part in lower camel case; the namespace is the object the command acts on, not a menu, ribbon tab or panel; a file is file, never document. The share of agent commands named so is counted, not typed.', 'now'],
      ['D73', 'The common verbs of command ids each have one meaning (add, new, insert, delete, remove, clear, set, update, change, get, list, inspect, toggle, show/hide, lock/unlock), and a word a profession already uses stays (timeline.razor).', 'now'],
      ['D74', 'Where kits share an action, they share its id; the table counts, for each shared command, how many of the kits have it.', 'now'],
      ['D75', 'An agent calls <kit>_run with the file and a list of steps; a step has command and params, and may have on (the objects, by the ids <kit>_inspect lists) and at (the part it acts in). The steps that edit the document run in order, each undoable, then the file is saved; a failing step stops the run and the steps before it are taken back where possible. The answer says what changed, or what is known to stay.', 'now'],
      ['D76', 'The commands an agent can call are in commands.jsonl, one JSON object per line with kit, id, title, description and the JSON Schema of params and result, and <kit>_commands searches them by keywords in a session (detail: true gives the full schema).', 'now'],
      ['D77', 'Regular names are there so that what is learned in one kit carries to the next: edit.undo and comment.add are the same commands in Sheet and in Slide.', 'now'],
      ['D78', 'The Kit Harness Protocol (KHP) specification is open source under Apache-2.0, on GitHub.', 'now'],
      ['D79', 'Supabase said in June 2026 that more than 60% of its new databases are launched by some sort of AI tool.', 'now'],
      ['D80', 'In October 2025 Canva relaunched its Affinity design apps as one app, free for individuals.', 'now'],
      ['D81', 'The Kit Data Model is a plain model: a document is objects with permanent ids, every edit is a transaction with an origin, and changes apply in one order.', 'now'],
      ['D82', 'Kition Desktop and the Kition SDK’s ways in are for one person at a time; several people editing one document is Kition One’s.', 'now'],
      ['D83', filled('D83'), 'now'],
      ['D84', 'Every agent skill is public: read each one on this site or download its SKILL.md.', 'now'],
      ['D85', DSH_KITS_HAS_OFFICE_SKILLS ? `The Office routers are in @kition/dsh-kits ${DSH_KITS_VERSION} on npm.` : `The Office routers are in the plugin’s source at kition-sdk ${SDK_TAG}; @kition/dsh-kits ${DSH_KITS_VERSION} on npm does not include them.`, 'now'],
      // kition.ai's home: why agents work well with the kits (kition-sdk docs/sdk/agents-why.md at the release tag)
      ['D86', 'The same few tools on every kit: read the document, find a command, run it, check the result.', 'now'],
      ['D87', 'Your agent reads the document itself, not a screenshot: its text, cells, shapes and layers, each with an id it can use in the next call.', 'now'],
      ['D88', 'Each call is checked before it runs. A wrong one changes nothing, and the answer says what to write instead.', 'now'],
      ['D89', 'When a step of a run fails, the steps before it are taken back. If that fails too, the answer says which steps stayed, or that it is not known.', 'now'],
      ['D90', 'The kit’s own engine recalculates, lays out and renders the result. Then it reports what is wrong, such as text that overflows its box, and where.', 'now'],
    ] as const
  ).map(([id, text, status]) => [id, { id, text, status }]),
)

/** Whether a claim may be shown on the built site. */
export function isShown(c: Claim): boolean {
  if (c.status === 'now') return true
  if (c.status === 'launch') return FLAGS.showLaunch
  if (c.status === 'later') return FLAGS.showLater
  return false
}

export function claim(id: string): Claim {
  const c = CLAIMS[id]
  if (!c) throw new Error(`unknown claim ${id}`)
  return c
}
