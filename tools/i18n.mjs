#!/usr/bin/env node
// The translations of the sites (docs/i18n.md): what each language has, what it lacks, and writing
// new translations with the hash of the English they were made from.
//
//   node tools/i18n.mjs status                 every locale: each namespace current, or what is missing, stale or orphaned
//   node tools/i18n.mjs todo <locale> [ns...]  the English strings <locale> lacks (missing or stale), as JSON: { ns: { path: english } }
//   node tools/i18n.mjs apply <locale> <file>  writes a file of { ns: { path: text } } into content/locales/<locale>/,
//                                             each string with the hash of its current English
//
// `apply` refuses a path the English does not have, and a text whose {placeholders} or inline tags
// differ from the English. It never changes the hash of a string it was not given: a stale
// translation stays stale until its text is given again.
import { register } from 'node:module'
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

register('./lib/ts-hooks.mjs', import.meta.url)

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const LOCALES_DIR = join(ROOT, 'content/locales')
const load = (rel) => import(pathToFileURL(join(ROOT, rel)).href)

const { ENGLISH, NAMESPACES } = await load('content/locales/namespaces.ts')
const { LOCALE_IDS, DEFAULT_LOCALE } = await load('content/locales/locales.ts')
const { flatten, hashOf, resolveCopy } = await load('content/locales/core.ts')
const { placeholders, inlineTags } = await load('content/locales/format.ts')

const fileOf = (locale, ns) => join(LOCALES_DIR, locale, `${ns}.json`)
const readTranslation = (locale, ns) => (existsSync(fileOf(locale, ns)) ? JSON.parse(readFileSync(fileOf(locale, ns), 'utf8')) : undefined)

/** The locales that have a folder of translations. */
const translatedLocales = () =>
  readdirSync(LOCALES_DIR, { withFileTypes: true }).filter((d) => d.isDirectory() && d.name !== DEFAULT_LOCALE && LOCALE_IDS.includes(d.name)).map((d) => d.name)

function status() {
  let bad = 0
  for (const locale of translatedLocales()) {
    console.log(locale)
    for (const ns of NAMESPACES) {
      const tr = readTranslation(locale, ns)
      if (!tr) continue
      const r = resolveCopy(ENGLISH[ns], tr)
      const total = flatten(ENGLISH[ns]).size
      const state = !r.missing.length && !r.stale.length && !r.orphan.length ? 'current' : `${r.missing.length} missing, ${r.stale.length} stale, ${r.orphan.length} orphan`
      if (r.stale.length || r.orphan.length) bad++
      console.log(`  ${ns.padEnd(18)} ${String(total).padStart(4)} strings  ${state}`)
      for (const p of r.stale) console.log(`    stale  ${p}`)
      for (const p of r.orphan) console.log(`    orphan ${p}`)
    }
  }
  return bad
}

function todo(locale, only) {
  const out = {}
  for (const ns of only.length ? only : NAMESPACES) {
    const r = resolveCopy(ENGLISH[ns], readTranslation(locale, ns))
    const english = flatten(ENGLISH[ns])
    const want = [...r.missing, ...r.stale]
    if (want.length) out[ns] = Object.fromEntries(want.map((p) => [p, english.get(p)]))
  }
  process.stdout.write(JSON.stringify(out, null, 2) + '\n')
}

function apply(locale, file) {
  if (!LOCALE_IDS.includes(locale) || locale === DEFAULT_LOCALE) throw new Error(`not a locale to translate into: ${locale}`)
  const given = JSON.parse(readFileSync(file, 'utf8'))
  const problems = []
  for (const [ns, strings] of Object.entries(given)) {
    if (!NAMESPACES.includes(ns)) {
      problems.push(`no namespace ${ns}`)
      continue
    }
    const english = flatten(ENGLISH[ns])
    const current = readTranslation(locale, ns) ?? {}
    for (const [path, text] of Object.entries(strings)) {
      const en = english.get(path)
      if (en === undefined) problems.push(`${ns}: no English string at ${path}`)
      else if (typeof text !== 'string' || !text.trim()) problems.push(`${ns}.${path}: empty`)
      else if (placeholders(en).join() !== placeholders(text).join()) problems.push(`${ns}.${path}: placeholders ${placeholders(text)} differ from the English ${placeholders(en)}`)
      else if (inlineTags(en).join() !== inlineTags(text).join()) problems.push(`${ns}.${path}: tags ${inlineTags(text)} differ from the English ${inlineTags(en)}`)
      else current[path] = { source: hashOf(en), text }
    }
    // In the English order, so a diff reads like the page.
    const ordered = Object.fromEntries([...english.keys()].filter((p) => current[p]).map((p) => [p, current[p]]))
    for (const p of Object.keys(current)) if (!english.has(p)) ordered[p] = current[p]
    mkdirSync(join(LOCALES_DIR, locale), { recursive: true })
    writeFileSync(fileOf(locale, ns), JSON.stringify(ordered, null, 2) + '\n')
  }
  if (problems.length) {
    console.error(problems.join('\n'))
    process.exitCode = 1
  }
}

const [command, ...args] = process.argv.slice(2)
if (command === 'status') process.exitCode = status() ? 1 : 0
else if (command === 'todo' && args[0]) todo(args[0], args.slice(1))
else if (command === 'apply' && args[0] && args[1]) apply(args[0], args[1])
else {
  console.error('usage: node tools/i18n.mjs status | todo <locale> [namespace...] | apply <locale> <file.json>')
  process.exitCode = 2
}
