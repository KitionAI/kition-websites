import { describe, expect, it } from 'vitest'
import { DEFAULT_WIDTHS, SITES, parseArgs } from './check-overflow.mjs'

describe('check-overflow arguments', () => {
  it('checks the developer and One sites at a phone and a desktop width by default', () => {
    expect(parseArgs(['--site', 'dev'])).toEqual({ site: 'dev', widths: [390, 1440] })
    expect(parseArgs(['--site=one'])).toEqual({ site: 'one', widths: DEFAULT_WIDTHS })
  })

  it('takes other widths as a comma-separated list', () => {
    expect(parseArgs(['--site', 'dev', '--widths', '360, 390,414,768,1200,1440']).widths).toEqual([360, 390, 414, 768, 1200, 1440])
  })

  it('refuses a missing or unknown site and widths that are not pixel widths', () => {
    expect(() => parseArgs([])).toThrow(/--site/)
    expect(() => parseArgs(['--site', 'showcase'])).toThrow(/--site/)
    expect(() => parseArgs(['--site', 'dev', '--widths', '390,wide'])).toThrow(/--widths/)
    expect(() => parseArgs(['--site', 'dev', '--widths', ''])).toThrow(/--widths/)
  })

  it('checks a few pages of each site from its own build', () => {
    expect(SITES.ai.dist).toBe('sites/kition.ai/dist')
    expect(SITES.dev.dist).toBe('sites/developer.kition.ai/dist')
    expect(SITES.one.dist).toBe('sites/one.kition.ai/dist')
    for (const s of Object.values(SITES)) {
      expect(s.paths[0]).toBe('/')
      expect(s.paths.length).toBeGreaterThanOrEqual(3)
    }
    expect(SITES.dev.paths).toEqual(expect.arrayContaining(['/docs/agent', '/skills', '/docs/kits/photo']))
    expect(SITES.dev.paths.some((p) => p.startsWith('/docs/kits/photo/commands/'))).toBe(true)
  })
})
