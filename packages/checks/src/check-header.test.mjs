import { describe, expect, it } from 'vitest'
import { WIDTHS, headerProblems, outsideViewport, parseArgs } from './check-header.mjs'

/** A measured row at 1280px: the mark, the nav and the right-hand group, 24px apart. */
const fits = () => ({
  viewport: 1280,
  row: { left: 32, right: 1248 },
  gap: 24,
  children: [
    { name: 'brand', left: 32, right: 121, squeezed: [] },
    { name: 'nav', left: 145, right: 700, squeezed: [] },
    { name: 'right', left: 800, right: 1248, squeezed: [] },
  ],
})

describe('check-header', () => {
  it('passes a row whose parts keep their size, their gap and the row', () => {
    expect(headerProblems(fits())).toEqual([])
  })

  it('fails the squeezed mark of the live site: the word runs into the nav', () => {
    const m = fits()
    m.children[0] = { name: 'brand', left: 72, right: 161, squeezed: [{ name: 'a "Kition"', client: 57, scroll: 89 }] }
    m.children[1].left = 153
    expect(headerProblems(m)).toEqual([
      'brand: a "Kition" is 57px wide for 89px of content',
      'brand overlaps nav by 8px',
    ])
  })

  it('fails parts closer than the row\'s gap, and a part outside the row or the viewport', () => {
    const m = fits()
    m.children[1].left = 131
    m.children[2].right = 1290
    expect(headerProblems(m)).toEqual([
      'right spans 800–1290, outside the row\'s 32–1248',
      'brand and nav are 10px apart, less than the row\'s gap of 24px',
    ])
  })

  it('fails an open menu that reaches outside the viewport', () => {
    expect(outsideViewport('the open language list', { left: 1100, right: 1292 }, 1280)).toMatch(/outside the viewport's 0–1280/)
    expect(outsideViewport('the open language list', { left: 1080, right: 1272 }, 1280)).toBeNull()
  })

  it('checks every site at phone, tablet, laptop and desktop widths by default', () => {
    expect(parseArgs([])).toEqual({ sites: ['ai', 'dev', 'one'], widths: WIDTHS, locales: null })
    expect(WIDTHS).toEqual([320, 360, 390, 768, 1024, 1200, 1280, 1366, 1440, 1600, 1920])
    expect(parseArgs(['--site', 'one', '--widths', '1280,1366', '--locales', 'en,de-DE'])).toEqual({ sites: ['one'], widths: [1280, 1366], locales: ['en', 'de-DE'] })
    expect(() => parseArgs(['--site', 'showcase'])).toThrow(/--site/)
    expect(() => parseArgs(['--widths', '1280,wide'])).toThrow(/--widths/)
  })
})
