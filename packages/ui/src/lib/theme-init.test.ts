import { afterEach, describe, expect, it } from 'vitest'
import { applyTheme, getStoredPreference, initTheme, inlineThemeScript, resolveTheme } from './theme-init'

describe('portal theme initialization', () => {
  afterEach(() => {
    window.localStorage.clear()
    delete document.documentElement.dataset.theme
  })

  it('defaults a new visitor to dark mode', () => {
    expect(getStoredPreference()).toBe('dark')
    expect(resolveTheme(getStoredPreference())).toBe('dark')

    initTheme()

    expect(document.documentElement.dataset.theme).toBe('dark')
  })

  it('preserves explicit light and system preferences', () => {
    window.localStorage.setItem('kt-theme', 'light')
    expect(getStoredPreference()).toBe('light')
    expect(resolveTheme('light')).toBe('light')

    window.localStorage.setItem('kt-theme', 'system')
    expect(getStoredPreference()).toBe('system')
    expect(resolveTheme('system')).toBe('light')
  })

  it('uses dark as the inline-script fallback before React hydrates', () => {
    expect(inlineThemeScript).toContain(": 'dark';")
    expect(inlineThemeScript).toContain("dataset.theme = 'dark'")

    applyTheme('dark')
    expect(document.documentElement.dataset.theme).toBe('dark')
  })
})
