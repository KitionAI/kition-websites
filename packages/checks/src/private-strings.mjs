// What must never reach this public repository or the sites it builds, and the scan that finds it:
// a private repository's name or a path into one, a decision record, an internal host name or a
// secret. tests/private-strings.test.mjs scans the repository with it; check-private.mjs scans the
// three builds (pnpm check:private, after the builds). The patterns are built from parts so that
// this file does not match itself.
import { closeSync, fstatSync, openSync, readSync, readdirSync } from 'node:fs'
import { availableParallelism } from 'node:os'
import { join } from 'node:path'
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads'

const join2 = (...parts) => parts.join('')

/** What no file may contain, each with why. */
export const FORBIDDEN = [
  [new RegExp(join2('kition', '-plan')), 'the private planning repository'],
  [new RegExp(join2('khp', '-bench')), 'the private benchmark repository'],
  [new RegExp(join2('kition', '-marketing')), 'the private marketing repository'],
  [new RegExp(join2('\\bkition', '-console\\b')), 'the private site project (the console and the earlier sites)'],
  [new RegExp(join2('owner', ' decision'), 'i'), 'a decision record'],
  // A path into a private repository: `<repo>/<something>`. Install paths of the product that
  // merely share the name (`~/<repo>/.env`, `/var/lib/<repo>`) are not repository paths.
  [new RegExp(join2('(?<![\\w~/.-])kition-(?:one|console)', '/[\\w.-]')), 'a path into a private repository'],
  // Internal host names: the deployment's environment and in-cluster service names.
  [new RegExp(join2('heart', 'ie-pro|\\.svc\\.cluster', '\\.local\\b')), 'an internal host name'],
  // Secrets: private keys and the token shapes of GitHub, AWS and the model providers.
  [new RegExp(join2('-----BEGIN [A-Z ]*PRIVATE', ' KEY-----|\\bgh[pousr]_[A-Za-z0-9]{30,}|\\bgithub_pat_[A-Za-z0-9_]{30,}|\\bAKIA[0-9A-Z]{16}\\b|\\bsk-(?:ant-)?[A-Za-z0-9_-]{30,}')), 'a secret'],
]

/**
 * One pass over a text finds whether any pattern may match; only a text that may is read pattern by
 * pattern.
 */
const ANY = new RegExp(FORBIDDEN.map(([pattern]) => `(?:${pattern.source})`).join('|'), 'i')

/** Every forbidden string in `text`, as `[pattern reason, matched text]`. */
export function forbiddenIn(text) {
  if (!ANY.test(text)) return []
  const hits = []
  for (const [pattern, reason] of FORBIDDEN) {
    const m = pattern.exec(text)
    if (m) hits.push([reason, m[0]])
  }
  return hits
}

/**
 * How much of a file decides whether it is text: a file with a NUL byte in its first 8,000 bytes
 * is binary (as git decides), whatever its name. Images, videos, fonts, archives (zip, the Office
 * formats, gzip), Photoshop documents and SQLite files (.ktable) all have one; every other file is
 * read whole and scanned, whatever its extension.
 */
export const SNIFF_BYTES = 8000

/** Whether the start of a file says it is binary (a NUL byte). */
export const isBinaryStart = (buffer) => buffer.subarray(0, SNIFF_BYTES).includes(0)

/**
 * Reads a file and answers its text and size in bytes, or null when it is binary. A binary file is never read past
 * its first SNIFF_BYTES, so the builds' videos and Photoshop documents cost almost nothing.
 */
export function readText(path) {
  const fd = openSync(path, 'r')
  try {
    const { size } = fstatSync(fd)
    const buffer = Buffer.allocUnsafe(size)
    const head = readSync(fd, buffer, 0, Math.min(size, SNIFF_BYTES), 0)
    if (isBinaryStart(buffer.subarray(0, head))) return null
    let at = head
    while (at < size) {
      const n = readSync(fd, buffer, at, size - at, at)
      if (n === 0) break
      at += n
    }
    return { text: buffer.toString('utf8', 0, at), bytes: at }
  } finally {
    closeSync(fd)
  }
}

/** Every file under `dir`. */
export function filesUnder(dir) {
  const out = []
  const walk = (folder) => {
    for (const entry of readdirSync(folder, { withFileTypes: true })) {
      const p = join(folder, entry.name)
      if (entry.isDirectory()) walk(p)
      else if (entry.isFile()) out.push(p)
    }
  }
  walk(dir)
  return out
}

/** Scans `files` in this thread: `{ files, textFiles, bytes, found: ['<path>: <reason> (<match>)'] }`. */
export function scanHere(files) {
  const result = { files: files.length, textFiles: 0, bytes: 0, found: [] }
  for (const file of files) {
    const read = readText(file)
    if (read === null) continue
    const { text, bytes } = read
    result.textFiles++
    result.bytes += bytes
    for (const [reason, match] of forbiddenIn(text)) result.found.push(`${file}: ${reason} (${match})`)
  }
  return result
}

/**
 * Scans `files` with one worker thread per core (at most `workers`), each given about the same
 * number of files: every text file is read whole and matched against every pattern.
 */
export async function scanFiles(files, { workers = Math.min(8, availableParallelism()) } = {}) {
  const count = Math.max(1, Math.min(workers, Math.ceil(files.length / 200)))
  if (count === 1) return scanHere(files)
  const lanes = Array.from({ length: count }, () => [])
  files.forEach((file, i) => lanes[i % count].push(file))
  const results = await Promise.all(lanes.map((lane) => new Promise((resolve, reject) => {
    const worker = new Worker(new URL(import.meta.url), { workerData: { files: lane } })
    worker.once('message', resolve)
    worker.once('error', reject)
    worker.once('exit', (code) => { if (code !== 0) reject(new Error(`private-strings worker exited with ${code}`)) })
  })))
  return results.reduce((all, r) => ({ files: all.files + r.files, textFiles: all.textFiles + r.textFiles, bytes: all.bytes + r.bytes, found: [...all.found, ...r.found] }), { files: 0, textFiles: 0, bytes: 0, found: [] })
}

if (!isMainThread && workerData?.files) {
  parentPort.postMessage(scanHere(workerData.files))
}
