import { describe, expect, it } from 'vitest'
import { PROFILES, REVALIDATE, RUNS, cacheControlOf, makeLink, parseArgs, parseHeaders } from './measure-kit-windows.mjs'

describe('measure-kit-windows', () => {
  it('runs every browser and profile by default, against the build or a live host', () => {
    const all = parseArgs([])
    expect(all.runs).toEqual(['chromium-desktop', 'chromium-phone', 'webkit-phone'])
    expect(all.profiles).toEqual(['none', 'fast3g', 'slow4g'])
    expect(all.dist).toMatch(/sites\/kition\.ai\/dist$/)
    expect(parseArgs(['--url', 'https://kition.ai/', '--runs', 'webkit-phone', '--profiles', 'fast3g'])).toMatchObject({ url: 'https://kition.ai', dist: null, runs: ['webkit-phone'], profiles: ['fast3g'] })
    expect(() => parseArgs(['--runs', 'firefox'])).toThrow(/--runs/)
    expect(() => parseArgs(['--profiles', '2g'])).toThrow(/--profiles/)
    expect(RUNS['webkit-phone']).toMatchObject({ browser: 'webkit', phone: true, viewport: { width: 390 } })
  })

  it("throttles to DevTools' Fast 3G and a slow 4G link", () => {
    expect(PROFILES.fast3g).toEqual({ latency: 562.5, down: 180000, up: 84375 })
    expect(PROFILES.slow4g).toEqual({ latency: 150, down: 200000, up: 93750 })
  })

  it("serves the build with its _headers' cache rules, every other file revalidated", () => {
    const rules = parseHeaders('# comment\n/assets/*\n  Cache-Control: public, max-age=31536000, immutable\n  X-Content-Type-Options: nosniff\n/showcase/fonts/*\n  Cache-Control: public, max-age=31536000, immutable\n')
    expect(cacheControlOf(rules, '/assets/a.1.js')).toBe('public, max-age=31536000, immutable')
    expect(cacheControlOf(rules, '/showcase/fonts/x.woff2')).toBe('public, max-age=31536000, immutable')
    expect(cacheControlOf(rules, '/showcase/motion/a/thumb.png')).toBe(REVALIDATE)
    expect(cacheControlOf(rules, '/assetsx/a.js')).toBe(REVALIDATE)
  })

  it('shares one link among the responses: each chunk waits for the ones before it', () => {
    let t = 0
    const link = makeLink({ latency: 0, down: 1000 }, () => t)
    expect(link.slot(500, 0)).toBe(500)
    expect(link.slot(500, 0)).toBe(1000)
    t = 3000
    expect(link.slot(1000, 0)).toBe(4000)
  })
})
