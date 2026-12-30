// The kits the sites name before a release has them. The sites can show the list of kits as it will be,
// while the data synced from the released packages (content/generated/) still has the old one; this file
// is the only place that joins the two. The pages mark no kit as one to come (owner, 2026-12-28).
//
// Empty but for ONE_LATER since @kition/kits 0.2.14 (2026-12-29), the first release with Mockup, the new
// Design and Music and without Vector and Layout: the sites and the release name the same kits. When a
// line is added here, tests/next-release.test.mjs fails as soon as a sync brings the release that has it.
// ONE_LATER waits for Kition One's own release. A plain module, so the build scripts read it in Node as
// it is.

/** A kit's id on the sites to the id the released packages (the kit index @kition/kits, and what is synced from it) have it under. @type {Record<string, string>} */
export const RELEASED_AS = {}

/** Kits on the sites that the released kit index does not list: `kition` installs none of them, and they have no command reference. @type {string[]} */
export const UNRELEASED = []

/**
 * The kits above whose own packages (`@kition/<kit>` and `@kition/<kit>-<platform>`) are on npm already,
 * ahead of the kit index; every other kit is at npm under its id once the index has it. `pnpm check:fresh`
 * names a kit npm has another answer for.
 * @type {string[]}
 */
export const NPM_AHEAD = []

/** Kits the released packages have and the sites do not name. @type {string[]} */
export const RETIRED = []

/**
 * What the `kit.json` of each kit above says about its files, read from its repository: the released
 * data (content/generated/viewer-formats/) has the old row, or none. The same fields as there.
 * @type {Record<string, { edit: string[], view: string[], exports: string[], level: string, source: string }>}
 */
export const MANIFESTS = {}

/**
 * The file types in the One pages' list of kinds (ONE_KINDS, content/pages/one/one-modules.ts) that
 * Kition One's current release does not open as that kind: it has the kits of the old list, where
 * `.kdesign` is the earlier format of Mockup. The pages leave them out, and a kind with nothing else.
 * Empty it when Kition One is released with the new kits, which comes after the kits' own release.
 */
export const ONE_LATER = { design: ['.kdesign'], mockup: ['.kmockup'], music: ['.kmusic'] }

/** The id the released packages have a site's kit under, or null when no release has it. */
export const releasedId = (kit) => (UNRELEASED.includes(kit) ? null : (RELEASED_AS[kit] ?? kit))

/** Whether npm has a site's kit as `@kition/<kit>`. */
export const onNpm = (kit) => NPM_AHEAD.includes(kit) || releasedId(kit) === kit

/** The site's kit for an id of the released packages, or null for one the sites do not name. */
export const siteKit = (id) => (RETIRED.includes(id) ? null : (Object.keys(RELEASED_AS).find((kit) => RELEASED_AS[kit] === id) ?? id))

/** The names of the kits this file is about, as the sites write them. */
export const NAMES = { design: 'Design', mockup: 'Mockup', music: 'Music' }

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

/** The rows of the released viewer formats as the sites list them: every kit's, under its name here (MANIFESTS). */
export const siteFormats = (rows) => [
  ...rows.filter((row) => siteKit(row.kit) === row.kit && !MANIFESTS[row.kit]),
  ...Object.entries(MANIFESTS).map(([kit, manifest]) => ({ kit, id: `kit.${kit}`, name: NAMES[kit], ...manifest })),
]

/** The released packages' editing skills (`<kit>-editing`) the sites show, each with the site's kit. */
export const siteSkills = (skills) => skills.filter((s) => !s.kit || siteKit(s.kit)).map((s) => (s.kit ? { ...s, kit: siteKit(s.kit) } : s))
