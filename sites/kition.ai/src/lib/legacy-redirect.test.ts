import { describe, expect, it } from 'vitest'
import { legacyRedirect } from './legacy-redirect'
import { legacyRedirectTable } from './legacy-redirect-table'

describe('legacy redirects', () => {
  // Owner 2026-12-04: the Blog is restored. /blog and /blog/<slug> are pages again; the articles'
  // addresses under the docs go to the Blog.
  it('sends the articles under the docs to the Blog, an old category to the Blog, and help to the docs', () => {
    expect(legacyRedirect('/blog')).toBeNull()
    expect(legacyRedirect('/blog/what-is-kition')).toBeNull()
    expect(legacyRedirect('/docs/articles/what-is-kition')).toBe('/blog/what-is-kition')
    expect(legacyRedirect('/docs/articles/what-is-kition/')).toBe('/blog/what-is-kition')
    expect(legacyRedirect('/blog/category/guides')).toBe('/blog')
    expect(legacyRedirect('/help')).toBe('/docs')
    expect(legacyRedirect('/help/getting-started/install')).toBe('/docs')
  })

  it('leaves every other address alone', () => {
    for (const path of ['/', '/blogs', '/helpful', '/docs/missing', '/blog/a/b']) expect(legacyRedirect(path)).toBeNull()
  })

  it('sends a moved or merged page to where it is now, as the earlier pages did', () => {
    const table = legacyRedirectTable()
    expect(legacyRedirect('/features/browser-agent', table)).toBe('/docs/agent/web-research')
    expect(legacyRedirect('/features/subagents/', table)).toBe('/features/ai-agent')
    expect(legacyRedirect('/docs/articles/china-models-deepseek-qwen-moonshot', table)).toBe('/blog/common-models-deepseek-qwen-kimi')
    expect(legacyRedirect('/blog/china-models-deepseek-qwen-moonshot', table)).toBe('/blog/common-models-deepseek-qwen-kimi')
    expect(legacyRedirect('/docs/articles/what-is-kition.md', table)).toBe('/blog/what-is-kition.md')
    expect(legacyRedirect('/blog/category/data-tables', table)).toBe('/blog/type/data-tables')
    expect(legacyRedirect('/blog/category/compare', table)).toBe('/blog')
    expect(legacyRedirect('/docs/providers/china-models-setup', table)).toBe('/docs/providers/common-models-setup')
    expect(legacyRedirect('/use-cases/researchers', table)).toBe('/use-cases/note/research-to-report')
    expect(legacyRedirect('/use-cases/research-to-report', table)).toBe('/use-cases/note/research-to-report')
    expect(legacyRedirect('/use-cases/ai-table-generator', table)).toBe('/use-cases/table/ai-table-generator')
    expect(legacyRedirect('/skills/tables/email-inbox-sync', table)).toBe('/skills/tables')
    expect(legacyRedirect('/examples/email-inbox-sync-table-example', table)).toBe('/skills')
    // Every target is a page of its own, never another old address.
    for (const to of Object.values(table)) expect(table[to.split('#')[0]]).toBeUndefined()
  })
})
