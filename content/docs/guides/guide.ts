import type { DocPage, DocSection } from './types'

/**
 * The Kition Desktop source the guides were last checked against: the commit of the release
 * (KitionAI/kition, tag v0.2.2026123007).
 */
export const DOCS_SOURCE_SHA = '6856e700263a5337285d000cb23ec217571125cf'
export const DOCS_SOURCE_SHORT = DOCS_SOURCE_SHA.slice(0, 8)
export const DOCS_VERIFIED_AT = '2026-12-31'
/**
 * The Kition Desktop version of DOCS_SOURCE_SHA: every guide that names a version says this one
 * (`In Kition Desktop ${DOCS_DESKTOP_VERSION}, ...`). It is the version the guides were checked
 * against, which is not always the latest release (content/site/desktop-installers.mjs): after a new
 * release, check the guides against its source, then move DOCS_SOURCE_SHA, DOCS_VERIFIED_AT and this.
 */
export const DOCS_DESKTOP_VERSION: string = '0.2.2026123007'
export const DOCS_VERIFIED_AGAINST = `Kition Desktop ${DOCS_DESKTOP_VERSION} (${DOCS_SOURCE_SHORT})`

/** A Kition Desktop release a guide was checked against: its version, its source commit and the day. */
export interface CheckedRelease { version: string; sha: string; at: string }
const DOCS_CHECKED: CheckedRelease = { version: DOCS_DESKTOP_VERSION, sha: DOCS_SOURCE_SHA, at: DOCS_VERIFIED_AT }
/** Kition Desktop 0.2.2027010117 (tag v0.2.2027010117), for the guides that changed with it. */
export const CHECKED_2027010117: CheckedRelease = { version: '0.2.2027010117', sha: '13b4651dd60d77043ea58839de952671e19f1c58', at: '2027-01-02' }

export const currentSourceFile = (path: string, sha: string = DOCS_SOURCE_SHA) => `https://github.com/KitionAI/kition/blob/${sha}/${path}`

/** A source in a kit repository, in kition-sdk or in kition-base, written as `kition-<kit>@<sha>:<path>`, linked to that commit on GitHub. */
const KIT_SOURCE = /^(kition-[a-z]+)@([0-9a-f]{7,40}):(.+)$/
/** The repository's address on GitHub: Kition Base has an organization of its own. */
const repository = (name: string) => `${name === 'kition-base' ? 'KitionPkg' : 'KitionAI'}/${name}`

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
      return kit ? `${repository(kit[1])}@${kit[2]}:${kit[3]}` : currentSourceFile(s.path, checked.sha)
    }),
    body: [...input.body, {
      heading: 'Version and sources',
      paragraphs: [`This guide describes Kition Desktop ${checked.version} as of source ${short}, checked on ${checked.at}. Connected actions also depend on the configured model provider or service. If your installed version is older or newer, some controls may differ.`],
      links: [{ label: 'Kition releases', href: 'https://github.com/KitionAI/kition/releases' }, ...input.sources.map((s) => {
        const kit = s.path.match(KIT_SOURCE)
        return { label: s.label, href: kit ? `https://github.com/${repository(kit[1])}/blob/${kit[2]}/${kit[3]}` : currentSourceFile(s.path, checked.sha) }
      })],
    }],
  }
}

export const currentGuide = guide
