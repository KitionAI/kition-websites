import type { BlogPost } from './types'
import { CLI_NODE } from '../../kits/sdk-release'

export const POSTS_GETTING_STARTED: BlogPost[] = [
  {
    slug: 'kition-desktop-and-command-line',
    category: 'getting-started',
    date: '2026-12-24',
    status: 'published',
    readingTime: 3,
    author: 'Kition Team',
    title: 'Kition Desktop or the kition command line: which one your agent needs',
    excerpt: 'Both run the same kits: Kition Desktop with a window, for you and your agent together, and the kition command line without one, for an agent working on its own. Why there are two, how to choose, and how to set up each.',
    searchIndexable: true,
    body: [
      {
        heading: 'The short answer',
        paragraphs: [
          'There are two ways to let an AI agent edit your files with Kition’s kits. They are separate, and you need only one to start.',
        ],
        figure: {
          diagram: 'agent-two-ways',
          alt: 'Two ways to the same files. In Kition Desktop, your agent runs in AI Chat and uses the kits’ tools on a kit in a window you see. Outside the app, your agent runs in a terminal or code editor and reaches a kit without a window over MCP, through the kition command line. Both work on files in a folder on your computer.',
          caption: 'Two separate ways to the same files.',
        },
        bullets: [
          '**You want to watch the agent work in Kition Desktop.** Run the agent inside the app, in **AI Chat**. You do not need the command line.',
          '**You want to stay in your own agent**, in a terminal or a code editor. Use the `kition` command line. You do not need Kition Desktop.',
          '**Not sure?** Start with Kition Desktop. You see what the agent does, and you can edit the file yourself.',
        ],
      },
      {
        heading: 'Why there are two, when both use kits',
        paragraphs: [
          'A kit is an editor for one kind of file: Slide for `.pptx`, Sheet for `.xlsx`, and so on. At its center is an engine that opens the file, runs the commands and saves. The engine is the same in both places, so the agent has the same commands and the file is saved the same way.',
          'What differs is who it is for. A person needs a window: pages to look at and buttons to press. An agent working on its own needs no window. It needs a program it can start, call and stop, even on a computer with no screen.',
        ],
        figure: {
          diagram: 'kit-two-forms',
          alt: 'One kit, such as Slide, with one engine, one set of commands and the same files, comes in two forms. With a window, it is in Kition Desktop, for you and your agent together. Without a window, it is run by the kition command line, for an agent working on its own.',
          caption: 'One kit in two forms: with a window for people, without one for agents.',
        },
        bullets: [
          '**Kition Desktop has the kits with a window.** You open a file, look at it and edit it by hand, and your agent works beside you in the same document.',
          '**The command line has the kits without a window.** Your agent starts them itself in the middle of its own work, for example to update the numbers in a report after it changes your code, to go through a folder of spreadsheets, or to make a PDF on a server.',
          '**One cannot stand in for the other.** They are two builds of each kit. Kition Desktop does not include the build without a window, so the command line downloads its own.',
        ],
      },
      {
        heading: 'Inside Kition Desktop',
        paragraphs: [
          'AI Chat can run Codex, Claude Code, Gemini or Grok when it is installed on your computer. Kition gives the agent the kits’ tools itself, so there is no MCP server to set up, and each edit appears in the open editor.',
          'If you have none of these, use the built-in [Kition Agent](/docs/agent/agent-basics). To use your own:',
        ],
        figure: {
          diagram: 'agent-in-desktop',
          alt: 'You edit and watch in a kit editor, and ask for a change in AI Chat. Both are in Kition Desktop. AI Chat runs your agent, which changes the open file in the editor with the kits’ tools. The editor saves your file on your computer. The agent uses its own model with its own sign-in, on your account.',
          caption: 'In Kition Desktop, the agent works in the editor you are looking at.',
        },
        bullets: [
          'Install the agent and sign in to it in a terminal.',
          'Open Kition Desktop. If it was already open, quit it and open it again.',
          'Open your file, then open **AI Chat**.',
          'Click the agent and model in the message box, and choose your agent under **On this computer**.',
          'Ask for a change. Sign-in, permissions and what to do when Kition does not find the agent are in [Use Codex, Claude Code, Gemini or Grok in AI Chat](/docs/agent/local-agents).',
        ],
      },
      {
        heading: 'Outside the app, with the command line',
        paragraphs: [
          'The `kition` command line runs the kits without a window and gives their tools to your agent over MCP. The agent works on the files of one folder.',
          `You need Node.js ${CLI_NODE} or later. Open a terminal in the folder with your files and run the commands below. For Codex or Cursor, write \`codex\` or \`cursor\` in place of \`claude\`.`,
          'Then start your agent in that folder and ask for a change, for example “Add a summary slide to Launch.pptx”. For other MCP clients, see [Use Kition’s files from Claude Code, Codex or Cursor](/docs/agent/external-agents).',
        ],
        figure: {
          diagram: 'agent-command-line',
          alt: 'Your agent, such as Claude Code, Codex or Cursor, talks to the kition command line over MCP. The command line runs the kits without a window, and they read and write your files in one folder. It starts the kits from .kition/kits in your home folder, where each kit is downloaded from npm on first use.',
          caption: 'Outside the app, the agent reaches the kits through the command line.',
        },
        code: {
          lang: 'sh',
          body: 'npx -y @kition/cli agent add claude\nnpx -y @kition/cli agent list',
        },
      },
      {
        heading: 'Why the command line does not list Kition Desktop’s kits',
        paragraphs: [
          'Each keeps its own build of the kits. Kition Desktop’s are inside the app. The command line’s are in the `.kition` folder of your home folder, and `kition kit list` shows only those.',
          'A `-` under **INSTALLED** means the command line has not downloaded that kit yet. Nothing is broken, and it makes no difference where Kition Desktop is installed.',
          'You do not have to install kits first. The first time your agent opens a kind of file, `kition` downloads the kit for it. To download one ahead of time, name it:',
        ],
        figure: {
          diagram: 'agent-two-kit-sets',
          alt: 'Two separate sets of kits. Kition Desktop has its own kits, with a window, inside the app; its editors and AI Chat use them. The kition command line has its own kits, without a window, in .kition/kits, and kition kit list lists only those.',
          caption: 'kition kit list shows only the command line’s own kits.',
        },
        code: {
          lang: 'sh',
          body: 'npx -y @kition/cli kit install slide\nnpx -y @kition/cli kit list',
        },
      },
      {
        heading: 'Can the command line control an open Kition Desktop window?',
        paragraphs: [
          'No. It changes the file on disk, and Kition Desktop then notices the new version of the file. To see each edit as it happens, run the agent in AI Chat.',
          'You can use both on the same folder. Save your own edits before the agent starts, and do not edit one file in both places at once.',
          'To check a change before it reaches the file, ask the agent to work in a draft. Open the folder in Kition Desktop, click the **Draft** badge on the file, and merge or discard the draft.',
        ],
      },
      {
        heading: 'If Windows says kition is not recognized',
        paragraphs: [
          'After `npm install -g @kition/cli`, the terminal finds `kition` only when npm’s folder of commands is on your `PATH`.',
        ],
        bullets: [
          'Open a new terminal and run `kition --version`.',
          'If you use NVM for Windows 2, run `nvm reshim`. It [creates the missing commands](https://docs.nvm-windows.com/command/global-module-shims/) of global packages.',
          'Or skip the global install: write `npx -y @kition/cli` wherever a guide says `kition`. It is the same program.',
          'If something else fails, run `npx -y @kition/cli doctor`. It checks your setup and says how to fix what failed.',
        ],
      },
    ],
    related: ['what-is-kition'],
    tags: ['command line', 'MCP', 'agents'],
  },
  {
    slug: 'what-is-kition',
    category: 'getting-started',
    date: '2026-07-21',
    status: 'published',
    updated: '2026-12-24',
    readingTime: 5,
    author: 'Kition Team',
    title: 'What is Kition? A 5-minute tour of Kition Desktop',
    excerpt: 'Kition Desktop is a free, open-source app with sixteen professional editors, called kits, and an AI agent that edits the same files with the same commands you use.',
    searchIndexable: true,
    body: [
      {
        heading: 'In one sentence',
        paragraphs: [
          'Kition Desktop is **the open pro suite for AI**: sixteen professional editors in one free desktop app, used by you and your AI agent on the same files.',
          'Each editor is a **kit**: Note, Table, Board, Doc, Sheet, Slide, PDF, HTML, Photo, Design, Mockup, Film, Motion, Music, CAD and Scene (3D). Design (posters and covers), Mockup and Music come with the next release; the current one has Mockup under its old name, Design. A kit opens a real file, such as a `.docx`, `.xlsx`, `.pptx`, `.pdf`, `.psd` or `.dxf`, edits it, and saves it in the same format, so the file still opens everywhere else. Kition Desktop is free and open source under the Apache License 2.0, and it is in beta.',
        ],
      },
      {
        heading: 'The problem Kition is trying to solve',
        paragraphs: [
          'AI assistants are good at describing a change and poor at making it inside a real file. You paste a table into a chat, get text back, and rebuild the spreadsheet by hand; or an agent rewrites a whole file when you asked for one cell.',
          'The agent uses the kit’s own engine to inspect the file, find the cell, slide or layer you mean and make a targeted change. You can see the steps it took and ask it to check the result.',
        ],
      },
      {
        heading: 'What is in the app',
        bullets: [
          '**A workspace** is an ordinary folder you choose. Your files stay in it, on your computer; Kition does not move them to a server.',
          '**Sixteen kits** in four groups of the create menu: Office (Note, Table, Board, Doc, Sheet, Slide, PDF, HTML), Design (Photo, Design, Mockup), Media (Film, Motion, Music) and Engineering (CAD, Scene). Doc, Sheet, Slide and PDF open with a classic ribbon by default; kits such as Photo, Film and Mockup open with menus, and you can switch.',
          '**Save As and export**: Save As writes a copy in the kit’s own format, and each kit exports to the formats it supports, such as PDF, PNG, CSV or MP4.',
          '**A read-only viewer** for pictures, video, audio and text that no kit edits.',
          '**Version history** for kit documents: a version is kept when you save, after the agent edits and every few minutes while you work, and you can restore any of them.',
          '**The agent** in AI Chat, with your own model provider or Kition Cloud.',
        ],
      },
      {
        heading: 'How the agent works',
        paragraphs: [
          'Open AI Chat, mention a file with @ or add the current document as context, and ask for a change. The agent lists each step as it takes it, with its input and output. By default it edits the open document directly, and you can undo its edits; choose **Draft first** under **How the agent writes** and it works on a draft that you review, then merge or discard. If you changed the file while it was working, it does not write over your change.',
          'Shell commands ask first (Allow once, remember a prefix, or Deny), and a web fetch asks unless you named the site yourself. You can add other MCP servers in `~/.kition/mcp.toml`.',
        ],
      },
      {
        heading: 'Models and credentials',
        paragraphs: [
          'Choose Kition Cloud, which needs a Kition Account and uses Kition credits, or connect OpenAI, Anthropic, DeepSeek, Kimi or a custom endpoint that speaks OpenAI Responses, OpenAI Chat Completions or Anthropic Messages. AI is optional: the kits work without an account or a provider.',
          'Provider keys are stored as plaintext files in Kition’s data folder, outside your workspace, not in the operating-system keychain. Read [Configure an AI provider](/docs/configure-provider) and [Protect provider credentials](/docs/secure-api-key) before you enter a production key. Kition Desktop collects and sends no usage analytics.',
        ],
      },
      {
        heading: 'Your own agent works too',
        paragraphs: [
          'Claude Code, Codex, Cursor and other MCP clients can use the same sixteen kits without the app. Install the `kition` command with `npm install -g @kition/cli` and run `kition agent add claude` (or `codex`, `cursor`). Drafts those agents leave in a workspace show up in Kition Desktop for you to review.',
        ],
      },
      {
        heading: 'A realistic first session',
        bullets: [
          'Install Kition Desktop from the [download page](/download). It runs on macOS 13.3 or later, Windows, and Linux as an experimental AppImage.',
          'When you want AI, open **AI Chat** and choose a Kition account, your own API key or an agent on this computer.',
          'Click **Switch workspace**, then **Open folder…**, to work in a folder of your own, or start in the default workspace.',
          'Open a real file you know, such as a spreadsheet or a deck, and make a small change by hand.',
          'Open AI Chat, add the current document, and ask for one bounded change; watch the steps.',
          'Check the result in the editor, then use undo or **Version history** if it is not what you wanted.',
        ],
      },
      {
        heading: 'Who it is for, and what it is not',
        paragraphs: [
          'Kition fits people who work in professional files, such as reports, workbooks, decks, PDFs, images, layouts, video and drawings, and want an AI agent that edits those files precisely.',
          'Kition Desktop is single-user: real-time co-editing with a team is part of [Kition One](https://one.kition.ai/), a workspace a team hosts itself.',
        ],
      },
      {
        heading: 'Where to go next',
        paragraphs: [
          'Read [What is Kition](/docs/what-is-kition), then [Install Kition](/docs/install-kition), [Open a workspace](/docs/open-workspace), [The sixteen kits](/docs/kits/overview) and [Agent chat basics](/docs/agent/agent-basics). Every sample on [Kition Showcase](https://kition.ai/showcase) replays step by step.',
        ],
      },
    ],
    related: ['install-guide', 'first-vault', 'configure-ai-provider'],
    tags: ['intro', 'overview'],
  },
  {
    slug: 'install-guide',
    category: 'getting-started',
    date: '2026-01-14',
    status: 'archived',
    readingTime: 6,
    author: 'Kition Team',
    title: 'Installing and setting up Kition (macOS, Windows, or experimental Linux)',
    excerpt: 'From download to opening your first vault and wiring up your first model — done in five minutes.',
    body: [
      {
        heading: 'Download and install',
        paragraphs: [
            'Pick the matching asset at `kition.ai/download`: separate macOS DMGs for Apple Silicon and Intel, a Windows x64 setup executable, or the experimental Linux x86_64 AppImage.',
            'Use only the official Kition GitHub Release. Verify the asset name and version before continuing past an operating-system security warning.',
          ],
      },
      {
        heading: 'Create your first vault',
        paragraphs: [
            'On first launch Kition asks you to pick a vault folder. You can create a new empty folder or point it at an existing Obsidian export. A vault is just a normal directory — your `.md` documents and a `.kition/` config folder live in it.',
          ],
      },
      {
        heading: 'Configure a model provider',
        paragraphs: [
            'In Settings → AI Providers add at least one: paste an API key and pick the wire type (`anthropic_messages` for Claude, `responses` for GPT). Save.',
          ],
      },
      {
        heading: 'Quick smoke test',
        bullets: [
            '⌘N to create a doc — confirm live preview renders',
            '⌘K to open the command palette — search "agent"',
            'Ask the agent to "list files in vault" — confirm filesystem tools work',
          ],
      },
    ],
    related: ['what-is-kition', 'first-vault', 'configure-ai-provider'],
    tags: ['install', 'setup'],
  },
  {
    slug: 'first-vault',
    category: 'getting-started',
    date: '2026-01-16',
    status: 'archived',
    readingTime: 4,
    author: 'Kition Team',
    title: 'How to create your first vault',
    excerpt: 'Create a project vault, choose a useful folder structure, and separate workspaces when their tools or context differ.',
    body: [
      {
        heading: 'What a vault actually is',
        paragraphs: [
            'A vault is the project directory you select. Documents (`.md`), attachments, tables (`.ktable`) and Agent transcripts are organized beneath it.',
          ],
      },
      {
        heading: 'A recommended structure',
        bullets: [
            '`Inbox/` — drafts and unsorted thoughts',
            '`Notes/` — long-term notes, subfolders by topic',
            '`Tables/` — your data tables land here',
            '`Templates/` — templates callable from the command palette',
            '`Resources/` — PDFs, images, attachments',
          ],
      },
      {
        heading: 'Working with multiple vaults',
        paragraphs: [
            'Work and personal can be two separate vaults: the work vault talks to your company’s MCP servers; the personal one is for journaling and reading notes. Switch from the top bar.',
          ],
      },
    ],
    related: ['install-guide', 'workspace-structure'],
  },
  {
    slug: 'top-30-shortcuts',
    category: 'getting-started',
    date: '2026-01-20',
    status: 'archived',
    readingTime: 5,
    author: 'Kition Team',
    title: '30 most-used Kition shortcuts',
    excerpt: 'Memorize these and you can basically ditch the mouse — writing, agent, navigation all on the keyboard.',
    body: [
      {
        heading: 'Navigation & files',
        bullets: [
            '⌘P jump to any document (fuzzy search)',
            '⌘K command palette (covers almost everything)',
            '⌘N new document',
            '⌘⇧F search across the vault',
            '⌘B toggle the sidebar',
          ],
      },
      {
        heading: 'Editor',
        bullets: [
            '⌘E toggle source / preview',
            '⌘D select current word, press again to expand',
            '⌘/ comment line',
            '⌥↑ / ⌥↓ move line up/down',
            '⌘⇧K delete line',
            '⌘L select line',
            '⌘⇧↑ / ⌘⇧↓ block selection',
            '⌘⇧L select all instances of current word',
          ],
      },
      {
        heading: 'Agent',
        bullets: [
            '⌘J open the agent panel',
            '⌘↩ send a message',
            '⌘⇧↩ enter plan mode',
            'Esc cancel generation',
            '⌘⇧A send the current selection as context',
          ],
      },
    ],
    related: ['obsidian-style-editor', 'command-palette-guide'],
  },
  {
    slug: 'migrate-from-obsidian',
    category: 'getting-started',
    date: '2026-01-22',
    status: 'archived',
    readingTime: 7,
    author: 'Kition Team',
    title: 'Migrating from Obsidian to Kition',
    excerpt: 'Your Obsidian vault can almost serve as a Kition vault as-is — here is the smooth transition.',
    body: [
      {
        heading: 'Why this is easy',
        paragraphs: [
            'Both Obsidian and Kition store documents as `.md` files. The syntax (wikilinks `[[...]]`, callouts `> [!note]`, code fences) overlaps heavily — no conversion needed for the content itself.',
          ],
      },
      {
        heading: 'Five steps',
        bullets: [
            'Close Obsidian (avoid index locks)',
            'Copy your vault as a backup',
            'In Kition, point "open vault" at that directory',
            'Audit Obsidian-plugin-specific syntax (e.g. Dataview) — won’t render but won’t be lost',
            'Set up Hooks and MCP — your agent can now do what Obsidian could not',
          ],
      },
      {
        heading: 'What you get on day one',
        bullets: [
            'An agent that actually runs commands, edits files, and scrapes the web',
            'Native data tables — no Dataview or Database Folder needed',
            'MCP integrations (Linear / Notion / GitHub) out of the box',
            'Hooks make AI behavior auditable',
          ],
      },
    ],
    related: ['kition-vs-obsidian-deep', 'first-vault'],
  },
  {
    slug: 'migrate-from-notion',
    category: 'getting-started',
    date: '2026-07-21',
    status: 'archived',
    updated: '2026-07-21',
    readingTime: 8,
    author: 'Kition Team',
    title: 'Migrating from Notion: pages and databases',
    excerpt: 'Notion exports Markdown; Kition catches it — databases become tables, pages become `.md`.',
    searchIndexable: false,
    body: [
      {
        heading: 'Start with an inventory, not the export button',
        paragraphs: [
          'A clean Notion migration starts by deciding what each workspace element should become. Pages usually map to Markdown documents. Full-page databases usually map to Kition tables. Attachments stay as files. Dashboards, linked database views, formulas, rollups, buttons, automations, and permissions require judgment because they are behavior layered on top of the underlying content.',
          'Before exporting, list the workspaces, top-level pages, databases, owners, and business-critical workflows. Mark content as active, archive, or disposable. Migrating years of duplicate meeting notes creates a noisy vault and makes verification harder. The goal is a trustworthy working set, not a perfect copy of every historical pixel.',
        ],
      },
      {
        heading: 'Create a rollback point',
        bullets: [
          'Keep the original Notion workspace unchanged during migration.',
          'Record the export date and workspace name in a migration log.',
          'Download one complete export and store the untouched ZIP separately from the working copy.',
          'Perform the first migration into a new Kition vault rather than your production vault.',
          'For team workspaces, choose one person to run the export so permissions and duplicate partial exports do not create conflicting sources.',
        ],
      },
      {
        heading: 'Export from Notion',
        paragraphs: [
          'In Notion, open Settings, choose the workspace export option, and select **Markdown & CSV**. Enable **Include subpages** so nested content is included. Notion produces a ZIP containing Markdown files for pages, CSV files for databases, folders for nested pages, and copied attachments where export permissions allow them.',
          'Large workspaces can take time to prepare. Do not start editing the exported files until Notion has finished and you have preserved the original ZIP. If the export is unexpectedly small, check whether guest pages, private pages, or externally owned content were omitted.',
        ],
      },
      {
        heading: 'Stage the exported folder',
        bullets: [
          'Unzip into a temporary migration directory and keep the original ZIP read-only.',
          'Remove obvious trash such as duplicate exports and empty placeholder pages.',
          'Choose a stable top-level structure such as `Inbox/`, `Projects/`, `Areas/`, `Resources/`, and `Archive/` before moving hundreds of files.',
          'Avoid mass-renaming files on the first pass. Notion-generated names and identifiers are unattractive, but they help preserve relative links while you validate the import.',
          'Open the staged directory in a text editor and inspect several Markdown files before opening it as a Kition vault.',
        ],
      },
      {
        heading: 'Import pages as Markdown documents',
        paragraphs: [
          'Open the staged directory as a new Kition vault. Standard headings, paragraphs, lists, links, images, code blocks, and basic formatting should remain readable because the export is Markdown. Kition does not need to translate those pages into a proprietary block format.',
          'Notion often writes internal links as relative Markdown links whose filenames include generated identifiers. Preserve them through the first verification pass. After confirming that linked pages open correctly, rename high-value pages gradually and update links in the same change. Git is useful here because every rename and link repair becomes reviewable.',
        ],
      },
      {
        heading: 'Import databases as Kition tables',
        paragraphs: [
          'Each exported database normally includes a CSV representation. In Kition, create a table and use the CSV import flow described in [Import CSV](/docs/tables/csv-import). Review the preview instead of accepting inferred field types automatically.',
        ],
        bullets: [
          'Map titles and long descriptions to text or rich-text fields.',
          'Map status, type, and category columns to select fields after checking the distinct values.',
          'Map tags to multi-select fields and normalize inconsistent capitalization before import.',
          'Map dates only after confirming timezone and date-format interpretation.',
          'Keep Notion page IDs in a temporary source-ID column until verification is complete.',
          'Import attachments separately when the CSV contains file references rather than the files themselves.',
        ],
      },
      {
        heading: 'What does not migrate one-to-one',
        paragraphs: [
          'A Markdown-and-CSV export preserves content better than behavior. Linked database views are view configuration, not independent datasets. Notion relations and rollups depend on internal object identifiers. Formulas may use functions with no direct equivalent. Buttons, automations, comments, page history, workspace permissions, and external integrations are not portable through a normal export.',
          'Rebuild only the behavior that the team still uses. A linked database can become an embedded Kition table view. A relation can become a link field or a stable source ID. A formula should be re-created and checked against sample rows. Comments that contain decisions should be promoted into the document body before export rather than treated as durable content.',
        ],
      },
      {
        heading: 'Handle attachments deliberately',
        paragraphs: [
          'Open a sample of images, PDFs, and other attachments from inside the imported documents. Check that relative paths resolve on both macOS and Windows if the vault is shared across platforms. Keep attachment filenames unchanged until links work; cosmetic cleanup comes after correctness.',
          'For a large media library, decide whether every binary belongs in the vault. Git works well for Markdown but poorly for large videos and archives unless Git LFS or another storage strategy is used. Document that choice before teammates start syncing the new vault.',
        ],
      },
      {
        heading: 'Verification checklist',
        bullets: [
          'Compare page and database counts with the migration inventory, allowing for intentionally excluded archives.',
          'Open at least ten representative documents, including deeply nested pages and pages with attachments.',
          'Follow internal links in both directions and search for unresolved Notion URLs or missing files.',
          'Compare row counts and several important records for every migrated database.',
          'Test select values, multi-select values, dates, formulas, and attachment fields rather than checking only titles.',
          'Ask the real owner of each workflow to complete one normal task in the migrated vault.',
          'Keep the Notion workspace available until the team has completed an agreed verification window.',
        ],
      },
      {
        heading: 'After the migration',
        paragraphs: [
          'Once the vault is verified, put it under the backup or synchronization system your team actually owns. Then document the folder structure, table conventions, provider configuration, and any rebuilt workflows. Avoid turning the first migration into a simultaneous redesign of every process; stabilize the data first, then improve the system in smaller reviewed changes.',
          'Continue with [Open your first workspace](/docs/open-workspace), the [Table kit’s features](/showcase/table/info), and the detailed [Kition vs Notion comparison](/compare/notion). Those pages explain the target model and the tradeoffs that remain after the files have moved.',
        ],
      },
    ],
    related: ['kition-vs-notion-deep', 'csv-import-export'],
  },
  {
    slug: 'workspace-structure',
    category: 'getting-started',
    date: '2026-01-26',
    status: 'archived',
    readingTime: 5,
    author: 'Kition Team',
    title: 'Workspace anatomy: vault, docs, tables, agent',
    excerpt: 'A simple mental model: vault = house, documents and tables = rooms, agent = the housemate who actually does chores.',
    body: [
      {
        heading: 'Vault: the workspace root',
        paragraphs: [
            'A vault is the active project directory. Its documents, tables, attachments, and configuration form the context Kition exposes to the editor, search index, and Agent.',
          ],
      },
      {
        heading: 'Documents: your notes',
        paragraphs: [
            'Documents are `.md` files supporting `[[wikilinks]]`, callouts, code blocks, math, and embedded table views. Documents link to each other forming a graph; the sidebar shows backlinks.',
          ],
      },
      {
        heading: 'Tables: structured data',
        paragraphs: [
            'Tables have typed fields and views: content calendar, CRM, issue board. They live next to documents and can be embedded into documents or driven by the agent.',
          ],
      },
      {
        heading: 'Agent: the housemate that ships',
        paragraphs: [
            'The agent uses filesystem / execution / web / browser / table / MCP tools to operate on the vault. It is not a Q&A bot — it actually performs work. Hooks let you audit every action.',
          ],
      },
    ],
    related: ['what-is-kition', 'agent-tools-catalog'],
  },
  {
    slug: 'configure-ai-provider',
    category: 'getting-started',
    date: '2026-01-28',
    status: 'archived',
    readingTime: 6,
    author: 'Kition Team',
    title: 'Wire your first AI model: OpenAI / Anthropic',
    excerpt: 'One table on wire types, real configs for three providers, and a checklist for auth failures.',
    body: [
      {
        heading: 'Understand wire types first',
        paragraphs: [
            'Internally Kition normalizes APIs into two wires: `anthropic_messages` (Claude) and `responses` (OpenAI, most OpenAI-compatible endpoints). Picking the right wire is the key config step.',
          ],
      },
      {
        heading: 'OpenAI setup',
        bullets: [
            'Name: `openai`',
            'Base URL: defaults to `https://api.openai.com`',
            'API Key: sk-...',
            'Wire: `responses`',
            'Default model: gpt-5 / gpt-5.1 by availability',
          ],
      },
      {
        heading: 'Anthropic setup',
        bullets: [
            'Name: `anthropic`',
            'Base URL: `https://api.anthropic.com`',
            'API Key: sk-ant-...',
            'Wire: `anthropic_messages`',
            'Default model: `claude-opus-4-7` / `claude-sonnet-4-6`',
          ],
      },
      {
        heading: 'Auth-failure checklist',
        bullets: [
            '401 → key is wrong or model not enabled',
            '403 → you set wire=responses but the endpoint is really old chat/completions',
            'Timeout → corporate VPN or proxy is blocking',
            'Empty response → model name typo / does not exist',
          ],
      },
    ],
    related: ['openai-vs-anthropic', 'custom-openai-provider'],
  },
  {
    slug: 'free-vs-pro',
    category: 'getting-started',
    date: '2026-01-30',
    status: 'archived',
    updated: '2026-08-27',
    readingTime: 4,
    author: 'Kition Team',
    title: 'Kition pricing: free desktop app, compute by the month',
    excerpt: 'The desktop app is free. When you do not want to configure a provider key, rent compute by the month for hosted AI, and top it up with a credit pack.',
    body: [
      {
        heading: 'Free desktop workspace',
        paragraphs: [
          'The desktop app is free. You can work locally and connect your own supported OpenAI, Anthropic, or compatible provider.',
        ],
        bullets: [
          'Documents, structured tables, web research, Agent tools, and workflows',
          'Bring your own supported provider key',
        ],
      },
      {
        heading: 'Rent compute by the month',
        bullets: [
          'Rent compute: 600 credits a month — $9 monthly or $90 yearly',
          'Rent compute: 1,600 credits a month — $19 monthly or $190 yearly',
          'Both work without configuring your own provider key',
          'A one-time credit pack tops up a month that needs more',
        ],
      },
      {
        heading: 'Choose based on hosted usage',
        paragraphs: [
          'Stay on Free when you are comfortable bringing your own provider key. Rent compute by the month when zero-setup hosted models are more useful. The public pricing page is the canonical source for the current offer.',
        ],
      },
    ],
    related: ['install-guide'],
  },
]
