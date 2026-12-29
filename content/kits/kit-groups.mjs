// Kition Desktop's create menu: its groups, in its order, with its labels, and the kits of each in
// its order (KitionAI/kition kits/menu.json and src/i18n/locales/en-US/workspace.json
// createMenu.group), with the kits of the next release (next-release.mjs). The one place the kits' order and groups are
// written: the docs' kit sections (content/docs/guides/groups.ts), the kit catalogue's order
// (content/kits/kits.ts KITS, checked against this by its test) and kition.ai's showcase
// (sites/kition.ai/src/lib/showcase/showcase-data.mjs) follow it. A plain module, so the showcase's
// build code and tools/og-images.mjs read it in Node as it is.

/** @type {ReadonlyArray<{ id: 'office' | 'design' | 'media' | 'engineering', label: string, kits: readonly string[] }>} */
export const CREATE_MENU = [
  { id: 'office', label: 'Office', kits: ['note', 'table', 'board', 'doc', 'sheet', 'slide', 'pdf', 'html'] },
  { id: 'design', label: 'Design', kits: ['photo', 'design', 'mockup'] },
  { id: 'media', label: 'Media', kits: ['film', 'motion', 'music'] },
  { id: 'engineering', label: 'Engineering', kits: ['cad', 'scene'] },
]

/** Every kit, in the create menu's order. */
export const KIT_ORDER = CREATE_MENU.flatMap((group) => group.kits)
