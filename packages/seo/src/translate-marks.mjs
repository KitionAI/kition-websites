// Browsers may translate the sites' pages (Chrome, Edge and Safari page translation): the pages say
// nothing against it. What must stay as written is marked `translate="no"`: code, which is command
// ids, parameter names, file names and calls (`<code>`, `<pre>`, `<kbd>`, `<samp>`, marked here on
// every page after the build), and, in the components themselves, the live editors and replay
// stages, whose DOM React and the stage scripts keep rewriting (a translated text node there breaks
// the next update), the numbers that count up, and the Kition wordmark.
import { existsSync } from 'node:fs'
import { readFile, readdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

const CODE_TAG = /<(code|pre|kbd|samp)(?=[\s>])([^>]*)>/g
/** The parts of a page whose text is not markup: scripts, styles and JSON. */
const RAW = /(<script\b[^>]*>[\s\S]*?<\/script>|<style\b[^>]*>[\s\S]*?<\/style>|<template\b[^>]*>[\s\S]*?<\/template>)/gi

/** `html` with `translate="no"` on every code element that does not say otherwise. */
export function markCode(html) {
  return html
    .split(RAW)
    .map((part, i) => (i % 2 ? part : part.replace(CODE_TAG, (tag, name, attrs) => (/\btranslate\s*=/.test(attrs) ? tag : `<${name}${attrs} translate="no">`))))
    .join('')
}

/**
 * Names written in Latin letters with an i (Kition, Windows, Linux, GitHub, the Kition One apps), as
 * English: on a Turkish page, CSS `text-transform: uppercase` follows the page's language and would
 * write Kition as KİTİON. Each such name in a page's text gets `lang="en"`, so a label in capitals
 * reads KITION and the Turkish words around it keep their İ. Not in a tag, a title or raw text.
 */
const LATIN_NAMES = /\b(Kition|Kit Harness Protocol|Windows|Linux|GitHub|Wiki|Inbox|Slides|Whiteboards|DeepSeek|Claude|Admin|Pricing|Discord)\b/g
const TEXT_ONLY = /(<title\b[^>]*>[\s\S]*?<\/title>|<textarea\b[^>]*>[\s\S]*?<\/textarea>|<option\b[^>]*>[\s\S]*?<\/option>|<[^>]+>)/gi

/**
 * `html` with its Latin names marked as English (LATIN_NAMES), outside islands (`<astro-island>`):
 * React hydrates those from its own render, which has no such marks.
 */
export function markLatinNames(html) {
  let island = 0
  return html
    .split(RAW)
    .map((part, i) => (i % 2 ? part : part.split(TEXT_ONLY).map((t, j) => {
      if (j % 2) {
        if (/^<astro-island\b/i.test(t)) island++
        else if (/^<\/astro-island>/i.test(t)) island--
        return t
      }
      return island > 0 ? t : t.replace(LATIN_NAMES, '<span lang="en">$1</span>')
    }).join('')))
    .join('')
}

/** Marks the Latin names of every page in the languages whose casing differs from English (Turkish). */
export async function markLatinNamesInBuild({ dist, locales = ['tr-TR'] }) {
  let changed = 0
  for (const locale of locales) {
    if (!existsSync(join(dist, locale))) continue
    for await (const file of htmlFiles(join(dist, locale))) {
      const html = await readFile(file, 'utf8')
      const marked = markLatinNames(html)
      if (marked !== html) {
        await writeFile(file, marked)
        changed++
      }
    }
  }
  return changed
}

async function* htmlFiles(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name)
    if (entry.isDirectory()) yield* htmlFiles(full)
    else if (entry.name.endsWith('.html')) yield full
  }
}

/** Marks the code of every page of `dist`; answers how many files changed. */
export async function markCodeInBuild({ dist }) {
  let changed = 0
  for await (const file of htmlFiles(dist)) {
    const html = await readFile(file, 'utf8')
    const marked = markCode(html)
    if (marked !== html) {
      await writeFile(file, marked)
      changed++
    }
  }
  return changed
}
