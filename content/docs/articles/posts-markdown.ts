import type { BlogPost } from './types'

export const POSTS_MARKDOWN: BlogPost[] = [
  {
    slug: 'obsidian-style-editor',
    category: 'markdown',
    date: '2026-03-18',
    status: 'archived',
    readingTime: 6,
    author: 'Kition Team',
    title: 'Inside Kition’s Obsidian-style Markdown editor',
    excerpt: 'Built on CodeMirror 6 — live preview is inline decorations, not a two-pane split. Source is what you see.',
    body: [
      {
        heading: 'Design principles',
        bullets: [
            'The source `.md` IS the document — no "rendered vs raw" duality',
            'Decorations (bold, links, callouts) render over the source',
            'Cursor on a decoration auto-reveals the underlying syntax',
            'Every action has a keyboard equivalent',
          ],
      },
      {
        heading: 'Fundamental difference from Notion blocks',
        paragraphs: [
            'Notion treats each paragraph as a composable block. Kition edits one continuous Markdown source with decorations layered over syntax. The former favors page composition; the latter favors uninterrupted writing and source-level control.',
          ],
      },
    ],
    related: ['top-30-shortcuts', 'kition-vs-notion-deep'],
  },
  {
    slug: 'wikilinks-101',
    category: 'markdown',
    date: '2026-03-20',
    status: 'archived',
    readingTime: 4,
    author: 'Kition Team',
    title: 'Wikilinks 101: making backlinks work for you',
    excerpt: '`[[Page Name]]` is not just a link — it is the primitive that builds your knowledge graph.',
    body: [
      {
        heading: 'Basics',
        bullets: [
            '`[[Page Name]]` links to `Page Name.md`',
            '`[[Page Name|alias]]` displays as "alias"',
            '`[[Page Name#heading]]` links to a section',
            '`[[Page Name^block-id]]` links to a block',
          ],
      },
      {
        heading: 'Backlinks panel',
        paragraphs: [
            'The right panel shows every place that links back to the current doc — context beats graphs. Renaming a doc auto-updates references.',
          ],
      },
    ],
    related: ['obsidian-style-editor', 'docs-table-linking'],
  },
  {
    slug: 'command-palette-guide',
    category: 'markdown',
    date: '2026-03-22',
    status: 'archived',
    readingTime: 5,
    author: 'Kition Team',
    title: 'The command palette: every action, one keystroke away',
    excerpt: '⌘K to open, fuzzy-search, enter to run. That’s the whole interface.',
    body: [
      {
        heading: 'Common entries',
        bullets: [
            '"new" — new doc / table / template',
            '"toggle" — panels, theme, view',
            '"insert" — callout, table, image',
            '"ai" — jump to agent with prefilled prompt',
            '"template" — invoke template',
          ],
      },
      {
        heading: 'Custom commands',
        paragraphs: [
            'Register your own in `.kition/commands.json` — run shell scripts, jump to specific docs, trigger hooks.',
          ],
      },
    ],
    related: ['top-30-shortcuts', 'doc-templates'],
  },
  {
    slug: 'markdown-toolbar',
    category: 'markdown',
    date: '2026-03-24',
    status: 'archived',
    readingTime: 4,
    author: 'Kition Team',
    title: 'The Markdown toolbar, fully explained',
    excerpt: 'No need to memorize syntax — the toolbar handles bold, links, code, tables, callouts.',
    body: [
      {
        heading: 'Button groups',
        bullets: [
            'Format: bold, italic, underline, strikethrough',
            'Blocks: heading, quote, list, task',
            'Insert: link, image, code block, table, callout',
            'AI: send selection to agent for rewrite / translate / restyle',
          ],
      },
      {
        heading: 'Hide it if you want',
        paragraphs: [
            'Once you know the shortcuts, set `Settings → Editor → Toolbar` to hidden. Instant immersive mode.',
          ],
      },
    ],
    related: ['top-30-shortcuts', 'command-palette-guide'],
  },
  {
    slug: 'callout-syntax',
    category: 'markdown',
    date: '2026-03-26',
    status: 'archived',
    readingTime: 4,
    author: 'Kition Team',
    title: 'Callouts: the syntax and when to reach for it',
    excerpt: '`> [!note]` produces a colored block — easier to read than "in a new paragraph, note:".',
    body: [
      {
        heading: 'Supported types',
        bullets: [
            '`note` — light blue, generic tip',
            '`tip` — green, helpful nudge',
            '`warning` — yellow, watch out',
            '`danger` — red, critical',
            '`quote` — gray, attribution',
          ],
      },
      {
        heading: 'Example',
        code: {
          lang: 'markdown',
          body: `> [!warning]
> Run git push before you delete a vault — no Ctrl-Z will save you.`,
        },
      },
    ],
    related: ['markdown-toolbar', 'doc-templates'],
  },
  {
    slug: 'doc-outline-nav',
    category: 'markdown',
    date: '2026-03-28',
    status: 'archived',
    readingTime: 4,
    author: 'Kition Team',
    title: 'Outline & navigation: surviving long documents',
    excerpt: 'The right outline panel lists every `#` heading; click to jump — 10k-word docs become navigable.',
    body: [
      {
        heading: 'How to summon it',
        bullets: [
            '⌘⇧O to toggle',
            'Top-right icon',
            'Settings → Editor → Always show outline',
          ],
      },
      {
        heading: 'Let the agent use it',
        paragraphs: [
            'The `document_outline` tool lets the agent read the outline first, then patch a section — far faster and safer than "read all, rewrite all."',
          ],
      },
    ],
    related: ['ai-polish-markdown', 'agent-tools-catalog'],
  },
  {
    slug: 'embed-tables-in-docs',
    category: 'markdown',
    date: '2026-03-30',
    status: 'archived',
    readingTime: 5,
    author: 'Kition Team',
    title: 'Embedding data tables inside Markdown docs',
    excerpt: '`{{table:books:to-read}}` embeds the `to-read` view of `books`. One doc, both narrative and data.',
    body: [
      {
        heading: 'Syntax',
        bullets: [
            '`{{table:name}}` — default view',
            '`{{table:name:view}}` — specific view',
            '`{{table:name?filter=status:open}}` — ad-hoc filter',
          ],
      },
      {
        heading: 'Typical uses',
        bullets: [
            'Weekly report with an embedded "tickets closed this week" view',
            'Product doc with an embedded "known issues" table',
            'Retro doc with embedded action items, each still a real table row',
          ],
      },
    ],
    related: ['docs-table-linking', 'views-grid-kanban'],
  },
  {
    slug: 'doc-templates',
    category: 'markdown',
    date: '2026-04-01',
    status: 'archived',
    readingTime: 5,
    author: 'Kition Team',
    title: 'Templates: stamp out meeting notes and weekly reports',
    excerpt: '`.md` files in `Templates/` show up in the palette automatically. Variables, frontmatter, agent hooks — all built in.',
    body: [
      {
        heading: 'A meeting-notes template',
        code: {
          lang: 'markdown',
          body: `---
title: "{{date:YYYY-MM-DD}} — {{topic}}"
attendees: []
---

## Agenda
-

## Decisions
-

## Action items
| Who | What | When |
|-----|------|------|
|     |      |      |`,
        },
      },
      {
        heading: 'Variables',
        bullets: [
            '`{{date:format}}` — current date',
            '`{{prompt:topic}}` — prompts you for input',
            '`{{ai:summarize-last-meeting}}` — agent fills a section',
          ],
      },
    ],
    related: ['command-palette-guide', 'agent-weekly-reports'],
  },
  {
    slug: 'math-mermaid',
    category: 'markdown',
    date: '2026-04-03',
    status: 'archived',
    readingTime: 4,
    author: 'Kition Team',
    title: 'Math formulas and Mermaid diagrams',
    excerpt: 'KaTeX renders `$$...$$`; Mermaid renders fenced `mermaid` blocks — enough for papers and RFCs.',
    body: [
      {
        heading: 'Examples',
        code: {
          lang: 'markdown',
          body: `$$
\\sum_{i=1}^{n} i = \\frac{n(n+1)}{2}
$$

\`\`\`mermaid
flowchart LR
  user --> agent --> tools --> vault
\`\`\``,
        },
      },
      {
        heading: 'Export',
        paragraphs: [
            'When exporting PDF / HTML, both render to inlined SVG — no external CDN dependency.',
          ],
      },
    ],
    related: ['paper-writing-flow', 'embed-tables-in-docs'],
  },
  {
    slug: 'ai-polish-markdown',
    category: 'markdown',
    date: '2026-04-05',
    status: 'archived',
    readingTime: 5,
    author: 'Kition Team',
    title: 'AI polish for Markdown: writing assistance that works',
    excerpt: 'Select a paragraph → ⌘⇧A → agent polishes tone, shortens, translates — without breaking the Markdown.',
    body: [
      {
        heading: 'Four polish commands',
        bullets: [
            '"reduce by 30% but keep meaning"',
            '"translate to natural Chinese, keep code blocks intact"',
            '"rewrite in a more direct tone, shorter sentences"',
            '"add 2 concrete examples to the second paragraph"',
          ],
      },
      {
        heading: 'Don’t let the agent take a stance',
        paragraphs: [
            'Polish ≠ rewrite. Opinion, judgment, and examples must come from you. Agent finishes — it should not lead.',
          ],
      },
    ],
    related: ['ai-write-blog-flow', 'system-prompt-principles'],
  },
]
