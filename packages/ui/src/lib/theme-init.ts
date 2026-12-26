/**
 * theme-init — must run BEFORE React hydrates to prevent FOUC.
 *
 * Reads localStorage['kt-theme'] which can be:
 *   - 'light' | 'dark' | 'system' (dark is the default when key is missing)
 *
 * Writes data-theme="light" | "dark" to <html>.
 * Listens for system color-scheme changes when preference is 'system'.
 *
 * Usage in src/main.tsx (BEFORE `createRoot(...).render(...)`):
 *   import { initTheme } from '../../shared/theme-init';
 *   initTheme();
 */

export type ThemePreference = 'light' | 'dark' | 'system';
export type ResolvedTheme = 'light' | 'dark';

const STORAGE_KEY = 'kt-theme';
const DEFAULT_PREFERENCE: ThemePreference = 'dark';

export function getStoredPreference(): ThemePreference {
  if (typeof window === 'undefined') return DEFAULT_PREFERENCE;
  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (raw === 'light' || raw === 'dark' || raw === 'system') return raw;
  return DEFAULT_PREFERENCE;
}

export function setStoredPreference(pref: ThemePreference): void {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(STORAGE_KEY, pref);
}

export function resolveTheme(pref: ThemePreference): ResolvedTheme {
  if (pref === 'light' || pref === 'dark') return pref;
  if (typeof window === 'undefined') return 'dark';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function applyTheme(resolved: ResolvedTheme): void {
  if (typeof document === 'undefined') return;
  document.documentElement.dataset.theme = resolved;
}

let mediaListener: ((e: MediaQueryListEvent) => void) | null = null;

export function initTheme(): void {
  if (typeof window === 'undefined') return;

  const pref = getStoredPreference();
  applyTheme(resolveTheme(pref));

  // Listen for system changes only when preference is 'system'.
  const mq = window.matchMedia('(prefers-color-scheme: dark)');
  if (mediaListener) mq.removeEventListener('change', mediaListener);
  mediaListener = () => {
    if (getStoredPreference() === 'system') {
      applyTheme(resolveTheme('system'));
    }
  };
  mq.addEventListener('change', mediaListener);
}

/**
 * Inline script string suitable for embedding in index.html <head> to set the
 * theme before any CSS loads (zero-flash). Optional alternative to initTheme().
 */
export const inlineThemeScript = `
(function() {
  try {
    var stored = localStorage.getItem('${STORAGE_KEY}');
    var resolved = stored === 'light' || stored === 'dark'
      ? stored
      : stored === 'system'
        ? (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
        : 'dark';
    document.documentElement.dataset.theme = resolved;
  } catch (e) {
    document.documentElement.dataset.theme = 'dark';
  }
})();
`.trim();
