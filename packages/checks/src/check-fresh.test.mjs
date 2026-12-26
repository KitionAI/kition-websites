import { describe, expect, it } from 'vitest'
import { LIVE_KIT_IDS } from '../../../content/kits/kits-origin.ts'
import { LIVE_KITS, behind, kitVersions } from './check-fresh.mjs'

describe('check-fresh', () => {
  const published = { desktop: '0.2.9', sdk: '0.2.11', kits: '0.2.10' }
  it('finds nothing when a site states what is published', () => {
    expect(behind({ site: 'ai', commit: 'abc', ...published }, published)).toEqual([])
  })
  it('names each fact a site is behind on, or does not state', () => {
    expect(behind({ desktop: '0.2.4', sdk: '0.2.11' }, published)).toEqual([
      { name: 'desktop', live: '0.2.4', published: '0.2.9' },
      { name: 'kits', live: null, published: '0.2.10' },
    ])
  })
  it('compares every kit the live demo serves', async () => {
    expect([...LIVE_KITS].sort()).toEqual([...LIVE_KIT_IDS].sort())
    const served = await kitVersions(async (kit) => (kit === 'note' ? '0.2.5' : '0.2.6'))
    const latest = await kitVersions(async () => '0.2.6')
    expect(behind(served, latest)).toEqual([{ name: 'note', live: '0.2.5', published: '0.2.6' }])
  })
})
