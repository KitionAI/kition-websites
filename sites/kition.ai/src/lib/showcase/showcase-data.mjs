// Everything the showcase's pages and files are made from, read from a kition-showcase checkout: its
// samples (`<kit>/<slug>/showcase.yaml` with its `build.json`, thumbnail, preview and document), the
// kits' names and taglines (its tools/kits.mjs), the replays of their builds (its `.trace/`, made by
// its tools/trace.mjs; not committed) and the trace format (its tools/trace-core.mjs). The samples
// stay in that repository; this site only reads them.
//
// The checkout is KITION_SHOWCASE_DIR, or the folder kition-showcase beside this repository.

import { execFileSync } from 'node:child_process'
import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import YAML from 'yaml'
import OG_RECORD from '@kition-websites/seo/og-images.json' with { type: 'json' }
import { KIT_INFO } from '@kition-websites/content/showcase/kit-info/index.mjs'
import { CREATE_MENU, KIT_ORDER } from '@kition-websites/content/kits/kit-groups.mjs'
import { NAMES, UNRELEASED, siteKit } from '@kition-websites/content/kits/next-release.mjs'
import { HERO_CALLS, KIT_REEL, MIME, extOf, hashName, newest, pickHero, rankReplays, urls } from './text.mjs'

export const SAMPLES_REPOSITORY = 'https://github.com/KitionAI/kition-showcase'

/** The kition-showcase checkout: KITION_SHOWCASE_DIR, else `../kition-showcase` beside `repoRoot`. */
export function checkoutDir({ env = process.env, repoRoot }) {
  const set = env.KITION_SHOWCASE_DIR?.trim()
  return path.resolve(set || path.join(repoRoot, '..', 'kition-showcase'))
}

/**
 * Fails, with what to do, unless `dir` is a kition-showcase checkout whose documents are real files
 * (a checkout without Git LFS has pointer files in place of the PSD documents).
 */
export function assertCheckout(dir) {
  const help = `kition.ai/showcase reads its samples from a checkout of ${SAMPLES_REPOSITORY}. Clone it beside this repository (../kition-showcase), with Git LFS, or set KITION_SHOWCASE_DIR to a checkout.`
  if (!fs.existsSync(dir)) throw new Error(`no kition-showcase checkout at ${dir}. ${help}`)
  for (const file of ['tools/kits.mjs', 'tools/trace-core.mjs']) {
    if (!fs.existsSync(path.join(dir, file))) throw new Error(`${dir} is not a kition-showcase checkout: it has no ${file}. ${help}`)
  }
  for (const kit of fs.readdirSync(dir)) {
    const kitDir = path.join(dir, kit)
    if (!fs.statSync(kitDir).isDirectory() || kit.startsWith('.')) continue
    for (const slug of fs.readdirSync(kitDir)) {
      const sampleDir = path.join(kitDir, slug)
      if (!fs.statSync(sampleDir).isDirectory()) continue
      for (const name of fs.readdirSync(sampleDir)) {
        if (!name.endsWith('.psd')) continue
        const head = Buffer.alloc(40)
        const fd = fs.openSync(path.join(sampleDir, name), 'r')
        fs.readSync(fd, head, 0, 40, 0)
        fs.closeSync(fd)
        if (head.toString('latin1').startsWith('version https://git-lfs')) throw new Error(`${path.join(sampleDir, name)} is a Git LFS pointer: run \`git lfs pull\` in ${dir}. ${help}`)
      }
    }
  }
}

const git = process.env.GIT || (fs.existsSync('/usr/bin/git') ? '/usr/bin/git' : 'git')

/**
 * What the samples of the checkout `dir` are: its commit, and the files there that differ from it
 * (someone may be editing the samples while the site builds). `commit` is null outside Git.
 */
export function samplesSource(dir) {
  const run = (...args) => execFileSync(git, ['-C', dir, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] })
  try {
    const uncommitted = run('status', '--porcelain', '-z', '--no-renames', '--untracked-files=all').split('\0').filter(Boolean).map((line) => line.slice(3))
    return { commit: run('rev-parse', 'HEAD').trim(), uncommitted }
  } catch {
    return { commit: null, uncommitted: [] }
  }
}

// The showcase lists the kits as Kition Desktop's create menu does: Office, Design, Media and
// Engineering, each kit in the menu's order (content/kits/kit-groups.mjs, which the docs follow too).
export const SITE_KIT_ORDER = KIT_ORDER
const byKitOrder = (a, b) => SITE_KIT_ORDER.indexOf(a) - SITE_KIT_ORDER.indexOf(b)

// Each kit's colour (kition.ai's dark-theme kit colours) and the word the home page's headline rolls
// through for it: what the kit makes.
export const LOOK = {
  note: { color: '#8b7cf0', word: 'Notes.' },
  table: { color: '#3fd1bf', word: 'Tables.' },
  board: { color: '#ffd04d', word: 'Boards.' },
  doc: { color: '#6b9bff', word: 'Docs.' },
  sheet: { color: '#4fd17b', word: 'Sheets.' },
  slide: { color: '#ff9a55', word: 'Slides.' },
  pdf: { color: '#ff7a6b', word: 'PDFs.' },
  html: { color: '#ff986b', word: 'Pages.' },
  photo: { color: '#4ccbf0', word: 'Photos.' },
  design: { color: '#f9a8d4', word: 'Posters.' },
  mockup: { color: '#02da96', word: 'Screens.' },
  film: { color: '#a3a7b8', word: 'Films.' },
  motion: { color: '#d27cf0', word: 'Titles.' },
  music: { color: '#5eead4', word: 'Songs.' },
  cad: { color: '#8eabc8', word: 'Plans.' },
  scene: { color: '#e3a46b', word: '3D scenes.' },
}
const RELATED = 4
const OG_SIZE = [1200, 630]
// A replay made from fewer beats than this has too little to watch: the site offers none.
export const MIN_REPLAY_BEATS = 3

/**
 * Why a sample's trace gives it no replay, or null when it gives one. `trace` is its trace.json
 * (null when it has none), `format` the trace format of the checkout's tools and `source` the sha256
 * of the sample's current showcase.yaml. A trace made from an earlier showcase.yaml is stale: the
 * samples' steps changed since (their command ids were renamed on 2026-12-01, for one), and its
 * frames would show other steps than the page lists.
 */
export function replayProblem(trace, { format, source }) {
  if (!trace) return 'no trace'
  if (trace.format !== format) return 'a trace of another format'
  if (trace.source !== source) return 'a trace made from an earlier showcase.yaml'
  if (!(trace.beats?.length >= MIN_REPLAY_BEATS)) return `fewer than ${MIN_REPLAY_BEATS} beats`
  return null
}

/**
 * The replays of a loaded showcase: how many samples have one, and per kit whether its stage (the
 * home page's frame and the kit's embed) plays one; a kit without says why, from its samples' reasons.
 */
export function replaySummary({ kits, samples }) {
  const without = kits.filter((k) => !k.reel.some((x) => x.replay)).map((k) => {
    const reasons = {}
    for (const s of k.own) reasons[s.replayProblem] = (reasons[s.replayProblem] ?? 0) + 1
    const why = Object.entries(reasons).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([r, n]) => `${n} ${r}`).join(', ')
    return { kit: k.id, why }
  })
  return {
    samples: samples.length,
    replays: samples.filter((s) => s.replayUrl).length,
    stages: kits.length,
    withReplay: kits.filter((k) => k.reel.some((x) => x.replay)).map((k) => k.id),
    without,
  }
}

/** replaySummary as the build prints it. */
export function replayReport(summary) {
  const head = `replays: ${summary.replays} of ${summary.samples} samples; ${summary.withReplay.length} of ${summary.stages} kits' stages play one`
  if (!summary.without.length) return head
  return `${head}; none on ${summary.without.map((w) => `${w.kit} (${w.why})`).join('; ')}. Make the traces in kition-showcase first (docs/deploy.md, "Replays")`
}

/**
 * The checkout's kits (its tools/kits.mjs) that the site lists, each `{ id, folder, title, tagline }`
 * in the site's order. The samples of Mockup are in `design/` until the checkout has a `mockup`
 * (content/kits/next-release.mjs); the folder is only where they are read from.
 */
export function checkoutKits(kits) {
  const renamed = 'mockup' in kits
  return Object.entries(kits)
    .map(([folder, kit]) => {
      const id = renamed && folder === 'design' ? folder : siteKit(folder)
      return { id, folder, title: String(id === folder ? kit.title : NAMES[id]), tagline: String(kit.tagline) }
    })
    .filter((k) => k.id)
    .sort((a, b) => byKitOrder(a.id, b.id))
}

/** Every `<kit>/<slug>/showcase.yaml` of the checkout, with its build (`build.json`) when it has one. */
export function loadSamples(dir, kitIds) {
  const samples = []
  for (const kit of kitIds) {
    const kitDir = path.join(dir, kit)
    if (!fs.existsSync(kitDir)) continue
    for (const slug of fs.readdirSync(kitDir).sort()) {
      const file = path.join(kitDir, slug, 'showcase.yaml')
      if (!fs.existsSync(file)) continue
      const source = fs.readFileSync(file, 'utf8')
      // A sample that does not parse is left out, as the samples' own tools leave it out.
      let sample
      try {
        sample = YAML.parse(source)
      } catch (error) {
        console.error(`✗ ${kit}/${slug}: showcase.yaml: ${String(error?.message ?? error).split('\n')[0]}`)
        continue
      }
      const buildFile = path.join(kitDir, slug, 'build.json')
      const build = fs.existsSync(buildFile) ? JSON.parse(fs.readFileSync(buildFile, 'utf8')) : null
      samples.push({ ...sample, kit, slug, dir: path.dirname(file), source, build })
    }
  }
  return samples
}

/**
 * A replay's folder (trace.json and frames/) as one sha256: every file's path and bytes, in order.
 * A trace made again changes its frames or its trace.json, so the hash names this replay's content:
 * it is the replay's folder under /showcase/assets/replay/, served immutable.
 */
export function replayHash(dir) {
  const hash = crypto.createHash('sha256')
  const walk = (rel) => {
    for (const name of fs.readdirSync(path.join(dir, rel)).sort()) {
      const file = path.join(rel, name)
      if (fs.statSync(path.join(dir, file)).isDirectory()) walk(file)
      else hash.update(`${file.split(path.sep).join('/')}\0`).update(fs.readFileSync(path.join(dir, file))).update('\0')
    }
  }
  walk('')
  return hash.digest('hex').slice(0, 10)
}

/**
 * How a stage's picture is made from a sample's thumb.png: WebP at this quality, about a sixth of the
 * PNG's bytes at the same size (the replays' frames are WebP at the same quality). Part of the
 * picture's hashed name, so a change here names new files.
 */
export const POSTER_WEBP = { quality: 80, effort: 6 }
/** The stage picture's hashed name for a thumbnail's bytes: `poster.<hash>.webp`. */
export const posterName = (png) => hashName('poster.webp', Buffer.concat([Buffer.from(`webp ${JSON.stringify(POSTER_WEBP)}\n`), png]))

/** Width and height from a PNG's IHDR chunk. */
export function pngSize(file) {
  const fd = fs.openSync(file, 'r')
  try {
    const head = Buffer.alloc(24)
    fs.readSync(fd, head, 0, 24, 0)
    if (head.readUInt32BE(12) !== 0x49484452) throw new Error(`${file}: not a PNG`)
    return [head.readUInt32BE(16), head.readUInt32BE(20)]
  } finally {
    fs.closeSync(fd)
  }
}

// The `steps:` section exactly as showcase.yaml has it (comments and compact flow style kept);
// written out again when the file has it some other way.
function stepsSource(sample) {
  const lines = sample.source.split('\n')
  const start = lines.findIndex((line) => /^steps:\s*(#.*)?$/.test(line))
  if (start >= 0) {
    let end = start + 1
    while (end < lines.length && (lines[end].trim() === '' || /^[\s#-]/.test(lines[end]))) end++
    return lines.slice(start, end).join('\n').trimEnd()
  }
  return YAML.stringify({ steps: sample.steps }, { lineWidth: 0 }).trimEnd()
}

// A recipe with a scene's meshes in it, vertex by vertex, would make a page of megabytes: past
// LISTED_BYTES a sample page lists the whole steps that fit, in order, then a line saying how many
// more are in showcase.yaml (its download serves them all). kition-showcase's gallery does the same.
export const LISTED_BYTES = 200_000
// In such a recipe's listing, a line longer than this (mesh data) is shown uncoloured.
export const PLAIN_LINE = 1000

/**
 * The steps a sample page lists: `text` (the `steps:` section) when it is at most LISTED_BYTES,
 * else its first whole steps within LISTED_BYTES and `# ... and N more steps in showcase.yaml`.
 * `items`: each step's lines in `text` ({ last }, from kition-showcase's stepLines); `total`: the
 * number of steps.
 */
export function listedSteps(text, items, total) {
  if (Buffer.byteLength(text) <= LISTED_BYTES || !items.length) return text
  const lines = text.split('\n')
  let size = 0
  let end = 0 // lines kept
  let listed = 0
  for (const item of items) {
    let add = 0
    for (let i = end; i <= item.last; i++) add += Buffer.byteLength(lines[i]) + 1
    if (size + add > LISTED_BYTES) break
    size += add
    end = item.last + 1
    listed++
  }
  const indent = lines[items[0].first].match(/^\s*/)[0]
  return [...lines.slice(0, Math.max(end, 1)), `${indent}# ... and ${(total - listed).toLocaleString('en-US')} more steps in showcase.yaml`].join('\n')
}

// The checks a build makes: every expected value, the kit's diagnostics, and reopening the saved
// document with its thumbnail compared (the sample page lists the same).
const checkCount = (sample) => (sample.expected ?? []).reduce((n, e) => n + Object.keys(e.values ?? {}).length, 0) + 2

// A step's parameters as a short hint, e.g. `(heading, body)`.
function hint(step) {
  const keys = Object.keys(step.params ?? {})
  if (!keys.length) return ''
  const text = keys.join(', ')
  return text.length > 26 ? `${text.slice(0, 25)}…` : text
}

/**
 * The showcase's share images, under the content-hashed names they always had in `assets/`
 * (/showcase/assets/og.<hash>.jpg). Its pages have kition.ai's icons. `siteDir` is sites/kition.ai.
 */
export function siteAssets(siteDir, u) {
  const src = path.join(siteDir, 'src', 'assets', 'showcase')
  const files = []
  const asset = (name, content) => {
    const hashed = hashName(name, content)
    files.push({ path: `assets/${hashed}`, content })
    return u.asset(`assets/${hashed}`)
  }
  const og = (file, alt) => ({ url: u.abs(asset(path.basename(file), fs.readFileSync(file))), width: OG_SIZE[0], height: OG_SIZE[1], alt })
  // The home page's card is made by tools/og-images.mjs (its alt text recorded with it); each kit's is a JPEG of its own.
  const homeOg = og(path.join(src, 'og', 'og.jpg'), OG_RECORD['sites/kition.ai/src/assets/showcase/og/og.jpg'].alt)
  const kitOg = {}
  for (const name of fs.readdirSync(path.join(src, 'og')).sort()) {
    const id = name.replace(/\.jpg$/, '')
    if (id !== 'og') kitOg[id] = (title) => og(path.join(src, 'og', name), `${title} samples in the Kition Showcase`)
  }
  return { homeOg, kitOg, files }
}

/**
 * The whole showcase: its kits in the site's order, its samples as the pages show them, the totals,
 * the hero's data and the assets. `dir`: the checkout; `siteDir`: sites/kition.ai.
 */
export async function loadShowcase({ dir, siteDir, base = '/showcase', origin = 'https://kition.ai' }) {
  assertCheckout(dir)
  const { KITS } = await import(/* @vite-ignore */ pathToFileURL(path.join(dir, 'tools', 'kits.mjs')).href)
  const { TRACE_FORMAT, stepLines } = await import(/* @vite-ignore */ pathToFileURL(path.join(dir, 'tools', 'trace-core.mjs')).href)
  const u = urls({ base, origin })
  const traces = path.join(dir, '.trace')

  // The sample's trace in .trace/ when it was made from the current showcase.yaml and has enough to
  // watch, else why not (replayProblem).
  const replayOf = (sample) => {
    const file = path.join(traces, sample.folder, sample.slug, 'trace.json')
    if (!fs.existsSync(file)) return { trace: null, problem: 'no trace' }
    let trace
    try {
      trace = JSON.parse(fs.readFileSync(file, 'utf8'))
    } catch {
      return { trace: null, problem: 'a trace that does not parse' }
    }
    const source = crypto.createHash('sha256').update(sample.source).digest('hex')
    const problem = replayProblem(trace, { format: TRACE_FORMAT, source })
    return { trace: problem ? null : trace, problem }
  }

  // Everything a page needs about one sample.
  const view = (sample, kit) => {
    const ext = extOf(sample.build.document.name)
    const { trace: replay, problem } = replayOf(sample)
    const replayDir = replay ? path.join(traces, sample.folder, sample.slug) : null
    const source = stepsSource(sample)
    const steps = listedSteps(source, stepLines(source), sample.steps.length)
    return {
      id: `${sample.kit}/${sample.slug}`,
      kit: sample.kit,
      slug: sample.slug,
      title: sample.title,
      summary: sample.summary,
      description: sample.description ?? '',
      category: sample.category,
      tags: sample.tags,
      features: sample.features,
      featured: Boolean(sample.featured),
      since: sample.since ?? null,
      stats: sample.build.stats,
      ext,
      format: MIME[ext] ?? null,
      documentName: sample.build.document.name,
      documentBytes: sample.build.document.bytes,
      documentUrl: u.file(sample, sample.build.document.name),
      yamlUrl: u.file(sample, 'showcase.yaml'),
      yamlBytes: Buffer.byteLength(sample.source),
      path: u.sample(sample),
      thumbUrl: u.file(sample, 'thumb.png'),
      thumbSize: pngSize(path.join(sample.dir, 'thumb.png')),
      previewUrl: sample.preview ? u.file(sample, 'preview.webp') : null,
      // The replay the pages play, under its content's hash (immutable), and the folder beside the
      // sample's page that has always had it (its public address, revalidated).
      replayUrl: replay ? `${u.asset(`assets/replay/${replayHash(replayDir)}`)}/` : null,
      replayPath: replay ? `${u.file(sample, 'replay')}/` : null,
      replayDir,
      replayTrace: replay,
      replayBeats: replay ? replay.beats.length : 0,
      replayProblem: problem,
      alt: `${sample.title} — ${kit.title} sample rendered by Kition`,
      built: { repo: sample.build.kit.repo, commands: sample.build.commands, ms: sample.build.built_ms },
      prelude: sample.prelude ?? null,
      // The steps the page lists (at most LISTED_BYTES of them) and their line ranges, for the
      // replay to follow (only a sample with a replay needs them).
      steps,
      stepsCut: steps !== source,
      stepLines: replay ? stepLines(steps).map((l) => [l.above, l.last]) : null,
      expected: sample.expected ?? [],
      diagnostics: sample.diagnostics ?? [],
      commands: sample.build.commands,
      raw: sample,
    }
  }

  // What a stage needs about one sample: its picture (the thumbnail as WebP under a hashed name,
  // `posters`), its replay, and its first commands for the commands strip (shown until the replay
  // plays, or instead of it).
  const posters = new Map()
  const posterOf = (s) => {
    const png = path.join(s.raw.dir, 'thumb.png')
    const name = posterName(fs.readFileSync(png))
    posters.set(name, { path: `assets/${name}`, png })
    return u.asset(`assets/${name}`)
  }
  const stageEntry = (s) => ({
    title: s.title, path: s.path, poster: posterOf(s), thumbSize: s.thumbSize, alt: s.alt,
    document: s.documentName, commands: s.commands, ms: s.built.ms, replay: s.replayUrl,
    calls: s.raw.steps.slice(0, HERO_CALLS).map((step) => [step.command, hint(step)]),
  })
  // Per kit, one sample for the home page's stage: the best one with a replay, else the featured
  // sample with the most commands, or the kit's busiest sample when none is featured.
  const heroOf = (own) =>
    stageEntry(rankReplays(own, 1)[0] ?? pickHero(own.map((s) => ({ s, featured: s.featured, steps: s.raw.steps.length, commands: s.commands, slug: s.slug }))).s)
  // A kit page's stage (and its embed): up to KIT_REEL samples with a replay, best first; without
  // any, the kit's hero alone (shown still).
  const reelOf = (own, hero) => {
    const list = rankReplays(own, KIT_REEL)
    return list.length ? list.map(stageEntry) : [hero]
  }

  const sources = checkoutKits(KITS)
  const siteId = Object.fromEntries(sources.map((k) => [k.folder, k.id]))
  const loaded = loadSamples(dir, sources.map((k) => k.folder))
    .filter((sample) => sample.build)
    .map((sample) => ({ ...sample, folder: sample.kit, kit: siteId[sample.kit] }))
  const assets = siteAssets(siteDir, u)
  const look = (id, title) => ({ color: LOOK[id]?.color ?? '#8b7cf0', word: LOOK[id]?.word ?? `${title}.`, infoPath: u.kitInfo(id) })
  const kitList = sources
    .filter((kit) => loaded.some((sample) => sample.kit === kit.id))
    .map(({ id, title, tagline }, index) => ({ id, index, title, tagline, ...look(id, title), path: u.kit(id) }))
  // The kits no release has yet and no sample is built with: an Info page and a card in the kit row
  // that says so, and no samples page, stage or embed.
  const upcoming = UNRELEASED.filter((id) => !kitList.some((k) => k.id === id)).map((id) => ({
    id, title: NAMES[id], ...look(id, NAMES[id]), path: u.kitInfo(id), soon: true, count: 0, og: assets.homeOg,
  }))
  const missing = [...kitList, ...upcoming].filter((k) => !KIT_INFO[k.id]).map((k) => k.id)
  if (missing.length) throw new Error(`no Info page for ${missing.join(', ')}: add content/showcase/kit-info/<kit>.mjs`)
  const listed = Object.fromEntries(kitList.map((k) => [k.id, k]))
  const samples = loaded.sort((a, b) => byKitOrder(a.kit, b.kit) || a.slug.localeCompare(b.slug)).map((sample) => view(sample, listed[sample.kit]))
  const kits = kitList.map((kit) => {
    const own = samples.filter((s) => s.kit === kit.id)
    const hero = heroOf(own)
    return {
      ...kit,
      soon: false,
      own,
      count: own.length,
      ext: [...new Set(own.map((s) => s.ext))].join('/'),
      hero,
      since: newest(own.map((s) => s.since)),
      reel: reelOf(own, hero),
      og: assets.kitOg[kit.id] ? assets.kitOg[kit.id](kit.title) : assets.homeOg,
    }
  })
  const kitById = Object.fromEntries(kits.map((k) => [k.id, k]))
  // Every kit with an Info page, and the create menu's groups with them, for the kit row.
  const listedKits = [...kits, ...upcoming].sort((a, b) => byKitOrder(a.id, b.id))
  const groups = CREATE_MENU.map((g) => ({ id: g.id, label: g.label, kits: listedKits.filter((k) => g.kits.includes(k.id)) })).filter((g) => g.kits.length)
  const totals = {
    samples: samples.length,
    kits: kits.length,
    commands: samples.reduce((n, s) => n + s.commands, 0),
    checks: loaded.reduce((n, sample) => n + checkCount(sample), 0),
    animated: samples.filter((s) => s.previewUrl).length,
    replays: samples.filter((s) => s.replayUrl).length,
  }
  const heroData = { prefix: u.prefix, kits: kits.map((k) => ({ id: k.id, title: k.title, color: k.color, word: k.word, count: k.count, hero: k.hero })) }
  const colors = kits.map((k) => k.color).join(',')

  // Up to RELATED samples for a sample page: the same category first, then the kit's samples
  // sharing the most tags.
  const relatedOf = (s) => {
    const others = kitById[s.kit].own.filter((x) => x.id !== s.id)
    const shared = (x) => x.tags.filter((t) => s.tags.includes(t)).length
    return [...others].sort((a, b) => (b.category === s.category) - (a.category === s.category) || shared(b) - shared(a) || a.slug.localeCompare(b.slug)).slice(0, RELATED)
  }

  return { dir, traces, u, kits, upcoming, listedKits, groups, kitById, samples, totals, heroData, colors, assets, posters: [...posters.values()], kitInfo: KIT_INFO, relatedOf }
}
