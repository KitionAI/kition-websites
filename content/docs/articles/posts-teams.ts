import type { BlogPost } from './types'

export const POSTS_TEAMS: BlogPost[] = [
  {
    slug: 'small-team-replace-notion-cost',
    category: 'teams',
    date: '2026-06-24',
    status: 'archived',
    readingTime: 6,
    author: 'Kition Team',
    title: 'Small-team cost math: replacing Notion with Kition',
    excerpt: 'Ten-person team, one year: Notion sub + AI add-on vs. Kition one-off + model spend. Real numbers.',
    body: [
      {
        heading: 'A comparison estimate',
        bullets: [
            'Notion Plus + AI: ~$15/user/mo → 10 users × 12 = $1800',
            'Kition: $99 one-off per user + model $5-15/user/mo = ~$2000 year one',
            'Year two: Kition ~$1000, Notion still $1800',
          ],
      },
      {
        heading: 'What price does not decide',
        paragraphs: [
            'Real-time co-edit feel, external sharing, mobile experience — none of these show up on the invoice. Beyond budget, factor team habits.',
          ],
      },
    ],
    related: ['kition-vs-notion-deep', 'pricing'],
  },
  {
    slug: 'consultant-client-system',
    category: 'teams',
    date: '2026-06-26',
    status: 'archived',
    readingTime: 6,
    author: 'Kition Team',
    title: 'A consultant’s client archive system',
    excerpt: 'One vault per client. Strict isolation via hooks; the agent organizes call notes, billing, deliverables.',
    body: [
      {
        heading: 'One client vault structure',
        bullets: [
            '`profile.md` — client profile',
            'Calls/ — meeting notes',
            'Deliverables/ — deliverables',
            'Invoices/ — invoices',
          ],
      },
      {
        heading: 'Automating call notes',
        paragraphs: [
            'After the call, paste the transcript; the agent renders `Templates/call-notes.md` and adds a row to a follow-up table.',
          ],
      },
    ],
    related: ['consultant-client-system', 'personal-crm-with-tables'],
  },
  {
    slug: 'lawyer-case-management',
    category: 'teams',
    date: '2026-06-28',
    status: 'archived',
    readingTime: 7,
    author: 'Kition Team',
    title: 'Lawyer workflow: case management and document drafting',
    excerpt: 'Cases, parties, filings, hearing schedule — four tables + strict hooks. AI assists; you decide.',
    body: [
      {
        heading: 'Four tables',
        bullets: [
            'cases — number, type, status, opened_at, court, my_role',
            'parties — name, role (plaintiff / defendant / counsel), contact',
            'filings — date, type, signed_off_by, attached_doc',
            'hearings — date, court, type, prep_done (bool)',
          ],
      },
      {
        heading: 'AI boundaries',
        bullets: [
            'Draft "skeletons" for templated filings — fine',
            'Rewrite party statements, take positions, propose defense strategy — no',
            'AI produces a hearing-prep checklist; you sign off',
          ],
      },
    ],
    related: ['consultant-client-system', 'hooks-audit-compliance'],
  },
  {
    slug: 'sales-personal-crm',
    category: 'teams',
    date: '2026-06-30',
    status: 'archived',
    readingTime: 6,
    author: 'Kition Team',
    title: 'Sales personal CRM: tables + AI follow-ups',
    excerpt: 'A "your version" alongside the company CRM — clients, opportunities, follow-ups, billing; agent surfaces the to-dos.',
    body: [
      {
        heading: 'Why a personal CRM',
        bullets: [
            'Keep private working notes separate from the shared CRM record',
            'You can add private tags and ratings',
            'A Monday "who to follow up with" report — company CRMs rarely do this',
          ],
      },
      {
        heading: 'Monthly review',
        paragraphs: [
            'Ask the agent for "past-30-days deal motion, stalled deals, no-touch alerts." More actionable than any dashboard.',
          ],
      },
    ],
    related: ['personal-crm-with-tables', 'consultant-client-system'],
  },
  {
    slug: 'pm-prd-interviews',
    category: 'teams',
    date: '2026-07-02',
    status: 'archived',
    readingTime: 7,
    author: 'Kition Team',
    title: 'PMs: PRDs, user interviews, competitor analysis',
    excerpt: 'PRD templates + interview table + competitor vault — turn PMs’ "soft docs" into versioned artifacts.',
    body: [
      {
        heading: 'PRD template',
        bullets: [
            'Goal',
            'Non-goals',
            'Constraints',
            'Proposed UX (link Figma)',
            'Edge cases & open questions',
            'Metrics / how we know it worked',
          ],
      },
      {
        heading: 'Interview table fields',
        bullets: [
            'user, persona, date, transcript, themes (multi-select), quotes (rich text)',
            'AI Field: auto-extract 3 themes from each transcript',
          ],
      },
    ],
    related: ['startup-meeting-action-items', 'team-rfc-process'],
  },
  {
    slug: 'hr-pipeline',
    category: 'teams',
    date: '2026-07-04',
    status: 'archived',
    readingTime: 5,
    author: 'Kition Team',
    title: 'HR: managing the candidate pipeline',
    excerpt: 'High-sensitivity work: resumes, interview notes, human decisions, and strict review Hooks.',
    body: [
      {
        heading: 'Candidate record',
        bullets: [
            'Basic info (hashed name / alias)',
            'Resume attachment',
            'Per-round interview notes (Calls/<round>/<name>.md)',
            'Feedback scores',
            'Decision with reasoning',
          ],
      },
      {
        heading: 'What AI must not decide',
        paragraphs: [
            'Final hire / reject is a human call. Agent can summarize feedback and flag bias signals, but never decide.',
          ],
      },
    ],
    related: ['consultant-client-system', 'hooks-audit-compliance'],
  },
  {
    slug: 'startup-meeting-action-items',
    category: 'teams',
    date: '2026-07-06',
    status: 'archived',
    readingTime: 5,
    author: 'Kition Team',
    title: 'Startup team: meeting notes + action items',
    excerpt: 'Meeting ends → one Markdown summary + several new rows in the actions table, automatically.',
    body: [
      {
        heading: 'A post-meeting prompt',
        code: {
          lang: 'text',
          body: `Given this transcript (paste below):
- generate meeting notes using Templates/meeting.md
- extract action items as: who, what, when, depends_on
- upsert into Tables/actions
- email the notes to the attendees list (via gmail MCP if configured)`,
        },
      },
      {
        heading: 'Weekly stale-action sweep',
        paragraphs: [
            '"List actions where status=open and due_date < today, group by owner, send each owner a private-message-style reminder."',
          ],
      },
    ],
    related: ['team-rfc-process', 'agent-weekly-reports'],
  },
]
