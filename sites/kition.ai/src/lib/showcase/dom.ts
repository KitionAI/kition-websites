// Small helpers the showcase's browser scripts share.
export const $ = <T extends Element = HTMLElement>(sel: string, el: ParentNode = document): T | null => el.querySelector<T>(sel) as T | null
export const $$ = <T extends Element = HTMLElement>(sel: string, el: ParentNode = document): T[] => [...el.querySelectorAll<T>(sel)] as T[]
export const esc = (t: unknown): string =>
  String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] as string)
export const pad = (n: number): string => String(n).padStart(2, '0')
export const fmt = (n: number | string): string => Number(n).toLocaleString('en-US')
export const plural = (n: number, one: string, many = `${one}s`): string => `${fmt(n)} ${n === 1 ? one : many}`
export const setText = (sel: string, text: string): void => {
  const el = $(sel)
  if (el && el.textContent !== text) el.textContent = text
}
export const reducedMotion = (): boolean => window.matchMedia('(prefers-reduced-motion: reduce)').matches
export const hasIO = (): boolean => 'IntersectionObserver' in window
