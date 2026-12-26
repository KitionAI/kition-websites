// How a translation is matched to its English (docs/i18n.md). A namespace's English is a tree of
// strings (objects and arrays); a translation is a flat map from each string's path (`faq.0.q`) to
// its text and the hash of the English it was translated from. A translated string whose English has
// changed since is stale; a path the English no longer has is an orphan. A namespace is current in a
// locale when it has no missing and no stale string: only then do the pages that use it exist in
// that locale. Build time and tools only (node:crypto).
import { createHash } from 'node:crypto'

export type Source = string | readonly Source[] | { readonly [key: string]: Source }

export interface Entry {
  /** hashOf() the English string this text was translated from. */
  source: string
  text: string
}

/** One locale's translation of one namespace. */
export type Translation = Record<string, Entry>

export interface Resolved<T> {
  /** The English tree with every current translated string in place (English where none is). */
  value: T
  missing: string[]
  stale: string[]
  orphan: string[]
}

/** The hash a translation records of its English string. */
export const hashOf = (text: string): string => createHash('sha256').update(text, 'utf8').digest('hex').slice(0, 12)

/** Every string of an English tree by its path. */
export function flatten(source: Source, prefix = '', out = new Map<string, string>()): Map<string, string> {
  if (typeof source === 'string') {
    out.set(prefix, source)
    return out
  }
  const entries: [string, Source][] = Array.isArray(source) ? source.map((v, i) => [String(i), v]) : Object.entries(source)
  for (const [key, value] of entries) {
    if (key.includes('.')) throw new Error(`copy key "${key}" has a dot (at ${prefix || 'the top'})`)
    flatten(value, prefix ? `${prefix}.${key}` : key, out)
  }
  return out
}

function rebuild(source: Source, pick: (path: string, english: string) => string, prefix = ''): Source {
  if (typeof source === 'string') return pick(prefix, source)
  const at = (key: string) => (prefix ? `${prefix}.${key}` : key)
  if (Array.isArray(source)) return source.map((v, i) => rebuild(v, pick, at(String(i))))
  return Object.fromEntries(Object.entries(source).map(([k, v]) => [k, rebuild(v, pick, at(k))]))
}

/** A namespace in a locale: its English with the current translations in place, and what is not current. */
export function resolveCopy<T extends Source>(english: T, translation: Translation | undefined): Resolved<T> {
  const missing: string[] = []
  const stale: string[] = []
  const paths = flatten(english)
  const value = rebuild(english, (path, en) => {
    const entry = translation?.[path]
    if (!entry) {
      missing.push(path)
      return en
    }
    if (entry.source !== hashOf(en)) {
      stale.push(path)
      return en
    }
    return entry.text
  }) as T
  const orphan = Object.keys(translation ?? {}).filter((p) => !paths.has(p))
  return { value, missing, stale, orphan }
}
