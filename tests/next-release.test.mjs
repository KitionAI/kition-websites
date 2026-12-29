import { readFileSync } from 'node:fs'
import { expect, test } from 'vitest'
import { CLAIMS } from '../content/claims/claims.ts'
import { BLOG_POSTS } from '../content/docs/articles/index.ts'
import { DOC_PAGES } from '../content/docs/guides/index.ts'
import { KIT_ORDER } from '../content/kits/kit-groups.mjs'
import { KITS } from '../content/kits/kits.ts'
import { MANIFESTS, RELEASED_AS, RETIRED, UNRELEASED, siteKit } from '../content/kits/next-release.mjs'
import { PUBLISHED_KITS } from '../content/kits/published-kits.ts'
import { VIEWER_FORMATS, kitsAtLevel } from '../content/kits/viewer.ts'
import { ONE_KINDS } from '../content/pages/one/one-modules.ts'
import { KIT_INFO } from '../content/showcase/kit-info/index.mjs'

// The sites name the kits as the next release has them (owner, 2026-12-28), and next-release.mjs says
// how the released data differs. A sync that brings the released data nearer makes a line of that file
// wrong: these tests fail then, until the line is removed. With the three constants empty they check
// that the sites and the release name the same kits.
const rows = JSON.parse(readFileSync(new URL('../content/generated/commands/index.json', import.meta.url), 'utf8')).kits
const released = rows.map((k) => k.kit)

test('every difference next-release.mjs states is still one: remove the ones the release has', () => {
  for (const [kit, id] of Object.entries(RELEASED_AS)) {
    expect(released, `${kit} is released: remove it from RELEASED_AS`).not.toContain(kit)
    expect(released, `${id} is no longer released: remove ${kit} from RELEASED_AS`).toContain(id)
  }
  const old = new Set(Object.values(RELEASED_AS))
  for (const kit of UNRELEASED) if (!old.has(kit)) expect(released, `${kit} is released: remove it from UNRELEASED`).not.toContain(kit)
  for (const kit of RETIRED) expect(released, `${kit} is no longer released: remove it from RETIRED`).toContain(kit)
})

test('the id `design` is the kit the sites take it for: the old one (.fig, .sketch) is Mockup, the new one is Design', () => {
  // A sync between the two releases has both ids, or the new kit under the old one's: neither may
  // show one kit's commands as the other's.
  const design = rows.find((k) => k.kit === 'design')
  if (design) expect(design.extensions.includes('sketch'), 'content/generated has the ' + (design.extensions.includes('sketch') ? 'old' : 'new') + ' Design').toBe(RELEASED_AS.mockup === 'design')
})

test('every kit has a row of formats and a KHP level: its released one, or the one next-release.mjs has', () => {
  expect(Object.keys(MANIFESTS).sort()).toEqual([...Object.keys(RELEASED_AS), ...UNRELEASED].sort())
  expect(VIEWER_FORMATS.map((row) => row.kit)).toEqual(KIT_ORDER)
  expect(['basic', 'agent-ready', 'agent-ready-complete'].flatMap(kitsAtLevel)).toHaveLength(KIT_ORDER.length)
})

test('the released kits under their names here, with the unreleased ones, are the sites\' kits', () => {
  const published = released.map(siteKit).filter(Boolean)
  expect([...published, ...UNRELEASED].sort()).toEqual([...KIT_ORDER].sort())
  expect([...PUBLISHED_KITS].sort()).toEqual(published.sort())
})

test('no page marks a kit as one to come (owner, 2026-12-28)', () => {
  expect(KITS.map((k) => k.id)).toEqual(KIT_ORDER)
  for (const kit of KITS) expect(kit, kit.id).not.toHaveProperty('status')
  const texts = JSON.stringify([KITS, KIT_INFO, CLAIMS, ONE_KINDS, DOC_PAGES, BLOG_POSTS])
  expect(texts.match(/.{40}(?:(?<!what )[Cc]om(?:e|es|ing) (?:next|soon)|with the next release|before its first release).{0,40}/g) ?? []).toEqual([])
})
