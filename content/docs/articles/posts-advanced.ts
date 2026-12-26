import type { BlogPost } from './types'

export const POSTS_ADVANCED: BlogPost[] = [
  {
    slug: 'hooks-deep-guide',
    category: 'advanced',
    date: '2026-07-24',
    status: 'draft',
    readingTime: 8,
    author: 'Kition Team',
    title: 'Kition Hooks: events, filters, side-effects',
    excerpt: 'Hooks are the agent middleware — slot code before/after tool calls to control behavior and emit audit trails.',
    body: [
      {
        heading: 'Five hook events',
        bullets: [
            'PreToolUse — before a tool call; can block or rewrite args',
            'PostToolUse — after a tool call; typical use is audit / notify',
            'UserPromptSubmit — before user submits a prompt; can inject context',
            'Stop — agent ends naturally; cleanup hook',
            'Notification — agent needs user input — can forward to external systems',
          ],
      },
      {
        heading: 'A hook that blocks Bash from making outbound requests',
        code: {
          lang: 'json',
          body: `{
  "PreToolUse": [{
    "matcher": "Bash",
    "hooks": [{
      "type": "command",
      "command": "node check-no-curl.js"
    }]
  }]
}`,
        },
      },
      {
        heading: 'Design principles',
        bullets: [
            'Pre = prevention, Post = record',
            'Don’t do heavy work in a hook (it runs synchronously)',
            'A failing hook blocks the agent by default — mind the timeout',
            'Write hook logs into the vault for postmortems',
          ],
      },
    ],
    related: ['agent-hooks-intro', 'hooks-audit-compliance'],
  },
  {
    slug: 'mcp-server-config',
    category: 'advanced',
    date: '2026-07-26',
    status: 'draft',
    readingTime: 8,
    author: 'Kition Team',
    title: 'Complete guide to configuring MCP servers',
    excerpt: 'stdio / SSE / HTTP transports; auth, timeouts, scopes — from beginner to production-grade.',
    body: [
      {
        heading: 'Three transports',
        bullets: [
            'stdio — local subprocess, simplest, safe',
            'SSE — server-sent events, ideal for remote services',
            'HTTP — standard request/response, fits stateless services',
          ],
      },
      {
        heading: 'A complete config',
        code: {
          lang: 'json',
          body: `{
  "mcpServers": {
    "github": {
      "transport": "stdio",
      "command": "npx",
      "args": ["@modelcontextprotocol/server-github"],
      "env": { "GITHUB_TOKEN": "$GITHUB_TOKEN" },
      "timeout": 30000
    },
    "internal-api": {
      "transport": "http",
      "url": "https://mcp.internal/v1",
      "headers": { "Authorization": "Bearer $INTERNAL_KEY" }
    }
  }
}`,
        },
      },
      {
        heading: 'Production lessons',
        bullets: [
            'Set per-server timeouts',
            '`scope` field restricts available tools to prevent misuse',
            'Remote MCP: prefer mTLS / short-lived tokens',
            'Track the server list in vault docs under version control',
          ],
      },
    ],
    related: ['agent-mcp-setup', 'mcp-dev-tools'],
  },
  {
    slug: 'hooks-audit-compliance',
    category: 'advanced',
    date: '2026-07-28',
    status: 'draft',
    readingTime: 7,
    author: 'Kition Team',
    title: 'Using hooks for audit and compliance',
    excerpt: 'Law, healthcare, education need "every agent action traceable." Hooks + log hashing = a low-cost audit setup.',
    body: [
      {
        heading: 'Audit hook template',
        code: {
          lang: 'json',
          body: `{
  "PostToolUse": [{
    "matcher": "*",
    "hooks": [{
      "type": "command",
      "command": "node audit.js"
    }]
  }],
  "UserPromptSubmit": [{
    "hooks": [{ "type": "command", "command": "node audit.js" }]
  }]
}`,
        },
      },
      {
        heading: 'What audit.js does',
        bullets: [
            'Read the event JSON from stdin (event type, tool, args, file path)',
            'Append to `Vault/.audit/<YYYY-MM-DD>.jsonl` — one line each',
            'SHA-256 each line, store in `audit.log.sha`',
            'Optional: forward to a compliance webhook',
          ],
      },
      {
        heading: 'When this matters',
        paragraphs: [
            'Law firms, healthcare, listed-company finance — "what did AI do for me" must be answerable. Hooks let you produce "30-day agent action log" on demand.',
          ],
      },
    ],
    related: ['hooks-deep-guide', 'hooks-audit-compliance'],
  },
  {
    slug: 'custom-tool-development',
    category: 'advanced',
    date: '2026-07-30',
    status: 'draft',
    readingTime: 8,
    author: 'Kition Team',
    title: 'Building a custom agent tool: from schema to deployment',
    excerpt: 'When built-ins aren’t enough, write your own. 10 lines + a JSON schema = one new agent capability.',
    body: [
      {
        heading: 'A tool has three pieces',
        bullets: [
            'name — what the agent calls it',
            'description — tells the model when to use it',
            'input_schema — JSON schema for arguments',
          ],
      },
      {
        heading: 'A minimal example (stdio MCP server)',
        code: {
          lang: 'typescript',
          body: `import { Server } from '@modelcontextprotocol/sdk/server'

const server = new Server({ name: 'word-count', version: '0.1.0' })

server.setRequestHandler('tools/list', () => ({
  tools: [{
    name: 'word_count',
    description: 'Count words in a string',
    inputSchema: {
      type: 'object',
      properties: { text: { type: 'string' } },
      required: ['text'],
    },
  }],
}))

server.setRequestHandler('tools/call', async (req) => {
  const text = req.params.arguments.text as string
  return { content: [{ type: 'text', text: String(text.split(/\\s+/).length) }] }
})

server.connect(/* stdio */)`,
        },
      },
      {
        heading: 'Production tips',
        bullets: [
            'Be specific in `description` — it drives model routing',
            'Prefer many single-purpose tools to one giant Swiss-army tool',
            'Make side effects idempotent (agents retry)',
            'Add metrics per tool — see which fire often and which never do',
          ],
      },
    ],
    related: ['mcp-server-config', 'agent-tools-catalog'],
  },
]
