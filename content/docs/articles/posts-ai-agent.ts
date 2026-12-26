import type { BlogPost } from './types'

export const POSTS_AI_AGENT: BlogPost[] = [
  {
    slug: 'what-can-ai-agent-do',
    category: 'ai-agent',
    date: '2026-02-02',
    status: 'archived',
    readingTime: 7,
    author: 'Kition Team',
    title: 'The Kition AI agent in one map: what it can really do',
    excerpt: 'Not just another "chatbot that writes emails." It runs commands, patches files, browses, talks to MCP, edits tables.',
    body: [
      {
        heading: 'Mental model',
        paragraphs: [
            'The agent has six first-class tool families: filesystem, execution, documents, web, browser, tables, plus MCP for external systems. It plans, executes, then reports — that is the difference from "AI chat."',
          ],
      },
      {
        heading: 'Tasks it can actually do',
        bullets: [
            'Sort 30 scattered docs into topic folders',
            'Scrape a webpage → save it → summarize → draft a newsletter entry',
            'Run your project tests, paste failing stacks back into the doc',
            'Use the Linear MCP to list "tickets assigned to me"',
            'Open Xiaohongshu via browser, scrape recent comments, classify them in a table',
          ],
      },
      {
        heading: 'What it cannot do',
        paragraphs: [
            'It is not AGI. Hard judgment calls (should we email the client?) still need your review. Every file edit is shown as a diff first. That is a deliberate design, not a limitation.',
          ],
      },
    ],
    related: ['agent-tools-catalog', 'agent-plan-mode'],
  },
  {
    slug: 'agent-organize-vault',
    category: 'ai-agent',
    date: '2026-02-04',
    status: 'archived',
    readingTime: 6,
    author: 'Kition Team',
    title: 'Let the agent reorganize your messy vault',
    excerpt: '200 messy notes in Inbox? One prompt to classify, rename, and add frontmatter.',
    body: [
      {
        heading: 'A prompt template',
        code: {
          lang: 'text',
          body: `Read Inbox/. Group files by topic (max 6 groups).
For each file:
  - add YAML frontmatter with: title, topic, created_date
  - rename file as <topic>/<kebab-case-title>.md
  - keep original content unchanged

Run as a plan: propose first, ask before moving anything.`,
        },
      },
      {
        heading: 'Why this works',
        bullets: [
            'It uses filesystem tools to read all files; the LLM derives topics',
            'Plan mode lets you intervene: "no, merge topic 3 and 4"',
            'All renames / moves are patches — one click to revert',
          ],
      },
    ],
    related: ['agent-plan-mode', 'agent-tools-catalog'],
  },
  {
    slug: 'agent-save-web',
    category: 'ai-agent',
    date: '2026-02-06',
    status: 'archived',
    readingTime: 5,
    author: 'Kition Team',
    title: 'Save any web page to your vault, in one prompt',
    excerpt: '`web_article_save` extracts the article, lands it as Markdown, files it in your vault.',
    body: [
      {
        heading: 'One-liner',
        code: {
          lang: 'text',
          body: 'Save this article to Inbox/clips/: https://example.com/long-essay',
        },
      },
      {
        heading: 'What happens under the hood',
        bullets: [
            'web_fetch grabs HTML',
            'Readability extracts the article body (drops nav, ads, related)',
            'HTML → Markdown, code and images preserved',
            'YAML frontmatter added: source, saved_at',
            'Saved to the target directory',
          ],
      },
      {
        heading: 'Dynamic sites: use the browser',
        paragraphs: [
            'For JS-rendered sites (Xiaohongshu / Twitter), say "use browser_open first, then save the article" — the agent switches to the real Chromium session.',
          ],
      },
    ],
    related: ['browser-agent-xhs', 'agent-tools-catalog'],
  },
  {
    slug: 'agent-tools-catalog',
    category: 'ai-agent',
    date: '2026-02-08',
    status: 'archived',
    readingTime: 8,
    author: 'Kition Team',
    title: 'The complete agent toolset, organized',
    excerpt: 'A cheat-sheet of six tool families with common usage — perfect for copy-pasting into agent system prompts.',
    body: [
      {
        heading: 'Filesystem',
        bullets: [
            'read_file / write_file / list_dir / search_files',
            'Use for: archiving, batch renames, content search',
          ],
      },
      {
        heading: 'Execution',
        bullets: [
            'run_command / apply_patch',
            'Use for: tests, git ops, scripts',
          ],
      },
      {
        heading: 'Document',
        bullets: [
            'document_patch / document_outline',
            'Use for: agent edits to drafts, outline generation',
          ],
      },
      {
        heading: 'Web',
        bullets: [
            'web_search / web_fetch / web_article_save',
            'Use for: research, clipping',
          ],
      },
      {
        heading: 'Browser',
        bullets: [
            'browser_open / browser_navigate / browser_search / browser_screenshot',
            'Use for: logged-in sites, dynamic content, UI screenshots',
          ],
      },
      {
        heading: 'Tables',
        bullets: [
            'data_table_records / data_table_add_records / data_table_query',
            'Use for: CRM, issue boards, content calendar',
          ],
      },
      {
        heading: 'MCP',
        bullets: [
            'list_mcp_resources / read_mcp_resource / tool_search',
            'Use for: Linear / Notion / GitHub / internal systems',
          ],
      },
    ],
    related: ['what-can-ai-agent-do', 'agent-mcp-setup'],
  },
  {
    slug: 'agent-weekly-reports',
    category: 'ai-agent',
    date: '2026-02-10',
    status: 'archived',
    readingTime: 5,
    author: 'Kition Team',
    title: 'Generating weekly and daily reports with the agent',
    excerpt: 'Let the agent scan this week’s commits, doc edits, and ticket status → produce a templated draft.',
    body: [
      {
        heading: 'A prompt that works',
        code: {
          lang: 'text',
          body: `Generate this week's status report:
- git log of repo X in past 7 days
- modified docs in Notes/ in past 7 days
- Linear tickets closed by me this week (via MCP)
- use Templates/weekly-report.md as the structure
- save as Reports/2026-W14.md`,
        },
      },
      {
        heading: 'A recommended template',
        bullets: [
            '## Progress (what shipped)',
            '## Blockers',
            '## Next week',
            '## Metrics (if any)',
            '## Thoughts',
          ],
      },
    ],
    related: ['agent-content-workflow', 'agent-tools-catalog'],
  },
  {
    slug: 'ai-write-blog-flow',
    category: 'ai-agent',
    date: '2026-02-12',
    status: 'archived',
    readingTime: 8,
    author: 'Kition Team',
    title: 'The full flow: letting AI co-write your tech blog',
    excerpt: 'From topic → outline → research → first draft → revision → publish — where the agent fits at each step.',
    body: [
      {
        heading: 'A six-step workflow',
        bullets: [
            '1. web_search to learn what readers actually query',
            '2. plan mode to outline — you approve',
            '3. Agent clips 3-5 reference articles into the vault',
            '4. Agent writes the first draft (patches a new `.md`)',
            '5. You rewrite ~30%, agent polishes voice',
            '6. Hooks auto-generate OG image + short link on save',
          ],
      },
      {
        heading: 'Things to never delegate',
        paragraphs: [
            'Opinion. Lived experience. Stance. These must come from you. AI is an amplifier and collaborator. Otherwise you are publishing templates, not writing.',
          ],
      },
    ],
    related: ['creator-end-to-end-workflow', 'system-prompt-principles'],
  },
  {
    slug: 'agent-plan-mode',
    category: 'ai-agent',
    date: '2026-02-14',
    status: 'archived',
    readingTime: 6,
    author: 'Kition Team',
    title: 'Plan mode: letting the agent decompose hard tasks',
    excerpt: 'update_plan makes the agent break a big goal into 5-10 actionable steps; you can interrupt and rewrite any step.',
    body: [
      {
        heading: 'When to use plan mode',
        bullets: [
            'Task spans multiple tools (files + web + tables)',
            'Failure is costly (deleting lots of files)',
            'You want "show me the plan first"',
            'There are real judgment calls inside the task',
          ],
      },
      {
        heading: 'Pair with goal mode for long jobs',
        paragraphs: [
            '`create_goal` adds token / time budgets to long-running tasks — it stops at the limit. You can then approve continuation or adjust. Prevents runaway token spend.',
          ],
      },
    ],
    related: ['agent-organize-vault', 'system-prompt-principles'],
  },
  {
    slug: 'browser-agent-xhs',
    category: 'ai-agent',
    date: '2026-02-16',
    status: 'archived',
    readingTime: 7,
    author: 'Kition Team',
    title: 'Browser agent in practice: scraping Xiaohongshu into Kition',
    excerpt: 'Xiaohongshu has no public API. Kition’s real Chromium browser agent logs in, scrapes content, and files it.',
    body: [
      {
        heading: 'First login',
        paragraphs: [
            '`browser_open https://www.xiaohongshu.com` opens a session — scan the QR with your phone once. Cookies persist; the agent reuses that login.',
          ],
      },
      {
        heading: 'A scraping flow',
        code: {
          lang: 'text',
          body: `Open xiaohongshu.com.
Search "AI workspace".
For top 10 results:
  - open note
  - extract title, author, hashtags, body, like_count
  - save into Tables/xhs_notes
  - download images to Resources/xhs/<note_id>/`,
        },
      },
      {
        heading: 'Heads up',
        bullets: [
            'Respect ToS — personal research is fine; scraping at scale needs legal review',
            'Use Hooks to rate-limit browser tool calls',
            'Don’t republish scraped content as your own',
          ],
      },
    ],
    related: ['agent-save-web', 'xhs-viral-copy-sop'],
  },
  {
    slug: 'agent-hooks-intro',
    category: 'ai-agent',
    date: '2026-02-18',
    status: 'archived',
    readingTime: 8,
    author: 'Kition Team',
    title: 'Agent hooks 101: PreToolUse / PostToolUse',
    excerpt: 'Six lifecycle points, each can run a shell script: audit, cache, block, rewrite.',
    body: [
      {
        heading: 'Example: audit every web_fetch',
        code: {
          lang: 'json',
          body: `{
  "PreToolUse": {
    "web_fetch": ".kition/scripts/log-fetch.sh"
  }
}`,
        },
      },
      {
        heading: 'When to use each',
        bullets: [
            'PreToolUse: intercept / rewrite / deny a call',
            'PostToolUse: cache, transform, report',
            'SessionStart: bootstrap (pull latest schemas)',
            'Stop: clean up, persist results',
            'UserPromptSubmit: translate user input into your DSL',
            'Notification: push alerts to Slack',
          ],
      },
    ],
    related: ['hooks-deep-guide', 'hooks-audit-compliance'],
  },
  {
    slug: 'subagents-collaboration',
    category: 'ai-agent',
    date: '2026-02-20',
    status: 'archived',
    readingTime: 7,
    author: 'Kition Team',
    title: 'Subagent collaboration: parallel work patterns',
    excerpt: 'The main agent spawns up to 4 concurrent subagents; depth ≤ 2 — balanced parallelism without runaway recursion.',
    body: [
      {
        heading: 'Three patterns',
        bullets: [
            'Map: batch (10 drafts, each subagent handles one)',
            'Multi-perspective: review (one subagent checks facts, one tone, one SEO)',
            'Research: divergent search (5 query different sources, main agent synthesizes)',
          ],
      },
      {
        heading: 'Tool semantics',
        bullets: [
            'spawn_agent: dispatch',
            'send_input / send_message: communicate',
            'wait_agent: await result',
            'close_agent: tear down',
            'list_agents: who is running',
            'resume_agent: pick up a paused one',
          ],
      },
    ],
    related: ['agent-plan-mode', 'system-prompt-principles'],
  },
  {
    slug: 'agent-mcp-setup',
    category: 'ai-agent',
    date: '2026-07-21',
    status: 'archived',
    updated: '2026-07-21',
    readingTime: 7,
    author: 'Kition Team',
    title: 'Wire MCP servers into the agent: Linear / Notion / GitHub',
    excerpt: 'One config block; the agent immediately gains every resource and tool the MCP server exposes.',
    searchIndexable: false,
    body: [
      {
        heading: 'What MCP changes in an agent workflow',
        paragraphs: [
          'Model Context Protocol gives an agent a standard way to discover and call tools exposed by another process or service. Instead of building a Kition-specific GitHub integration, a separate MCP server can expose operations such as reading pull requests, creating issues, or searching repositories. Kition mounts the server and presents its capabilities to the agent through the same permission model used for built-in tools.',
          'This separation matters operationally. The MCP server owns authentication and API-specific behavior. Kition owns the agent session, permissions, and user interaction. You can replace the server, restrict it, or remove it without changing the vault content or teaching the model a new proprietary integration format.',
        ],
      },
      {
        heading: 'Choose the transport deliberately',
        bullets: [
          '`stdio` starts a local subprocess and communicates over standard input and output. It is the common choice for npm, Python, or company CLI-based servers running on the same machine.',
          '`sse` connects to a long-lived remote server using Server-Sent Events. Use it when the provider requires a persistent event stream.',
          '`http` uses ordinary HTTP request and response semantics. It fits stateless internal services and centrally operated MCP gateways.',
        ],
        paragraphs: [
          'Start with `stdio` for local experimentation because the process boundary and logs are easy to inspect. For team deployment, a managed HTTP service can centralize updates and policy, but it also introduces network availability, authentication, and server-side logging concerns.',
        ],
      },
      {
        heading: 'A safer example configuration',
        paragraphs: [
          'MCP servers are configured in `<vault>/.kition/mcp.json`. Keep secrets out of the JSON file. Reference environment variables or Kition keychain entries so the vault remains safe to back up or commit.',
        ],
        code: {
          lang: 'json',
          body: `{
  "mcpServers": {
    "github": {
      "transport": "stdio",
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-github"],
      "env": {
        "GITHUB_TOKEN": "\${kition:secret:github-mcp-token}"
      }
    },
    "analytics-readonly": {
      "transport": "stdio",
      "command": "uvx",
      "args": [
        "mcp-server-postgres",
        "postgres://reader@localhost:5432/analytics"
      ]
    },
    "internal-tools": {
      "transport": "http",
      "url": "https://mcp.internal.example.com",
      "headers": {
        "Authorization": "Bearer $INTERNAL_MCP_TOKEN"
      }
    }
  }
}`,
        },
      },
      {
        heading: 'Mount one server at a time',
        paragraphs: [
          'Do not begin by mounting every server you can find. Each server expands the tool surface the model must reason about and adds another dependency with its own credentials, release cycle, and failure modes. Start with one narrow workflow and one narrowly scoped credential.',
        ],
        bullets: [
          'For GitHub, begin with read-only repository access before granting issue or pull-request writes.',
          'For Linear or Jira, limit the token to one workspace or project when the provider supports it.',
          'For Notion, share only the pages or databases the integration actually needs.',
          'For databases, use a read-only database role and point it at a replica or analytics schema.',
          'For internal tools, expose task-specific operations instead of a generic arbitrary HTTP request tool.',
        ],
      },
      {
        heading: 'Reload and verify discovery',
        paragraphs: [
          'After saving the configuration, restart the agent panel or use Settings → Agent → MCP → Reload. Ask the agent what MCP tools are available and verify that the expected server-prefixed names appear. Discovery proves that the protocol handshake worked; it does not prove the credential has permission to complete a real request.',
          'Run one read-only smoke test, such as listing repositories, fetching a known issue, or querying a harmless table. Confirm the result against the source system. Only then test a write operation, and keep the first write reversible, such as creating a labeled test issue that can be deleted manually.',
        ],
      },
      {
        heading: 'Apply permissions before normal use',
        paragraphs: [
          'Treat an MCP tool like any other executable capability. Configure allow, ask, or deny rules per server and per operation. A read-only search tool may be safe to allow automatically. Creating an issue, sending a message, updating a document, or executing a deployment should normally ask for confirmation until the workflow has been reviewed.',
          'The credential is also a permission boundary. Agent-side confirmation cannot compensate for an administrator token with access to every repository or production database. Use least-privilege tokens, short expirations where possible, provider-side audit logs, and separate credentials for development and production.',
        ],
      },
      {
        heading: 'Troubleshoot by layer',
        bullets: [
          '**Process startup:** if a stdio server never appears, open MCP logs and verify that the command exists in the application environment. Desktop applications often have a different `PATH` from your terminal, so an absolute command path may be required.',
          '**Protocol handshake:** JSON written to stdout by debug logging can corrupt stdio communication. Send diagnostics to stderr and ensure the server version speaks a compatible MCP protocol.',
          '**Authentication:** a `401` or `403` usually means the environment or keychain reference did not resolve, the token expired, or the provider scope is too narrow.',
          '**Tool discovery:** if the server connects but exposes no tools, inspect whether it provides resources only, requires additional configuration, or failed while loading its capability list.',
          '**Tool execution:** validate input arguments and provider-side errors. A discovered tool can still reject a repository name, database query, or unsupported operation.',
          '**Network and TLS:** for remote servers, confirm DNS, proxy, certificate trust, and whether the application can reach the endpoint outside your interactive shell.',
        ],
      },
      {
        heading: 'Production checklist',
        bullets: [
          'Pin or review server package versions instead of silently trusting the latest package on every launch.',
          'Document the server owner, source repository, transport, scopes, and renewal procedure.',
          'Store secrets in the OS keychain or a managed environment, never directly in the vault JSON.',
          'Prefer read-only credentials and explicit write confirmations.',
          'Set timeouts so a broken remote service does not stall the entire agent task.',
          'Review MCP logs for sensitive payloads before forwarding them to centralized logging.',
          'Test server upgrades in a separate vault before rolling them into a team workflow.',
          'Keep a manual fallback for business-critical actions when the server or upstream API is unavailable.',
        ],
      },
      {
        heading: 'Where to continue',
        paragraphs: [
          'Use the full [MCP server setup documentation](/docs/agent/mcp-setup) for configuration details and the [MCP feature overview](/features/mcp) for the product model. Before granting writes, review [Agent permissions](/docs/agent/agent-permissions) and [Agent tool calls](/docs/agent/agent-tool-calls). Those pages cover the controls that should surround any external integration.',
        ],
      },
    ],
    related: ['mcp-server-config', 'mcp-dev-tools'],
  },
  {
    slug: 'system-prompt-principles',
    category: 'ai-agent',
    date: '2026-02-24',
    status: 'archived',
    readingTime: 8,
    author: 'Kition Team',
    title: '10 principles for high-quality agent system prompts',
    excerpt: 'Not the "act as an expert" cliché. These are lessons from agents that actually ship in production.',
    body: [
      {
        heading: '10 principles',
        bullets: [
            '1. Clearly define role and boundaries ("you are a writing assistant, not legal counsel")',
            '2. Enumerate available tools and when to call each',
            '3. Add confirmation gates for destructive operations',
            '4. Constrain reply format ("plan, then act, then 1-paragraph summary")',
            '5. Provide 1-2 full example dialogues',
            '6. State hard nos explicitly ("never force-push")',
            '7. Ask the user when uncertain — do not guess',
            '8. Fail-safes belong in the prompt ("stop after 3 tool failures and report")',
            '9. Keep it under ~8K tokens; everything else is lower priority',
            '10. Test, iterate, and version your prompt',
          ],
      },
    ],
    related: ['agent-plan-mode', 'hooks-deep-guide'],
  },
]
