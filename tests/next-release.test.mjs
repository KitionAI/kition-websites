import { readFileSync } from 'node:fs'
import { expect, test } from 'vitest'
import { KIT_ORDER } from '../content/kits/kit-groups.mjs'
import { KITS } from '../content/kits/kits.ts'
import { NAMES, RELEASED_AS, RETIRED, UNRELEASED, releaseNote, siteKit } from '../content/kits/next-release.mjs'
import { PUBLISHED_KITS } from '../content/kits/published-kits.ts'

// The sites name the kits as the next release has them (owner, 2026-12-28), and next-release.mjs says
// how the released data differs. A sync that brings the released data nearer makes a line of that file
// wrong: these tests fail then, until the line is removed. With the three constants empty they check
// that the sites and the release name the same kits.
const released = JSON.parse(readFileSync(new URL('../content/generated/commands/index.json', import.meta.url), 'utf8')).kits.map((k) => k.kit)

test('every difference next-release.mjs states is still one: remove the ones the release has', () => {
  for (const [kit, id] of Object.entries(RELEASED_AS)) {
    expect(released, `${kit} is released: remove it from RELEASED_AS`).not.toContain(kit)
    expect(released, `${id} is no longer released: remove ${kit} from RELEASED_AS`).toContain(id)
  }
  const old = new Set(Object.values(RELEASED_AS))
  for (const kit of UNRELEASED) if (!old.has(kit)) expect(released, `${kit} is released: remove it from UNRELEASED`).not.toContain(kit)
  for (const kit of RETIRED) expect(released, `${kit} is no longer released: remove it from RETIRED`).toContain(kit)
})

test('the released kits under their names here, with the ones to come, are the sites\' kits', () => {
  const published = released.map(siteKit).filter(Boolean)
  expect([...published, ...UNRELEASED].sort()).toEqual([...KIT_ORDER].sort())
  expect([...PUBLISHED_KITS].sort()).toEqual(published.sort())
})

test('a kit no release has under its name here is marked "soon", with a note, and no other is', () => {
  const differs = [...Object.keys(RELEASED_AS), ...UNRELEASED].sort()
  expect(KITS.filter((k) => k.status === 'soon').map((k) => k.id).sort()).toEqual(differs)
  expect(KIT_ORDER.filter((kit) => releaseNote(kit)).sort()).toEqual(differs)
  for (const kit of differs) expect(releaseNote(kit)).toMatch(new RegExp(`^${NAMES[kit]} comes with the next release of Kition Desktop\\.`))
})
