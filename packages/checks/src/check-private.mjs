#!/usr/bin/env node
// Scans the sites' builds for anything private (private-strings.mjs: a private repository's name or
// a path into one, a decision record, an internal host name, a secret): every text file of every
// build, read whole, against every pattern. `pnpm check:private` runs it after the three builds;
// tests/private-strings.test.mjs covers the repository itself.
//
//   node packages/checks/src/check-private.mjs [--root <folder>] [--require <n>]
//
// --root     the repository whose sites/*/dist are scanned (default: this one)
// --require  fail unless at least <n> builds are there (pnpm check:private requires 3)
// It exits 1 and lists each finding when anything is found.
import { existsSync, readdirSync } from 'node:fs'
import { join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { filesUnder, scanFiles } from './private-strings.mjs'

const ROOT = resolve(fileURLToPath(import.meta.url), '../../../..')

/** The builds under `root`: each site's `dist/` that exists. */
export function buildsUnder(root) {
  const sites = join(root, 'sites')
  if (!existsSync(sites)) return []
  return readdirSync(sites).sort().map((site) => ({ site, dist: join(sites, site, 'dist') })).filter((b) => existsSync(b.dist))
}

/** Scans every build under `root`: one result per build, and every finding with its path from `root`. */
export async function checkBuilds(root) {
  const out = []
  for (const build of buildsUnder(root)) {
    const started = performance.now()
    const result = await scanFiles(filesUnder(build.dist))
    out.push({ ...build, ...result, found: result.found.map((f) => relative(root, f)), ms: Math.round(performance.now() - started) })
  }
  return out
}

async function main() {
  const args = process.argv.slice(2)
  const at = (name) => (args.includes(name) ? args[args.indexOf(name) + 1] : undefined)
  const root = resolve(at('--root') ?? ROOT)
  const required = Number(at('--require') ?? 0)
  const builds = await checkBuilds(root)
  for (const b of builds) console.log(`[private] ${b.site}: ${b.textFiles} text files (${(b.bytes / 1e6).toFixed(1)} MB) of ${b.files} scanned in ${b.ms} ms; ${b.found.length} found`)
  const found = builds.flatMap((b) => b.found)
  if (builds.length < required) {
    console.error(`[private] ${builds.length} builds under ${root}; ${required} are needed (build the sites first)`)
    process.exitCode = 1
  }
  if (found.length) {
    console.error(`[private] private strings in the builds:\n${found.join('\n')}`)
    process.exitCode = 1
  } else if (builds.length >= required) console.log(`[private] no private string in ${builds.length} builds`)
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((err) => {
    console.error(err)
    process.exit(1)
  })
}
