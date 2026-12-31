import { readdirSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'
import { describe, expect, it } from 'vitest'
import { PAGE_FLOORS } from '@kition-websites/seo/site.mjs'
import { CHROME } from '@kition-websites/ui/lib/site-nav'
import { isCrossSite } from '@kition-websites/ui/site'
import { DEV_DOCS, DOC_GROUPS, devDocGroup, devDocHref } from '@kition-websites/content/kits/dev-docs'
import { buildDevSearchIndex } from '@kition-websites/content/pages/dev/dev-search'
import { docsGroups, docsSections } from './components/dev/DocsNavTree'
import { PUBLISHED_COMMAND_KITS, commandHref, kitReferenceHref } from '@kition-websites/content/kits/dev-commands'
import { kitCommands, kitEditorCommands } from '@kition-websites/content/kits/dev-commands-data'
import { AGENT_SKILLS, skillHref } from '@kition-websites/content/kits/agent-skills'
import { DOCS_VERSIONS, docsOf, isOtherDocsVersion, versionDocHref } from '@kition-websites/content/kits/dev-docs-versions'
import { DEV_DOCS_REFERENCE_LOCALES, DEV_DOCS_ZH_LOCALE, DEV_DOCS_ZH_VERSIONS, devDocsZh, getDevDocZh } from '@kition-websites/content/kits/dev-docs-zh'
import { devPaths, notFoundRedirects, urlPageShown } from './lib/paths'

const PAGES = join(__dirname, 'pages')
const files = (dir: string): string[] => readdirSync(dir).flatMap((name) => (statSync(join(dir, name)).isDirectory() ? files(join(dir, name)) : [join(dir, name)]))

/** The pages this site builds: each page file, with the addresses its getStaticPaths gives. */
function builtPaths(): string[] {
  const out: string[] = []
  const olderVersions = DOCS_VERSIONS.filter((v) => isOtherDocsVersion(v.id)).map((v) => v.id)
  for (const file of files(PAGES)) {
    const route = relative(PAGES, file).replace(/\.astro$/, '')
    if (route === '404') continue
    if (route === '[url]') out.push(...(urlPageShown() ? ['/url'] : []))
    else if (route === 'docs/[slug]') out.push(...DEV_DOCS.filter((p) => p.slug !== 'overview' && !p.slug.includes('/')).map((p) => devDocHref(p.slug)), ...olderVersions.map((v) => `/docs/${v}`))
    else if (route === 'docs/[group]/[...slug]') out.push(...DEV_DOCS.filter((p) => p.group && p.slug.includes('/')).map((p) => devDocHref(p.slug)))
    else if (route === 'docs/[version]/[slug]') out.push(...olderVersions.flatMap((v) => docsOf(v).filter((p) => p.slug !== 'overview').map((p) => versionDocHref(v, p.slug))))
    else if (route === '[locale]/docs/index') out.push(...(getDevDocZh('overview') ? [`/${DEV_DOCS_ZH_LOCALE}/docs`] : []))
    else if (route === '[locale]/docs/[slug]') out.push(...devDocsZh().filter((p) => p.slug !== 'overview').map((p) => `/${DEV_DOCS_ZH_LOCALE}${devDocHref(p.slug)}`), ...DEV_DOCS_ZH_VERSIONS.filter(([v, pages]) => isOtherDocsVersion(v) && pages.some((p) => p.slug === 'overview')).map(([v]) => `/${DEV_DOCS_ZH_LOCALE}/docs/${v}`))
    else if (route === '[locale]/docs/[version]/[slug]') out.push(...DEV_DOCS_ZH_VERSIONS.filter(([v]) => isOtherDocsVersion(v)).flatMap(([v, pages]) => pages.filter((p) => p.slug !== 'overview').map((p) => `/${DEV_DOCS_ZH_LOCALE}${versionDocHref(v, p.slug)}`)))
    else if (route === '[locale]/docs/kits/index') out.push(...DEV_DOCS_REFERENCE_LOCALES.map((l) => `/${l}/docs/kits`))
    else if (route === '[locale]/docs/kits/[kit]/index') out.push(...DEV_DOCS_REFERENCE_LOCALES.flatMap((l) => PUBLISHED_COMMAND_KITS.map((k) => `/${l}${kitReferenceHref(k.kit)}`)))
    else if (route === 'docs/kits/[kit]/index') out.push(...PUBLISHED_COMMAND_KITS.map((k) => kitReferenceHref(k.kit)))
    else if (route === 'docs/kits/[kit]/commands/[command]') out.push(...PUBLISHED_COMMAND_KITS.flatMap((k) => [...kitCommands(k.kit), ...kitEditorCommands(k.kit)].map((c) => commandHref(k.kit, c.id))))
    else if (route === 'skills/[name]') out.push(...AGENT_SKILLS.map((s) => skillHref(s.name)))
    else if (route.includes('[')) throw new Error(`pages.test.ts does not know the addresses of ${route}`)
    else out.push(`/${route.replace(/(^|\/)index$/, '')}`.replace(/(.)\/$/, '$1'))
  }
  return out
}

describe('developer.kition.ai pages', () => {
  it('builds every address the earlier site prerendered, and no other', () => {
    expect(builtPaths().sort()).toEqual([...devPaths()].sort())
  })

  it('builds at least as many pages as the earlier build had', () => {
    expect(new Set(devPaths()).size).toBe(devPaths().length)
    expect(devPaths().length).toBeGreaterThanOrEqual(PAGE_FLOORS.dev)
  })

  it('sends /url on to /embed only while embedding by link is hidden', () => {
    expect(notFoundRedirects()).toEqual(urlPageShown() ? {} : { '/url': '/embed' })
  })

  it('its chrome links only pages it builds', () => {
    const built = new Set(builtPaths())
    const hrefs = [...CHROME.dev.nav.map((item) => item.href), CHROME.dev.cta?.href]
    for (const href of hrefs) {
      if (!href || isCrossSite(href)) continue
      expect(built.has(href.split(/[?#]/)[0]), href).toBe(true)
    }
  })
})

describe('developer.kition.ai docs groups (architecture, standards, platform reference)', () => {
  const built = new Set(builtPaths())

  it('keeps every guide at the address it had', () => {
    const guides = ['/docs', '/docs/architecture', '/docs/one-way', '/docs/agents-why', '/docs/khp', '/docs/kca', '/docs/kdm', '/docs/quick-start', '/docs/embed', '/docs/url', '/docs/viewer', '/docs/comments', '/docs/document-data', '/docs/script', '/docs/headless', '/docs/cli', '/docs/hosts', '/docs/agent', '/docs/errors', '/docs/collab', '/docs/distribution']
    expect(DEV_DOCS.filter((p) => !p.group).map((p) => devDocHref(p.slug))).toEqual(guides)
    for (const path of guides) expect(built.has(path), path).toBe(true)
    // An older version's guides stay at /docs/<version>/<slug>, and it has no group pages.
    for (const v of DOCS_VERSIONS.filter((x) => isOtherDocsVersion(x.id))) {
      expect(docsOf(v.id).some((p) => p.group)).toBe(false)
      for (const p of docsOf(v.id)) expect(built.has(versionDocHref(v.id, p.slug)), p.slug).toBe(true)
    }
  })

  it('builds each group page at /docs/<group>/…, its subfolders included, the roots at /docs/<root>', () => {
    const grouped = DEV_DOCS.filter((p) => p.group)
    expect(grouped.length).toBeGreaterThan(0)
    for (const p of grouped) {
      const href = devDocHref(p.slug)
      expect(href, p.slug).toMatch(new RegExp(`^/docs/${p.group}(/[a-z0-9._-]+)*$`))
      expect(built.has(href), href).toBe(true)
    }
    expect(devDocHref(devDocGroup('architecture')[0].slug)).toBe('/docs/architecture/map')
    expect(devDocHref(devDocGroup('platform')[0].slug)).toBe('/docs/platform')
    for (const folder of ['sets', 'reference', 'kits']) expect(devDocGroup('platform').some((p) => p.slug.startsWith(`platform/${folder}/`)), folder).toBe(true)
    // A group's root comes first, and every page has the description its summary gives.
    for (const g of DOC_GROUPS) {
      const pages = devDocGroup(g.id)
      if (pages.length) expect(pages[0].slug).toBe(g.root)
      for (const p of pages) expect(p.description.length, p.slug).toBeGreaterThan(20)
    }
  })

  it('cannot meet a docs version or the command reference: a group is one of three fixed words', () => {
    expect(DOC_GROUPS.map((g) => g.id)).toEqual(['architecture', 'standards', 'platform'])
    for (const g of DOC_GROUPS) {
      expect(DOCS_VERSIONS.some((v) => v.id === g.id)).toBe(false)
      expect(g.id).not.toBe('kits')
    }
    for (const v of DOCS_VERSIONS) expect(v.id).toMatch(/^\d+\.\d+\.\d+$/)
  })

  it('has the groups in English only: no Chinese address for a group page', () => {
    for (const p of DEV_DOCS.filter((x) => x.group)) {
      expect(built.has(`/${DEV_DOCS_ZH_LOCALE}${devDocHref(p.slug)}`), p.slug).toBe(false)
      expect(getDevDocZh(p.slug)).toBeUndefined()
    }
  })

  it('lists the groups in the sidebar after the guides, the platform\'s subfolders as subgroups', () => {
    for (const s of docsSections(docsOf())) expect(s.pages.some((p) => p.group), s.id).toBe(false)
    const groups = docsGroups(docsOf())
    expect(groups.map((g) => g.id)).toEqual(DOC_GROUPS.filter((g) => devDocGroup(g.id).length).map((g) => g.id))
    const platform = groups.find((g) => g.id === 'platform')!
    expect(platform.en).toBe('Platform reference')
    expect(platform.pages[0].slug).toBe('platform')
    expect(platform.folders.map((f) => f.id).sort()).toEqual(['kits', 'reference', 'sets'])
    // Every group page is in the sidebar once.
    const listed = groups.flatMap((g) => [...g.pages, ...g.folders.flatMap((f) => f.pages)]).map((p) => p.slug)
    expect(listed.sort()).toEqual(DEV_DOCS.filter((p) => p.group).map((p) => p.slug).sort())
    // An older version has none.
    for (const v of DOCS_VERSIONS.filter((x) => isOtherDocsVersion(x.id))) expect(docsGroups(docsOf(v.id))).toEqual([])
  })

  it('finds the group pages in the docs search', () => {
    const hrefs = new Set(buildDevSearchIndex().map((e) => e.href))
    for (const p of DEV_DOCS.filter((x) => x.group)) expect(hrefs.has(devDocHref(p.slug)), p.slug).toBe(true)
  })
})
