// Builds what a host's Worker is deployed with, from content/site/edge.yaml and the host's build:
//
//   deploy/cloudflare/<host>/.generated/rules.json   the host's rules (rules.ts), with the
//                                                    redirects its build listed for its 404s
//   <the host's build>/_headers                      the headers of the files Cloudflare serves
//                                                    without the Worker (the rules' `direct`)
//
// and checks the build against Workers Static Assets' limits, the Worker's wrangler.jsonc
// against the rules, and kition.ai's build against its floor of kits whose stage plays a replay.
// Run by deploy/cloudflare/prepare.mjs; nothing here is committed.

import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join, relative } from 'node:path'
import YAML from 'yaml'
import { DESKTOP_RELEASE_DATE, DESKTOP_VERSION } from '@kition-websites/content/site/desktop-installers.mjs'
import { BASELINE } from './baseline.ts'
import { rulesFor } from './rules.ts'

/**
 * Workers Static Assets' limits (developers.cloudflare.com/workers/platform/limits, read
 * 2026-12-04): files per Worker version, 20,000 on the Free plan and 100,000 on a paid plan; one
 * file at most 25 MiB on both.
 */
export const LIMITS = { freeFiles: 20_000, paidFiles: 100_000, fileBytes: 25 * 1024 * 1024 }

/** Files in the assets folder that configure Cloudflare and are not uploaded. */
const CONFIG_FILES = new Set(['_headers', '_redirects', '.assetsignore'])

/** Every file of a build, with its size. */
export function buildFiles(dist) {
  const out = []
  const walk = (dir) => {
    for (const name of readdirSync(dir)) {
      const p = join(dir, name)
      const st = statSync(p)
      if (st.isDirectory()) walk(p)
      else if (!(dir === dist && CONFIG_FILES.has(name))) out.push({ path: `/${relative(dist, p).split('\\').join('/')}`, bytes: st.size })
    }
  }
  walk(dist)
  return out
}

/** The build against the limits: its count, its largest file, and what does not fit. */
export function checkLimits(files) {
  const largest = files.reduce((a, f) => (f.bytes > a.bytes ? f : a), { path: '', bytes: 0 })
  const tooLarge = files.filter((f) => f.bytes > LIMITS.fileBytes)
  const problems = tooLarge.map((f) => `${f.path} is ${(f.bytes / 1048576).toFixed(1)} MiB, over the ${LIMITS.fileBytes / 1048576} MiB a file may have`)
  if (files.length > LIMITS.paidFiles) problems.push(`${files.length} files, over the ${LIMITS.paidFiles} a Worker may have`)
  return { files: files.length, largest, fitsFree: files.length <= LIMITS.freeFiles, problems }
}

/** The `_headers` file for the rules' `direct` paths: each with its headers and the baseline. */
export function headersFile(rules) {
  const blocks = Object.entries(rules.direct).map(([pattern, headers]) =>
    [pattern, ...Object.entries({ ...headers, ...BASELINE }).map(([k, v]) => `  ${k}: ${v}`)].join('\n'))
  return `# Written by deploy/cloudflare/prepare.mjs from content/site/edge.yaml. Files Cloudflare serves\n# without the Worker (run_worker_first leaves them out).\n${blocks.join('\n')}\n`
}

/**
 * `run_worker_first` as the rules ask for it: every path but the `direct` ones. A `direct` pattern
 * that `originWhenMissing` also names stays with the Worker: Cloudflare's asset router answers a
 * path excluded here from the build alone, and a missing file with its own empty 404, so the Worker
 * could not pass it to the origin.
 */
export const runWorkerFirst = (rules) => ['/*', ...Object.keys(rules.direct).filter((p) => !(rules.originWhenMissing ?? []).includes(p)).map((p) => `!${p}`)]

/** A JSONC file without its comments (no `//` inside its strings but in URLs). */
export function readJsonc(text) {
  return JSON.parse(text.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:"])\/\/.*$/gm, '$1').replace(/,(\s*[}\]])/g, '$1'))
}

/**
 * The replays of kition.ai's build: per kit, whether its stage (the showcase's embed of the kit,
 * which kition.ai's home page frames) plays one, i.e. its `embed/<kit>/index.html` names a replay;
 * and how many samples' replays the build holds (`<kit>/<slug>/replay/`). `showcase` is the build's
 * showcase folder; a build without one has no stages.
 */
export function stageReplays(showcase) {
  const embeds = join(showcase, 'embed')
  const kits = existsSync(embeds) ? readdirSync(embeds).filter((k) => existsSync(join(embeds, k, 'index.html'))).sort() : []
  const withReplay = kits.filter((k) => /"replay":"[^"]/.test(readFileSync(join(embeds, k, 'index.html'), 'utf8')))
  let replays = 0
  for (const kit of existsSync(showcase) ? readdirSync(showcase) : []) {
    if (kit === 'embed' || !statSync(join(showcase, kit)).isDirectory()) continue
    for (const slug of readdirSync(join(showcase, kit))) if (existsSync(join(showcase, kit, slug, 'replay', 'trace.json'))) replays++
  }
  return { kits, withReplay, without: kits.filter((k) => !withReplay.includes(k)), replays }
}

/** The problem with a build whose stages play fewer replays than `floor`, or null. */
export function replayProblem(found, floor) {
  if (found.withReplay.length >= floor) return null
  const none = found.without.length ? `; none on ${found.without.join(', ')}` : ''
  return `only ${found.withReplay.length} of ${found.kits.length} kits' stages play a replay, fewer than the floor of ${floor} (REPLAY_STAGE_FLOORS in packages/seo/src/site.mjs)${none}. Make the traces in kition-showcase and build again (docs/deploy.md, "Replays"), or run with --allow-few-replays to deploy without them`
}

/** The problem of a build made from samples nobody committed (its version.json says so), or null. */
export function samplesProblem(dist) {
  const file = join(dist, 'version.json')
  const { samplesUncommitted } = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : {}
  if (!samplesUncommitted) return null
  return `built from a kition-showcase checkout with ${samplesUncommitted} uncommitted files: build again from a clean checkout (docs/deploy.md, "The samples (kition.ai)")`
}

/**
 * Prepares `host`: reads content/site/edge.yaml and the host's build under `root` (the
 * repository), writes the rules and `_headers`, and returns what it found. Throws when the build is
 * missing, does not fit, the Worker's wrangler.jsonc disagrees with the rules, or (with
 * `replayFloor`) fewer kits' stages than that play a replay, or (with `deploy`) the showcase was
 * built from uncommitted samples.
 */
export function prepareHost(root, host, { replayFloor = 0, deploy = false } = {}) {
  const file = YAML.parse(readFileSync(join(root, 'content/site/edge.yaml'), 'utf8'))
  const site = file.hosts?.[host]
  if (!site) throw new Error(`content/site/edge.yaml has no host ${host}`)
  const dist = join(root, site.dist)
  if (!existsSync(join(dist, 'index.html'))) throw new Error(`${site.dist} has no build: run the site's build first`)
  // The redirects the site's build lists for addresses it has no page for (kition.ai's earlier
  // in-browser redirects), beside the build.
  const listed = join(dist, '..', '.edge', 'not-found-redirects.json')
  const notFoundRedirects = existsSync(listed) ? JSON.parse(readFileSync(listed, 'utf8')) : {}
  const rules = rulesFor(file, host, { notFoundRedirects, desktop: { version: DESKTOP_VERSION, date: DESKTOP_RELEASE_DATE } })

  const workerDir = join(root, 'deploy/cloudflare', host)
  const wrangler = readJsonc(readFileSync(join(workerDir, 'wrangler.jsonc'), 'utf8'))
  const problems = []
  const want = runWorkerFirst(rules)
  if (JSON.stringify(wrangler.assets?.run_worker_first) !== JSON.stringify(want)) problems.push(`wrangler.jsonc: assets.run_worker_first must be ${JSON.stringify(want)}`)
  if (join(workerDir, wrangler.assets?.directory ?? '') !== dist) problems.push(`wrangler.jsonc: assets.directory must be ${relative(workerDir, dist)}`)
  if (wrangler.assets?.html_handling !== 'none' || wrangler.assets?.not_found_handling !== 'none' || wrangler.assets?.binding !== 'ASSETS') problems.push('wrangler.jsonc: assets must have binding ASSETS, html_handling none and not_found_handling none')
  if (wrangler.workers_dev !== false) problems.push('wrangler.jsonc: workers_dev must be false')

  const limits = checkLimits(buildFiles(dist))
  problems.push(...limits.problems)
  const replays = stageReplays(join(dist, 'showcase'))
  const few = replayFloor ? replayProblem(replays, replayFloor) : null
  if (few) problems.push(few)
  const samples = deploy ? samplesProblem(dist) : null
  if (samples) problems.push(samples)
  if (problems.length) throw new Error(`${host}:\n  ${problems.join('\n  ')}`)

  const out = join(workerDir, '.generated', 'rules.json')
  mkdirSync(dirname(out), { recursive: true })
  writeFileSync(out, `${JSON.stringify(rules, null, 2)}\n`)
  writeFileSync(join(dist, '_headers'), headersFile(rules))
  return { host, rules, limits, replays, notFoundRedirects: Object.keys(notFoundRedirects).length }
}
