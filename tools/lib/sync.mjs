/**
 * What the tools/sync-*.mjs scripts share: reading published npm packages and the public kition-sdk
 * repository at a release tag, and writing (or checking) one group under content/generated/ with
 * its source.json (rule S3 of docs/structure.md: the public upstream, the tool, the sha256 of every
 * file).
 *
 * Nothing here reads a local checkout of another repository: npm packages are fetched with
 * `npm pack` (which checks the registry's integrity), kition-sdk with a shallow, sparse `git clone`
 * of github.com/KitionAI/kition-sdk at the tag, and what that commit has in its submodule base/ with
 * another of github.com/KitionPkg/kition-base at the commit it names. All are kept in a cache folder
 * (KITION_SYNC_CACHE, else a folder in the system's temp folder), so a second run reads them again
 * without the network.
 */
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync } from 'node:fs'
import { mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { dirname, join, posix, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..')
export const SCOPE = process.env.KITION_NPM_SCOPE ?? '@kition'
export const CACHE = resolve(process.env.KITION_SYNC_CACHE ?? join(tmpdir(), 'kition-websites-sync'))
export const GIT = process.env.GIT || (existsSync('/usr/bin/git') ? '/usr/bin/git' : 'git')
/** The public repository the SDK docs and skills are read from. */
export const SDK_REPOSITORY = 'https://github.com/KitionAI/kition-sdk'
/** The public repository of what the kits are built on: kition-sdk's submodule `base/` from 2026-12-28 on. */
export const BASE_REPOSITORY = 'https://github.com/KitionPkg/kition-base'

export const sha256 = (data) => createHash('sha256').update(data).digest('hex')

/** The platform part of a headless package's name (`darwin-arm64`, `linux-x64`, `win32-x64`). */
export const platformOf = (platform = process.platform, arch = process.arch) => `${platform}-${arch}`

/** Compares two versions `x.y.z` (a pre-release or build suffix is ignored). */
export function compareVersions(a, b) {
  const parse = (v) => v.split(/[.+-]/).slice(0, 3).map(Number)
  const [x, y] = [parse(a), parse(b)]
  for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] - y[i]
  return 0
}

/** The newest version of a kit in the kit index (`kits-index.json`, format 1), or null. */
export function newestVersion(entry) {
  const versions = Object.keys(entry?.versions ?? {})
  return versions.length ? versions.sort(compareVersions).at(-1) : null
}

export function npm(args) {
  return execFileSync('npm', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] })
}

/** The latest published version of a package (its `latest` dist-tag). */
export const latestVersion = (name) => npm(['view', name, 'version']).trim()

/**
 * Unpacks a published npm package at an exact version (`npm pack` checks the registry's
 * integrity) and answers its folder and the tarball's sha256.
 */
export async function unpack(spec) {
  const folder = join(CACHE, 'npm', spec.replace(/[^a-zA-Z0-9.@-]+/g, '_'))
  const done = join(folder, 'tarball.sha256')
  if (existsSync(done)) return { dir: join(folder, 'package'), sha256: (await readFile(done, 'utf8')).trim() }
  await rm(folder, { recursive: true, force: true })
  await mkdir(folder, { recursive: true })
  const [packed] = JSON.parse(npm(['pack', spec, '--json', '--pack-destination', folder]))
  const tarball = join(folder, packed.filename)
  const hash = sha256(await readFile(tarball))
  execFileSync('tar', ['xzf', tarball, '-C', folder])
  await rm(tarball)
  await writeFile(done, `${hash}\n`)
  return { dir: join(folder, 'package'), sha256: hash }
}

/**
 * A shallow, sparse clone of kition-sdk at a tag (only `paths`), and the commit the tag names. The
 * tag is read from the public repository; a local kition-sdk checkout is never used.
 */
export async function sdkAt(tag, paths) {
  const dir = join(CACHE, 'kition-sdk', tag.replace(/[^a-zA-Z0-9.-]+/g, '_'))
  if (!existsSync(join(dir, '.git'))) {
    await rm(dir, { recursive: true, force: true })
    await mkdir(dirname(dir), { recursive: true })
    execFileSync(GIT, ['-c', 'advice.detachedHead=false', 'clone', '--quiet', '--depth', '1', '--filter=blob:none', '--sparse', '--branch', tag, SDK_REPOSITORY, dir], { stdio: ['ignore', 'ignore', 'inherit'] })
  }
  execFileSync(GIT, ['-C', dir, 'sparse-checkout', 'set', '--no-cone', ...paths.map((p) => `/${p.replace(/^\//, '')}`)], { stdio: 'ignore' })
  const commit = execFileSync(GIT, ['-C', dir, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim()
  return { dir, commit, ...(await withBase(dir, paths)) }
}

/** A sparse, shallow checkout of `paths` at one commit of a public repository, in the cache (`name`: its folder there). */
async function checkoutAt(repository, name, commit, paths) {
  const dir = join(CACHE, name, commit)
  if (!existsSync(join(dir, '.git'))) {
    await rm(dir, { recursive: true, force: true })
    await mkdir(dir, { recursive: true })
    const git = (args) => execFileSync(GIT, ['-C', dir, ...args], { stdio: ['ignore', 'ignore', 'inherit'] })
    git(['init', '--quiet'])
    git(['remote', 'add', 'origin', repository])
    git(['sparse-checkout', 'set', '--no-cone', ...paths.map((p) => `/${p.replace(/^\//, '')}`)])
    git(['fetch', '--quiet', '--depth', '1', '--filter=blob:none', 'origin', commit])
    git(['-c', 'advice.detachedHead=false', 'checkout', '--quiet', 'FETCH_HEAD'])
  }
  execFileSync(GIT, ['-C', dir, 'sparse-checkout', 'set', '--no-cone', ...paths.map((p) => `/${p.replace(/^\//, '')}`)], { stdio: 'ignore' })
  return dir
}

/**
 * Commits of kition-base that have another id since its history got new ones (2027-01-01), by the id a
 * release of kition-sdk names: the same files, under an id GitHub has.
 */
export const BASE_RENAMED = {
  b05bd6eb4b6cfd8e80b2beac3d24649a26c66857: '22bb786e81b3e283a9532723130427ce09a2a623', // v0.2.2027010117
}

/** The kition-base commit a listing of kition-sdk's tree (`git ls-tree <commit> base`) names as its submodule, or null. */
export const submoduleCommit = (tree) => /^160000 commit ([0-9a-f]{40})\tbase$/m.exec(tree)?.[1] ?? null

/**
 * What a kition-sdk checkout (`dir`) and the kition-base commit it has as its submodule `base/` hold
 * together: `read(rel)` a file of either, `list(rel)` the files both have under a folder, and `base`,
 * null when that commit has no submodule, else the kition-base `commit` and `has(rel)`, whether a file
 * is kition-base's (both keep the same folders, `docs/platform/` among them, and no file is in both).
 */
export async function withBase(dir, paths) {
  const named = submoduleCommit(execFileSync(GIT, ['-C', dir, 'ls-tree', 'HEAD', 'base'], { encoding: 'utf8' }))
  const commit = BASE_RENAMED[named] ?? named
  const own = { read: (rel) => readFile(join(dir, rel), 'utf8'), list: (rel) => filesIn(dir, rel), base: null }
  if (!commit) return own
  const shared = await checkoutAt(BASE_REPOSITORY, 'kition-base', commit, paths)
  const has = (rel) => !existsSync(join(dir, rel)) && existsSync(join(shared, rel))
  return {
    read: (rel) => readFile(join(has(rel) ? shared : dir, rel), 'utf8'),
    list: async (rel) => [...new Set([...(await filesIn(dir, rel)), ...(await filesIn(shared, rel))])].sort(),
    base: { commit, has },
  }
}

/**
 * kition-sdk at one commit (its full sha), as sdkAt gives a tag: a sparse, shallow checkout of
 * `paths` in the cache, read with `read(rel)` and listed with `list(folder)`.
 */
export async function sdkAtCommit(commit, paths) {
  if (!/^[0-9a-f]{40}$/.test(commit)) throw new Error(`sdkAtCommit: not a full commit sha: ${commit}`)
  const dir = await checkoutAt(SDK_REPOSITORY, 'kition-sdk', commit, paths)
  const head = execFileSync(GIT, ['-C', dir, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim()
  if (head !== commit) throw new Error(`sdkAtCommit: checkout is at ${head}, not ${commit}`)
  return { dir, commit, ...(await withBase(dir, paths)) }
}

/**
 * How a commit of a public repository stands to a tag of it: `release`, the commit the tag names now;
 * `descends`, whether the commit is after it; and `changed`, the files that differ between the two, a moved
 * submodule among them whatever this computer's git is set to ignore. Read from a bare clone in the cache that
 * has the commits and trees and no file contents (a sparse, shallow checkout cannot be deepened reliably).
 */
export function sinceTag(tag, commit, repository = SDK_REPOSITORY, dir = join(CACHE, 'history', `${repository.split('/').at(-1)}.git`)) {
  const git = (...args) => execFileSync(GIT, ['-C', dir, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] })
  if (!existsSync(join(dir, 'HEAD'))) {
    mkdirSync(dir, { recursive: true })
    git('init', '--quiet', '--bare')
  }
  git('fetch', '--quiet', '--no-tags', '--force', '--filter=blob:none', repository, commit, `refs/tags/${tag}:refs/tags/${tag}`)
  let descends = true
  try {
    git('merge-base', '--is-ancestor', `refs/tags/${tag}`, commit)
  } catch (error) {
    if (error.status !== 1) throw error
    descends = false
  }
  return {
    release: git('rev-parse', `refs/tags/${tag}^{commit}`).trim(),
    descends,
    changed: git('diff-tree', '-r', '-z', '--name-only', '--no-renames', '--ignore-submodules=none', `refs/tags/${tag}^{commit}`, commit).split('\0').filter(Boolean),
  }
}

/** The files under a folder of a checkout (`rel`), as paths relative to it ('/'-separated, sorted); none when it has no such folder. */
async function filesIn(dir, rel) {
  const base = join(dir, rel)
  return (await listFiles(base)).map((p) => relative(base, p).split('\\').join('/')).sort()
}

/** The release tag of a Kition SDK version (`0.1.2` → `sdk-v0.1.2`). */
export const sdkTag = (version) => `sdk-v${version}`

async function listFiles(dir) {
  if (!existsSync(dir)) return []
  const out = []
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, entry.name)
    if (entry.isDirectory()) out.push(...(await listFiles(p)))
    else out.push(p)
  }
  return out
}

/** A group's source.json: where its data comes from, the tool that wrote it, and every file's sha256. */
export function sourceRecord({ upstream, tool, files }) {
  const hashes = Object.fromEntries(Object.keys(files).sort().map((name) => [name, sha256(files[name])]))
  return `${JSON.stringify({ upstream, tool, files: hashes }, null, 2)}\n`
}

/**
 * Writes a group under content/generated/ (`group`, relative to the repository): exactly `files`
 * (`{ <path in the group>: string | Buffer }`) and its source.json; files the group had and no
 * longer has are removed. With `check`, nothing is written: it answers the paths that differ.
 */
export async function writeGroup({ group, files, upstream, tool, check = false, root = ROOT }) {
  const dir = join(root, group)
  const all = { ...files, 'source.json': sourceRecord({ upstream, tool, files }) }
  const differ = []
  const present = (await listFiles(dir)).map((p) => relative(dir, p).split('\\').join('/'))
  for (const name of present) if (!(name in all)) differ.push(`${group}/${name} (no longer written)`)
  for (const [name, data] of Object.entries(all)) {
    const here = existsSync(join(dir, name)) ? await readFile(join(dir, name)) : null
    if (!here || !here.equals(Buffer.from(data))) differ.push(`${group}/${name}`)
  }
  if (check) return differ
  await rm(dir, { recursive: true, force: true })
  for (const [name, data] of Object.entries(all)) {
    await mkdir(dirname(join(dir, name)), { recursive: true })
    await writeFile(join(dir, name), data)
  }
  return differ
}

/** The folder `--out <dir>` names (absolute), else null: the groups are written there, not here. */
export function outRoot(argv = process.argv) {
  const at = argv.indexOf('--out')
  if (at < 0) return null
  if (!argv[at + 1] || argv[at + 1].startsWith('--')) throw new Error('--out needs a folder')
  const root = resolve(argv[at + 1])
  if (root === ROOT) throw new Error('--out names this repository; leave --out out to write it')
  return root
}

/**
 * Runs a sync's `build()` and writes its groups, or with --check reports what differs (exit 1).
 * With `--out <dir>` the groups are written to (or checked against) `<dir>/<group>` instead of this
 * repository: a dry run that leaves content/generated/ alone.
 */
export async function runSync(name, build) {
  const check = process.argv.includes('--check')
  const root = outRoot() ?? ROOT
  const groups = await build()
  const differ = []
  for (const group of groups) differ.push(...(await writeGroup({ ...group, check, root })))
  if (check) {
    if (differ.length) {
      console.error(`[${name}] ${differ.length} files differ from what it writes:\n${differ.join('\n')}`)
      process.exitCode = 1
    } else console.log(`[${name}] up to date`)
  } else console.log(`[${name}] wrote ${groups.map((g) => join(root === ROOT ? '' : root, g.group)).join(', ')} (${differ.length} files changed)`)
}

/** Whether a module is the script node was started with. */
export const isMain = (url) => Boolean(process.argv[1]) && resolve(process.argv[1]) === fileURLToPath(url)

export { posix }
