import type { BlogCategory } from './types'

// Accent color encodes the category group, not the individual topic:
//   bg-tint-mint (teal)     → product features & how-to
//   bg-tint-sky (blue)      → by audience / persona
//   bg-tint-lavender (purple) → compare & migrate
export const BLOG_CATEGORIES: BlogCategory[] = [
  // Product features & how-to → teal
  {
    slug: 'getting-started',
    label: 'Getting started',
    description: 'Install, first-run, migration, and core concepts — Kition from zero.',
    tint: 'bg-tint-mint',
  },
  {
    slug: 'ai-agent',
    label: 'AI agent deep dives',
    description: 'Plan mode, hooks, subagents, MCP — get the agent to actually ship.',
    tint: 'bg-tint-mint',
  },
  {
    slug: 'data-tables',
    label: 'Data tables',
    description: 'Fields, views, AI field, CSV — structured data back inside your vault.',
    tint: 'bg-tint-mint',
  },
  {
    slug: 'markdown',
    label: 'Documents & Markdown',
    description: 'Wikilinks, callouts, palette, templates — Obsidian-style writing.',
    tint: 'bg-tint-mint',
  },
  {
    slug: 'models',
    label: 'Models & providers',
    description: 'OpenAI, Anthropic, common compatible providers, and local models — how to pick.',
    tint: 'bg-tint-mint',
  },
  {
    slug: 'advanced',
    label: 'Advanced / Hooks / MCP',
    description: 'Hooks, MCP server configuration, custom tool development — power users.',
    tint: 'bg-tint-mint',
  },
  // By audience / persona → blue
  {
    slug: 'creators',
    label: 'Creators',
    description: 'Xiaohongshu, newsletters, YouTube, blogs — AI-accelerated creation.',
    tint: 'bg-tint-sky',
  },
  {
    slug: 'developers',
    label: 'Developers',
    description: 'Tech notes, PR review, RFCs, CI — agent meets engineering.',
    tint: 'bg-tint-sky',
  },
  {
    slug: 'researchers',
    label: 'Researchers',
    description: 'Literature review, PDF RAG, Zotero, paper writing — academic flows.',
    tint: 'bg-tint-sky',
  },
  {
    slug: 'teams',
    label: 'Teams & consultants',
    description: 'Consulting, sales, PM, HR, lawyers, startups — operating workflows.',
    tint: 'bg-tint-sky',
  },
  // Compare & migrate → purple
  {
    slug: 'compare',
    label: 'Compare & migrate',
    description: 'Deep dives: Kition vs Notion / Obsidian / Cursor / ChatGPT.',
    tint: 'bg-tint-lavender',
  },
]

export function getCategory(slug: string) {
  return BLOG_CATEGORIES.find((c) => c.slug === slug)
}
