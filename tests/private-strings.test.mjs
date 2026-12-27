// Nothing private reaches this public repository or the sites it builds: no claim carries its
// evidence, and no file of the repository names a private repository, a path inside one, a decision
// record, an internal host name or a secret. The patterns and the scan are
// packages/checks/src/private-strings.mjs; the sites' builds are scanned by
// packages/checks/src/check-private.mjs (pnpm check:private, after the builds), whose scan of a
// build is tested here on a planted build. The private repository's name below is one made up for
// these tests; the strings are built from parts so that this file does not match itself.
import { execFileSync, spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { afterAll, describe, expect, it } from 'vitest'
import { CLAIMS } from '@kition-websites/content/claims/claims.ts'
import { SNIFF_BYTES, forbiddenIn, isBinaryStart, scanFiles, scanHere } from '../packages/checks/src/private-strings.mjs'
import { checkBuilds } from '../packages/checks/src/check-private.mjs'

const ROOT = resolve(fileURLToPath(import.meta.url), '../..')
const GIT = existsSync('/usr/bin/git') ? '/usr/bin/git' : 'git'
const join2 = (...parts) => parts.join('')

const SKIP_DIRS = new Set(['.git', 'node_modules', 'dist', '.astro'])

/** The files of the repository: tracked and untracked but not ignored, else a walk of the tree. */
export function repositoryFiles(root = ROOT) {
  try {
    const out = execFileSync(GIT, ['-C', root, 'ls-files', '-z', '--cached', '--others', '--exclude-standard'], { stdio: ['ignore', 'pipe', 'ignore'] })
    return out.toString().split('\0').filter(Boolean).filter((f) => existsSync(join(root, f)))
  } catch {
    const files = []
    const walk = (dir) => {
      for (const name of readdirSync(dir)) {
        if (SKIP_DIRS.has(name)) continue
        const p = join(dir, name)
        if (statSync(p).isDirectory()) walk(p)
        else files.push(relative(root, p))
      }
    }
    walk(root)
    return files
  }
}

const planted = join2('see ', 'kition', '-forbidden/plans/x.md')

/** A build with a private string planted where a scan could miss it, and a clean one. */
function plantedRepository() {
  const root = mkdtempSync(join(tmpdir(), 'kw-private-'))
  const dist = join(root, 'sites', 'example.site', 'dist')
  mkdirSync(join(dist, 'docs', 'deep'), { recursive: true })
  writeFileSync(join(dist, 'index.html'), '<p>clean</p>')
  // In a page far below the top of the build, past the bytes that decide text from binary.
  writeFileSync(join(dist, 'docs', 'deep', 'page.md'), `${'x'.repeat(SNIFF_BYTES * 3)}\n${planted}\n`)
  // In a file whose extension no list of text formats would name.
  writeFileSync(join(dist, 'sample.kmotion'), `{"note":"${join2('owner', ' decision')} 12"}`)
  // In a binary file (a NUL byte at its start): not text, so not read.
  writeFileSync(join(dist, 'picture.png'), Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0, 0, 0, 0]), Buffer.from(planted)]))
  mkdirSync(join(root, 'sites', 'clean.site', 'dist'), { recursive: true })
  writeFileSync(join(root, 'sites', 'clean.site', 'dist', 'index.html'), '<p>Kition One, the console at /app</p>')
  return root
}

describe('private strings', () => {
  const roots = []
  afterAll(() => { for (const root of roots) rmSync(root, { recursive: true, force: true }) })

  it('the patterns catch what they are for', () => {
    expect(forbiddenIn(planted)).toEqual([['a private repository', join2('kition', '-forbidden')]])
    expect(forbiddenIn(join2('kition', '-one/docs/features/ai.md'))).toHaveLength(1)
    expect(forbiddenIn(join2('Owner', ' decision Q3'))).toHaveLength(1)
    expect(forbiddenIn('writes ~/kition-one/.env and /var/lib/kition-one')).toHaveLength(0)
    expect(forbiddenIn(join2('imported from kition', '-forbidden at abc1234'))).toHaveLength(1)
    // A longer word that starts with the name, and the name twice.
    expect(forbiddenIn(join2('two kition', '-forbiddens, two kition', '-forbiddens'))).toHaveLength(1)
    // Whatever stands before the name: a letter, a digit, an underscore, another such word.
    for (const before of ['x', '9', 'env_', 'kition-', 'khp-', 'kition-sdk-', '/']) {
      expect(forbiddenIn(join2(before, 'kition', '-forbidden')), before).toEqual([['a private repository', join2('kition', '-forbidden')]])
      expect(forbiddenIn(join2(before, 'example', '-pro.internal')), before).toEqual([['an internal host name', join2('example', '-pro')]])
    }
    expect(forbiddenIn('kition-forbid, kition-sdk, khp-role, a machine-pro')).toHaveLength(0)
    expect(forbiddenIn(join2('http://portal.default.svc', '.cluster.local:8080'))).toHaveLength(1)
    expect(forbiddenIn(join2('token gh', 'p_', 'a'.repeat(36)))).toHaveLength(1)
    expect(forbiddenIn('Kition One, the console at /app, kition.ai')).toHaveLength(0)
  })

  it('tells binary from text by the file, not its name', () => {
    expect(isBinaryStart(Buffer.from('plain text, any extension'))).toBe(false)
    expect(isBinaryStart(Buffer.from('SQLite format 3\0'))).toBe(true)
    expect(isBinaryStart(Buffer.concat([Buffer.alloc(SNIFF_BYTES, 0x61), Buffer.from([0])]))).toBe(false)
  })

  it('no claim carries evidence', () => {
    expect(Object.keys(CLAIMS).length).toBeGreaterThan(0)
    for (const claim of Object.values(CLAIMS)) {
      expect(Object.keys(claim).sort()).toEqual(['id', 'status', 'text'])
    }
    for (const file of repositoryFiles().filter((f) => f.startsWith('content/claims/'))) {
      expect(readFileSync(join(ROOT, file), 'utf8'), file).not.toMatch(/evidence/i)
    }
  })

  it('no file names a private repository, a path into one, or a decision record', async () => {
    const files = repositoryFiles()
    expect(files.length).toBeGreaterThan(500)
    const { textFiles, found } = scanHere(files.map((f) => join(ROOT, f)))
    expect(textFiles).toBeGreaterThan(500)
    expect(found.map((f) => relative(ROOT, f))).toEqual([])
  })

  it('the build scan finds a string planted in a build, in every text file whatever its name, with or without worker threads', async () => {
    const root = plantedRepository()
    roots.push(root)
    const builds = await checkBuilds(root)
    expect(builds.map((b) => [b.site, b.files, b.textFiles])).toEqual([['clean.site', 1, 1], ['example.site', 4, 3]])
    expect(builds[0].found).toEqual([])
    expect(builds[1].found.sort()).toEqual([
      `sites/example.site/dist/docs/deep/page.md: a private repository (${join2('kition', '-forbidden')})`,
      `sites/example.site/dist/sample.kmotion: a decision record (${join2('owner', ' decision')})`,
    ])
    const files = ['index.html', 'docs/deep/page.md', 'sample.kmotion', 'picture.png'].map((f) => join(root, 'sites', 'example.site', 'dist', f))
    const threaded = await scanFiles(Array.from({ length: 300 }, () => files).flat(), { workers: 3 })
    expect([threaded.files, threaded.textFiles, threaded.found.length]).toEqual([1200, 900, 600])
  })

  it('pnpm check:private fails on a planted build and passes on a clean one', () => {
    const root = plantedRepository()
    roots.push(root)
    const run = (args) => spawnSync(process.execPath, [join(ROOT, 'packages/checks/src/check-private.mjs'), '--root', root, ...args], { encoding: 'utf8' })
    const dirty = run([])
    expect(dirty.status).toBe(1)
    expect(dirty.stderr).toContain('sites/example.site/dist/docs/deep/page.md')
    rmSync(join(root, 'sites', 'example.site'), { recursive: true })
    expect(run([]).status).toBe(0)
    expect(run(['--require', '3']).status).toBe(1)
  })
})
