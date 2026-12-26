import { render } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { StatBand } from '../components/dev/StatBand'
import { countTarget, wireCountUp } from './count-up'

describe('count-up', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('reads the number to count to', () => {
    expect(countTarget('5,626')).toEqual({ n: 5626, rest: '' })
    expect(countTarget('12/12')).toEqual({ n: 12, rest: '/12' })
    expect(countTarget('Free')).toBeNull()
  })

  it('starts a number below the screen at 0, and keeps one already on screen', () => {
    const observed: { node: Element; fire: (on: boolean) => void }[] = []
    vi.stubGlobal('IntersectionObserver', class {
      constructor(private cb: (entries: { isIntersecting: boolean }[]) => void) {}
      observe(node: Element) { observed.push({ node, fire: (on) => this.cb([{ isIntersecting: on }]) }) }
      disconnect() {}
    })
    const { container } = render(<StatBand label="Numbers" tiles={[{ claim: 'D36', big: '16', label: 'Kits' }, { claim: 'D37', big: '5,626', label: 'Commands' }]} />)
    wireCountUp(container)
    expect(observed).toHaveLength(2)
    observed[0].fire(false)
    observed[1].fire(true)
    const values = [...container.querySelectorAll('.dv-stat-val')].map((v) => v.textContent)
    expect(values).toEqual(['0', '5,626'])
  })
})
