import { describe, expect, it } from 'vitest'
import { localizePath } from './i18n'

describe('localizePath', () => {
  it('gives a path its slash, and leaves an address of any scheme as it is', () => {
    expect(localizePath('en', 'pricing')).toBe('/pricing')
    expect(localizePath('en', '/pricing')).toBe('/pricing')
    for (const address of ['https://one.kition.ai/', 'mailto:security@kition.ai', 'tel:+1555']) expect(localizePath('en', address)).toBe(address)
  })
})
