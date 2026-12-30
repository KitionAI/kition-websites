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

describe('a guide that names kits the sites do not', () => {
  it.each(LANGUAGES)('says which kits it means, on every such guide and on no other (%s)', (locale) => {
    let named = 0
    for (const guide of devDocGuides()) {
      const page = locale === 'en' ? guide : getDevDocZh(guide.slug)
      if (!page) continue
      const markdown = devDocMarkdown(page.slug, locale)
      const old = RETIRED.some((id) => markdown.includes(`kit.${id}`) || new RegExp(`\\b${id[0].toUpperCase()}${id.slice(1)}\\b`).test(markdown))
      const text = note(page, locale)
      if (!old) { expect(text, page.slug).toBeNull(); continue }
      named++
      expect(text, page.slug).toContain(DOCS_LATEST)
      for (const kit of Object.keys(RELEASED_AS)) expect(text, page.slug).toContain(NAMES[kit as keyof typeof NAMES])
      for (const id of RETIRED) expect(text?.toLowerCase(), page.slug).toContain(id)
    }
    // The overview lists every kit, so there is one while the release has a kit the sites do not name.
    expect(named > 0).toBe(RETIRED.length > 0)
  })
})
