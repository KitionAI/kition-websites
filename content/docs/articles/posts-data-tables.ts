import type { BlogPost } from './types'

export const POSTS_DATA_TABLES: BlogPost[] = [
  {
    slug: 'tables-vs-notion-db',
    category: 'data-tables',
    date: '2026-02-26',
    status: 'archived',
    readingTime: 6,
    author: 'Kition Team',
    title: 'Kition tables vs Notion databases: what differs',
    excerpt: 'Same Grid / Kanban / Calendar views — with typed `.ktable` records the Agent can query and update directly.',
    body: [
      {
        heading: 'Data model',
        paragraphs: [
            'Kition tables use typed fields and saved views built for both direct editing and Agent operations. Each table can be imported from or exported to CSV, JSON, and Parquet for reporting and migration.',
          ],
      },
      {
        heading: 'AI surface',
        paragraphs: [
            'Notion AI is "Q&A + block generation." The Kition agent uses `data_table_records` and friends to actually CRUD: tell it "close all tickets where status=done and owner=me," and it does.',
          ],
      },
      {
        heading: 'Portability',
        bullets: [
            'CSV import / export in one click',
            'Review field mappings before import',
            'Use JSON or Parquet for downstream analysis',
          ],
      },
    ],
    related: ['kition-vs-notion-deep', 'field-types-deep-dive'],
  },
  {
    slug: 'personal-crm-with-tables',
    category: 'data-tables',
    date: '2026-02-28',
    status: 'archived',
    readingTime: 7,
    author: 'Kition Team',
    title: 'Building a personal CRM with Kition tables',
    excerpt: 'Five tables, a few views, and a weekly agent task — never forget who to follow up with.',
    body: [
      {
        heading: 'Recommended schema',
        bullets: [
            '`people` — contacts (name, email, company, role, tags)',
            '`touches` — interactions (person, date, channel, note)',
            '`opportunities` — leads (person, status, value, due_date)',
            '`reminders` — follow-ups (person, do_at, reason)',
            '`notes` — free notes → linked to person',
          ],
      },
      {
        heading: 'One weekly agent task',
        code: {
          lang: 'text',
          body: `Every Monday:
- Query opportunities where due_date < today + 7
- Query reminders where do_at < today
- Group by person, summarize as a "this week follow-up" doc
- Save to Reports/follow-up-<date>.md`,
        },
      },
    ],
    related: ['content-calendar-template', 'sales-personal-crm'],
  },
  {
    slug: 'content-calendar-template',
    category: 'data-tables',
    date: '2026-03-02',
    status: 'archived',
    readingTime: 5,
    author: 'Kition Team',
    title: 'Content calendar template: manage topics and publishing',
    excerpt: 'One table covers topic pool, state machine, publishing calendar, cross-channel distribution — and the agent can help fill it.',
    body: [
      {
        heading: 'Field design',
        bullets: [
            'title (text)',
            'status (select: idea, drafting, review, scheduled, published)',
            'platforms (multi-select: blog, xhs, wechat, newsletter)',
            'publish_at (date)',
            'audience_promise (text)',
            'angle_notes (rich text)',
            'ai_outline (AI field) — auto-generated outline',
          ],
      },
      {
        heading: 'Recommended views',
        bullets: [
            'Calendar by publish_at',
            'Kanban by status',
            'Grid filtered to "this month"',
            'Gallery of published-piece covers',
          ],
      },
    ],
    related: ['xhs-viral-copy-sop', 'creator-end-to-end-workflow'],
  },
  {
    slug: 'views-grid-kanban',
    category: 'data-tables',
    date: '2026-03-04',
    status: 'archived',
    readingTime: 5,
    author: 'Kition Team',
    title: 'Views in practice: Grid / Kanban / Gallery / Calendar',
    excerpt: 'One dataset, four lenses; views are saved and shareable — stop screenshotting Kanban for teammates.',
    body: [
      {
        heading: 'When each view shines',
        bullets: [
            'Grid: all fields, bulk edits',
            'Kanban: drag by status; use for tickets / boards',
            'Gallery: rich media; great for content covers and idea libraries',
            'Calendar: by date; publishing schedules / project milestones',
          ],
      },
      {
        heading: 'Save and share',
        paragraphs: [
            'Each view holds its own filters, sort, and hidden fields. Inside a document, embed a specific view with `{{table:my-table:view-name}}`.',
          ],
      },
    ],
    related: ['embed-tables-in-docs', 'tables-vs-notion-db'],
  },
  {
    slug: 'ai-field-tutorial',
    category: 'data-tables',
    date: '2026-03-06',
    status: 'archived',
    readingTime: 6,
    author: 'Kition Team',
    title: 'AI fields in practice: auto-fill columns from your data',
    excerpt: 'An AI Field is a column whose value runs a prompt template — fills automatically as you edit other columns.',
    body: [
      {
        heading: 'Common use cases',
        bullets: [
            'Content calendar: title → AI field generates "angle notes"',
            'CRM: email body → AI field extracts action items',
            'Issue tracker: bug description → AI field rates severity',
          ],
      },
      {
        heading: 'A template that works',
        code: {
          lang: 'text',
          body: `Given title="{{title}}" and audience_promise="{{audience_promise}}",
write 3 possible angles in bullet form. Each ≤ 25 Chinese characters / 12 English words.
Return as a markdown list.`,
        },
      },
      {
        heading: 'Mind the cost',
        paragraphs: [
            'Each row triggers one model call — 1000 rows = 1000 calls. Use the "manual refresh" mode to avoid accidental fan-out.',
          ],
      },
    ],
    related: ['model-usage-dashboard', 'content-calendar-template'],
  },
  {
    slug: 'csv-import-export',
    category: 'data-tables',
    date: '2026-03-08',
    status: 'archived',
    readingTime: 4,
    author: 'Kition Team',
    title: 'CSV in and out: import from Excel / Notion in one click',
    excerpt: 'CSV is the data world’s greatest common divisor. Kition treats it as first-class — clean import, clean export.',
    body: [
      {
        heading: 'Import',
        bullets: [
            'New table → Import CSV',
            'First 100 rows used to infer field types',
            'Adjust manually: text vs select, ISO date vs free text',
          ],
      },
      {
        heading: 'Export',
        paragraphs: [
            'Right-click table → Export CSV. AI Field values export as the current cached value; attachments export as paths.',
          ],
      },
    ],
    related: ['migrate-from-notion', 'csv-import-export'],
  },
  {
    slug: 'tables-github-issues',
    category: 'data-tables',
    date: '2026-03-10',
    status: 'archived',
    readingTime: 6,
    author: 'Kition Team',
    title: 'Tracking GitHub issues with tables + the agent',
    excerpt: 'Wire the GitHub MCP, let the agent sync "assigned to me / P1 issues" into a Kition table daily.',
    body: [
      {
        heading: 'Schema',
        bullets: [
            'number, title, repo, labels, state, assignee',
            'priority (select)',
            'my_notes (rich text)',
            'last_synced (date)',
          ],
      },
      {
        heading: 'A sync prompt',
        code: {
          lang: 'text',
          body: `Using github MCP:
- list issues assigned:@me state:open
- upsert into Tables/issues (key: number+repo)
- set last_synced=now
- highlight rows where labels include "P1" but priority is empty`,
        },
      },
    ],
    related: ['agent-mcp-setup', 'pr-review-checklist'],
  },
  {
    slug: 'field-types-deep-dive',
    category: 'data-tables',
    date: '2026-03-12',
    status: 'archived',
    readingTime: 7,
    author: 'Kition Team',
    title: 'Field types deep dive: select / multi-select / lookup / formula',
    excerpt: 'Don’t make everything `text`. The right field types make queries, views, and the agent much happier.',
    body: [
      {
        heading: 'Core types',
        bullets: [
            'text / rich-text — default',
            'number — sort, aggregate',
            'select / multi-select — finite value sets',
            'date — required for calendar view',
            'attachment — files',
            'url — auto OpenGraph preview',
            'lookup — cross-table reference',
            'formula — per-row computation',
            'ai-field — LLM-computed',
          ],
      },
      {
        heading: 'Picking guidance',
        bullets: [
            '"A small set of values" → select / multi-select, not text',
            '"Time-related" → date in ISO `2026-03-12`, not "March 12"',
            '"Cross-table relations" → lookup',
            '"Computed values" → formula first, AI field as fallback',
          ],
      },
    ],
    related: ['tables-vs-notion-db', 'ai-field-tutorial'],
  },
  {
    slug: 'docs-table-linking',
    category: 'data-tables',
    date: '2026-03-14',
    status: 'archived',
    readingTime: 5,
    author: 'Kition Team',
    title: 'Two-way linking documents and tables: your knowledge graph',
    excerpt: 'Inside docs use `[[table:books/row-3]]` to cite a row; the table’s `notes` field links back to docs.',
    body: [
      {
        heading: 'Syntax',
        bullets: [
            '`[[table:books/row-3]]` — cite a row in `books`',
            '`{{table:books:to-read}}` — embed an entire view',
            'Row field type `doc-link` — point back to any `.md`',
          ],
      },
      {
        heading: 'Why it matters',
        paragraphs: [
            'Once unstructured notes and structured data link both ways, the agent can hop between them — query the table for "books I rated 5," then go fetch the matching quote from the doc.',
          ],
      },
    ],
    related: ['embed-tables-in-docs', 'wikilinks-101'],
  },
  {
    slug: 'replace-airtable',
    category: 'data-tables',
    date: '2026-03-16',
    status: 'archived',
    readingTime: 6,
    author: 'Kition Team',
    title: '5 scenarios where Kition tables replace Airtable',
    excerpt: 'Kition tables cover small-to-mid scale workflows where documents, structured records, and Agent actions need shared context.',
    body: [
      {
        heading: 'Five scenarios',
        bullets: [
            'Content calendar (<5000 rows)',
            'Product feedback / bug intake',
            'Small-team OKRs / project status',
            'Research source library (papers + notes)',
            'Hiring pipeline',
          ],
      },
      {
        heading: 'When Airtable still wins',
        paragraphs: [
            '10+ people co-editing in real-time, deep dependence on Airtable automations / webhook, or external sharing across orgs — Airtable still smoother.',
          ],
      },
    ],
    related: ['personal-crm-with-tables', 'content-calendar-template'],
  },
]
