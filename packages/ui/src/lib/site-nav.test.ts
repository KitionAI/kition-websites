import { describe, expect, it } from 'vitest'
import { isCrossSite } from '../site'
import { CHROME } from './site-nav'

// The check that each site's chrome links only pages the site builds lives with each site
// (sites/one.kition.ai/src/pages.test.ts).

describe('developer.kition.ai chrome', () => {
  it('has the ways in, Playground as the CTA and GitHub beside it', () => {
    expect(CHROME.dev.nav.map((i) => i.label)).toEqual(['Embed', 'Run', 'Agents', 'Docs', 'Pricing'])
    // One Embed item: the /embed hub has both ways, and /url (by link) lights it up too.
    expect(CHROME.dev.nav.find((i) => i.label === 'Embed')).toEqual({
      label: 'Embed',
      href: '/embed',
      also: ['/url', '/viewer', '/collaboration'],
      children: [
        { label: 'Embed an editor', href: '/embed', also: ['/url'], text: 'In your page, or by a signed iframe link' },
        { label: 'Viewer', href: '/viewer', text: 'Preview files read-only, with your assistant' },
        { label: 'Co-editing', href: '/collaboration', text: 'Real-time editing together, with Kition One' },
      ],
    })
    // Setting Kition up in an agent is kition.ai's (owner 2026-12-09); the developer site links there.
    expect(CHROME.dev.nav.find((i) => i.label === 'Agents')?.children?.map((c) => c.href)).toEqual(['/agents', '/skills', 'https://kition.ai/agents'])
    expect(CHROME.dev.cta).toEqual({ label: 'Playground', href: '/playground' })
    expect(CHROME.dev.secondary?.label).toBe('GitHub')
  })
})

describe('kition.ai chrome', () => {
  // Owner 2026-12-25: six items. Kition One, Developers and Agents are in the Product menu, the docs
  // have a menu, and KHP and Universe keep items of their own.
  it('has Product first, then Showcase, and no Kits (a kit page is on the showcase), as an absolute URL to the static site mounted on kition.ai/showcase', () => {
    expect(CHROME.ai.nav.map((i) => i.label)).toEqual(['Product', 'Showcase', 'KHP', 'Universe', 'Pricing', 'Docs'])
    const showcase = CHROME.ai.nav.find((i) => i.label === 'Showcase')!
    expect(showcase.href).toBe('https://kition.ai/showcase')
    expect(isCrossSite(showcase.href)).toBe(true)
  })

  it('lists every way to use Kition under Product, each with who it is for and what it costs', () => {
    expect(CHROME.ai.nav.find((i) => i.label === 'Product')).toEqual({
      label: 'Product',
      href: '/download',
      also: ['/agents'],
      children: [
        { label: 'Kition Desktop', href: '/download', text: 'The free app, with or without AI' },
        { label: 'In your agent', href: '/agents', text: 'For Claude Code, Codex, Cursor and others. Free' },
        { label: 'Kition One', href: 'https://one.kition.ai/', text: 'A team workspace on your own server. Free for up to 10 concurrent connections' },
        { label: 'Kition SDK', href: 'https://developer.kition.ai/', text: 'For developers: the editors in your own product. Free, no key' },
      ],
    })
  })

  it('has the user guides, the developer docs and the changelog under Docs', () => {
    expect(CHROME.ai.nav.find((i) => i.label === 'Docs')).toEqual({
      label: 'Docs',
      href: '/docs',
      also: ['/changelog'],
      children: [
        { label: 'User guides', href: '/docs', text: 'How to use Kition Desktop and its kits' },
        { label: 'Developer docs', href: 'https://developer.kition.ai/docs', text: 'The Kition SDK, KHP and every command' },
        { label: 'Changelog', href: '/changelog', text: 'What changed in each release' },
      ],
    })
  })
})

describe('a menu of the header', () => {
  it('is lit on each of its pages: its link and `also` name every page of the same site it lists', () => {
    for (const site of ['ai', 'dev'] as const) {
      const own = site === 'ai' ? 'https://kition.ai' : 'https://developer.kition.ai'
      const path = (href: string) => (href.startsWith(own + '/') ? href.slice(own.length) : href)
      const groups = CHROME[site].nav.filter((i) => i.children)
      expect(groups).toHaveLength(3)
      for (const group of groups) {
        const pages = group.children!.map((c) => path(c.href)).filter((href) => href.startsWith('/'))
        expect([path(group.href), ...(group.also ?? [])], group.label).toEqual(expect.arrayContaining(pages))
      }
    }
  })
})

describe('the showcase chrome (kition.ai/showcase)', () => {
  it("is kition.ai's (owner 2026-12-04: the showcase is part of kition.ai, one header and footer): no chrome of its own", () => {
    expect(Object.keys(CHROME)).toEqual(['ai', 'one', 'dev'])
    expect(CHROME.ai.nav.map((i) => [i.label, i.href])).toEqual([
      ['Product', '/download'],
      ['Showcase', 'https://kition.ai/showcase'],
      ['KHP', 'https://kitharness.org/'],
      ['Universe', 'https://universe.kition.ai/'],
      ['Pricing', '/pricing'],
      ['Docs', '/docs'],
    ])
  })
})
