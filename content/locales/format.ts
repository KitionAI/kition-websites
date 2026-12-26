// Placeholders in page copy: `{name}` is filled from data when the page renders (a number, a version,
// a price, a list), never typed into a translation. Pure and safe in the browser.

const PLACEHOLDER = /\{([a-zA-Z][a-zA-Z0-9]*)\}/g

/** `text` with each `{name}` replaced by `values[name]`; a missing value fails loudly. */
export function fmt(text: string, values: Record<string, string | number>): string {
  return text.replace(PLACEHOLDER, (_, name: string) => {
    if (!(name in values)) throw new Error(`no value for {${name}} in "${text}"`)
    return String(values[name])
  })
}

/** The placeholder names of a string, sorted. */
export function placeholders(text: string): string[] {
  return [...text.matchAll(PLACEHOLDER)].map((m) => m[1]).sort()
}

/** The inline tags of a string (`<em>`, `<code>`, `<a1>`), opening and closing, sorted: a translation keeps the English set. */
export function inlineTags(text: string): string[] {
  return [...text.matchAll(/<\/?([a-z][a-z0-9]*)\s*\/?>/g)].map((m) => m[0].replace(/\s+/g, '')).sort()
}

/** A headline's width in Latin letters: a Chinese, Japanese or Korean character counts as two. */
export const visualLength = (text: string): number => [...text].reduce((n, ch) => n + (/[⺀-鿿가-힯豈-﫿＀-￯]/.test(ch) ? 2 : 1), 0)
