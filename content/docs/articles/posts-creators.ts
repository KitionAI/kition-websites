import type { BlogPost } from './types'

export const POSTS_CREATORS: BlogPost[] = [
  {
    slug: 'creator-end-to-end-workflow',
    category: 'creators',
    date: '2026-05-09',
    status: 'archived',
    readingTime: 7,
    author: 'Kition Team',
    title: 'A creator’s full workflow: topics → drafts → publishing',
    excerpt: 'A content calendar, a topic archive, and an agent for first drafts. Three pieces support the whole loop.',
    body: [
      {
        heading: 'Three components',
        bullets: [
            'Tables/content — topics, status, publishing plan',
            'Notes/drafts — one `.md` per piece',
            'Notes/swipes — inspiration clippings (agent-scraped pages and screenshots)',
          ],
      },
      {
        heading: 'A weekly routine',
        bullets: [
            'Monday: pick 5 topics, draft titles and angles',
            'Tue/Wed: agent researches, finds data and examples',
            'Thursday: finish 3 drafts, do your own editing pass',
            'Friday: review publishing calendar, plan next week',
          ],
      },
    ],
    related: ['content-calendar-template', 'xhs-viral-copy-sop'],
  },
  {
    slug: 'xhs-viral-copy-sop',
    category: 'creators',
    date: '2026-05-11',
    status: 'archived',
    readingTime: 7,
    author: 'Kition Team',
    title: 'A Kition + AI SOP for Xiaohongshu copy that lands',
    excerpt: 'Six steps: study viral posts → extract framework → 5 titles → body → image suggestions → captions.',
    body: [
      {
        heading: 'Six concrete steps',
        bullets: [
            '1. browser_open → scrape recent 30-day viral posts in your niche',
            '2. Agent extracts patterns (title styles, first-line hooks, rhythm)',
            '3. Generate 5 title candidates for your topic',
            '4. Pick one, have the agent outline',
            '5. You write the body — AI researches, doesn’t speak for you',
            '6. Agent proposes cover composition + first-image overlay text',
          ],
      },
      {
        heading: 'A real prompt you can copy',
        code: {
          lang: 'text',
          body: `Based on the framework extracted above, write 5 title candidates for my piece on "X".
Rules:
- ≤ 20 characters
- include one number
- avoid clickbait clichés ("shocking", "must-see")
- one of them should be a contrarian framing`,
        },
      },
    ],
    related: ['browser-agent-xhs', 'content-calendar-template'],
  },
  {
    slug: 'youtube-script-system',
    category: 'creators',
    date: '2026-05-13',
    status: 'archived',
    readingTime: 6,
    author: 'Kition Team',
    title: 'A YouTube creator’s script and asset library system',
    excerpt: 'A topic table, an asset-library vault, and a script template. "What’s the next video?" stops being a black hole.',
    body: [
      {
        heading: 'Script template structure',
        bullets: [
            'Hook (first 8 seconds)',
            'Promise (what to commit in the next 30 sec)',
            'Payoff bullets (3-5 specifics)',
            'CTA',
            'B-roll prompts',
          ],
      },
      {
        heading: 'Where the agent helps',
        bullets: [
            'Turn a rough spoken draft into the script structure',
            'Add B-roll suggestions per beat',
            'Generate 3 cover-text candidates',
            'Reverse-engineer topic gaps from your past videos',
          ],
      },
    ],
    related: ['creator-end-to-end-workflow', 'short-video-creator-system'],
  },
  {
    slug: 'newsletter-creation-flow',
    category: 'creators',
    date: '2026-05-15',
    status: 'archived',
    readingTime: 6,
    author: 'Kition Team',
    title: 'Building a newsletter production flow in Kition',
    excerpt: 'Clipping library → weekend triage → agent drafts → you set tone → export Markdown to your ESP.',
    body: [
      {
        heading: 'A weekly cadence',
        bullets: [
            'Weekdays: agent clips for you (web_article_save → Inbox/clips)',
            'Saturday: triage 8-12 into "this week"',
            'Agent writes 30-50 word teasers per item',
            'You write the editor’s note + closing pick',
            'Export Markdown into Substack / Mailchimp / your ESP',
          ],
      },
      {
        heading: 'What not to delegate',
        paragraphs: [
            'Editorial voice is your moat. Let the agent extract summaries, never decide what is worth reading.',
          ],
      },
    ],
    related: ['agent-save-web', 'wechat-official-matrix'],
  },
  {
    slug: 'wechat-official-matrix',
    category: 'creators',
    date: '2026-05-17',
    status: 'archived',
    readingTime: 6,
    author: 'Kition Team',
    title: 'Multi-account WeChat publishing: shared topic pool, per-account calendar',
    excerpt: 'A shared topic pool, dispatched to main / sub accounts by tone tag; agent does the per-account rewrite.',
    body: [
      {
        heading: 'Schema',
        bullets: [
            'topics table: shared pool, with audience_tag (multi-select)',
            'accounts table: account profiles — voice, audience, cadence',
            'calendar table: lookup of topics + accounts, "what posts where today"',
          ],
      },
      {
        heading: 'How the agent helps',
        bullets: [
            'Rewrite one piece into 3 voices',
            'Check if sub-accounts collide on topics',
            'Suggest per-account post times',
          ],
      },
    ],
    related: ['creator-end-to-end-workflow', 'content-calendar-template'],
  },
  {
    slug: 'short-video-creator-system',
    category: 'creators',
    date: '2026-05-19',
    status: 'archived',
    readingTime: 6,
    author: 'Kition Team',
    title: 'Short-video creator system: scripts, shot lists, edit checklists',
    excerpt: 'Script table + shot list + edit checklist + the agent runs the loop end-to-end.',
    body: [
      {
        heading: 'Fields per video',
        bullets: [
            'title, hook, body_bullets, cta',
            'shots (multi-line): each shot to capture',
            'props: prop list',
            'edit_status (select)',
            'platform (multi-select)',
          ],
      },
      {
        heading: 'Agent tasks',
        bullets: [
            'Turn a blog post into a short-video script',
            'Suggest 5 shots per script',
            'Generate 3 opening hooks for one script',
            'Audit which planned shots haven’t been captured this week',
          ],
      },
    ],
    related: ['youtube-script-system', 'xhs-viral-copy-sop'],
  },
  {
    slug: 'agent-content-workflow',
    category: 'creators',
    date: '2026-05-21',
    status: 'archived',
    readingTime: 7,
    author: 'Kition Team',
    title: 'High-efficiency content production with the agent',
    excerpt: 'Not "AI writes, post." It is using the agent at each step: research, framing, draft, review.',
    body: [
      {
        heading: 'Five concrete collaboration points',
        bullets: [
            'Research: web_search + web_article_save to ingest',
            'Framing: agent extracts the common skeleton across 3 references',
            'First draft: you write 30%, agent fills 70% — flip the ratio later',
            'Review: agent checks facts, links, term consistency',
            'Distribute: rewrite one piece for 3 channels',
          ],
      },
      {
        heading: 'A high-output writer’s system prompt template',
        code: {
          lang: 'text',
          body: `You are my writing partner. Constraints:
- Never invent statistics; cite source URL or say "unverified"
- Use my voice samples in Notes/voice/*.md
- Default tone: direct, short sentences, no hype words
- When polishing my draft, preserve my opening sentence verbatim`,
        },
      },
    ],
    related: ['system-prompt-principles', 'ai-write-blog-flow'],
  },
  {
    slug: 'freelance-writer-clients',
    category: 'creators',
    date: '2026-05-23',
    status: 'archived',
    readingTime: 6,
    author: 'Kition Team',
    title: 'A freelance writer’s system for clients, drafts, and billing',
    excerpt: 'Three tables (clients / projects / invoices) + an invoice template + an agent for monthly closeout.',
    body: [
      {
        heading: 'Three tables',
        bullets: [
            'clients: name, contact, hourly_rate, payment_terms',
            'projects: client, title, status, deliverables, due_date',
            'invoices: client, period, items[], amount, status, sent_at',
          ],
      },
      {
        heading: 'A monthly closeout task',
        code: {
          lang: 'text',
          body: `On the last working day of each month:
- list projects delivered or partly delivered this month
- group by client
- draft invoices using Templates/invoice.md
- save to Invoices/<client>-<YYYY-MM>.md
- mark invoices table rows as "drafted, not sent"`,
        },
      },
    ],
    related: ['personal-crm-with-tables', 'consultant-client-system'],
  },
]
