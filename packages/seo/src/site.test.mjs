import { afterEach, describe, expect, it, vi } from 'vitest'
import { DEFAULT_ONE_ORIGIN as APP_DEFAULT, originFromEnv as appOriginFromEnv } from '@kition-websites/ui/site-ids.ts'
import { DEFAULT_ONE_ORIGIN, ORIGINS, REPLAY_STAGE_FLOORS, originFromEnv } from './site.mjs'
import { securityTxt, securityTxtProblems } from './security-txt.mjs'

// KITION_ONE_ORIGIN moves the One site's canonical origin at build time (default https://one.kition.ai,
// the owner's decision). The build scripts and the app must agree on it.
describe('site.mjs ORIGINS', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
    vi.resetModules()
  })

  it('defaults to the same origins as the app', () => {
    expect(DEFAULT_ONE_ORIGIN).toBe(APP_DEFAULT)
    expect(ORIGINS).toEqual({ ai: 'https://kition.ai', one: 'https://one.kition.ai', dev: 'https://developer.kition.ai' })
  })

  it('validates KITION_ONE_ORIGIN exactly like packages/ui site-ids.ts', () => {
    for (const value of [undefined, '', ' ', 'https://one.kition.ai', ' https://one.kition.ai ', 'https://one.example.com']) {
      expect(originFromEnv(value, DEFAULT_ONE_ORIGIN), String(value)).toBe(appOriginFromEnv(value, APP_DEFAULT))
    }
    for (const bad of ['one.kition.ai', 'http://one.kition.ai', 'https://one.kition.ai/', 'https://one.kition.ai/x']) {
      expect(() => originFromEnv(bad, DEFAULT_ONE_ORIGIN), bad).toThrow(/KITION_ONE_ORIGIN/)
      expect(() => appOriginFromEnv(bad, APP_DEFAULT), bad).toThrow(/KITION_ONE_ORIGIN/)
    }
  })

  it('moves the One site (and only it) when KITION_ONE_ORIGIN is set', async () => {
    vi.stubEnv('KITION_ONE_ORIGIN', 'https://one.example.com')
    vi.stubEnv('KITION_SITE', 'one')
    vi.resetModules()
    const site = await import('./site.mjs')
    expect(site.ORIGINS).toEqual({ ai: 'https://kition.ai', one: 'https://one.example.com', dev: 'https://developer.kition.ai' })
    expect(site.ORIGIN).toBe('https://one.example.com')
    const ids = await import('@kition-websites/ui/site-ids.ts')
    expect(ids.SITE_ORIGINS.one).toBe('https://one.example.com')
    // security.txt names the build's origin as its Canonical, and the audit accepts it.
    const text = securityTxt('one', site.ORIGINS.one)
    expect(text).toContain('Canonical: https://one.example.com/.well-known/security.txt')
    expect(securityTxtProblems(text, 'one', new Date(), site.ORIGINS.one)).toEqual([])
    expect(securityTxtProblems(text, 'one')).toContain('Canonical must include https://one.kition.ai/.well-known/security.txt')
  })
})

describe('site.mjs REPLAY_STAGE_FLOORS', () => {
  it("has a floor for every site; only kition.ai's showcase has stages, one per kit at most", () => {
    expect(Object.keys(REPLAY_STAGE_FLOORS).sort()).toEqual(Object.keys(ORIGINS).sort())
    expect(REPLAY_STAGE_FLOORS.ai).toBeGreaterThan(0)
    expect(REPLAY_STAGE_FLOORS.ai).toBeLessThanOrEqual(16)
    expect([REPLAY_STAGE_FLOORS.one, REPLAY_STAGE_FLOORS.dev]).toEqual([0, 0])
  })
})
