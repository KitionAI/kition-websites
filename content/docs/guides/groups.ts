import { KITS, kitName, type KitGroup } from '../../kits/kits'
import { CREATE_MENU } from '../../kits/kit-groups.mjs'
import type { DocGroup } from './types'

/**
 * The kit sections of the docs: Kition Desktop's create-menu groups, in its order, with its labels
 * (content/kits/kit-groups.mjs). Each kit's guides are one group (its slug is the kit id) in its
 * section, in the menu's kit order (KITS follows it).
 */
export const KIT_SECTIONS: ReadonlyArray<{ id: KitGroup; label: string }> = CREATE_MENU.map(({ id, label }) => ({ id, label }))

const BEFORE_KITS: DocGroup[] = [
  { slug: 'start', label: 'Get started', order: 1 },
  { slug: 'scenarios', label: 'Scenarios', order: 2 },
  { slug: 'kits', label: 'Working with kits', order: 3 },
]

const KIT_GROUPS: DocGroup[] = KIT_SECTIONS.flatMap((section) => KITS.filter((kit) => kit.group === section.id)).map((kit, i) => ({
  slug: kit.id,
  label: kitName(kit.id),
  order: BEFORE_KITS.length + 1 + i,
  section: kit.group,
}))

const AFTER_KITS: DocGroup[] = [
  { slug: 'agent', label: 'AI agent' },
  { slug: 'providers', label: 'Model providers' },
  { slug: 'desktop', label: 'Desktop & data' },
  { slug: 'recipes', label: 'Recipes' },
  { slug: 'reference', label: 'Reference & troubleshooting' },
].map((g, i) => ({ ...g, order: BEFORE_KITS.length + KIT_GROUPS.length + 1 + i }))

export const DOC_GROUPS: DocGroup[] = [...BEFORE_KITS, ...KIT_GROUPS, ...AFTER_KITS]

export function getDocGroup(slug: string): DocGroup | undefined {
  return DOC_GROUPS.find((g) => g.slug === slug)
}

/** The label of a kit section (Office, Design, Media, Engineering). */
export function kitSectionLabel(id: KitGroup): string {
  return KIT_SECTIONS.find((s) => s.id === id)?.label ?? id
}
