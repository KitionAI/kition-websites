// The replay effect, one setting for the whole site: which actors play a sample's replay, or `off`
// (no actors, no replay frames, the plain picture). The boot script in the head has already put it
// on <html data-fx> before the first paint (the stored choice, else off with reduced motion).
import { $$ } from './dom'
import { FX_KEY, FX_VALUES } from './fx-key'

const FX: Array<[string, string]> = [['cursors', 'Cursors'], ['spider', 'Spider'], ['squid', 'Squid'], ['off', 'Off']]
const FX_ICON: Record<string, string> = {
  cursors: '<path d="M3 2v10l3-2.6 2 4.4 1.8-.8-2-4.3H12z"/>',
  spider: '<circle cx="8" cy="8.5" r="2.2"/><path d="M6 7L3 4 1 6M6 9L2.5 9.5 1 12M10 7l3-3 2 2M10 9l3.5.5 1.5 2.5" fill="none" stroke="currentColor" stroke-width="1.2"/>',
  squid: '<path d="M8 1.5c2.4 0 3.6 2.6 3.6 5.2 0 1.3-.7 2.3-1.6 2.3H6c-.9 0-1.6-1-1.6-2.3C4.4 4.1 5.6 1.5 8 1.5z"/><path d="M5.6 9.5c-.5 2-1.6 3-2.6 3.5M7.3 9.5c0 2-.3 3.5-1 4.5M8.7 9.5c0 2 .3 3.5 1 4.5M10.4 9.5c.5 2 1.6 3 2.6 3.5" fill="none" stroke="currentColor" stroke-width="1.2"/>',
  off: '<circle cx="8" cy="8" r="5.5" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M4.2 11.8l7.6-7.6" stroke="currentColor" stroke-width="1.4"/>',
}
const ROOT = document.documentElement
const valid = (v: string | null | undefined): v is string => (FX_VALUES as readonly string[]).includes(v ?? '')

export const fxNow = (): string => ROOT.getAttribute('data-fx') || 'off'

function show(value: string) {
  ROOT.setAttribute('data-fx', value)
  for (const el of $$<HTMLElement>('.fx [role=tab]')) {
    const on = el.dataset.fx === value
    el.setAttribute('aria-selected', String(on))
    el.tabIndex = on ? 0 : -1
  }
  document.dispatchEvent(new CustomEvent('fxchange', { detail: value }))
}

export function fxSet(value: string): void {
  try {
    window.localStorage.setItem(FX_KEY, value)
  } catch {
    /* storage off */
  }
  show(value)
}

/** Another page of the site (another tab, or the page framing an embed) changed the setting. */
export function followFxElsewhere(): void {
  window.addEventListener('storage', (e) => {
    if (e.key !== FX_KEY || !valid(e.newValue) || e.newValue === fxNow()) return
    show(e.newValue)
  })
}

let count = 0
/** The setting as a labelled tab row: arrows, Home and End move along it, Enter or Space picks. */
export function fxControl(panelId: string): HTMLElement {
  const id = `fx-l-${++count}`
  const wrap = document.createElement('div')
  wrap.className = 'fx'
  wrap.innerHTML = `<span class="fx-l label" id="${id}">Effect</span><div class="fx-tabs" role="tablist" aria-labelledby="${id}">`
    + FX.map(([v, label]) => `<button type="button" role="tab" data-fx="${v}" aria-controls="${panelId}" aria-selected="${v === fxNow()}" tabindex="${v === fxNow() ? 0 : -1}"><svg viewBox="0 0 16 16" aria-hidden="true">${FX_ICON[v]}</svg>${label}</button>`).join('')
    + '</div>'
  const tabs = $$<HTMLButtonElement>('[role=tab]', wrap)
  wrap.addEventListener('click', (e) => {
    const b = (e.target as Element).closest<HTMLElement>('[role=tab]')
    if (b && b.dataset.fx !== fxNow()) fxSet(b.dataset.fx!)
  })
  wrap.addEventListener('keydown', (e) => {
    const at = tabs.indexOf(document.activeElement as HTMLButtonElement)
    if (at < 0) return
    const to = ({ ArrowRight: at + 1, ArrowDown: at + 1, ArrowLeft: at - 1, ArrowUp: at - 1, Home: 0, End: tabs.length - 1 } as Record<string, number>)[e.key]
    if (to === undefined) return
    e.preventDefault()
    const b = tabs[(to + tabs.length) % tabs.length]
    b.focus()
    fxSet(b.dataset.fx!)
  })
  return wrap
}
