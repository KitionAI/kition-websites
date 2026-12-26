// The docs search's keys and buttons (components/dev/DocSearch.tsx): on a page with the search
// (the docs, the command reference and the skills: [data-doc-search]), ⌘K / Ctrl+K, or `/` outside a
// field, opens and closes the palette, and so does a click on a "Search the docs" button. The
// palette and its index (lib/doc-search-palette.ts) load on the first open; until then the page has
// no search code. The buttons show ⌘K on a Mac.
type Palette = typeof import('./doc-search-palette')

let palette: Promise<Palette> | null = null
const load = () => (palette ??= import('./doc-search-palette'))

/**
 * Wires the page's search buttons and keys; returns a function that unwires them (tests).
 * `loadPalette` and `navigate` are for tests too: how the palette loads, and where a result goes.
 */
export function wireDocSearch(root: Document = document, { loadPalette = load, navigate }: { loadPalette?: () => Promise<Palette>; navigate?: (href: string) => void } = {}): () => void {
  const triggers = [...root.querySelectorAll<HTMLButtonElement>('[data-doc-search]')]
  if (!triggers.length) return () => undefined
  if (/Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent)) {
    for (const t of triggers) {
      const kbd = t.querySelector('kbd')
      if (kbd) kbd.textContent = '⌘K'
    }
  }
  const open = () => loadPalette().then((p) => p.openPalette(root, navigate))
  const toggle = () => loadPalette().then((p) => p.togglePalette(root, navigate))
  const onClick = () => void open()
  const onKey = (e: KeyboardEvent) => {
    const field = (e.target as HTMLElement | null)?.closest?.('input, textarea, select, [contenteditable="true"], [contenteditable=""]')
    const mod = (e.key === 'k' || e.key === 'K') && (e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey
    const slash = e.key === '/' && !field && !e.metaKey && !e.ctrlKey && !e.altKey
    if (!mod && !slash) return
    e.preventDefault()
    void toggle()
  }
  for (const t of triggers) t.addEventListener('click', onClick)
  root.defaultView?.addEventListener('keydown', onKey)
  return () => {
    for (const t of triggers) t.removeEventListener('click', onClick)
    root.defaultView?.removeEventListener('keydown', onKey)
    void loadPalette().then((p) => p.closePalette())
  }
}
