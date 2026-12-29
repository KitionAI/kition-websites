import { describe, expect, it } from 'vitest'
import { LIVE_KIT_IDS } from '../../../content/kits/kits-origin.ts'
import { KIT_ORDER } from '../../../content/kits/kit-groups.mjs'
import { MANIFESTS, onNpm } from '../../../content/kits/next-release.mjs'
import { LIVE_KITS, behind, kitVersions, npmDiffers } from './check-fresh.mjs'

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
  it('names a kit npm has, lacks, or has another editor under the name of, against what the sites say', async () => {
    const stated = (kit) => (onNpm(kit) ? (MANIFESTS[kit]?.edit ?? ['x']) : null)
    expect(await npmDiffers(async (kit) => stated(kit))).toEqual([])
    const [there] = KIT_ORDER.filter(onNpm)
    expect(await npmDiffers(async (kit) => (kit === there ? null : stated(kit)))).toEqual([{ kit: there, npm: false, stated: true }])
    // The earlier editor under Design's name edits .kdesign alone: it is not the kit the sites call Design.
    const design = await npmDiffers(async (kit) => (kit === 'design' ? ['kdesign'] : stated(kit)))
    expect(design).toEqual(onNpm('design') ? [{ kit: 'design', npm: false, stated: true }] : [])
    expect(await npmDiffers(async (kit) => (kit === 'design' ? ['svg', 'kdesign'] : stated(kit)))).toEqual(onNpm('design') ? [] : [{ kit: 'design', npm: true, stated: false }])
  })
})
