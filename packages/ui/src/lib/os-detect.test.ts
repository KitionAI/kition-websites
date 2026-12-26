import { afterEach, describe, it, expect, vi } from 'vitest'
import { detectCurrentPlatform, detectMacArch, detectPlatform, type Platform } from './os-detect'

const cases: Array<[string, Platform]> = [
  ['Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36', 'mac'],
  ['Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36', 'windows'],
  ['Mozilla/5.0 (X11; Ubuntu; Linux x86_64) Gecko/20100101 Firefox/120', 'linux'],
  ['Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)', 'unknown'],
  ['Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 Mobile Safari/537.36', 'unknown'],
]

describe('detectPlatform', () => {
  it.each(cases)('classifies %s', (ua, expected) => {
    expect(detectPlatform(ua)).toBe(expected)
  })
  it('returns unknown for empty UA', () => {
    expect(detectPlatform('')).toBe('unknown')
  })
})

describe('detectCurrentPlatform', () => {
  // jsdom's navigator has no maxTouchPoints: give it one per test, then take it away.
  const as = (ua: string, maxTouchPoints: number) => {
    vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue(ua)
    Object.defineProperty(navigator, 'maxTouchPoints', { value: maxTouchPoints, configurable: true })
  }
  afterEach(() => {
    vi.restoreAllMocks()
    delete (navigator as { maxTouchPoints?: number }).maxTouchPoints
  })

  it('reads a Mac as a Mac', () => {
    as('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Safari/605.1.15', 0)
    expect(detectCurrentPlatform()).toBe('mac')
  })
  it('gives an iPad asking for the desktop site (a Mac user agent with a touch screen) no Mac installer', () => {
    as('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Safari/605.1.15', 5)
    expect(detectCurrentPlatform()).toBe('unknown')
  })
  it('reads an Android phone as no platform', () => {
    as('Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 Mobile Safari/537.36', 5)
    expect(detectCurrentPlatform()).toBe('unknown')
  })
})

describe('detectMacArch', () => {
  const nav = (architecture: string | Error) => ({
    userAgentData: { getHighEntropyValues: async () => { if (architecture instanceof Error) throw architecture; return { architecture } } },
  })
  it('reads Apple silicon and Intel from the browser\'s architecture hint', async () => {
    expect(await detectMacArch(nav('arm'))).toBe('arm')
    expect(await detectMacArch(nav('x86'))).toBe('intel')
  })
  it('does not know without the hint (Safari, Firefox) or when it fails', async () => {
    expect(await detectMacArch({})).toBeNull()
    expect(await detectMacArch(undefined)).toBeNull()
    expect(await detectMacArch(nav(''))).toBeNull()
    expect(await detectMacArch(nav(new Error('denied')))).toBeNull()
  })
})
