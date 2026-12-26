// The home page's two module islands talk through this: a chip in the page strip (ModuleStrip)
// picks a showcase tab (ModuleShowcase) further down. The pick is also kept on window, so a
// showcase that hydrates after the click (it loads when it scrolls into view) starts on it.

/** The window event a pick sends; `detail` is the tab's index. */
export const MODULE_PICK_EVENT = 'kition:one-module-pick'

declare global {
  interface Window {
    __kitionOneModulePick?: number
  }
}

export function pickModule(index: number): void {
  window.__kitionOneModulePick = index
  window.dispatchEvent(new CustomEvent<number>(MODULE_PICK_EVENT, { detail: index }))
}

/** The last pick, if a chip was clicked before the showcase was ready. */
export function pendingPick(): number | undefined {
  return typeof window === 'undefined' ? undefined : window.__kitionOneModulePick
}
