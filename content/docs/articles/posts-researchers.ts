import type { BlogPost } from './types'

export const POSTS_RESEARCHERS: BlogPost[] = [
  {
    slug: 'researcher-literature-review',
    category: 'researchers',
    date: '2026-06-10',
    status: 'archived',
    readingTime: 7,
    author: 'Kition Team',
    title: 'A researcher’s literature-review workflow',
    excerpt: 'Search → ingest PDFs → agent summarizes "what this cluster says" → you take the stance.',
    body: [
      {
        heading: 'Components',
        bullets: [
            'papers table: title, year, authors, abstract, pdf_attachment, tags',
            'Notes/papers/<slug>.md: your notes per paper',
            'Reports/lit-review-<topic>.md: the synthesis output',
          ],
      },
      {
        heading: 'A task sequence',
        bullets: [
            '1. Read all abstracts in `papers` tagged X',
            '2. Cluster: identify 3-5 research directions',
            '3. Pick 3-5 key papers per direction',
            '4. Generate "method / findings / limitations" notes for each',
            '5. Hand me an open-questions list',
          ],
      },
    ],
    related: ['pdf-retrieval-pipeline', 'paper-writing-flow'],
  },
  {
    slug: 'pdf-retrieval-pipeline',
    category: 'researchers',
    date: '2026-06-12',
    status: 'archived',
    readingTime: 6,
    author: 'Kition Team',
    title: 'Feeding PDFs to the Agent: a retrieval pipeline in practice',
    excerpt: 'PDF extraction plus a full-text document index gives the Agent traceable paper Q&A across a research library.',
    body: [
      {
        heading: 'Flow',
        bullets: [
            'Drop PDFs into Resources/papers/',
            'Agent has a `pdf_extract` tool: extract body to a `.md` cache',
            'Full-text index covers Notes + papers',
            'On question: retrieve → match → answer citing exact paragraphs',
          ],
      },
      {
        heading: 'When not to RAG',
        paragraphs: [
            'A short paper (<30K tokens) often does better fed in full; RAG shines across dozens / hundreds, not for one deep read.',
          ],
      },
    ],
    related: ['researcher-literature-review', 'paper-writing-flow'],
  },
  {
    slug: 'student-course-notes',
    category: 'researchers',
    date: '2026-06-14',
    status: 'archived',
    readingTime: 5,
    author: 'Kition Team',
    title: 'Students: organizing course notes and review cards',
    excerpt: 'One folder per course + a review-card table + the agent runs "quiz me on weak spots this weekend."',
    body: [
      {
        heading: 'Recommended layout',
        bullets: [
            'Courses/<course>/lectures/ — one `.md` per lecture',
            'Courses/<course>/cards.csv — review cards',
            'Courses/<course>/exam-prep/ — exam prep',
          ],
      },
      {
        heading: 'A weekend agent task',
        paragraphs: [
            '"Scan cards where last_correct > 7 days, quiz me on 20. If I miss any, log the error so you test me again next week."',
          ],
      },
    ],
    related: ['agent-content-workflow', 'researcher-literature-review'],
  },
  {
    slug: 'paper-writing-flow',
    category: 'researchers',
    date: '2026-06-16',
    status: 'archived',
    readingTime: 7,
    author: 'Kition Team',
    title: 'Paper writing: from outline to submission',
    excerpt: 'Markdown body + KaTeX + Mermaid + agent polish + Pandoc to PDF.',
    body: [
      {
        heading: 'Recommended flow',
        bullets: [
            '`Papers/<slug>/outline.md` for the outline',
            'Sections as separate `.md`, assembled by Pandoc',
            'Diagrams in Mermaid / formulas in KaTeX, rendered on export',
            'Citations in `references.bib`; the agent checks consistency',
          ],
      },
      {
        heading: 'What the agent must not touch',
        paragraphs: [
            'Contribution statement, acknowledgments, author description — 100% your work and review.',
          ],
      },
    ],
    related: ['math-mermaid', 'researcher-literature-review'],
  },
  {
    slug: 'lab-notebook',
    category: 'researchers',
    date: '2026-06-18',
    status: 'archived',
    readingTime: 5,
    author: 'Kition Team',
    title: 'Lab notebook: a scientist’s ELN setup',
    excerpt: 'A Markdown per experiment + a row in the table — protocols, parameters, and raw data all in one vault.',
    body: [
      {
        heading: 'A standard experiment template',
        bullets: [
            'date, hypothesis, materials, protocol, parameters',
            'result_summary, raw_data_path (attachment), analysis_notes',
            'next_steps',
          ],
      },
      {
        heading: 'Audit via hooks',
        paragraphs: [
            'Hook PostToolUse to hash each document write into an `audit.log` — meets some labs’ "notebook immutability" rules.',
          ],
      },
    ],
    related: ['hooks-audit-compliance', 'paper-writing-flow'],
  },
  {
    slug: 'reading-club-collab',
    category: 'researchers',
    date: '2026-06-20',
    status: 'archived',
    readingTime: 5,
    author: 'Kition Team',
    title: 'Reading-club notes: collaborative flow',
    excerpt: 'One Git repo = one vault. Each member pushes notes; the agent generates discussion summaries weekly.',
    body: [
      {
        heading: 'Layout',
        bullets: [
            'Papers/<week>/paper.md — the shared paper',
            'Notes/<week>/<member>.md — per-member notes',
            'Discussions/<week>.md — agent-generated "consensus / disagreement / open" summary',
          ],
      },
      {
        heading: 'A weekend agent task',
        paragraphs: [
            '"Read this week’s Notes/, list 3 points of consensus, 3 disagreements, 3 open questions. Save to Discussions/<week>.md."',
          ],
      },
    ],
    related: ['researcher-literature-review', 'paper-writing-flow'],
  },
  {
    slug: 'kition-zotero-citations',
    category: 'researchers',
    date: '2026-06-22',
    status: 'archived',
    readingTime: 5,
    author: 'Kition Team',
    title: 'Kition + Zotero for citations',
    excerpt: 'Zotero owns the library, export BibTeX into the vault; agent inserts citations and keeps them consistent.',
    body: [
      {
        heading: 'How to wire it up',
        bullets: [
            'Zotero → Better BibTeX auto-exports `references.bib` into the vault',
            'Agent knows the location of `references.bib`',
            'In drafts, cite keys like `[@knuth1984]` get validated by the agent',
            'Pandoc handles citations on export',
          ],
      },
      {
        heading: 'A check task',
        paragraphs: [
            '"Scan all cite-keys in the current paper. List ones not present in references.bib. Suggest a match from the recently-added items."',
          ],
      },
    ],
    related: ['paper-writing-flow', 'researcher-literature-review'],
  },
]
