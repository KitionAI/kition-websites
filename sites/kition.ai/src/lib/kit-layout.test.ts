import { describe, expect, it } from 'vitest'
import { countWord, heroRows, pickFanGrid, verbCycle } from './kit-layout'
import type { Kit } from '@kition-websites/content/kits/kits'
import { KITS } from '@kition-websites/content/kits/kits'
import { releaseNote } from '@kition-websites/content/kits/next-release.mjs'

describe('heroRows', () => {
  it('keeps one desktop row up to 20 kits, then two balanced rows', () => {
    expect(heroRows(16, 'desktop')).toEqual({ rows: 1, cols: 16 })
    expect(heroRows(20, 'desktop')).toEqual({ rows: 1, cols: 20 })
    expect(heroRows(24, 'desktop')).toEqual({ rows: 2, cols: 12 })
    expect(heroRows(32, 'desktop')).toEqual({ rows: 2, cols: 16 })
  })
  it('uses rows of up to 8 on mobile', () => {
    expect(heroRows(16, 'mobile')).toEqual({ rows: 2, cols: 8 })
    expect(heroRows(13, 'mobile')).toEqual({ rows: 2, cols: 7 })
    expect(heroRows(32, 'mobile')).toEqual({ rows: 4, cols: 8 })
  })
})

describe('pickFanGrid', () => {
  it.each([13, 16, 24, 32])('fits %i cards with no more than one spare row', (n) => {
    const g = pickFanGrid(n, 1200, 700, 1.3)
    expect(g.cols * g.rows).toBeGreaterThanOrEqual(n)
    expect(g.cols * (g.rows - 1)).toBeLessThan(n)
    expect(g.cellW).toBeGreaterThan(0)
    expect(g.cellH).toBeGreaterThan(0)
  })
})

describe('verbCycle', () => {
  it('starts on the first shipped kit and contains each shipped kit once, including html', () => {
    const cycle = verbCycle(KITS)
    expect(cycle[0]).toEqual({ verb: 'Write.', id: 'note' })
    expect(cycle).toContainEqual({ verb: 'Publish.', id: 'html' })
    // Every kit the released app has under the name the sites give it, and no other.
    expect(cycle.map((c) => c.id)).toEqual(KITS.map((k) => k.id).filter((id) => !releaseNote(id)))
  })

  it('excludes a soon kit via a test-only entry', () => {
    const soonKit: Kit = {
      id: 'test-soon', verb: 'Preview.', blurb: 'Test-only kit', color: '#8b7cf0',
      status: 'soon', group: 'office', summary: 'A test-only kit used to exercise soon handling.', formats: ['test'], opens: ['test'],
    }
    const cycle = verbCycle([...KITS, soonKit])
    expect(cycle.map((c) => c.id)).not.toContain('test-soon')
    expect(cycle).toEqual(verbCycle(KITS))
  })
})

describe('countWord', () => {
  it('spells counts for headings', () => {
    expect(countWord(16)).toBe('Sixteen')
    expect(countWord(24)).toBe('Twenty-four')
  })
})
