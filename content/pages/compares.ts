import { currentSourceFile } from '../docs/guides/guide'

export type Support = 'yes' | 'no' | 'partial' | string
export interface ComparisonRow { feature: string; kition: Support; competitor: Support }
export interface CompareEntry {
  slug: string
  competitor: string
  teaser: string
  hero: string
  summary: string
  rows: ComparisonRow[]
  pros: string[]
  cons: string[]
  recommendation: string
  evaluation: string
  sources: Array<{ label: string; href: string }>
  /** When the other product's side (its definition, category, task and sources) was last reviewed, from its official sources. */
  reviewedAt: string
  /** When every statement about Kition on the page was last checked against the release named by DOCS_VERIFIED_AGAINST. */
  kitionReviewedAt: string
}

/** Every Kition statement of the compare pages was checked against Kition Desktop 0.2.2026122418 (0e15400d, content/docs/guides/guide.ts) on this day. */
const KITION_SIDE_REVIEWED_AT = '2026-12-24'

/** What Kition is, as every compare page states it. */
const KITION_SUITE = 'Kition is the open pro suite for AI: 16 kits for office, design, media, and engineering files, and an agent that edits them with the same commands you use.'

const profiles = [
  {
    slug: 'notion', name: 'Notion', category: 'Pages, databases, and collaborative knowledge work',
    definition: 'Notion is a workspace organized around pages, blocks, databases, and shared work. Its current help center also documents AI, agents, and automations.',
    task: 'Build a project brief, a small status database, and a shared review process.',
    distinction: `Evaluate where authoritative project content should live and how people will review it. ${KITION_SUITE} Your work stays in ordinary files in a folder you choose. Notion’s page and database model deserves its own trial rather than being reduced to a static note editor.`,
    consider: ['Your existing work is organized in shared Notion pages and databases.', 'The trial centers on page permissions and a collaborative knowledge base.'],
    evaluation: 'Use a brief with several records and an image attachment. Check how the narrative refers to the records, how another person reviews changes, and what remains usable after export. If an automation matters, configure the supported action in each product instead of assuming that the same label means the same behavior.',
    url: 'https://www.notion.com/help/guides/what-is-notion',
  },
  {
    slug: 'obsidian', name: 'Obsidian', category: 'Connected notes and a customizable knowledge base',
    definition: 'Obsidian is a note-taking application centered on connected knowledge, with a plugin ecosystem and separate Sync and Publish offerings.',
    task: 'Write linked research notes, find a related idea, and prepare a report.',
    distinction: 'Compare the everyday note workflow before comparing extensions. Beside Markdown notes, Kition edits tables, office documents, and design, media, and engineering files, and its agent edits them with the same commands you use. An Obsidian setup can depend on particular plugins, so name those plugins and their versions when evaluating a requirement.',
    consider: ['Your main task is maintaining a linked personal knowledge base.', 'You already depend on a particular Obsidian plugin workflow.'],
    evaluation: 'Copy a small group of non-sensitive notes with links and attachments into a trial project. Check editing, link resolution, search, and the exported report. If a table or Agent is required, compare the configured workflows you actually use, including plugin setup, rather than treating a plugin ecosystem as one fixed capability.',
    url: 'https://obsidian.md/',
  },
  {
    slug: 'cursor', name: 'Cursor', category: 'Coding agents and software development',
    definition: 'Cursor is a coding-agent product for understanding codebases, building features, fixing bugs, and reviewing software changes.',
    task: 'Complete a representative software change and inspect the resulting work.',
    distinction: `The useful distinction is the project you need to operate. Cursor’s official documentation covers coding, planning, review, integrations, MCP, and Hooks. ${KITION_SUITE} The kits also work inside Cursor: the kition command line serves them over MCP (kition mcp), set up at kition.ai/agents/cursor. Do not choose on the assumption that only one product has agents or tools.`,
    consider: ['The deliverable is a tested software change in a codebase.', 'You want to evaluate a coding-agent workflow and its development integrations.'],
    evaluation: 'For a coding task, define the change, run the relevant tests, and inspect the diff. For a research or campaign task, define the document, records, or assets that must remain editable. Compare the complete task in its appropriate surface, including review and handoff, instead of comparing only the first response.',
    url: 'https://cursor.com/docs',
    kitionLinks: [{ label: 'Kition kits in Cursor', href: 'https://kition.ai/agents/cursor' }],
  },
  {
    slug: 'logseq', name: 'Logseq', category: 'Open-source knowledge management and outlining',
    definition: 'Logseq is an open-source knowledge-management project with an outlining and linked-knowledge approach. Its repository documents the project and its release channels.',
    task: 'Organize a set of linked ideas and turn the findings into a deliverable.',
    distinction: 'Decide whether the working unit should be an outline block, a document, or a structured record. Kition uses a kit for each kind of file: 16 kits for office, design, media, and engineering work. Record the exact Logseq release and storage model in a trial; the product name alone does not establish import or compatibility behavior.',
    consider: ['You prefer building knowledge through outlines and linked ideas.', 'You want to evaluate a specific Logseq release for your knowledge workflow.'],
    evaluation: 'Use a research outline with references, an attachment, and an unresolved question. Check how you navigate between ideas and how the result leaves the tool. Preserve the original data and do not assume that every block reference or query transfers to another application unchanged.',
    url: 'https://github.com/logseq/logseq',
  },
  {
    slug: 'roam', name: 'Roam Research', category: 'Notes for networked thought',
    definition: 'Roam Research describes its product as a note-taking tool for networked thought. Evaluate its linked-note workflow against the output your project needs.',
    task: 'Follow relationships between research notes and explain the conclusion.',
    distinction: 'Kition keeps documents, tables, boards, and design, media, and engineering files side by side in one folder, with an agent that edits them with the same commands you use. The choice depends on whether the main value is navigating linked thought or operating a project that also needs records and visual assets. This comparison does not assert unverified limits for Roam integrations or pricing.',
    consider: ['Your existing process depends on Roam’s linked-note organization.', 'The trial primarily concerns navigating and developing connected ideas.'],
    evaluation: 'Choose a real question and a small set of related notes. Track how you find supporting context, preserve a useful connection, and produce a report another person can read. If moving content, verify links and references on a small export before considering a broader migration.',
    url: 'https://roamresearch.com/',
  },
  {
    slug: 'evernote', name: 'Evernote', category: 'Note capture, retrieval, tasks, and calendar context',
    definition: 'Evernote organizes notes alongside tasks and calendar context. Its current product pages include clipping, search, collaboration, and AI features.',
    task: 'Capture source material, retrieve it later, and prepare a follow-up.',
    distinction: `Test capture and retrieval separately from project execution. ${KITION_SUITE} Evernote should not be described as having no AI or collaboration merely because an older comparison omitted those features.`,
    consider: ['Your most frequent task is capturing and finding notes.', 'You want to test note, task, and calendar organization together.'],
    evaluation: 'Use a clipped source, a written note, and an attached document. Search for the information you need and prepare the follow-up. Compare the effort spent organizing evidence and checking results, then inspect an export before assuming that attachments and organization will migrate intact.',
    url: 'https://evernote.com/',
  },
  {
    slug: 'chatgpt', name: 'ChatGPT (web)', category: 'A conversational AI service',
    definition: 'ChatGPT is OpenAI’s conversational AI service. This comparison concerns its web experience, not every OpenAI application, API, or coding product.',
    task: 'Produce and revise a useful answer or artifact from a project brief.',
    distinction: `Compare how work is organized and retained after the response. ${KITION_SUITE} The result stays an editable file in your workspace. ChatGPT capabilities depend on the selected experience and account; this page does not assume that the web service is limited to plain text or has no tools.`,
    consider: ['A conversational session is the natural starting point for the task.', 'You want to evaluate the tools available in your actual ChatGPT account.'],
    evaluation: 'Give each product a bounded brief and the context you are comfortable sharing. Review accuracy, request a revision, and inspect how the result is saved. Compare the actual account capabilities and data handling before moving private project material into either connected service.',
    url: 'https://chatgpt.com/overview/',
  },
  {
    slug: 'microsoft-whiteboard', name: 'Microsoft Whiteboard', category: 'A shared Microsoft 365 canvas for real-time visual collaboration',
    teaser: 'Looking for a Microsoft Whiteboard alternative? Compare Kition’s board kit by file, review, and export.',
    definition: 'Microsoft Learn describes Microsoft Whiteboard in Microsoft 365 as a free-form digital canvas where team members collaborate in real time, with an infinite canvas designed for pen, touch, and keyboard. Microsoft documents that organizations manage access to it and that its content is stored in Azure and OneDrive for Business.',
    task: 'Run a team brainstorm or retro on one shared canvas during a meeting.',
    distinction: `If you are looking for a Microsoft Whiteboard alternative, start with where the board should live and who edits it. ${KITION_SUITE} A Kition board is a .kboard file in a folder you choose: shapes, sticky notes, connectors, freehand ink, pictures and frames on an infinite canvas, exported as PNG, SVG or PDF, and edited by the agent through the same commands you use.`,
    consider: ['Your team brainstorms live in Teams meetings and already keeps its work in Microsoft 365.', 'The trial centers on several people drawing on one canvas at the same time with pen or touch.'],
    evaluation: 'Draw the same flowchart in each product: a start, two steps, one decision with yes and no paths, and a finish. Check how connectors behave when you move a step, how the board is exported for a document or slide, and where the editable source is kept afterwards.',
    url: 'https://learn.microsoft.com/en-us/microsoft-365/whiteboard/',
    reviewedAt: '2026-12-10',
    kitionLinks: [{ label: 'Kition board: features, formats and AI commands', href: 'https://kition.ai/showcase/board/info' }],
  },
]

export const COMPARES: CompareEntry[] = profiles.map((p) => ({
  slug: p.slug, competitor: p.name,
  teaser: ('teaser' in p && p.teaser) || `Compare Kition and ${p.name} by project structure, review, and delivery.`,
  hero: `${p.category}, or the open pro suite for AI: 16 kits and an agent on your files? Start with the task.`,
  summary: `${p.definition} ${p.distinction}`,
  rows: [
    { feature: 'Starting point', kition: 'Files in a folder you choose, each edited in one of 16 kits', competitor: p.category },
    { feature: 'Representative trial', kition: 'Prepare a document, structured record, or visual artifact', competitor: p.task },
    { feature: 'What to verify', kition: 'Installed version, runtime, provider, review controls, and saved output', competitor: 'Selected release or account, required integrations, review, and export' },
  ],
  pros: ['You want office, design, media, and engineering files edited in one app, in a folder you choose.', 'The task needs inspectable Agent work and a result saved into the project.', 'You want the agent to edit the same files you edit, live or as a draft you review.', 'You want the same kits in Claude Code, Codex, Cursor, or DeepSeek Harness.'],
  cons: p.consider,
  recommendation: `Use a representative task to choose between Kition and ${p.name}. Keep an existing workflow when it already meets the requirement; introduce another tool when the trial demonstrates a useful improvement. The best choice can also be a clear handoff between the two products.`,
  evaluation: p.evaluation,
  reviewedAt: ('reviewedAt' in p && p.reviewedAt) || '2026-09-30',
  kitionReviewedAt: KITION_SIDE_REVIEWED_AT,
  sources: [{ label: `${p.name}: official product information`, href: p.url }, { label: 'Kition product overview and source', href: currentSourceFile('README.md') }, ...(('kitionLinks' in p && p.kitionLinks) || [])],
}))

export function getCompare(slug: string) { return COMPARES.find((c) => c.slug === slug) }
export function comparesForLocale() { return COMPARES.map((c) => ({ slug: c.slug, competitor: c.competitor, teaser: c.teaser })) }
