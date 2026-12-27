import { describe, expect, it } from 'vitest'
import { DEFAULT_ONE_ORIGIN, SITE_IDS, SITE_ORIGINS, oneOrigin, originFromEnv, siteFromEnv, siteOrigin } from './site-ids'
import { SITE, SITE_URL, isCrossSite, siteHref } from './site'

describe('site ids', () => {
  it('defaults to the main site', () => {
    expect(siteFromEnv(undefined)).toBe('ai')
    expect(siteFromEnv('nope')).toBe('ai')
    expect(siteFromEnv('one')).toBe('one')
    expect(siteFromEnv('dev')).toBe('dev')
  })
  it('maps sites to origins', () => {
    expect(SITE_ORIGINS).toEqual({ ai: 'https://kition.ai', one: 'https://one.kition.ai', dev: 'https://developer.kition.ai' })
  })
})

describe('the One site origin (KITION_ONE_ORIGIN)', () => {
  it('defaults to one.kition.ai when unset or blank', () => {
    expect(DEFAULT_ONE_ORIGIN).toBe('https://one.kition.ai')
    expect(originFromEnv(undefined, DEFAULT_ONE_ORIGIN)).toBe('https://one.kition.ai')
    expect(originFromEnv('  ', DEFAULT_ONE_ORIGIN)).toBe('https://one.kition.ai')
  })
  it('takes a bare https origin', () => {
    expect(originFromEnv('https://one.example.com', DEFAULT_ONE_ORIGIN)).toBe('https://one.example.com')
    expect(originFromEnv(' https://one.example.com ', DEFAULT_ONE_ORIGIN)).toBe('https://one.example.com')
  })
  it('uses the bundle constant as is at run time; only the build validates', () => {
    // A deployment may rewrite origins in the built files (a test network's: http://one.kition.test).
    expect(oneOrigin('http://one.kition.test', undefined)).toBe('http://one.kition.test')
    expect(oneOrigin(undefined, undefined)).toBe('https://one.kition.ai')
    expect(oneOrigin(undefined, 'https://one.example.com')).toBe('https://one.example.com')
    expect(() => oneOrigin(undefined, 'http://one.kition.ai')).toThrow(/KITION_ONE_ORIGIN/)
  })
  it('fails the build on anything else', () => {
    for (const bad of ['one.kition.ai', 'http://one.kition.ai', 'https://one.kition.ai/', 'https://one.kition.ai/one', 'https://One.kition.ai', 'https://one.kition.ai?x=1', 'not a url']) {
      expect(() => originFromEnv(bad, DEFAULT_ONE_ORIGIN), bad).toThrow(/KITION_ONE_ORIGIN/)
    }
  })
})

describe('current site (tests run as the main site)', () => {
  it('is kition.ai', () => {
    expect(SITE).toBe('ai')
    expect(SITE_URL).toBe('https://kition.ai')
  })
  it('keeps same-site links relative and makes cross-site links absolute', () => {
    expect(siteHref('ai', '/pricing')).toBe('/pricing')
    expect(siteHref('one', '/pricing')).toBe('https://one.kition.ai/pricing')
    expect(siteHref('dev')).toBe('https://developer.kition.ai/')
    expect(isCrossSite(siteHref('dev'))).toBe(true)
    expect(isCrossSite('/kits')).toBe(false)
  })
})

describe('the showcase (kition.ai/showcase)', () => {
  it('is a section of kition.ai, not a site of its own', () => {
    expect(SITE_IDS).toEqual(['ai', 'one', 'dev'])
    expect(siteFromEnv('showcase')).toBe('ai')
    expect(siteOrigin('ai')).toBe('https://kition.ai')
    expect(siteOrigin('dev')).toBe('https://developer.kition.ai')
  })
})
