import type { BlogPost } from './types'

export const POSTS_DEVELOPERS: BlogPost[] = [
  {
    slug: 'developer-notes-replace-notion',
    category: 'developers',
    date: '2026-05-25',
    status: 'archived',
    readingTime: 6,
    author: 'Kition Team',
    title: 'Developer notes: replacing Notion with Kition',
    excerpt: 'Connect API docs, snippets, debug logs, ADRs, project tables, and Agent tasks in one developer workspace.',
    body: [
      {
        heading: 'Why Kition fits developers better',
        bullets: [
            'Markdown is already the technical lingua franca',
            'Changes remain easy to review alongside the codebase',
            'Agent can read your code repo directly',
            'Terminal and CLI integration feel native',
          ],
      },
      {
        heading: 'Suggested vault layout',
        bullets: [
            'tech/<project>/ — per-project notes',
            'snippets/ — reusable code blocks',
            'adr/ — architecture decision records',
            'incidents/ — post-mortems',
          ],
      },
    ],
    related: ['workspace-structure', 'tech-docs-snippets'],
  },
  {
    slug: 'tech-docs-snippets',
    category: 'developers',
    date: '2026-05-27',
    status: 'archived',
    readingTime: 5,
    author: 'Kition Team',
    title: 'Managing tech docs + code snippets',
    excerpt: 'A snippets table + a palette entry — "I wrote that snippet before" becomes a 2-second lookup.',
    body: [
      {
        heading: 'snippets table fields',
        bullets: [
            'title, language (select), code (rich text), tags',
            'usage_count (number) — +1 each time used',
            'context (text) — why it was written',
            'source_doc (doc-link) — which note',
          ],
      },
      {
        heading: 'Two ways the agent helps',
        bullets: [
            'Scan git log, suggest "new code from this week worth archiving"',
            'Filter snippets by the current document’s language on insert',
          ],
      },
    ],
    related: ['command-palette-guide', 'developer-notes-replace-notion'],
  },
  {
    slug: 'mcp-dev-tools',
    category: 'developers',
    date: '2026-05-29',
    status: 'archived',
    readingTime: 7,
    author: 'Kition Team',
    title: 'MCP servers that connect to your dev tooling',
    excerpt: 'GitHub, Linear, Sentry, Datadog — one config block plugs each into the agent. Real dev automation.',
    body: [
      {
        heading: 'Common MCP servers',
        bullets: [
            '`@modelcontextprotocol/server-github` — issues / PRs / file content',
            '`@linear/mcp` — ticket creation and comments',
            '`sentry-mcp` — error queries',
            '`datadog-mcp` — metrics / logs',
            'Custom stdio MCP server wrapping your internal API',
          ],
      },
      {
        heading: 'An end-to-end prompt',
        code: {
          lang: 'text',
          body: `When I say "triage", do:
1. List Sentry errors > 100 events in last 24h.
2. For each, search GitHub issues — link existing or create new.
3. Tag new ones with severity from Sentry impact.
4. Save a summary to Reports/triage-<date>.md.`,
        },
      },
    ],
    related: ['agent-mcp-setup', 'open-source-issue-triage'],
  },
  {
    slug: 'pr-review-checklist',
    category: 'developers',
    date: '2026-05-31',
    status: 'archived',
    readingTime: 5,
    author: 'Kition Team',
    title: 'Automating your PR review checklist',
    excerpt: 'A Markdown checklist + the agent walking it = "did I miss something" goes away.',
    body: [
      {
        heading: 'A checklist template',
        bullets: [
            'Behavior matches issue / PR description',
            'Tests added / updated for changes',
            'Error handling at the right boundary',
            'No new dependencies (unless declared)',
            'Logs don’t leak sensitive fields',
            'No breaking changes to existing API contracts (deprecation path documented)',
          ],
      },
      {
        heading: 'Let the agent walk it',
        paragraphs: [
            '"Read PR #1234 via the github MCP and walk the checklist in Templates/pr-review.md. For each item give: pass / fail / can’t tell, with a one-line reason."',
          ],
      },
    ],
    related: ['mcp-dev-tools', 'team-rfc-process'],
  },
  {
    slug: 'team-rfc-process',
    category: 'developers',
    date: '2026-06-02',
    status: 'archived',
    readingTime: 6,
    author: 'Kition Team',
    title: 'Running a team RFC process in Kition',
    excerpt: 'RFC = Markdown doc + a comment table + a state machine. Works for 5-30 people.',
    body: [
      {
        heading: 'An RFC template',
        bullets: [
            'Title / Author / Status / Decision date',
            'Problem',
            'Proposed solution',
            'Alternatives considered',
            'Open questions',
            'Decision',
          ],
      },
      {
        heading: 'Discussion flow',
        paragraphs: [
            'A `rfc_comments` table links to the RFC via doc-link, threaded by a thread field. The agent can generate a weekly "open questions across in-review RFCs."',
          ],
      },
    ],
    related: ['developer-notes-replace-notion', 'startup-meeting-action-items'],
  },
  {
    slug: 'side-project-ideas',
    category: 'developers',
    date: '2026-06-04',
    status: 'archived',
    readingTime: 4,
    author: 'Kition Team',
    title: 'Managing a side-project idea library',
    excerpt: '"I had this idea once" should not die in your head. One table, a monthly review, an agent for opportunity scans.',
    body: [
      {
        heading: 'Field design',
        bullets: [
            'title, one_line_pitch, audience, build_effort (select), excitement (1-5)',
            'last_revisited (date)',
            'related_ideas (multi doc-link)',
            'status (idea / sketching / building / shelved)',
          ],
      },
      {
        heading: 'A monthly agent task',
        paragraphs: [
            '"Scan ideas with last_revisited > 60 days, sort by excitement, give me the top 5 with a paragraph each on why it’s worth reviving now."',
          ],
      },
    ],
    related: ['developer-notes-replace-notion', 'agent-content-workflow'],
  },
  {
    slug: 'agent-cicd-integration',
    category: 'developers',
    date: '2026-06-06',
    status: 'draft',
    readingTime: 6,
    author: 'Kition Team',
    title: 'Wiring the agent into your CI / CD pipeline',
    excerpt: 'A future integration pattern for connecting CI events to reviewable Kition workflows.',
    body: [
      {
        heading: 'Publication status',
        bullets: [
          'Kition does not currently publish a standalone CLI or headless distribution.',
          'This article remains a private draft until a supported automation interface is released and documented.',
        ],
      },
      {
        heading: 'Guardrails',
        bullets: [
            'Require human approval to merge',
            'Hooks restrict which paths the agent can touch',
            'Stop after 3 failed fix attempts and ping you',
          ],
      },
    ],
    related: ['mcp-dev-tools', 'hooks-audit-compliance'],
  },
  {
    slug: 'open-source-issue-triage',
    category: 'developers',
    date: '2026-06-08',
    status: 'archived',
    readingTime: 5,
    author: 'Kition Team',
    title: 'Open-source: issue triage and reply templates',
    excerpt: 'OSS projects survive because issues don’t pile up. Let the agent filter, classify, and draft replies.',
    body: [
      {
        heading: 'Classification rules',
        bullets: [
            'bug-confirmed / bug-unconfirmed / question / feature / spam',
            'Translate non-English issues into a comment first',
            'Auto-close trivially-resolvable ones (e.g. outdated version) with a reply',
          ],
      },
      {
        heading: 'Where reply templates live',
        paragraphs: [
            '`Templates/issue-replies/<scenario>.md`. The agent picks a template, fills in specifics (versions, links), and posts via the GitHub MCP.',
          ],
      },
    ],
    related: ['mcp-dev-tools', 'pr-review-checklist'],
  },
]
