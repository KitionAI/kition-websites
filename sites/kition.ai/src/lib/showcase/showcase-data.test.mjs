import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import { assertCheckout, checkoutDir, listedSteps, LISTED_BYTES, loadSamples, MIN_REPLAY_BEATS, POSTER_WEBP, posterName, replayHash, replayProblem, replayReport, replaySummary, SITE_KIT_ORDER, samplesSource } from './showcase-data.mjs'
import { CREATE_MENU } from '@kition-websites/content/kits/kit-groups.mjs'

const temps = []
const temp = () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'showcase-data-'))
  temps.push(dir)
  return dir
}
const write = (file, text) => {
  fs.mkdirSync(path.dirname(file), { recursive: true })
  fs.writeFileSync(file, text)
}
afterEach(() => {
  for (const dir of temps.splice(0)) fs.rmSync(dir, { recursive: true, force: true })
})

describe('the kition-showcase checkout', () => {
  it('is KITION_SHOWCASE_DIR, else the folder kition-showcase beside this repository', () => {
    expect(checkoutDir({ env: {}, repoRoot: '/work/kition-websites' })).toBe('/work/kition-showcase')
    expect(checkoutDir({ env: { KITION_SHOWCASE_DIR: '  ' }, repoRoot: '/work/kition-websites' })).toBe('/work/kition-showcase')
    expect(checkoutDir({ env: { KITION_SHOWCASE_DIR: '/data/samples' }, repoRoot: '/work/kition-websites' })).toBe('/data/samples')
  })

  it('stops the build, saying what to do, when there is none or it is something else', () => {
    const dir = temp()
    expect(() => assertCheckout(path.join(dir, 'missing'))).toThrow(/no kition-showcase checkout at .*Clone it beside this repository .*KITION_SHOWCASE_DIR/)
    expect(() => assertCheckout(dir)).toThrow(/is not a kition-showcase checkout: it has no tools\/kits\.mjs/)
  })

  it('stops the build when a document is a Git LFS pointer', () => {
    const dir = temp()
    write(path.join(dir, 'tools/kits.mjs'), 'export const KITS = {}\n')
    write(path.join(dir, 'tools/trace-core.mjs'), 'export const TRACE_FORMAT = 1\n')
    write(path.join(dir, 'photo/poster/poster.psd'), '8BPS real bytes')
    expect(() => assertCheckout(dir)).not.toThrow()
    write(path.join(dir, 'photo/poster/poster.psd'), 'version https://git-lfs.github.com/spec/v1\noid sha256:abc\nsize 1\n')
    expect(() => assertCheckout(dir)).toThrow(/is a Git LFS pointer: run `git lfs pull`/)
  })

  it('is known by its commit and the files that differ from it', () => {
    const dir = temp()
    expect(samplesSource(dir)).toEqual({ commit: null, uncommitted: [] })
    const git = (...args) => execFileSync(process.env.GIT || (fs.existsSync('/usr/bin/git') ? '/usr/bin/git' : 'git'), ['-C', dir, '-c', 'user.name=t', '-c', 'user.email=t@example.com', ...args], { encoding: 'utf8' }).trim()
    git('init', '-q')
    write(path.join(dir, 'doc/a/showcase.yaml'), 'title: A\n')
    git('add', 'doc')
    git('commit', '-q', '-m', 'a')
    const commit = git('rev-parse', 'HEAD')
    expect(samplesSource(dir)).toEqual({ commit, uncommitted: [] })
    write(path.join(dir, 'doc/a/showcase.yaml'), 'title: B\n')
    write(path.join(dir, 'doc/b/showcase.yaml'), 'title: C\n')
    expect(samplesSource(dir)).toEqual({ commit, uncommitted: ['doc/a/showcase.yaml', 'doc/b/showcase.yaml'] })
  })

  it('reads every sample with its build, and leaves out one that does not parse', () => {
    const dir = temp()
    write(path.join(dir, 'doc/b/showcase.yaml'), 'title: B\nsteps: []\n')
    write(path.join(dir, 'doc/b/build.json'), '{"commands": 3}')
    write(path.join(dir, 'doc/a/showcase.yaml'), 'title: A\nsteps: []\n')
    write(path.join(dir, 'doc/broken/showcase.yaml'), 'title: [\n')
    const samples = loadSamples(dir, ['doc', 'sheet'])
    expect(samples.map((s) => [s.kit, s.slug, s.title, s.build?.commands ?? null])).toEqual([['doc', 'a', 'A', null], ['doc', 'b', 'B', 3]])
    expect(samples[0].source).toBe('title: A\nsteps: []\n')
  })

  it('lists the kits in the order of Kition Desktop\'s create menu, group by group', () => {
    expect(SITE_KIT_ORDER).toEqual(['note', 'table', 'board', 'doc', 'sheet', 'slide', 'pdf', 'html', 'photo', 'vector', 'layout', 'design', 'film', 'motion', 'cad', 'scene'])
    expect(SITE_KIT_ORDER).toEqual(CREATE_MENU.flatMap((g) => g.kits))
    expect(CREATE_MENU.map((g) => g.label)).toEqual(['Office', 'Design', 'Media', 'Engineering'])
  })
})

describe("a sample page's steps", () => {
  // One line per step, under a comment, as kition-showcase's stepLines reads them.
  const recipe = (count, width) => {
    const lines = ['steps:', '  # Studio']
    for (let i = 0; i < count; i++) lines.push(`  - { command: mesh.add, params: { name: m${i}, data: "${'x'.repeat(width)}" } }`)
    return { text: lines.join('\n'), items: lines.slice(2).map((_, i) => ({ first: i + 2, last: i + 2, above: i ? i + 2 : 1 })) }
  }

  it('lists every step of a recipe within LISTED_BYTES, as showcase.yaml has it', () => {
    const { text, items } = recipe(40, 100)
    expect(LISTED_BYTES).toBe(200_000)
    expect(listedSteps(text, items, 40)).toBe(text)
  })

  it('lists the first whole steps of a longer one, then how many more showcase.yaml has', () => {
    const { text, items } = recipe(1944, 1000)
    expect(Buffer.byteLength(text)).toBeGreaterThan(LISTED_BYTES * 9)
    const listed = listedSteps(text, items, 1944)
    expect(Buffer.byteLength(listed)).toBeLessThanOrEqual(LISTED_BYTES + 100)
    const lines = listed.split('\n')
    const steps = lines.filter((l) => l.startsWith('  - '))
    expect(lines.slice(0, -1)).toEqual(text.split('\n').slice(0, lines.length - 1))
    expect(steps.length).toBeGreaterThan(150)
    expect(lines.at(-1)).toBe(`  # ... and ${(1944 - steps.length).toLocaleString('en-US')} more steps in showcase.yaml`)
    // Whole steps only: one more would pass the limit.
    expect(Buffer.byteLength(lines.slice(0, -1).join('\n'))).toBeLessThanOrEqual(LISTED_BYTES)
    expect(Buffer.byteLength(text.split('\n').slice(0, lines.length).join('\n'))).toBeGreaterThan(LISTED_BYTES)
  })
})

describe('the replays', () => {
  const beats = Array.from({ length: MIN_REPLAY_BEATS }, (_, i) => ({ at: i + 1 }))
  const ok = { format: 2, source: 'abc', beats }

  it('take a trace only when it was made from the current showcase.yaml, in this format, with enough beats', () => {
    expect(replayProblem(ok, { format: 2, source: 'abc' })).toBeNull()
    expect(replayProblem(null, { format: 2, source: 'abc' })).toBe('no trace')
    expect(replayProblem(ok, { format: 2, source: 'def' })).toBe('a trace made from an earlier showcase.yaml')
    expect(replayProblem(ok, { format: 3, source: 'abc' })).toBe('a trace of another format')
    expect(replayProblem({ ...ok, beats: beats.slice(1) }, { format: 2, source: 'abc' })).toBe(`fewer than ${MIN_REPLAY_BEATS} beats`)
  })

  it("count the samples with one, and name each kit whose stage has none with its samples' reasons", () => {
    const sample = (kit, replayUrl, replayProblem) => ({ kit, replayUrl, replayProblem })
    const own = {
      motion: [sample('motion', '/showcase/motion/a/replay/', null), sample('motion', null, 'no trace')],
      photo: [sample('photo', null, 'a trace made from an earlier showcase.yaml'), sample('photo', null, 'a trace made from an earlier showcase.yaml'), sample('photo', null, 'no trace')],
    }
    const kits = [
      { id: 'motion', own: own.motion, reel: [{ replay: '/showcase/motion/a/replay/' }] },
      { id: 'photo', own: own.photo, reel: [{ replay: null }] },
    ]
    const summary = replaySummary({ kits, samples: [...own.motion, ...own.photo] })
    expect(summary).toEqual({
      samples: 5, replays: 1, stages: 2, withReplay: ['motion'],
      without: [{ kit: 'photo', why: '2 a trace made from an earlier showcase.yaml, 1 no trace' }],
    })
    expect(replayReport(summary)).toBe("replays: 1 of 5 samples; 1 of 2 kits' stages play one; none on photo (2 a trace made from an earlier showcase.yaml, 1 no trace). Make the traces in kition-showcase first (docs/deploy.md, \"Replays\")")
    expect(replayReport({ ...summary, withReplay: ['motion', 'photo'], without: [] })).toBe("replays: 1 of 5 samples; 2 of 2 kits' stages play one")
  })
})

describe('the files a stage plays, under content-hashed names', () => {
  it("names a replay by its whole folder: any frame or the trace made again gives a new name", () => {
    const dir = temp()
    write(path.join(dir, 'trace.json'), '{"beats":[]}')
    write(path.join(dir, 'frames/00.webp'), 'a')
    write(path.join(dir, 'frames/01.webp'), 'b')
    const first = replayHash(dir)
    expect(first).toMatch(/^[0-9a-f]{10}$/)
    expect(replayHash(dir)).toBe(first)
    write(path.join(dir, 'frames/01.webp'), 'c')
    const frame = replayHash(dir)
    expect(frame).not.toBe(first)
    write(path.join(dir, 'trace.json'), '{"beats":[1]}')
    expect(replayHash(dir)).not.toBe(frame)
    // A file moved to another name is another replay too.
    fs.renameSync(path.join(dir, 'frames/01.webp'), path.join(dir, 'frames/02.webp'))
    expect(replayHash(dir)).not.toBe(frame)
  })

  it("names a stage picture by its thumbnail's bytes and the WebP settings", () => {
    const png = Buffer.from('png bytes')
    expect(posterName(png)).toMatch(/^poster\.[0-9a-f]{10}\.webp$/)
    expect(posterName(png)).toBe(posterName(Buffer.from('png bytes')))
    expect(posterName(Buffer.from('other png'))).not.toBe(posterName(png))
    expect(POSTER_WEBP).toEqual({ quality: 80, effort: 6 })
  })
})
