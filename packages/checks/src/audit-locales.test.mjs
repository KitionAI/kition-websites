// The build audit's rules for pages in other languages (docs/i18n.md).
import assert from 'node:assert/strict'
import { test } from 'vitest'
import { JSDOM } from 'jsdom'
import { headProblems, hreflangProblems, localePageCounts } from './audit-static-seo.mjs'

const O = 'https://kition.ai'
const doc = (lang, links) => new JSDOM(`<html${lang ? ` lang="${lang}"` : ''}><head>${links.map(([l, h]) => `<link rel="alternate" hreflang="${l}" href="${O}${h}">`).join('')}</head><body></body></html>`).window.document
const i18n = (errors) => errors.filter((e) => /hreflang|lang/.test(e))
const SET = [['en', '/pricing'], ['ja-JP', '/ja-JP/pricing'], ['x-default', '/pricing']]

test('a page in a language directory has that <html lang>; English pages have en', () => {
  assert.deepEqual(i18n(headProblems(doc('ja-JP', SET), '/ja-JP/pricing', O)), [])
  assert.deepEqual(i18n(headProblems(doc('en', SET), '/pricing', O)), [])
  assert.deepEqual(i18n(headProblems(doc('en', SET), '/ja-JP/pricing', O)), ['<html lang="en"> on a page in the ja-JP directory'])
  assert.deepEqual(i18n(headProblems(doc(null, []), '/de-DE', O)), ['no <html lang> on a page in the de-DE directory'])
  assert.deepEqual(i18n(headProblems(doc('ja-JP', []), '/pricing', O)), ['<html lang="ja-JP"> on a page in the en directory'])
})

test('x-default names the English page; each language an address in its own directory', () => {
  const wrong = [['en', '/pricing'], ['ja-JP', '/ja-JP/pricing'], ['x-default', '/ja-JP/pricing']]
  assert.deepEqual(i18n(headProblems(doc('ja-JP', wrong), '/ja-JP/pricing', O)), [`hreflang x-default names ${O}/ja-JP/pricing, not the English page ${O}/pricing`])
  const misplaced = [['en', '/pricing'], ['de-DE', '/ja-JP/pricing'], ['x-default', '/pricing']]
  assert.ok(i18n(headProblems(doc('en', misplaced), '/pricing', O)).includes(`hreflang de-DE names ${O}/ja-JP/pricing, not an address in its language's directory`))
  const none = [['en', '/pricing'], ['ja-JP', '/ja-JP/pricing']]
  assert.deepEqual(i18n(headProblems(doc('en', none), '/pricing', O)), ['hreflang has no x-default'])
})

test('hreflang sets are reciprocal, each alternate an indexable page of the build', () => {
  const set = SET.map(([lang, h]) => ({ lang, href: O + h }))
  assert.deepEqual(hreflangProblems([{ path: '/pricing', hreflang: set }, { path: '/ja-JP/pricing', hreflang: set }], O), [])
  assert.deepEqual(hreflangProblems([{ path: '/pricing', hreflang: set }], O), [`/pricing: hreflang ja-JP names ${O}/ja-JP/pricing, not an indexable page of this build`])
  assert.ok(hreflangProblems([{ path: '/pricing', hreflang: set }, { path: '/ja-JP/pricing', hreflang: set.slice(1) }], O).some((e) => e.includes('hreflang set differs')))
})

test('pages are counted per language directory, for the floors', () => {
  assert.deepEqual(localePageCounts([{ path: '/' }, { path: '/pricing' }, { path: '/ja-JP' }, { path: '/ja-JP/pricing' }, { path: '/de-DE/pricing' }]), { en: 2, 'ja-JP': 2, 'de-DE': 1 })
})
