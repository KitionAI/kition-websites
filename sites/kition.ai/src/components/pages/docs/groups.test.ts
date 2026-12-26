import { describe, expect, it } from 'vitest'
import { DOC_GROUPS, KIT_SECTIONS, docPagesByGroup, publicDocPages } from '@kition-websites/content/docs/guides'
import { KITS } from '@kition-websites/content/kits/kits'
import { CREATE_MENU as MENU } from '@kition-websites/content/kits/kit-groups.mjs'

/**
 * Kition Desktop 0.1.2's create menu (KitionAI/kition@0313fb04 kits/menu.json and
 * src/i18n/locales/en-US/workspace.json createMenu): its groups in order with their labels, and the
 * kits of each in order. The docs list the kits' guides the same way.
 */
const CREATE_MENU = [
  { label: 'Office', kits: ['Note', 'Table', 'Board', 'Doc', 'Sheet', 'Slide', 'PDF', 'HTML'] },
  { label: 'Design', kits: ['Photo', 'Vector', 'Layout', 'Design'] },
  { label: 'Media', kits: ['Film', 'Motion'] },
  { label: 'Engineering', kits: ['CAD', 'Scene'] },
]

describe('docs groups', () => {
  it('put the kits’ guides under the create menu’s groups, in its order and with its names', () => {
    const sections = KIT_SECTIONS.map((s) => ({ label: s.label, kits: DOC_GROUPS.filter((g) => g.section === s.id).map((g) => g.label) }))
    expect(sections).toEqual(CREATE_MENU)
    const kitGroups = DOC_GROUPS.filter((g) => g.section)
    expect(kitGroups.map((g) => g.slug)).toEqual(KITS.map((k) => k.id))
    // One run, in order: no other group sits between two kits' guides.
    const first = DOC_GROUPS.indexOf(kitGroups[0])
    expect(DOC_GROUPS.slice(first, first + kitGroups.length)).toEqual(kitGroups)
    expect(DOC_GROUPS.map((g) => g.order)).toEqual(DOC_GROUPS.map((_, i) => i + 1))
  })

  it('come from the one create-menu list, which the kit catalogue follows kit by kit', () => {
    expect(MENU.map((g) => ({ label: g.label, kits: g.kits.map((id) => KITS.find((k) => k.id === id)!.id) }))).toEqual(MENU.map((g) => ({ label: g.label, kits: [...g.kits] })))
    expect(KITS.map((k) => [k.id, k.group])).toEqual(MENU.flatMap((g) => g.kits.map((id) => [id, g.id])))
  })

  it('give every kit its guides, and every published guide a group', () => {
    for (const kit of KITS) expect(docPagesByGroup(kit.id).length, kit.id).toBeGreaterThan(0)
    const slugs = new Set(DOC_GROUPS.map((g) => g.slug))
    for (const page of publicDocPages()) expect(slugs.has(page.group), page.path).toBe(true)
  })
})
