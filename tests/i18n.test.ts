// The translations (docs/i18n.md): every one current (no string translated from an English that has
// changed since, none for an English string that is gone), with the English placeholders, inline tags
// and never-translated terms; the pages and routes that follow from them; and how a browser's
// languages pick the one to offer.
import { existsSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import glossary from '../content/locales/glossary.json'
import { TRANSLATIONS, resolved } from '../content/locales/copy'
import { flatten, hashOf, resolveCopy } from '../content/locales/core'
import { fmt, inlineTags, placeholders } from '../content/locales/format'
import { localeForTag, offeredLocale, preferredLocale } from '../content/locales/language-match'
import { DEFAULT_LOCALE, LOCALES, LOCALE_IDS, basePath, localeOfPath, localePath } from '../content/locales/locales'
import { ENGLISH, NAMESPACES, type Namespace } from '../content/locales/namespaces'
import { TRANSLATED_PAGES, localizedHref, pageLocales } from '../content/locales/pages'
import { LOCALE_PAGE_FLOORS } from '../packages/seo/src/site.mjs'

const ROOT = join(__dirname, '..')
const translated = Object.entries(TRANSLATIONS).flatMap(([locale, byNs]) =>
  Object.entries(byNs).map(([ns, tr]) => ({ locale, ns: ns as Namespace, tr: tr! })),
)

describe('the translations', () => {
  it('live in a folder per locale of locales.ts, a file per namespace of namespaces.ts', () => {
    for (const dir of readdirSync(join(ROOT, 'content/locales'), { withFileTypes: true }).filter((d) => d.isDirectory())) {
      expect(LOCALE_IDS, dir.name).toContain(dir.name)
      for (const file of readdirSync(join(ROOT, 'content/locales', dir.name))) {
        expect(file, `${dir.name}/${file}`).toMatch(/\.json$/)
        expect(NAMESPACES, `${dir.name}/${file}`).toContain(file.replace(/\.json$/, ''))
      }
    }
  })

  it('are current: none stale (its English changed since) and none orphaned (its English is gone)', () => {
    const problems = translated.flatMap(({ locale, ns }) => {
      const r = resolved(ns, locale)
      return [...r.stale.map((p) => `${locale}/${ns}: stale ${p}`), ...r.orphan.map((p) => `${locale}/${ns}: orphan ${p}`)]
    })
    expect(problems, 'update them: node tools/i18n.mjs todo <locale>, then apply').toEqual([])
  })

  it('translate every string of a namespace they begin (a half-translated namespace builds no page)', () => {
    const problems = translated.filter(({ locale, ns }) => resolved(ns, locale).missing.length).map(({ locale, ns }) => `${locale}/${ns}: ${resolved(ns, locale).missing.join(', ')}`)
    expect(problems).toEqual([])
  })

  it('keep the English placeholders and inline tags, and are not left in English', () => {
    const problems: string[] = []
    for (const { locale, ns, tr } of translated) {
      const english = flatten(ENGLISH[ns])
      for (const [path, { text }] of Object.entries(tr)) {
        const en = english.get(path)
        if (en === undefined) continue
        if (placeholders(en).join() !== placeholders(text).join()) problems.push(`${locale}/${ns}.${path}: placeholders`)
        if (inlineTags(en).join() !== inlineTags(text).join()) problems.push(`${locale}/${ns}.${path}: tags`)
      }
    }
    expect(problems).toEqual([])
  })

  it('never translate a glossary term, a command id or a file format the English names', () => {
    const problems: string[] = []
    const formats = new RegExp(`(?<![\\w.])(?:${glossary.formats.join('|')})(?![\\w])`, 'g')
    for (const { locale, ns, tr } of translated) {
      const english = flatten(ENGLISH[ns])
      for (const [path, { text }] of Object.entries(tr)) {
        const en = english.get(path)
        if (en === undefined) continue
        const at = `${locale}/${ns}.${path}`
        for (const term of glossary.terms) if (new RegExp(`\\b${term}\\b`).test(en) && !text.includes(term)) problems.push(`${at}: ${term}`)
        for (const term of glossary.anyCase) if (new RegExp(`\\b${term}s?\\b`, "i").test(en) && !text.toLowerCase().includes(term)) problems.push(`${at}: ${term}`)
        for (const id of en.match(/\b[a-z]+\.[a-z][A-Za-z]+\b(?!\.)/g) ?? []) if (!/^(?:kition|developer|one|universe)\.|\.(?:ai|md|json|toml|com|org)$/.test(id) && !text.includes(id)) problems.push(`${at}: ${id}`)
        for (const f of new Set(en.match(formats) ?? [])) if (!text.includes(f)) problems.push(`${at}: ${f}`)
      }
    }
    expect(problems).toEqual([])
  })

  it('record the hash of the English they were translated from', () => {
    const tr = { a: { source: hashOf('Hello'), text: 'こんにちは' }, gone: { source: hashOf('x'), text: 'y' } }
    expect(resolveCopy({ a: 'Hello', b: 'World' }, tr)).toEqual({ value: { a: 'こんにちは', b: 'World' }, missing: ['b'], stale: [], orphan: ['gone'] })
    expect(resolveCopy({ a: 'Hello, world' }, tr).stale).toEqual(['a'])
    expect(fmt('{n} kits', { n: 16 })).toBe('16 kits')
    expect(() => fmt('{n} kits', {})).toThrow()
  })
})

describe('the translated pages', () => {
  it('use namespaces that exist, each with the shared header and footer', () => {
    for (const p of TRANSLATED_PAGES) {
      for (const ns of p.ns) expect(NAMESPACES, `${p.site} ${p.path}`).toContain(ns)
      expect(p.ns).toEqual(expect.arrayContaining(['site', 'chrome']))
    }
  })

  it('each have a route for their languages, beside the English page', () => {
    const dirs = { ai: 'sites/kition.ai/src/pages', one: 'sites/one.kition.ai/src/pages', dev: 'sites/developer.kition.ai/src/pages' }
    for (const p of TRANSLATED_PAGES) {
      const rel = p.path === '/' ? 'index' : p.path.slice(1)
      const route = [`[locale]/${rel}.astro`, `[locale]/${rel}/index.astro`].map((f) => join(ROOT, dirs[p.site], f))
      expect(route.some(existsSync), `${p.site} ${p.path}: no [locale] route`).toBe(true)
    }
  })

  it('exist in a language only where every namespace they use is current there', () => {
    for (const p of TRANSLATED_PAGES) {
      const locales = pageLocales(p.site, p.path)!
      expect(locales[0]).toBe(DEFAULT_LOCALE)
      for (const l of locales.slice(1)) for (const ns of p.ns) expect(resolved(ns, l).missing.length + resolved(ns, l).stale.length, `${l} ${p.path} ${ns}`).toBe(0)
    }
  })

  it('are each counted in their language’s build floor (LOCALE_PAGE_FLOORS), so a page that drops out fails the audit', () => {
    for (const site of ['ai', 'one'] as const) {
      for (const locale of LOCALE_IDS.filter((l) => l !== DEFAULT_LOCALE)) {
        const pages = TRANSLATED_PAGES.filter((p) => p.site === site && pageLocales(p.site, p.path)!.includes(locale)).length
        // The floor also counts a language's other pages (the scenario docs, the Chinese blueprint).
        expect((LOCALE_PAGE_FLOORS[site] as Record<string, number>)[locale] ?? 0, `${site} ${locale}`).toBeGreaterThanOrEqual(pages)
      }
    }
  })

  it('link a page of the same language where it exists, else the English page', () => {
    const p = TRANSLATED_PAGES[0]
    for (const l of pageLocales(p.site, p.path)!) expect(localizedHref(p.site, l, `${p.path}#x`)).toBe(`${localePath(l, p.path)}#x`)
    expect(localizedHref('ai', 'ja-JP', '/blog')).toBe('/blog')
    expect(localizedHref('ai', 'ja-JP', '/changelog?a=1')).toBe('/changelog?a=1')
  })
})

describe('addresses in a language', () => {
  it('have the language as their first directory; English has none', () => {
    expect([localeOfPath('/ja-JP/pricing'), localeOfPath('/ja-JP'), localeOfPath('/pricing'), localeOfPath('/en/pricing'), localeOfPath('/'), localeOfPath('/zh-TW/download')]).toEqual(['ja-JP', 'ja-JP', 'en', 'en', 'en', 'zh-TW'])
    expect([basePath('/ja-JP/pricing'), basePath('/ja-JP'), basePath('/pricing')]).toEqual(['/pricing', '/', '/pricing'])
    expect([localePath('de-DE', '/'), localePath('de-DE', '/pricing'), localePath('en', '/ja-JP/pricing')]).toEqual(['/de-DE', '/de-DE/pricing', '/pricing'])
    expect(LOCALE_IDS).not.toContain('en-US')
  })
})

describe('the language a browser asks for', () => {
  it('reads each tag as its locale: a bare language, Chinese by script or region', () => {
    const cases: [string, string | null][] = [
      ['ja', 'ja-JP'], ['ja-JP', 'ja-JP'], ['pt', 'pt-BR'], ['pt-PT', 'pt-BR'], ['ko-KR', 'ko-KR'], ['de-AT', 'de-DE'], ['fr-CA', 'fr-FR'], ['es-419', 'es-ES'],
      ['zh', 'zh-CN'], ['zh-CN', 'zh-CN'], ['zh-SG', 'zh-CN'], ['zh-Hans', 'zh-CN'], ['zh-Hans-CN', 'zh-CN'],
      ['zh-TW', 'zh-TW'], ['zh-HK', 'zh-TW'], ['zh-MO', 'zh-TW'], ['zh-Hant', 'zh-TW'], ['zh-Hant-HK', 'zh-TW'],
      ['en-US', 'en'], ['en-GB', 'en'], ['vi', 'vi-VN'], ['th-TH', 'th-TH'], ['tr', 'tr-TR'], ['ru', 'ru-RU'],
      ['pt-BR', 'pt-BR'], ['pt-pt', 'pt-BR'], ['ru-RU', 'ru-RU'], ['ru-UA', 'ru-RU'], ['vi-VN', 'vi-VN'], ['th', 'th-TH'], ['tr-TR', 'tr-TR'], ['tr-CY', 'tr-TR'],
      ['it', null], ['', null], ['jav', null],
    ]
    for (const [tag, want] of cases) expect(localeForTag(tag), tag).toBe(want)
    expect(LOCALES.map((l) => l.id)).toEqual(LOCALE_IDS)
  })

  it('takes the first of the browser’s languages the sites have', () => {
    expect(preferredLocale(['it-IT', 'ja', 'en'])).toBe('ja-JP')
    expect(preferredLocale(['it', 'nl'])).toBe(null)
  })

  it('offers it only when it is not the page’s language and the page exists in it', () => {
    expect(offeredLocale(['ja-JP', 'en'], 'en', ['en', 'ja-JP'])).toBe('ja-JP')
    expect(offeredLocale(['en-US'], 'ja-JP', ['en', 'ja-JP'])).toBe('en')
    expect(offeredLocale(['ja'], 'ja-JP', ['en', 'ja-JP'])).toBe(null)
    expect(offeredLocale(['ja'], 'en', ['en', 'de-DE'])).toBe(null)
    // The browser's first language the sites have decides, even when the page lacks it.
    expect(offeredLocale(['ru', 'ja'], 'en', ['en', 'ja-JP'])).toBe(null)
    expect(offeredLocale(['it', 'ja'], 'en', ['en', 'ja-JP'])).toBe('ja-JP')
    expect(offeredLocale([], 'en', ['en', 'ja-JP'])).toBe(null)
  })
})
