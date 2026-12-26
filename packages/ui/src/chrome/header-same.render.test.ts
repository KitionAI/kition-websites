// One top navigation for kition.ai and its showcase (owner 2026-12-04; since then the showcase is a
// section of kition.ai's build, with its header and footer). Header.astro is rendered twice by
// kition.ai's build, on a kition.ai page and on a showcase page, and the two must be the same header:
// the same links in the same order, each with the same label and the same address once resolved
// against the page it is on, the same download control, GitHub badge, account link and browser
// script. The only difference allowed is "Showcase" being the current item on the showcase's pages.
import { createRequire } from 'node:module'
import { experimental_AstroContainer as AstroContainer } from 'astro/container'
import reactRenderer from '@astrojs/react/server.js'
import { afterAll, describe, expect, it, vi } from 'vitest'

/** jsdom (it has no type declarations here), to read the rendered HTML in Node, where Astro renders. */
const { JSDOM } = createRequire(import.meta.url)('jsdom') as { JSDOM: new (html: string) => { window: Window } }

/** A kition.ai page and a showcase page, as a visitor's browser has them. */
const PAGES = {
  ai: { pathname: '/about', url: 'https://kition.ai/about' },
  showcase: { pathname: '/showcase/doc', url: 'https://kition.ai/showcase/doc' },
} as const
type Page = keyof typeof PAGES

/** The header as kition.ai's build renders it on `page`, parsed. */
async function render(site: Page): Promise<Document> {
  vi.stubEnv('VITE_KITION_SITE', 'ai')
  vi.resetModules()
  const { default: Header } = await import('./Header.astro')
  const container = await AstroContainer.create()
  container.addServerRenderer({ renderer: reactRenderer, name: '@astrojs/react' })
  const html = await container.renderToString(Header, { props: { pathname: PAGES[site].pathname } })
  const doc = new JSDOM(html).window.document
  // Each link's address as the visitor's browser resolves it on the build's page.
  for (const a of doc.querySelectorAll('a[href]')) a.setAttribute('data-url', new URL(a.getAttribute('href')!, PAGES[site].url).href)
  return doc
}
const url = (a: Element) => a.getAttribute('data-url')!

const text = (el: Element) => (el.textContent ?? '').replace(/\s+/g, ' ').trim()
/** Every link of the header in order: what a visitor reads (or a screen reader announces) and where it goes. */
const links = (doc: Document) =>
  [...doc.querySelectorAll<HTMLAnchorElement>('header a[href]')].map((a) => ({
    label: a.getAttribute('aria-label') ?? text(a),
    url: url(a),
    region: a.closest('#mobile-menu') ? 'mobile' : 'bar',
  }))
/** The download control: its address, its words, and the attributes its script reads. */
const download = (doc: Document) => {
  const a = doc.querySelector<HTMLAnchorElement>('header .btn-download')!
  return { url: url(a), text: text(a), attrs: [...a.attributes].filter((x) => x.name !== 'href' && x.name !== 'data-url').map((x) => `${x.name}=${x.value}`) }
}
/**
 * The whole header with each link's address resolved and the nav links' current state taken out
 * (their aria-current and the classes that light them): what is left must be the same markup.
 */
const normalized = (doc: Document) => {
  const copy = doc.cloneNode(true) as Document
  for (const a of copy.querySelectorAll('a[href]')) a.setAttribute('href', url(a))
  for (const a of copy.querySelectorAll('nav a')) {
    a.removeAttribute('aria-current')
    a.removeAttribute('class')
  }
  return copy.body.innerHTML
}

describe('the header of a kition.ai page and of a showcase page', async () => {
  const ai = await render('ai')
  const showcase = await render('showcase')
  afterAll(() => {
    vi.unstubAllEnvs()
  })

  it('has the same links, in the same order, with the same labels and addresses', () => {
    expect(links(showcase)).toEqual(links(ai))
    expect(links(ai).filter((l) => l.region === 'bar').map((l) => [l.label, l.url])).toEqual([
      ['Kition', 'https://kition.ai/'],
      // The Product menu (owner 2026-12-25): every way to use Kition.
      ['Product', 'https://kition.ai/download'],
      ['Kition DesktopThe free app, with or without AI', 'https://kition.ai/download'],
      ['In your agentFor Claude Code, Codex, Cursor and others. Free', 'https://kition.ai/agents'],
      ['Kition OneA team workspace on your own server. Free for up to 10 concurrent connections', 'https://one.kition.ai/'],
      ['Kition SDKFor developers: the editors in your own product. Free, no key', 'https://developer.kition.ai/'],
      ['Showcase', 'https://kition.ai/showcase'],
      // The Showcase menu (owner 2026-12-10): each page's name, then its line.
      ['ShowcaseReal files from each of the 16 kits', 'https://kition.ai/showcase'],
      ['Use casesHow a task is done, start to finish, by kit', 'https://kition.ai/use-cases'],
      ['SkillsTemplates your AI runs with the kits', 'https://kition.ai/skills'],
      ['CompareKition next to Notion, Obsidian and more', 'https://kition.ai/compare'],
      ['KHP', 'https://kitharness.org/'],
      ['Universe', 'https://universe.kition.ai/'],
      ['Pricing', 'https://kition.ai/pricing'],
      // The Docs menu (owner 2026-12-25).
      ['Docs', 'https://kition.ai/docs'],
      ['User guidesHow to use Kition Desktop and its kits', 'https://kition.ai/docs'],
      ['Developer docsThe Kition SDK, KHP and every command', 'https://developer.kition.ai/docs'],
      ['ChangelogWhat changed in each release', 'https://kition.ai/changelog'],
      [expect.stringMatching(/^Kition on GitHub/), 'https://github.com/KitionAI/kition'],
      ['Sign in', 'https://kition.ai/app'],
      [expect.stringMatching(/^(Get Kition Desktop|Download free ↓)$/), 'https://kition.ai/download'],
    ])
  })

  it('has the same download control, with the same words and the same script hooks', () => {
    expect(download(showcase)).toEqual(download(ai))
    expect(download(ai).attrs).toEqual(expect.arrayContaining(['data-download=nav', 'data-download-direct=']))
  })

  it('is the same markup, scripts included, once links are resolved and the current item is set aside', () => {
    expect(normalized(showcase)).toEqual(normalized(ai))
    // The browser script (mobile menu, signed-in state, GitHub badge, download buttons) is the same module.
    expect([...showcase.querySelectorAll('script')].map((s) => s.outerHTML)).toEqual([...ai.querySelectorAll('script')].map((s) => s.outerHTML))
    expect(ai.querySelectorAll('script').length).toBeGreaterThan(0)
  })

  it('marks "Showcase" as the current page on the showcase, and nothing on a kition.ai page that is not in the nav', () => {
    const current = (doc: Document) => [...doc.querySelectorAll('header [aria-current]')].map((a) => [text(a), a.getAttribute('aria-current')])
    // "Showcase" in the Showcase menu (its name and its line) and in the mobile menu.
    expect(current(showcase)).toEqual([['ShowcaseReal files from each of the 16 kits', 'page'], ['Showcase', 'page']])
    expect(current(ai)).toEqual([])
  })
})
