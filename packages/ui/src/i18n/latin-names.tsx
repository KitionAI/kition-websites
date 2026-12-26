// Names written in Latin letters with an i (Kition, Windows, Linux, the Kition One apps), marked as
// English inside a translated string: in Turkish, CSS `text-transform: uppercase` follows the page's
// language and would write Kition as KİTİON. For the labels in capitals that islands render; the
// build marks the same names in the rest of a Turkish page (packages/seo/src/translate-marks.mjs,
// LATIN_NAMES, the same list).
import { Fragment, type ReactNode } from 'react'

const LATIN_NAMES = /\b(Kition|Kit Harness Protocol|Windows|Linux|GitHub|Wiki|Inbox|Slides|Whiteboards|DeepSeek|Claude|Admin|Pricing|Discord)\b/

/** `text` with each Latin name in a `<span lang="en">`. */
export function latinNames(text: string): ReactNode {
  const parts = text.split(new RegExp(LATIN_NAMES.source, 'g'))
  if (parts.length === 1) return text
  return parts.map((p, i) => (i % 2 ? <span key={i} lang="en">{p}</span> : <Fragment key={i}>{p}</Fragment>))
}
