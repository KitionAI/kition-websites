import { kitName } from '../../kits/kits'
import { releaseNote } from '../../kits/next-release.mjs'
import type { DocPage, DocSection } from './types'

/**
 * The Kition Desktop source the guides were last checked against: the commit of the release
 * (KitionAI/kition, tag v0.2.2026122418).
 */
export const DOCS_SOURCE_SHA = '0e15400d6a8aa3e66414212b68a8553def9a9c44'
export const DOCS_SOURCE_SHORT = DOCS_SOURCE_SHA.slice(0, 8)
export const DOCS_VERIFIED_AT = '2026-12-24'
/**
 * The Kition Desktop version of DOCS_SOURCE_SHA: every guide that names a version says this one
 * (`In Kition Desktop ${DOCS_DESKTOP_VERSION}, ...`). It is the version the guides were checked
 * against, which is not always the latest release (content/site/desktop-installers.mjs): after a new
 * release, check the guides against its source, then move DOCS_SOURCE_SHA, DOCS_VERIFIED_AT and this.
 */
export const DOCS_DESKTOP_VERSION: string = '0.2.2026122418'
export const DOCS_VERIFIED_AGAINST = `Kition Desktop ${DOCS_DESKTOP_VERSION} (${DOCS_SOURCE_SHORT})`

/** A Kition Desktop release a guide was checked against: its version, its source commit and the day. */
export interface CheckedRelease { version: string; sha: string; at: string }
const DOCS_CHECKED: CheckedRelease = { version: DOCS_DESKTOP_VERSION, sha: DOCS_SOURCE_SHA, at: DOCS_VERIFIED_AT }

export const currentSourceFile = (path: string, sha: string = DOCS_SOURCE_SHA) => `https://github.com/KitionAI/kition/blob/${sha}/${path}`

/** A source in a kit repository, written as `kition-<kit>@<sha>:<path>`, linked to that commit on GitHub. */
const KIT_SOURCE = /^(kition-[a-z]+)@([0-9a-f]{7,40}):(.+)$/

/** Editorial metadata is explicit; source-backed guides are not generated from keywords. */
export function guide(input: {
  path: string
  group: string
  title: string
  summary: string
  body: DocSection[]
  related: string[]
  sources: Array<{ label: string; path: string }>
  /** The release it was checked against, when not DOCS_DESKTOP_VERSION. */
  checked?: CheckedRelease
}, order: number): DocPage {
  const { checked = DOCS_CHECKED, ...page } = input
  const short = checked.sha.slice(0, 8)
  return {
    ...page,
    order,
    status: 'published',
    updatedAt: checked.at,
    owner: 'Kition Docs',
    verifiedAt: checked.at,
    verifiedAgainst: `Kition Desktop ${checked.version} (${short})`,
    sourceRefs: input.sources.map((s) => {
      const kit = s.path.match(KIT_SOURCE)
      return kit ? `KitionAI/${kit[1]}@${kit[2]}:${kit[3]}` : currentSourceFile(s.path, checked.sha)
    }),
    body: [...input.body, {
      heading: 'Version and sources',
      paragraphs: [`This guide describes Kition Desktop ${checked.version} as of source ${short}, checked on ${checked.at}. Connected actions also depend on the configured model provider or service. If your installed version is older or newer, some controls may differ.`],
      links: [{ label: 'Kition releases', href: 'https://github.com/KitionAI/kition/releases' }, ...input.sources.map((s) => {
        const kit = s.path.match(KIT_SOURCE)
        return { label: s.label, href: kit ? `https://github.com/KitionAI/${kit[1]}/blob/${kit[2]}/${kit[3]}` : currentSourceFile(s.path, checked.sha) }
      })],
    }],
  }
}

export const currentGuide = guide

/**
 * A guide to a kit that no release of Kition Desktop has yet (content/kits/next-release.mjs): it
 * says so first, and names the kit's own source as what it was checked against. When the kit is
 * released, check it against the app and make it a `guide`.
 */
export function nextGuide(input: Omit<Parameters<typeof guide>[0], 'checked'> & { kit: string; repo: string; sha: string }, order: number): DocPage {
  const { kit, repo, sha, ...page } = input
  const note = releaseNote(kit)
  const built = guide(page, order)
  const short = sha.slice(0, 8)
  const intro: DocSection[] = note ? [{ note: { kind: 'info', body: note } }] : []
  const last = built.body.at(-1)!
  return {
    ...built,
    updatedAt: NEXT_CHECKED_AT,
    verifiedAt: NEXT_CHECKED_AT,
    verifiedAgainst: `${repo} (${short})`,
    body: [...intro, ...input.body, {
      ...last,
      paragraphs: [`This guide describes the ${kitName(kit)} kit as of its source ${short}, checked on ${NEXT_CHECKED_AT}, before its first release. Some controls may differ in the released version.`],
    }],
  }
}
const NEXT_CHECKED_AT = '2026-12-28'
