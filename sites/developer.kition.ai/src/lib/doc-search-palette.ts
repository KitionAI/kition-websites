// The docs search palette (lib/doc-search.ts opens it): an accessible combobox over the docs pages,
// their headings, the way-in pages and the machine-readable files, from
// content/pages/dev/dev-search.ts, with no network. Arrow keys move, Enter opens, Escape (or a click
// on the backdrop) closes and gives focus back.
import { ArrowUpRight, BookOpen, FileText, Hash, Search, toSvg } from '@kition/tessera/icons'
import { KIND_LABEL, buildDevSearchIndex, searchDev, suggestions, type SearchEntry } from '@kition-websites/content/pages/dev/dev-search'

const ICON = {
  heading: toSvg(Hash, { size: 15 }),
  file: toSvg(FileText, { size: 15 }),
  page: toSvg(ArrowUpRight, { size: 15 }),
  doc: toSvg(BookOpen, { size: 15 }),
  reference: toSvg(BookOpen, { size: 15 }),
  search: toSvg(Search, { size: 16 }),
}
const hidden = (svg: string) => svg.replace('<svg ', '<svg aria-hidden="true" ')

let index: SearchEntry[] | null = null
let current: { close: () => void } | null = null
let ids = 0

/** Where a result goes: the page at its address. */
export type Navigate = (href: string) => void

/** Opens the palette (once per page). */
export function openPalette(doc: Document = document, navigate: Navigate = (href) => doc.defaultView?.location.assign(href)): void {
  if (current) return
  index ??= buildDevSearchIndex()
  const all = index
  const base = `dva-search-${++ids}`
  const returnFocus = doc.activeElement as HTMLElement | null
  const el = (tag: string, attrs: Record<string, string> = {}, html?: string) => {
    const node = doc.createElement(tag)
    for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v)
    if (html !== undefined) node.innerHTML = html
    return node
  }

  const backdrop = el('div', { class: 'dva-palette-backdrop' })
  const dialog = el('div', { class: 'dva-palette', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Search the Kition SDK docs' })
  const field = el('div', { class: 'dva-palette-field' }, hidden(ICON.search))
  const input = el('input', {
    type: 'text',
    role: 'combobox',
    'aria-expanded': 'true',
    'aria-controls': `${base}-list`,
    'aria-autocomplete': 'list',
    'aria-label': 'Search docs, sections and pages',
    placeholder: 'Search docs, sections, pages…',
    autocomplete: 'off',
    spellcheck: 'false',
  }) as HTMLInputElement
  const esc = el('kbd', { class: 'dva-esc' }, 'esc')
  field.append(input, esc)
  const group = el('p', { class: 'dva-palette-group', 'aria-hidden': 'true' })
  const list = el('ul', { id: `${base}-list`, role: 'listbox', class: 'dva-palette-list' })
  const empty = el('p', { class: 'dva-palette-empty', role: 'status' })
  const foot = el('div', { class: 'dva-palette-foot', 'aria-hidden': 'true' }, '<span><kbd>↑</kbd><kbd>↓</kbd> move</span><span><kbd>↵</kbd> open</span><span><kbd>esc</kbd> close</span>')
  dialog.append(field, group, list, foot)
  backdrop.append(dialog)

  let results: SearchEntry[] = []
  let active = 0

  const mark = () => {
    list.querySelectorAll<HTMLElement>('[role="option"]').forEach((o, i) => o.setAttribute('aria-selected', String(i === active)))
    if (results[active]) input.setAttribute('aria-activedescendant', `${base}-opt-${active}`)
    else input.removeAttribute('aria-activedescendant')
    list.querySelector<HTMLElement>(`[data-index="${active}"]`)?.scrollIntoView?.({ block: 'nearest' })
  }

  const render = () => {
    const query = input.value
    const typed = query.trim().length > 0
    results = typed ? searchDev(all, query, 14) : suggestions(all)
    active = 0
    group.textContent = typed ? `${results.length} result${results.length === 1 ? '' : 's'}` : 'Start here'
    list.setAttribute('aria-label', typed ? 'Results' : 'Suggestions')
    list.replaceChildren(
      ...results.map((r, i) => {
        const option = el('li', { id: `${base}-opt-${i}`, role: 'option', 'aria-selected': 'false', 'data-index': String(i), class: 'dva-option' }, hidden(ICON[r.kind]))
        const main = el('span', { class: 'dva-option-main' })
        const title = el('span', { class: 'dva-option-title' })
        title.textContent = r.title
        const text = el('span', { class: 'dva-option-text' })
        text.textContent = r.kind === 'heading' ? r.section : r.text
        main.append(title, text)
        const kind = el('span', { class: 'dva-option-kind' })
        kind.textContent = KIND_LABEL[r.kind]
        option.append(main, kind)
        option.addEventListener('mousemove', () => {
          if (active !== i) {
            active = i
            mark()
          }
        })
        option.addEventListener('click', () => go(r))
        return option
      }),
    )
    if (typed && !results.length) {
      empty.textContent = `Nothing matches “${query.trim()}”. Try llms-full.txt for the full text.`
      if (!empty.isConnected) list.after(empty)
    } else empty.remove()
    mark()
  }

  const prevOverflow = doc.body.style.overflow
  const close = () => {
    backdrop.remove()
    doc.body.style.overflow = prevOverflow
    current = null
    returnFocus?.focus?.()
  }
  const go = (entry: SearchEntry) => {
    backdrop.remove()
    doc.body.style.overflow = prevOverflow
    current = null
    navigate(entry.href)
  }

  input.addEventListener('input', render)
  input.addEventListener('keydown', (e) => {
    const n = results.length
    if (e.key === 'ArrowDown') { e.preventDefault(); active = n ? (active + 1) % n : 0; mark() }
    else if (e.key === 'ArrowUp') { e.preventDefault(); active = n ? (active - 1 + n) % n : 0; mark() }
    else if (e.key === 'Home' && e.ctrlKey) { e.preventDefault(); active = 0; mark() }
    else if (e.key === 'End' && e.ctrlKey) { e.preventDefault(); active = Math.max(n - 1, 0); mark() }
    else if (e.key === 'Enter') { e.preventDefault(); const r = results[active]; if (r) go(r) }
    else if (e.key === 'Escape') { e.preventDefault(); close() }
    else if (e.key === 'Tab') e.preventDefault() // the field is the dialog's only stop
  })
  esc.addEventListener('click', close)
  backdrop.addEventListener('mousedown', (e) => {
    if (e.target === backdrop) close()
  })

  render()
  doc.body.append(backdrop)
  doc.body.style.overflow = 'hidden'
  input.focus()
  current = { close }
}

/** Opens the palette, or closes it when it is open (⌘K / Ctrl+K and `/`). */
export function togglePalette(doc: Document = document, navigate?: Navigate): void {
  if (current) current.close()
  else openPalette(doc, navigate)
}

/** Closes the palette if it is open. */
export function closePalette(): void {
  current?.close()
}
