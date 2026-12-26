import { ONE_FREE_CONNECTIONS } from './one-capacity'
import { fmt } from '../../locales/format'

export const AS_OF = 'November 2026'

export const SOURCES = {
  notion: { name: 'Notion pricing', href: 'https://www.notion.com/pricing' },
  lark: { name: 'Lark plans', href: 'https://www.larksuite.com/en_us/plans' },
  larkPrivate: { name: 'Lark on self-hosting', href: 'https://www.larksuite.com/en_us/blog/selfhosted-slack-alternatives' },
  confluence: { name: 'Confluence pricing', href: 'https://www.atlassian.com/software/confluence/pricing' },
  confluenceDc: { name: 'Atlassian Data Center end of life', href: 'https://www.atlassian.com/licensing/data-center-end-of-life' },
  google: { name: 'Google Workspace pricing', href: 'https://workspace.google.com/pricing' },
} as const

/**
 * Kition One is priced by concurrent connections, not people (claims O2, O21): a connection is one
 * browser tab with a file open in an editor. The first 10 are free, then $240 each per year.
 */
export { ONE_FREE_CONNECTIONS }
export const ONE_CONNECTION_PRICE = 240
/** Yearly Kition One price for `connections` concurrent connections. */
export const oneYearly = (connections: number) =>
  Math.max(0, Math.floor(connections) - ONE_FREE_CONNECTIONS) * ONE_CONNECTION_PRICE

/**
 * The others are priced per person, One per connection. To put them side by side, the comparison
 * assumes at most this share of a team has an editor open at the same moment.
 */
export const EDITING_SHARE = 0.25
/** Concurrent connections for a team of `people` under EDITING_SHARE, rounded up. */
export const connectionsFor = (people: number) => Math.ceil(Math.floor(people) * EDITING_SHARE)
/** Yearly Kition One price for a team of `people` under EDITING_SHARE. */
export const oneYearlyForTeam = (people: number) => oneYearly(connectionsFor(people))

/** Confluence Standard, annual: flat price per user band (from the pricing page's annual plan data). */
const CONFLUENCE_STANDARD_ANNUAL: [max: number, usd: number][] = [
  [10, 720], [15, 1050], [25, 1800], [50, 3600], [100, 7200], [200, 12500], [300, 17500],
]

export interface Competitor {
  id: 'notion' | 'lark' | 'confluence' | 'google'
  name: string
  plan: string
  /** Yearly list price for `people`, annual billing. */
  yearly: (people: number) => number
  /** Per person per year, or a note when the price is banded. */
  perPerson: string
}

/** One tool, its plan, and its yearly list price. */
export const COMPETITORS: Competitor[] = [
  { id: 'notion', name: 'Notion', plan: 'Business', yearly: (n) => n * 240, perPerson: '$240' },
  { id: 'lark', name: 'Lark', plan: 'Pro', yearly: (n) => n * 144, perPerson: '$144' },
  {
    id: 'confluence',
    name: 'Confluence',
    plan: 'Standard',
    yearly: (n) => (CONFLUENCE_STANDARD_ANNUAL.find(([max]) => n <= max) ?? CONFLUENCE_STANDARD_ANNUAL[CONFLUENCE_STANDARD_ANNUAL.length - 1])[1],
    perPerson: 'Priced by user band',
  },
  { id: 'google', name: 'Google Workspace', plan: 'Business Standard', yearly: (n) => n * 168, perPerson: '$168' },
]

export const usd = (n: number) => `$${n.toLocaleString('en-US')}`

/**
 * D32: One replaces a stack, not a single wiki. Each stack is the set of tools a 20-200 person team
 * buys to get what One covers (a drive with office files, sheets, slides, tables and whiteboards, a wiki).
 */
export interface Stack {
  id: 'notion-google' | 'confluence-google' | 'lark'
  /** Column heading. */
  name: string
  /** The plans in the stack, e.g. "Notion Business + Google Workspace Business Standard". */
  plans: string
  parts: Competitor[]
  /** Yearly list price of the whole stack for `people`, annual billing. */
  yearly: (people: number) => number
}

const byId = (id: Competitor['id']) => COMPETITORS.find((c) => c.id === id)!

function stack(id: Stack['id'], name: string, parts: Competitor[]): Stack {
  return {
    id,
    name,
    plans: parts.map((p) => `${p.name} ${p.plan}`).join(' + '),
    parts,
    yearly: (people) => parts.reduce((sum, p) => sum + p.yearly(people), 0),
  }
}

export const STACKS: Stack[] = [
  stack('notion-google', 'Notion + Google Workspace', [byId('notion'), byId('google')]),
  stack('confluence-google', 'Confluence + Google Workspace', [byId('confluence'), byId('google')]),
  stack('lark', 'Lark', [byId('lark')]),
]

/** Team sizes the stack comparison prices (D32). */
export const STACK_SIZES = [20, 50, 200]

/**
 * The assumption, said next to every table that converts people to connections, as its words (the
 * `one-compare` namespace, content/locales/computed.ts) and the numbers that fill them.
 */
export const CONNECTIONS_NOTE_COPY = {
  note: 'Kition One is priced by concurrent connections, the others per person. To compare them, we estimate one concurrent connection per four team members. {examples}. The first {free} concurrent connections are free, then {price} each per year. These examples assume live reading stays within the included allowance.',
  example: '{people} people are {connections} connections',
  separator: ', ',
}

/** CONNECTIONS_NOTE in the words of `t` (CONNECTIONS_NOTE_COPY or its translation). */
export const connectionsNote = (t: typeof CONNECTIONS_NOTE_COPY) =>
  fmt(t.note, {
    examples: STACK_SIZES.map((n) => fmt(t.example, { people: n, connections: connectionsFor(n) })).join(t.separator),
    free: ONE_FREE_CONNECTIONS,
    price: usd(ONE_CONNECTION_PRICE),
  })

export const CONNECTIONS_NOTE = connectionsNote(CONNECTIONS_NOTE_COPY)

/** What the stacks include that One does not, said next to every stack price. */
export const STACK_NOTE =
  'Google Workspace and Lark also include email, chat and video meetings, which One does not; One’s price covers the software, and you run the server it lives on.'
