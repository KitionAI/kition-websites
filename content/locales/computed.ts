// Namespaces whose English another content module owns (namespaces.ts): read from that module, so
// the English is written once and a change to it makes its translations stale.
import { KITS } from '../kits/kits'
import { CLAIM_TEMPLATES, claim } from '../claims/claims'
import { CREATE_MENU } from '../kits/kit-groups.mjs'
import { FEATURES } from '../pages/features/features'
import { USE_CASES } from '../pages/use-cases'
import { getSimplePage } from '../pages/simple-pages'
import { AGENT_ORDER, AGENT_UI, agentPage, type AgentLocale, type AgentSlug } from '../pages/agents'
import { fmt } from './format'
import { oneModulesText } from '../pages/one/one-modules'
import { AS_OF, CONNECTIONS_NOTE_COPY, SOURCES, STACK_NOTE } from '../pages/one/one-compare'

/** Each kit's lines: the hero's verb, the card's line and the kit page's summary. */
export const kitsCopy = () => Object.fromEntries(KITS.map((k) => [k.id, { verb: k.verb, blurb: k.blurb, summary: k.summary }]))

/** The create menu's groups (Office, Design, Media, Engineering). */
export const kitGroupsCopy = () => Object.fromEntries(CREATE_MENU.map((g) => [g.id, g.label]))

/**
 * The claims the translated pages show, by id: the register's text, or its template where the text
 * has numbers from the data (CLAIM_TEMPLATES; the page fills them in).
 */
export const CLAIMS_SHOWN = {
  ai: ['D6', 'D40', 'D60', 'D64', 'D65', 'D66', 'D68', 'D69', 'D70', 'D83', 'D86', 'D87', 'D88', 'D89', 'D90'],
  // one.kition.ai's /, /pricing, /self-hosting and /security (with the home showcase's highlights);
  // a claim whose status is 'hidden' (O18, O51) is not listed: the pages never show its text.
  one: [
    'O1', 'O2', 'O3', 'O4', 'O5', 'O6', 'O8', 'O9', 'O10', 'O11', 'O12', 'O13', 'O14', 'O15', 'O16', 'O17', 'O20', 'O21',
    'O22', 'O23', 'O24', 'O25', 'O26', 'O28', 'O29', 'O30', 'O31', 'O32', 'O37', 'O38', 'O39', 'O40', 'O41', 'O43', 'O44',
    'O45', 'O46', 'O47', 'O48', 'O53', 'O55', 'O56', 'O57', 'O59', 'O60', 'O61', 'O62', 'O63', 'O64', 'O66', 'O69', 'O70',
    'O71', 'O72', 'O73', 'O74', 'O76', 'O77', 'O78', 'O79', 'O83', 'O86',
  ] as string[],
}
const claimsCopy = (ids: string[]) => Object.fromEntries(ids.map((id) => [id, CLAIM_TEMPLATES[id]?.text ?? claim(id).text]))
export const claimsAiCopy = () => claimsCopy(CLAIMS_SHOWN.ai)
export const claimsOneCopy = () => claimsCopy(CLAIMS_SHOWN.one)

/** The feature pages as the features overview lists them. */
export const featureListCopy = () => Object.fromEntries(FEATURES.map((f) => [f.slug, { label: f.label, teaser: f.teaser }]))

/** The use cases as the use cases index lists them. */
export const useCaseCardsCopy = () =>
  Object.fromEntries(USE_CASES.map((u) => [u.slug, { label: u.label, teaser: u.teaser, audience: u.audience, category: u.category, imageAlt: u.imageAlt }]))

/** /why-kition (content/pages/simple-pages.ts): its words, each section's title, body and link labels. */
export function whyKitionCopy() {
  const p = getSimplePage('why-kition')!
  return {
    eyebrow: p.eyebrow,
    title: p.title,
    subtitle: p.subtitle,
    sections: p.sections.map((s) => ({ title: s.title, body: s.body, ...(s.links ? { links: s.links.map((l) => l.label) } : {}) })),
  }
}

/** A string with the kit count as `{kits}`; checked to read back as the string. */
function kitsTemplate(text: string): string {
  const t = text.replace(new RegExp(`\\b${KITS.length}\\b`, 'g'), '{kits}')
  if (fmt(t, { kits: KITS.length }) !== text) throw new Error(`kit count template of "${text}"`)
  return t
}

/** The agents' pages listed on /agents (each card's name and line). */
export const AGENT_CARDS: AgentSlug[] = [...AGENT_ORDER, 'kition']

/**
 * /agents (content/pages/agents.ts): the hub's words, each agent's card and the pages' frame, from a
 * locale's copy there (English is the source; the Simplified Chinese of agents.ts is its zh-CN
 * translation, written by tools/i18n.mjs).
 */
export function agentsHubCopy(locale: AgentLocale = 'en') {
  const hub = agentPage(locale, '')
  const { language: _language, home: _home, ...ui } = AGENT_UI[locale]
  return {
    ui,
    title: hub.title,
    description: kitsTemplate(hub.description),
    eyebrow: hub.eyebrow,
    h1: hub.h1,
    lede: hub.lede,
    sections: hub.sections.map((sec) => ({ heading: sec.heading, ...(sec.paras.length ? { paras: [...sec.paras] } : {}), ...(sec.list ? { list: sec.list.map(kitsTemplate) } : {}) })),
    cards: Object.fromEntries(AGENT_CARDS.map((slug) => [slug, { name: agentPage(locale, slug).name, card: agentPage(locale, slug).card }])),
  }
}

/** one.kition.ai's apps and kinds of file as the home page shows them (content/pages/one/one-modules.ts). */
export const oneModulesCopy = oneModulesText

/** one.kition.ai's price comparison (content/pages/one/one-compare.ts): its date, the notes beside the tables and its sources' link labels. */
export const oneCompareCopy = () => ({
  asOf: AS_OF,
  connections: { ...CONNECTIONS_NOTE_COPY },
  stacks: STACK_NOTE,
  sources: Object.fromEntries(Object.entries(SOURCES).map(([id, s]) => [id, s.name])) as Record<keyof typeof SOURCES, string>,
})
