import { SITE, siteHref, type SiteId } from '../site'
import { SITE_ORIGINS } from '../site-ids'
import { SITE_LINKS } from '@kition-websites/content/site/site-links'
import { FLAGS } from '@kition-websites/content/claims/flags'
import { KITS } from '@kition-websites/content/kits/kits'
import { ONE_FREE_CONNECTIONS } from '@kition-websites/content/pages/one/one-capacity'
import { fmt } from '@kition-websites/content/locales/format'
import EN from '@kition-websites/content/locales/en/chrome.json'

/** The chrome's words (content/locales/en/chrome.json), in the page's language (docs/i18n.md). */
export type ChromeCopy = typeof EN

export interface NavItem {
  label: string
  /** Same-site route (router Link) or absolute URL (plain <a>, same tab). */
  href: string
  /** Other same-site paths that light this item up (developer.kition.ai: /url is Embed's second way). */
  also?: string[]
  /**
   * A group's pages (developer.kition.ai): the header shows them in a menu under the item, which
   * still links to `href`, its first page. The item is lit when any of them is.
   */
  children?: NavChild[]
}

/** One page of a nav group: its name and a line saying what it is. */
export interface NavChild {
  label: string
  href: string
  text: string
  also?: string[]
}

export interface SiteChrome {
  /** Shown next to the mark: "Kition", "Kition One", "Kition for Developers". */
  name: string
  nav: NavItem[]
  /** The one primary action per front door (D15). null on the main site: it keeps the download button. */
  cta: NavItem | null
  /** A quiet link beside the CTA (developer.kition.ai: GitHub next to Playground). */
  secondary?: NavItem
}


/**
 * kition.ai's nav, on its pages and its showcase's (owner 2026-12-04: one top navigation). Six items
 * (owner 2026-12-25), by what a visitor wants: the products, what they make, KHP and Universe, the
 * price, the docs. The showcase is an absolute URL (SITE_LINKS.showcase), as it was when it was
 * another build; on its own pages the header lights it as the current item (Header.astro).
 */
export function mainNav(c: ChromeCopy = EN): NavItem[] {
  const n = c.nav
  return [
    // Every way to use Kition, each with who it is for and what it costs (the rows of /pricing).
    {
      label: n.product,
      href: '/download',
      also: ['/agents'],
      children: [
        { label: c.doors.desktop, href: '/download', text: n.desktopText },
        // Kition in the agent a person uses (owner 2026-12-09: agent users are not developers): kition.ai/agents.
        { label: n.inAgent, href: '/agents', text: n.inAgentText },
        { label: 'Kition One', href: SITE_ORIGINS.one + '/', text: fmt(n.oneText, { free: ONE_FREE_CONNECTIONS }) },
        { label: 'Kition SDK', href: SITE_ORIGINS.dev + '/', text: n.sdkText },
      ],
    },
    // What Kition makes and how (owner 2026-12-10): one menu for the showcase (each kit's finished
    // files), use cases (how a task is done, by kit), Skills and comparisons.
    // Features and Examples left the menu on 2026-12-10 (owner): a kit's features are its showcase
    // Info tab, and the examples were removed.
    {
      label: n.showcase,
      href: SITE_LINKS.showcase,
      also: ['/use-cases', '/skills', '/compare'],
      children: [
        { label: n.showcase, href: SITE_LINKS.showcase, text: fmt(n.showcaseText, { kits: KITS.length }) },
        { label: n.useCases, href: '/use-cases', text: n.useCasesText },
        { label: n.skills, href: '/skills', text: n.skillsText },
        { label: n.compare, href: '/compare', text: n.compareText },
      ],
    },
    // KHP and Universe keep items of their own (owner 2026-12-25). Both are other sites.
    { label: 'KHP', href: SITE_LINKS.khp },
    { label: n.universe, href: SITE_LINKS.universe },
    { label: n.pricing, href: '/pricing' },
    {
      label: n.docs,
      href: '/docs',
      also: ['/changelog'],
      children: [
        { label: n.guides, href: '/docs', text: n.guidesText },
        { label: n.devDocs, href: SITE_ORIGINS.dev + '/docs', text: n.devDocsText },
        { label: n.changelog, href: '/changelog', text: n.changelogText },
      ],
    },
  ]
}

/** one.kition.ai's nav and its one call to action. */
function oneChrome(c: ChromeCopy): SiteChrome {
  return {
    name: 'Kition One',
    nav: [
      { label: c.one.product, href: '/product/docs' },
      { label: c.one.security, href: '/security' },
      { label: c.one.selfHosting, href: '/self-hosting' },
      { label: c.one.pricing, href: '/pricing' },
    ],
    cta: FLAGS.onePublic
      ? { label: c.one.deployFree, href: '/self-hosting' }
      : { label: c.one.earlyAccess, href: '/demo?kind=early-access' },
  }
}

/**
 * A site's chrome in a language: kition.ai's and one.kition.ai's from the copy; developer.kition.ai
 * is in English only.
 */
export function siteChrome(site: SiteId, c: ChromeCopy = EN): SiteChrome {
  if (site === 'ai') return { name: 'Kition', nav: mainNav(c), cta: null }
  if (site === 'one') return oneChrome(c)
  return CHROME.dev
}

/** The developer docs are published (developer.kition.ai's docs data; ported with that site). */
const DOCS_READY = true

export const CHROME: Record<SiteId, SiteChrome> = {
  ai: { name: 'Kition', nav: mainNav(), cta: null },
  one: oneChrome(EN),
  dev: {
    name: 'Kition for Developers',
    // Three groups by what a developer does with the kits (put them in a product, run them, build an
    // agent on them), then the docs and pricing. The home page (the kits) is the "Developers" lockup.
    nav: [
      {
        label: 'Embed',
        href: '/embed',
        also: ['/url', '/viewer', '/collaboration'],
        children: [
          // The /embed hub carries both ways to embed (in your page, by link); /url is the second one.
          { label: 'Embed an editor', href: '/embed', also: ['/url'], text: 'In your page, or by a signed iframe link' },
          { label: 'Viewer', href: '/viewer', text: 'Preview files read-only, with your assistant' },
          { label: 'Co-editing', href: '/collaboration', text: 'Real-time editing together, with Kition One' },
        ],
      },
      {
        label: 'Run',
        href: '/cli',
        also: ['/headless', '/kiv'],
        children: [
          { label: 'Command line', href: '/cli', text: 'kition: pull kits and run them, like Docker' },
          { label: 'Headless & scripts', href: '/headless', text: 'Edit files with no UI, from any language' },
          { label: 'kiv', href: '/kiv', text: 'Git for kit files. Not released yet' },
        ],
      },
      {
        label: 'Agents',
        href: '/agents',
        also: ['/skills'],
        children: [
          { label: 'Agent tools', href: '/agents', text: 'The kits’ MCP tools, drafts and KHP, for your own agent' },
          { label: 'Agent skills', href: '/skills', text: 'A SKILL.md for every kit' },
          // Adding Kition to Claude Code, Codex, Cursor or DeepSeek Harness is for agent users: kition.ai.
          { label: 'Kition in your agent ↗', href: SITE_ORIGINS.ai + '/agents', text: 'Claude Code, Codex, Cursor, DeepSeek Harness' },
        ],
      },
      // The developer docs (DOCS_READY).
      ...(DOCS_READY ? [{ label: 'Docs', href: '/docs' }] : []),
      { label: 'Pricing', href: '/pricing' },
    ],
    cta: { label: 'Playground', href: '/playground' },
    secondary: { label: 'GitHub', href: 'https://github.com/KitionAI' },
  },
}

export const chrome = CHROME[SITE]

/** Every Kition site and front door, for the footer. */
export const frontDoors = (c: ChromeCopy = EN): NavItem[] => [
  { label: c.doors.desktop, href: siteHref('ai') },
  { label: c.doors.one, href: siteHref('one') },
  { label: c.doors.developers, href: siteHref('dev') },
  { label: 'Kition Universe', href: SITE_LINKS.universe },
  { label: 'Kition Showcase', href: SITE_LINKS.showcase },
  { label: 'Kition Tessera', href: SITE_LINKS.tessera },
  { label: 'Kit Harness Protocol', href: 'https://kitharness.org' },
]

export const FRONT_DOORS: NavItem[] = frontDoors()
