// deploy/cloudflare/prepare.mjs's parts: the Workers' wrangler.jsonc agree with content/site/edge.yaml,
// _headers says what the rules say, and the limits catch a build that does not fit.
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import YAML from 'yaml'
import { describe, expect, it } from 'vitest'
import { LIMITS, checkLimits, headersFile, readJsonc, replayProblem, runWorkerFirst, samplesProblem, stageReplays } from './prepare.mjs'
import { rulesFor } from './rules.ts'

const ROOT = fileURLToPath(new URL('../../..', import.meta.url))
const file = YAML.parse(readFileSync(`${ROOT}content/site/edge.yaml`, 'utf8'))
const HOSTS = ['kition.ai', 'one.kition.ai', 'developer.kition.ai']

describe("each host's wrangler.jsonc", () => {
  for (const host of HOSTS) {
    it(`${host}: its route, its build, no workers.dev, the Worker first but for the direct files`, () => {
      const rules = rulesFor(file, host)
      const config = readJsonc(readFileSync(`${ROOT}deploy/cloudflare/${host}/wrangler.jsonc`, 'utf8'))
      expect(config.routes).toEqual([{ pattern: `${host}/*`, zone_name: 'kition.ai' }])
      expect(config.workers_dev).toBe(false)
      expect(config.preview_urls).toBe(false)
      expect(config.main).toBe('worker.ts')
      expect(config.assets).toEqual({ directory: `../../../${rules.dist}`, binding: 'ASSETS', html_handling: 'none', not_found_handling: 'none', run_worker_first: runWorkerFirst(rules) })
      // No secret and no variable in the file: they are set on the Worker.
      expect(config.vars).toBeUndefined()
    })
  }
})

describe('the samples a build was made from', () => {
  it('stop a deploy when some were not committed', () => {
    const dist = mkdtempSync(join(tmpdir(), 'samples-'))
    try {
      expect(samplesProblem(dist)).toBeNull()
      writeFileSync(join(dist, 'version.json'), JSON.stringify({ site: 'ai', samples: 'abc' }))
      expect(samplesProblem(dist)).toBeNull()
      writeFileSync(join(dist, 'version.json'), JSON.stringify({ site: 'ai', samples: 'abc', samplesUncommitted: 2 }))
      expect(samplesProblem(dist)).toMatch(/2 uncommitted files: build again from a clean checkout/)
    } finally {
      rmSync(dist, { recursive: true, force: true })
    }
  })
})

describe('_headers', () => {
  it("gives the direct files their headers and the baseline", () => {
    expect(headersFile(rulesFor(file, 'one.kition.ai'))).toContain('/assets/*\n  Cache-Control: public, max-age=31536000, immutable\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n')
  })
  it("keeps kition.ai's showcase assets and fonts immutable, and leaves its sample files to the Worker", () => {
    const rules = rulesFor(file, 'kition.ai')
    const text = headersFile(rules)
    for (const pattern of ['/site/assets/*', '/showcase/assets/*', '/showcase/fonts/*']) {
      expect(text).toContain(`${pattern}\n  Cache-Control: public, max-age=31536000, immutable\n`)
    }
    // The samples (revalidated by the Worker) get no rule here and stay in run_worker_first.
    expect(text.split('\n').filter((line) => line.startsWith('/'))).toEqual(['/site/assets/*', '/showcase/assets/*', '/showcase/fonts/*'])
    expect(text).not.toContain('max-age=86400')
    // kition.ai's own build files (/site/assets/*) are left to Cloudflare; /assets/* stays with the
    // Worker while kition.ai's interim originWhenMissing names it (it passes the console's files to
    // the origin); the other hosts leave /assets/* to Cloudflare.
    expect(runWorkerFirst(rules)).toEqual(['/*', '!/site/assets/*', '!/showcase/assets/*', '!/showcase/fonts/*'])
    expect(runWorkerFirst(rulesFor(file, 'one.kition.ai'))).toEqual(['/*', '!/assets/*'])
    expect(runWorkerFirst(rulesFor(file, 'developer.kition.ai'))).toEqual(['/*', '!/assets/*'])
    expect(runWorkerFirst({ ...rules, direct: { '/assets/*': {}, ...rules.direct }, originWhenMissing: [] })).toEqual(['/*', '!/assets/*', '!/site/assets/*', '!/showcase/assets/*', '!/showcase/fonts/*'])
  })
  it('never excludes from run_worker_first a pattern originWhenMissing names (Cloudflare would answer its missing files alone)', () => {
    for (const host of ['kition.ai', 'one.kition.ai', 'developer.kition.ai']) {
      const rules = rulesFor(file, host)
      for (const pattern of rules.originWhenMissing) expect(runWorkerFirst(rules), `${host} ${pattern}`).not.toContain(`!${pattern}`)
    }
  })
})

describe('the limits', () => {
  it('fail a file over 25 MiB and a build over 100,000 files, and say when it is over the Free plan', () => {
    const ok = checkLimits([{ path: '/a', bytes: 10 }, { path: '/b', bytes: LIMITS.fileBytes }])
    expect([ok.problems, ok.largest.path, ok.fitsFree]).toEqual([[], '/b', true])
    expect(checkLimits([{ path: '/big.psd', bytes: LIMITS.fileBytes + 1 }]).problems).toEqual(['/big.psd is 25.0 MiB, over the 25 MiB a file may have'])
    const many = Array.from({ length: LIMITS.freeFiles + 1 }, (_, i) => ({ path: `/${i}`, bytes: 1 }))
    expect(checkLimits(many).fitsFree).toBe(false)
  })
})

describe('readJsonc', () => {
  it('reads comments and trailing commas away, and keeps // inside strings', () => {
    expect(readJsonc('{\n  // a comment\n  "a": "https://x/y", /* b */ "c": [1,],\n}')).toEqual({ a: 'https://x/y', c: [1] })
  })
})

describe("the replays of kition.ai's build", () => {
  const build = (files) => {
    const dir = mkdtempSync(join(tmpdir(), 'prepare-replays-'))
    for (const [name, text] of Object.entries(files)) {
      mkdirSync(dirname(join(dir, name)), { recursive: true })
      writeFileSync(join(dir, name), text)
    }
    return dir
  }

  it("find each kit's stage with a replay from its embed, and count the samples' replays", () => {
    const dir = build({
      'embed/motion/index.html': '<script>{"reel":[{"title":"A","replay":"/showcase/motion/a/replay/"}]}</script>',
      'embed/photo/index.html': '<script>{"reel":[{"title":"B","replay":null}]}</script>',
      'motion/a/replay/trace.json': '{}',
      'motion/b/thumb.png': '',
      'photo/b/thumb.png': '',
    })
    try {
      expect(stageReplays(dir)).toEqual({ kits: ['motion', 'photo'], withReplay: ['motion'], without: ['photo'], replays: 1 })
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })

  it('find no stage in a build without a showcase', () => {
    expect(stageReplays(join(tmpdir(), 'no-such-build-of-kition-ai'))).toEqual({ kits: [], withReplay: [], without: [], replays: 0 })
  })

  it('fail a build below the floor, naming the kits without one and the way out', () => {
    const found = { kits: ['motion', 'photo', 'pdf'], withReplay: ['motion'], without: ['photo', 'pdf'], replays: 1 }
    expect(replayProblem(found, 1)).toBeNull()
    const problem = replayProblem(found, 2)
    expect(problem).toMatch(/^only 1 of 3 kits' stages play a replay, fewer than the floor of 2 \(REPLAY_STAGE_FLOORS/)
    expect(problem).toContain('none on photo, pdf')
    expect(problem).toContain('--allow-few-replays')
  })
})
