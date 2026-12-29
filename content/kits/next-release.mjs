// The kits the sites name before a release has them (owner, 2026-12-28). The sites show the list of
// kits as it will be: Mockup (published until then as `design`), a new Design for posters and covers,
// and Music; Vector and Layout are no longer on them. The data synced from the released packages
// (content/generated/) still has the old list, and this file is the only place that joins the two.
//
// When @kition/kits lists `mockup`, `music` and the new `design`, run the sync tools and empty the
// three constants: tests/next-release.test.mjs fails until that is done. A plain module, so the
// build scripts read it in Node as it is.

/** A kit's id on the sites to the id the released packages have it under. */
export const RELEASED_AS = { mockup: 'design' }

/** Kits on the sites that no release has: they carry the "Soon" badge and have no command reference. */
export const UNRELEASED = ['design', 'music']

/** Kits the released packages have and the sites do not name. */
export const RETIRED = ['vector', 'layout']

/** The id the released packages have a site's kit under, or null when no release has it. */
export const releasedId = (kit) => (UNRELEASED.includes(kit) ? null : (RELEASED_AS[kit] ?? kit))

/** The site's kit for an id of the released packages, or null for one the sites do not name. */
export const siteKit = (id) => (RETIRED.includes(id) ? null : (Object.keys(RELEASED_AS).find((kit) => RELEASED_AS[kit] === id) ?? id))

/** The names of the kits this file is about, as the sites write them. */
export const NAMES = { design: 'Design', mockup: 'Mockup', music: 'Music' }

const NOTES = {
  design: 'Design comes with the next release of Kition Desktop. The kit called Design in the current release is Mockup from then on.',
  mockup: 'Mockup comes with the next release of Kition Desktop. The current release has it under its old name, Design, and saves .kdesign files.',
  music: 'Music comes with the next release of Kition Desktop.',
}
/** What a page about a kit says while Kition Desktop does not have it under this name yet, or null. */
export const releaseNote = (kit) => (releasedId(kit) === kit ? null : NOTES[kit])

/** A released kit under its name here; its repository has moved to that name too, commits and all (KitionAI/kition-mockup). */
const renamed = (k, kit) => ({
  ...k, kit, name: NAMES[kit],
  source: { ...k.source, kit: k.source.kit.replace(`KitionAI/kition-${k.kit}@`, `KitionAI/kition-${kit}@`) },
})

/**
 * The command index of the released packages (`kits` of content/generated/commands/index.json) as the
 * sites list it: a kit under its name here (its prefix, files and package are the released ones),
 * without the retired kits, then the kits no release has (`published: false`).
 */
export const siteCommandKits = (kits) => [
  ...kits
    .filter((k) => siteKit(k.kit))
    .map((k) => (siteKit(k.kit) === k.kit ? k : renamed(k, siteKit(k.kit))))
    .sort((a, b) => a.kit.localeCompare(b.kit)),
  ...UNRELEASED.map((kit) => ({ kit, name: NAMES[kit], published: false })),
]

/** A kit's commands with the addresses of their pages here (`/docs/kits/<kit>/commands/<id>`). */
export const siteCommands = (kit, commands) =>
  releasedId(kit) === kit ? commands : commands.map((c) => ({ ...c, url: c.url.replace(`/docs/kits/${releasedId(kit)}/`, `/docs/kits/${kit}/`) }))

/** The released packages' editing skills (`<kit>-editing`) the sites show, each with the site's kit. */
export const siteSkills = (skills) => skills.filter((s) => !s.kit || siteKit(s.kit)).map((s) => (s.kit ? { ...s, kit: siteKit(s.kit) } : s))
