import { SearchIcon } from '@kition/tessera/icons/react'
import './dev-ai.css'

/**
 * A button that opens the docs search (⌘K / Ctrl+K, or `/` outside a field): an accessible combobox
 * over the docs pages, their headings, the way-in pages and the machine-readable files. Static
 * markup: lib/doc-search.ts listens for the keys and the buttons on a page that has one, loads the
 * palette (lib/doc-search-palette.ts) on the first open, and shows ⌘K on a Mac.
 */
export function DocSearchTrigger({ className, compact }: { className?: string; compact?: boolean }) {
  return (
    <button type="button" data-md-skip="" data-doc-search="" className={['dva-search-trigger', compact ? 'compact' : '', className].filter(Boolean).join(' ')} aria-label="Search the docs" aria-keyshortcuts="Meta+K Control+K /">
      <SearchIcon size={14} aria-hidden="true" />
      {compact ? null : <span>Search docs</span>}
      <kbd aria-hidden="true">CtrlK</kbd>
    </button>
  )
}
