import type { DocPage } from './types'

/**
 * The reference pages now carry all their sections themselves (pages-reference.ts), and the UI
 * tour belongs to the Get started pages. Kept as a pass-through so index.ts can map every page.
 */
export function enhanceReference(page: DocPage): DocPage {
  return page
}
