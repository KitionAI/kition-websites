import type { BlogPost } from './types'

export const POSTS_COMPARE: BlogPost[] = [
  {
    slug: 'kition-vs-notion-deep',
    category: 'compare',
    date: '2026-07-08',
    status: 'archived',
    readingTime: 9,
    author: 'Kition Team',
    title: 'Kition vs Notion deep dive: Agent execution vs cloud collaboration',
    excerpt: 'Not "which is better" but "which fits you." Four axes: content model, collaboration, Agent execution, and pricing.',
    body: [
      {
        heading: 'Content model',
        bullets: [
            'Notion: flexible blocks optimized for collaborative page composition',
            'Kition: Markdown documents plus typed `.ktable` records optimized for direct editing and automation',
            'Notion excels at visual page building; Kition connects documents and tables to Agent tools',
          ],
      },
      {
        heading: 'Collaboration',
        bullets: [
            'Notion: real-time co-edit + comments + mentions — long-standing strength',
            'Kition: async collaboration — via Git sync, PR/diff review',
            'For teams under 5 or solo, the gap rarely matters',
          ],
      },
      {
        heading: 'AI integration',
        bullets: [
            'Notion AI: inline — select text → generate / rewrite / translate',
            'Kition Agent: orchestrated — tools, full-vault read, cross-table ops, long-running tasks',
            'Notion AI excels at paragraph-level help; Kition Agent excels at workflow automation',
          ],
      },
      {
        heading: 'Pricing',
        bullets: [
            'Notion: subscription + AI add-on',
            'Kition: one-time purchase + bring-your-own model cost',
            'The bigger the team, the bigger the gap — see the small-team cost piece',
          ],
      },
    ],
    related: ['small-team-replace-notion-cost', 'migrate-from-notion'],
  },
  {
    slug: 'kition-vs-obsidian-deep',
    category: 'compare',
    date: '2026-07-10',
    status: 'archived',
    readingTime: 8,
    author: 'Kition Team',
    title: 'Kition vs Obsidian deep dive: built-in AI vs plugin ecosystem',
    excerpt: 'Two Markdown workspaces. Obsidian assembles capabilities via plugins; Kition builds documents, tables, Agent, and workflows into the core.',
    body: [
      {
        heading: 'Shared DNA',
        bullets: [
            'Both provide Markdown-based editing',
            'Both support backlinks + graph',
            'Both work with Git sync',
          ],
      },
      {
        heading: 'Where they differ',
        bullets: [
            'Obsidian tables = Dataview plugin (query-style, not real tables)',
            'Kition tables = first-class (Grid / Kanban / Calendar / field types / AI fields)',
            'Obsidian AI = third-party plugins (Smart Connections / Copilot, etc.)',
            'Kition AI = agent in the core (tools, hooks, subagents, MCP)',
            'Obsidian rewards customization; Kition rewards out-of-the-box',
          ],
      },
      {
        heading: 'When to stay on Obsidian',
        paragraphs: [
            'If you have invested hours in plugins, CSS, and Templater scripts, stay. Kition targets people who want documents, tables, workflows, and Agent tools integrated out of the box.',
          ],
      },
    ],
    related: ['migrate-from-obsidian', 'tables-vs-notion-db'],
  },
  {
    slug: 'kition-vs-cursor-deep',
    category: 'compare',
    date: '2026-07-12',
    status: 'archived',
    readingTime: 7,
    author: 'Kition Team',
    title: 'Kition vs Cursor deep dive: knowledge work vs coding work',
    excerpt: 'Cursor is an agent IDE for code. Kition is an agent workspace for notes, tables, workflows. Same DNA, different aim.',
    body: [
      {
        heading: 'A shared ancestor',
        paragraphs: [
            'Both inherit the Claude Code / agent-first editor pattern: plan, tool calls, multi-step tasks, hooks.',
          ],
      },
      {
        heading: 'Main differences',
        bullets: [
            'Cursor optimizes: completions, cross-file patching, LSP integration',
            'Kition optimizes: Markdown editing, tables / AI fields, knowledge retrieval',
            'Cursor is not for business docs / weekly reports / CRM',
            'Kition is not for editing your React project (use Cursor)',
          ],
      },
      {
        heading: 'They coexist',
        paragraphs: [
            'We see users keep "code stuff" in Cursor and "non-code stuff" in Kition — two separate vaults.',
          ],
      },
    ],
    related: ['developer-notes-replace-notion', 'agent-cicd-integration'],
  },
  {
    slug: 'kition-vs-claude-desktop',
    category: 'compare',
    date: '2026-07-14',
    status: 'archived',
    readingTime: 6,
    author: 'Kition Team',
    title: 'Kition vs Claude Desktop: agent + workspace vs agent only',
    excerpt: 'Claude Desktop is chat-first; Kition is workspace-first. The former is great at chat; the latter ships artifacts.',
    body: [
      {
        heading: 'Core positioning',
        bullets: [
            'Claude Desktop = great chat surface + MCP support',
            'Kition = notes / tables / agent in one workspace',
            'One solves "I want to chat"; the other solves "I want AI to work for me continuously"',
          ],
      },
      {
        heading: 'When to choose Kition',
        bullets: [
            'You want to crystallize AI conversations into structured docs / tables',
            'You need long-running multi-tool agent tasks',
            'You need swappable models, structured project context, and audit Hooks',
          ],
      },
    ],
    related: ['claude-as-agent-driver', 'configure-ai-provider'],
  },
  {
    slug: 'kition-vs-chatgpt-desktop',
    category: 'compare',
    date: '2026-07-16',
    status: 'archived',
    readingTime: 6,
    author: 'Kition Team',
    title: 'Kition vs ChatGPT Desktop: chat history vs vault crystallization',
    excerpt: 'ChatGPT history isn’t "work product." Kition lands AI output into a searchable, structured vault.',
    body: [
      {
        heading: 'Why chat-only falls short',
        bullets: [
            'ChatGPT history piles up per conversation; finding old output relies on Ctrl-F',
            'No persistent, structured memory across conversations',
            'Archiving AI output? Manual copy-paste',
          ],
      },
      {
        heading: 'How Kition solves it',
        bullets: [
            'Agent output lands directly into vault docs / table rows',
            '`Notes/agent-sessions/` archives important sessions automatically',
            'Search across the entire vault — including past AI artifacts',
          ],
      },
    ],
    related: ['agent-organize-vault', 'gpt5-as-agent-driver'],
  },
  {
    slug: 'kition-vs-reflect',
    category: 'compare',
    date: '2026-07-18',
    status: 'archived',
    readingTime: 6,
    author: 'Kition Team',
    title: 'Kition vs Reflect: two takes on linked notes + AI',
    excerpt: 'Reflect emphasizes linked notes with GPT assistance. Kition emphasizes Agent execution, tables, and workflows.',
    body: [
      {
        heading: 'Comparison axes',
        bullets: [
            'Work model: Reflect focuses on linked notes; Kition connects documents, tables, and workflows',
            'AI style: Reflect = summarize / rewrite / link suggestions; Kition = agent + tools + table ops',
            'Structure: Reflect leans freeform; Kition adds tables + hooks + MCP',
            'Pricing: Reflect subscription; Kition one-off + model cost',
          ],
      },
      {
        heading: 'Choosing guide',
        paragraphs: [
            'Mostly journaling / freeform thinking → Reflect feels great. Need structured data + long-running agents → Kition.',
          ],
      },
    ],
    related: ['wikilinks-101', 'obsidian-style-editor'],
  },
  {
    slug: 'kition-vs-roam',
    category: 'compare',
    date: '2026-07-20',
    status: 'archived',
    readingTime: 6,
    author: 'Kition Team',
    title: 'Kition vs Roam Research: block refs vs Markdown + tables',
    excerpt: 'Roam’s block-refs left a deep mark. Kition picks Markdown + tables — broader reach and easier migration.',
    body: [
      {
        heading: 'Philosophy split',
        bullets: [
            'Roam: every bullet is an atomic unit; everything is block-ref games',
            'Kition: docs as the unit, plus tables / wikilinks / embeds',
            'Roam makes "atomic thinking" feel great through block references',
            'Kition favors long-form documents linked to structured tables and Agent tasks',
          ],
      },
      {
        heading: 'Migration reality',
        paragraphs: [
            'We have seen users migrate off Roam — the main pain is block refs becoming "plain text + annotations." If your Roam use is page-centric with block refs as accents, migration is easy; the other way around, hard.',
          ],
      },
    ],
    related: ['wikilinks-101', 'csv-import-export'],
  },
  {
    slug: 'kition-vs-logseq',
    category: 'compare',
    date: '2026-07-22',
    status: 'draft',
    readingTime: 6,
    author: 'Kition Team',
    title: 'Kition vs Logseq: open-source outliner vs commercial agent workspace',
    excerpt: 'Logseq is an open-source outliner with a strong research community; Kition targets connected documents, tables, and Agent workflows.',
    body: [
      {
        heading: 'Key contrasts',
        bullets: [
            'Logseq: free, open-source, community-driven; Kition: commercial, team-supported',
            'Logseq: outliner as the central UX; Kition: doc-first + tables',
            'Logseq AI: plugin / experimental; Kition AI: built-in agent + hooks + MCP',
            'Automation: Logseq through plugins; Kition through Agent tools, Hooks, MCP, and workflows',
          ],
      },
      {
        heading: 'Choosing guide',
        paragraphs: [
            'Like open source / outliner thinking / don’t need an agent → Logseq. Want workflow automation + tables + paid support → Kition.',
          ],
      },
    ],
    related: ['agent-tools-catalog', 'workspace-structure'],
  },
]
