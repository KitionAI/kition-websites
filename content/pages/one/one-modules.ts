import type { OneShotPlacement } from '../../../sites/one.kition.ai/src/components/OneShot'
import { claim, isShown } from '../../claims/claims'
import { ONE_LATER } from '../../kits/next-release.mjs'

export interface OneScenario {
  title: string
  situation: string
  inOne: string
  /** Claim the scenario depends on; hidden with it. */
  needs?: string
}

/** 'app': an app of One's rail. 'kind': a kind of file, created and opened from Docs. */
export type OnePageGroup = 'app' | 'kind'

export interface OneModuleContent {
  slug: string
  group: OnePageGroup
  /** The screenshot the page's hero and the home showcase show (content/pages/one/one-shots.ts). */
  shot: OneShotPlacement
  name: string
  line: string
  /** One or two sentences under the H1. */
  lede: string
  /** Kit ids the page runs on (content/kits/kits.ts), or 'all'. */
  kits: string[] | 'all'
  /** Kit whose colour the page uses on chips and accents. */
  colorKit: string
  /** Three claim ids for the home page showcase. */
  highlights: [string, string, string]
  scenarios: OneScenario[]
  /** Claim ids, 6–12. */
  features: string[]
  /** Other pages it links to. */
  worksWith: string[]
  formats?: string[]
  /** Page title and description. */
  title: string
  description: string
}

export const ONE_MODULE_CONTENT: OneModuleContent[] = [
  /* ------------------------------------------------------------ apps */
  {
    slug: 'docs',
    group: 'app',
    shot: { slug: 'docs-list', caption: 'The Product space in Docs: folders with their permissions and upload links, a filter for each kind of file, and the files.' },
    name: 'Docs',
    line: 'Every file, in folders your team shares',
    lede: 'Docs is where the team’s files live: personal and team spaces, folders, permissions and share links. Word, Excel and PowerPoint files, PDFs, notes, design, video and CAD files sit side by side, and each one opens in its own editor, in a new browser tab.',
    kits: 'all',
    colorKit: 'doc',
    highlights: ['O39', 'O8', 'O37'],
    scenarios: [
      {
        title: 'Shared folders, the right people',
        situation: 'The design team’s folder holds client work that only the account team should see.',
        inOne: 'Permissions flow down from the space. Mark one folder restricted, grant a contractor access until the end of the month, and it expires on its own.',
      },
      {
        title: 'Versions and trash',
        situation: 'Someone saved over the final brand kit, and someone else deleted the old one.',
        inOne: 'Open the file’s history and restore the version from Tuesday. The deleted file is waiting in the trash, for as long as your retention setting keeps it.',
      },
      {
        title: 'Hand a file to a client',
        situation: 'A client needs the final PDF, and email attachments bounce at 20 MB.',
        inOne: 'Send a share link with a password that expires on Friday. Every use is in the audit log, and you can revoke the link whenever you like.',
        needs: 'O37',
      },
      {
        title: 'Collect files from outside',
        situation: 'A photographer has two hundred pictures from the shoot to deliver.',
        inOne: 'Make an upload link for the folder. They add files through it without an account, and see nothing else that is in the folder.',
        needs: 'O81',
      },
    ],
    features: ['O39', 'O8', 'O38', 'O37', 'O81', 'O35', 'O33', 'O26', 'O34', 'O75', 'O80', 'O4'],
    worksWith: ['inbox', 'wiki', 'ai'],
    title: 'Kition One Docs — your team’s files, folders and permissions',
    description: 'Docs is Kition One’s drive: spaces and folders with inherited permissions, share and upload links, uploads up to 10 GiB, version history, trash and search inside files, on your own servers.',
  },
  {
    slug: 'wiki',
    group: 'app',
    shot: { slug: 'wiki-page', caption: 'The Team handbook knowledge base: its tree of pages, with Welcome.md as the entry page, open in the note editor.' },
    name: 'Wiki',
    line: 'Team knowledge in a tree',
    lede: 'Knowledge bases for handbooks, runbooks and decisions: a home of covers, a tree of sections and pages, templates for the pages you write again and again, and answers from your pages with each source cited.',
    kits: ['note', 'doc'],
    colorKit: 'note',
    highlights: ['O40', 'O25', 'O72'],
    scenarios: [
      {
        title: 'An onboarding knowledge base',
        situation: 'Every new hire asks the same twenty questions in their first week.',
        inOne: 'Write the answers once in a Handbook knowledge base, with Your first week as its entry page. New people get read access on day one.',
      },
      {
        title: 'Ask the handbook',
        situation: 'Nobody remembers which page says how much leave carries over.',
        inOne: 'Ask the knowledge base in plain words. The answer comes only from pages you can read, and each statement links the page it came from.',
        needs: 'O72',
      },
      {
        title: 'See where a page is discussed',
        situation: 'The runbook depends on the on-call policy, but nobody can find the conversation about it.',
        inOne: 'Mention a page with @ in a comment on another one. Each page lists the pages whose comments mention it, so related knowledge is a click away.',
        needs: 'O40',
      },
      {
        title: 'Templates for the common pages',
        situation: 'Decision records and post-mortems look different every time.',
        inOne: 'Start them from the Decision record template, or have an administrator save one of your pages as the organization’s template. New pages start with the right headings.',
        needs: 'O25',
      },
    ],
    features: ['O40', 'O39', 'O25', 'O72', 'O27', 'O80', 'O8', 'O26', 'O41'],
    worksWith: ['docs', 'inbox', 'ai'],
    title: 'Kition One Wiki — team knowledge in a tree',
    description: 'Knowledge bases in Kition One: a tree of sections and pages, templates, backlinks from comment mentions, and AI answers that cite your pages, on your own servers.',
  },
  {
    slug: 'inbox',
    group: 'app',
    shot: { slug: 'inbox', caption: 'The inbox: mentions in comments, grouped by the file they are on, with an option to get them by e-mail too.' },
    name: 'Inbox',
    line: 'Comments on the work, and an inbox for what needs you',
    lede: 'Comment on a selection in a note, document, sheet or slide, or on the whole file. Mention a teammate with @ and it lands in their inbox, and in their e-mail through your own mail server.',
    kits: ['note', 'doc', 'sheet', 'slide'],
    colorKit: 'design',
    highlights: ['O23', 'O24', 'O73'],
    scenarios: [
      {
        title: 'A question about one clause',
        situation: 'Legal has a question about clause 5.2 of a 40-page agreement, and the answer should stay next to it.',
        inOne: 'Select the clause and comment. The thread stays on the clause, with replies and reactions, and is resolved once the clause is settled.',
        needs: 'O23',
      },
      {
        title: 'Pull in the right person',
        situation: 'Finance has to confirm a number before the deck goes out.',
        inOne: 'Type @ and pick Priya. She finds it in her inbox, opens the deck at that thread and answers there.',
        needs: 'O73',
      },
      {
        title: 'Not buried in e-mail',
        situation: 'Someone back from a week away does not want a hundred notification e-mails.',
        inOne: 'One sends at most a few e-mails a day, then gathers the rest into a digest; anyone can turn e-mail off. Items about files a person can no longer open drop out of their inbox.',
        needs: 'O73',
      },
    ],
    features: ['O23', 'O24', 'O73', 'O40', 'O6', 'O62', 'O46'],
    worksWith: ['docs', 'wiki', 'ai'],
    title: 'Kition One Inbox — comments, @mentions and an inbox',
    description: 'Comments anchored to a selection in notes, documents, sheets and slides, @mentions, an inbox and e-mail digests through your own mail server, in Kition One on your own servers.',
  },
  {
    slug: 'ai',
    group: 'app',
    shot: { slug: 'ai-draft', caption: 'The AI assistant has edited Release notes 2.4.md in a draft; a person merges it or discards it.' },
    name: 'AI',
    line: 'Agents that work in your files',
    lede: 'Use your own model: a hosted provider with your key, or an endpoint inside your network. An agent works on the file a person has open, with that person’s access, and writes into a draft that a person compares and merges.',
    kits: 'all',
    colorKit: 'motion',
    highlights: ['O15', 'O17', 'O16'],
    scenarios: [
      {
        title: 'Your model, your endpoint',
        situation: 'Your security team will not send company files to a model it has not approved.',
        inOne: 'Add your own model key, or a private endpoint, in Admin. The prompts and the files go where you send them, and nowhere else.',
        needs: 'O16',
      },
      {
        title: 'Draft, compare, merge',
        situation: 'An agent that edits the real file is an agent nobody lets near the real file.',
        inOne: 'Agents write into a draft. You compare the draft with the current file and merge it or discard it.',
        needs: 'O15',
      },
      {
        title: 'AI only where you allow it',
        situation: 'The legal space must never reach a model, but the product team wants AI every day.',
        inOne: 'Each space has its own AI switch, set by the space’s manager. With it off, no agent and no question reaches the files in that space.',
        needs: 'O17',
      },
      {
        title: 'Your own agent, on the open file',
        situation: 'A developer would rather use the agent they already have.',
        inOne: 'Connect any MCP agent to the file you have open with a token for that file. It acts with your access, writes drafts only, and stops when you revoke the token.',
        needs: 'O42',
      },
    ],
    features: ['O15', 'O16', 'O17', 'O42', 'O72', 'O55', 'O3'],
    worksWith: ['docs', 'wiki', 'sheets'],
    title: 'Kition One AI — agents that draft in your files',
    description: 'AI in Kition One: your own model key or private endpoint, an AI switch per space, any MCP agent on the open file, and drafts a person compares and merges, on your own servers.',
  },

  /* ------------------------------------------------------------ kinds of file */
  {
    slug: 'sheets',
    group: 'kind',
    shot: { slug: 'sheet', caption: 'Launch budget.xlsx open in the sheet editor: marketing costs by owner for July to September, with totals.' },
    name: 'Sheets',
    line: 'Spreadsheets that stay .xlsx',
    lede: 'Budgets, trackers and models open as the Excel files they are: formulas, formatting and charts intact. Make one with New in Docs or upload a workbook; it opens in its own browser tab, where your team works on it together.',
    kits: ['sheet'],
    colorKit: 'sheet',
    highlights: ['O28', 'O6', 'O26'],
    scenarios: [
      {
        title: 'The 2027 budget',
        situation: 'Finance owns the model, but every team lead has to fill in their own lines, and nobody wants to merge twelve copies.',
        inOne: 'Put Budget 2027.xlsx in the finance space and give each lead edit access. Formulas recalculate as they type; if a number goes wrong, restore yesterday’s version.',
      },
      {
        title: 'A shared tracker',
        situation: 'Launch tasks live in a spreadsheet that gets mailed around and forked.',
        inOne: 'Keep one tracker in the project folder. The team edits it together, and the people outside the project see only the folders you open to them.',
        needs: 'O6',
      },
      {
        title: 'AI fills a column',
        situation: 'Three hundred customer notes need a one-word category before the review.',
        inOne: 'Ask the agent on the sheet to fill the Category column. It works in a draft, and you check the result before it touches the real file.',
        needs: 'O15',
      },
    ],
    features: ['O28', 'O6', 'O23', 'O26', 'O8', 'O24', 'O15', 'O5'],
    worksWith: ['docs', 'bases', 'slides'],
    formats: ['.xlsx', '.xlsm'],
    title: 'Kition One Sheets — Excel files, edited together',
    description: 'Open and edit .xlsx workbooks with formulas and charts in the browser, on your own servers. Created and kept in Docs, with version history, comments, permissions and AI drafts.',
  },
  {
    slug: 'slides',
    group: 'kind',
    shot: { slug: 'slide', caption: 'Customer kickoff.kslide open in the slide editor: its four slides in the sidebar, the title slide on the canvas and a notes pane below.' },
    name: 'Slides',
    line: 'PowerPoint decks in the browser',
    lede: 'Open PowerPoint decks in the browser and work on them with your team, several people in the same deck at once. Make one with New in Docs or upload a .pptx; it opens in its own browser tab.',
    kits: ['slide'],
    colorKit: 'slide',
    highlights: ['O29', 'O6', 'O15'],
    scenarios: [
      {
        title: 'The all-hands deck',
        situation: 'Six teams each own two slides of the monthly all-hands, and the deck is due an hour before the meeting.',
        inOne: 'All six work in the same deck at the same time, each in their own colour. The text box or picture someone is changing stays theirs until they finish, and there is one file at the end.',
        needs: 'O6',
      },
      {
        title: 'One brand template',
        situation: 'Sales decks drift from the brand within a month: old logos, wrong fonts.',
        inOne: 'An administrator saves the brand deck as the organization’s template, and every new deck starts from it.',
        needs: 'O25',
      },
      {
        title: 'Tidy a deck before it goes out',
        situation: 'Fifteen slides by five authors, in five different fonts.',
        inOne: 'Ask the agent on the deck to make the titles and fonts consistent. It works in a draft; you compare it with the deck and merge what you agree with.',
        needs: 'O15',
      },
    ],
    features: ['O29', 'O6', 'O23', 'O26', 'O25', 'O15', 'O8', 'O5'],
    worksWith: ['docs', 'sheets', 'inbox'],
    formats: ['.pptx', '.kslide'],
    title: 'Kition One Slides — PowerPoint decks in your browser',
    description: 'Open and edit .pptx decks in the browser, on your own servers. Created and kept in Docs, with brand templates, comments, version history and AI drafts.',
  },
  {
    slug: 'bases',
    group: 'kind',
    shot: { slug: 'table', caption: 'Feature requests.ktable open in the table editor: twelve requests in a grid, with status, owner, priority, release, due date and notes, and a By status board view a click away.' },
    name: 'Bases',
    line: 'Tables with types and views',
    lede: 'Track deals, content and requests in table files that know what a date, a person or a stage is, and see the same records as a grid, a kanban board, a gallery or a calendar. Make one with New in Docs; it opens in its own browser tab.',
    kits: ['table'],
    colorKit: 'table',
    highlights: ['O30', 'O31', 'O8'],
    scenarios: [
      {
        title: 'A lightweight CRM',
        situation: 'Your sales team is five people and does not need a CRM that takes a quarter to set up.',
        inOne: 'Make a Deals table with company, stage, owner, value and close date. Sales works the pipeline as a board; finance reads the same records as a grid.',
      },
      {
        title: 'The content calendar',
        situation: 'Posts, owners and dates live in three places, and something always ships late.',
        inOne: 'One table with a date column and a status. Each writer sees their own items; the editor sees the month.',
      },
      {
        title: 'Bring in a CSV',
        situation: 'Your contact list is an export from the tool you are leaving.',
        inOne: 'Import the CSV into a new table and set the column types. The records stay on your server from then on.',
        needs: 'O31',
      },
    ],
    features: ['O30', 'O31', 'O6', 'O8', 'O26', 'O24', 'O5'],
    worksWith: ['docs', 'sheets', 'ai'],
    formats: ['.ktable'],
    title: 'Kition One Bases — typed tables with grid and kanban views',
    description: 'Build CRMs, content calendars and trackers in typed tables with grid and kanban views, created in Docs and shared with your team, on your own servers.',
  },
  {
    slug: 'whiteboards',
    group: 'kind',
    shot: { slug: 'board', caption: 'Sprint planning.kboard open in the board editor: columns of cards, the drawing tools and a minimap.' },
    name: 'Whiteboards',
    line: 'An infinite canvas linked to your files',
    lede: 'Plan, run retros and draw systems on a board that sits in the same folder as the documents it is about, with cards that open them. Make one with New in Docs; it opens in its own browser tab.',
    kits: ['board'],
    colorKit: 'board',
    highlights: ['O32', 'O6', 'O8'],
    scenarios: [
      {
        title: 'A planning session',
        situation: 'Next year’s roadmap starts as sixty ideas from four teams.',
        inOne: 'The four teams add their ideas to one board at the same time, sort them into frames and join the ones that depend on each other.',
        needs: 'O6',
      },
      {
        title: 'The sprint retro',
        situation: 'Retros happen in a tool nobody opens again, so the actions get lost.',
        inOne: 'Run the retro on a board in the team space. The board stays beside the sprint docs, and the action list links to the doc that tracks it.',
      },
      {
        title: 'A diagram that links to the docs',
        situation: 'The architecture diagram is a picture; the details are somewhere else.',
        inOne: 'Draw the system with shapes and connectors, and drop in cards that open the design doc, the runbook and the budget.',
      },
    ],
    features: ['O32', 'O6', 'O26', 'O8', 'O24', 'O5'],
    worksWith: ['docs', 'wiki', 'slides'],
    formats: ['.kboard'],
    title: 'Kition One Whiteboards — an infinite canvas linked to your files',
    description: 'Sticky notes, shapes, connectors and frames on an infinite board that links to your docs and sheets, created in Docs and shared with your team, on your own servers.',
  },
]

export const ONE_PAGE_MOVED: Record<string, string> = { drive: 'docs' }

/** The kinds of file, in the kit order of the sites; the home page lists `shownOneKinds()`. */
export const ONE_KINDS: { kit: string; name: string; opens: string[]; page?: string }[] = [
  { kit: 'note', name: 'Note', opens: ['.md', '.markdown'] },
  { kit: 'table', name: 'Table', opens: ['.ktable'], page: 'bases' },
  { kit: 'board', name: 'Board', opens: ['.kboard'], page: 'whiteboards' },
  { kit: 'doc', name: 'Doc', opens: ['.docx', '.html', '.htm'] },
  { kit: 'sheet', name: 'Sheet', opens: ['.xlsx', '.xlsm', '.xls', '.ods', '.csv'], page: 'sheets' },
  { kit: 'slide', name: 'Slides', opens: ['.kslide', '.pptx'], page: 'slides' },
  { kit: 'pdf', name: 'PDF', opens: ['.pdf'] },
  { kit: 'html', name: 'HTML', opens: ['.html', '.htm'] },
  { kit: 'photo', name: 'Photo', opens: ['.psd', '.psb', '.kphoto'] },
  { kit: 'design', name: 'Design', opens: ['.kdesign', '.svg'] },
  { kit: 'mockup', name: 'Mockup', opens: ['.kmockup', '.fig', '.sketch'] },
  { kit: 'film', name: 'Film', opens: ['.kfilm'] },
  { kit: 'motion', name: 'Motion', opens: ['.kmotion'] },
  { kit: 'music', name: 'Music', opens: ['.kmusic'] },
  { kit: 'cad', name: 'CAD', opens: ['.dxf'] },
  { kit: 'scene', name: 'Scene (3D)', opens: ['.kscene'] },
]

const later: Record<string, string[]> = ONE_LATER

/** The kinds the home page lists: with the file types Kition One's current release opens (ONE_LATER, next-release.mjs). */
export const shownOneKinds = () =>
  ONE_KINDS.map((k) => ({ ...k, opens: k.opens.filter((ext) => !later[k.kit]?.includes(ext)) })).filter((k) => k.opens.length > 0)

/** The group headings, as the pages show them. */
export const ONE_GROUP_LABEL: Record<OnePageGroup, string> = { app: 'Apps', kind: 'Kinds of file' }

/**
 * A page is listed (strip, showcase tab, page nav, works-with, `/product/<slug>` page) only while
 * at least one of its home-page highlights is a shown claim: with FLAGS.showLaunch / showLater off,
 * a page whose highlights are all 'launch' or 'later' drops out instead of showing an empty promise.
 */
export const oneModuleShown = (m: OneModuleContent) => m.highlights.some((id) => isShown(claim(id)))
export const shownOneModules = () => ONE_MODULE_CONTENT.filter(oneModuleShown)
export const oneModule = (slug: string) => ONE_MODULE_CONTENT.find((m) => m.slug === slug)
export const oneModulePath = (slug: string) => `/product/${slug}`

/**
 * The words of the apps and kinds of file as the home page shows them (the `one-modules` namespace,
 * content/locales/computed.ts): the group headings, each kind's name, and each page's name, line,
 * lede and screenshot caption.
 */
export const oneModulesText = () => ({
  groups: { ...ONE_GROUP_LABEL },
  kinds: Object.fromEntries(ONE_KINDS.map((k) => [k.kit, k.name])),
  modules: Object.fromEntries(ONE_MODULE_CONTENT.map((m) => [m.slug, { name: m.name, line: m.line, lede: m.lede, caption: m.shot.caption }])),
})
export type OneModulesText = ReturnType<typeof oneModulesText>
