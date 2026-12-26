import { readdirSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { CHROME } from '@kition-websites/ui/lib/site-nav'
import { isCrossSite } from '@kition-websites/ui/site'
import { modulePaths } from './components/pages/Module'

/** The pages this site builds: one per file under src/pages, and one per product module. */
function builtPaths(): string[] {
  const pages = readdirSync(join(__dirname, 'pages'))
    .filter((name) => name.endsWith('.astro') && name !== '404.astro')
    .map((name) => (name === 'index.astro' ? '/' : `/${name.replace(/\.astro$/, '')}`))
  return [...pages, ...modulePaths().map((slug) => `/product/${slug}`)]
}

describe('one.kition.ai pages', () => {
  it('builds the 14 pages it had', () => {
    expect(builtPaths().sort()).toEqual([
      '/', '/demo', '/partners', '/pricing',
      '/product/ai', '/product/bases', '/product/docs', '/product/inbox', '/product/sheets', '/product/slides', '/product/whiteboards', '/product/wiki',
      '/security', '/self-hosting',
    ])
  })

  it('its chrome links only pages it builds', () => {
    const hrefs = [...CHROME.one.nav.map((item) => item.href), CHROME.one.cta?.href]
    for (const href of hrefs) {
      if (!href || isCrossSite(href)) continue
      expect(builtPaths()).toContain(href.split(/[?#]/)[0])
    }
  })
})
