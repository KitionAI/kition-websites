import { cleanup, render } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { LocaleContext } from '@kition-websites/ui/i18n/locale-context'
import { MemoryRouter } from '@kition-websites/ui/routed/router'
import { devDocGuides } from '@kition-websites/content/kits/dev-docs'
import { DEV_DOCS_ZH_LOCALE, getDevDocZh } from '@kition-websites/content/kits/dev-docs-zh'
import { DOCS_LATEST } from '@kition-websites/content/kits/dev-docs-versions'
import { NAMES, RELEASED_AS, RETIRED } from '@kition-websites/content/kits/next-release.mjs'
import { DevDocBody, devDocMarkdown } from './DevDocs'

afterEach(cleanup)

const LANGUAGES = ['en', DEV_DOCS_ZH_LOCALE]
const note = (page: Parameters<typeof DevDocBody>[0]['page'], locale: string) => {
  const { container } = render(<LocaleContext value={locale}><MemoryRouter><DevDocBody page={page} /></MemoryRouter></LocaleContext>)
  const text = container.querySelector('[data-old-kit-names]')?.textContent ?? null
  cleanup()
  return text
}

const namesOld = (page: { slug: string }, locale: string) => {
  const markdown = devDocMarkdown(page.slug, locale)
  return RETIRED.some((id) => markdown.includes(`kit.${id}`) || new RegExp(`\\b${id[0].toUpperCase()}${id.slice(1)}\\b`).test(markdown))
}

// A test for each guide: all of them in one took longer, with every guide added, than a test may take.
describe.each(LANGUAGES)('a guide that names kits the sites do not (%s)', (locale) => {
  const pages = devDocGuides().map((guide) => (locale === 'en' ? guide : getDevDocZh(guide.slug))).filter((page) => page != null)

  it.each(pages.map((page) => [page.slug, page] as const))('says which kits it means, and no other guide does: %s', (slug, page) => {
    const text = note(page, locale)
    if (!namesOld(page, locale)) { expect(text, slug).toBeNull(); return }
    expect(text, slug).toContain(DOCS_LATEST)
    for (const kit of Object.keys(RELEASED_AS)) expect(text, slug).toContain(NAMES[kit as keyof typeof NAMES])
    for (const id of RETIRED) expect(text?.toLowerCase(), slug).toContain(id)
  })

  // The overview lists every kit, so there is one while the release has a kit the sites do not name.
  it('is there while the release has a kit the sites do not name', () => {
    expect(pages.some((page) => namesOld(page, locale))).toBe(RETIRED.length > 0)
  })
})
