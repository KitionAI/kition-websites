// What must never reach this public repository or the sites it builds, and the scan that finds it:
// a private repository's name or a path into one, a decision record, an internal host name or a
// secret. tests/private-strings.test.mjs scans the repository with it; check-private.mjs scans the
// three builds (pnpm check:private, after the builds). Names are known here by their hash only, so
// this file does not say what they are; the other patterns are built from parts so that this file
// does not match itself.
import { createHash } from 'node:crypto'
import { closeSync, fstatSync, openSync, readSync, readdirSync } from 'node:fs'
import { availableParallelism } from 'node:os'
import { join } from 'node:path'
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads'

const join2 = (...parts) => parts.join('')

/**
 * Names no file may contain: the length of each, its SHA-256 and why. A word that starts with one is
 * found too. To add one: `printf %s <name> | shasum -a 256`; NAME_LIKE must meet it (letters after
 * one hyphen). The last two are the tests' own.
 */
const NAMES = [
  [11, '6387a44211cfd13b31b8c497fdbb42d157764812de93ba3813684a92b7b46144', 'a private repository'],
  [9, '405f59868c906c51f1a75852a7cc5bb9f04e0510ccdf91d85d5b1d9427cf8a7d', 'a private repository'],
  [16, 'd022fecb142ccdb63a16bbe4e307d465961e8d85bb32e025f5e531efed32c571', 'a private repository'],
  [14, 'bf0c6e937bc0afb187fd4fa613e8b845d0369e10d592481693eaf7cb810d0d9b', 'a private repository'],
  [14, 'c59f4656f8ec067827e6ec5dc566ea25cddb0917c5d16590777a8b22af460335', 'a private repository'],
  [14, '62399e1cf2936986da84b01cddb2c0262a68bbd4879243d2a881833513d91baa', 'a private repository'],
  [11, '742dafb308cf26a71b51dff67660c3a2de7ea720b34bcdc202ab1c4f4707a654', 'an internal host name'],
  [16, 'f933e27096b6b323e453e5f72ac54141d255c53953728f126008b106fc46aa9e', 'a private repository'],
  [11, '0bc2f319648c32739d4072adcdb87330000e8bc472eca43a034c78ac7ba295d9', 'an internal host name'],
]

/**
 * Where one of NAMES may be, whatever stands before it: a match is only the part before the word's
 * end (its rest is looked at, not taken), so a name right after another such word is met too.
 */
const NAME_LIKE = [/(kition|khp)-(?=([a-z]+))/g, /([a-z]{7})-(?=(pro))/g]

/** Why each word met so far is private, or null: a text repeats its words, so each is hashed once. */
const met = new Map()
function privateName(word) {
  let why = met.get(word)
  if (why === undefined) {
    const isIt = ([length, hash]) => word.length >= length && createHash('sha256').update(word.slice(0, length)).digest('hex') === hash
    why = NAMES.find(isIt)?.[2] ?? null
    met.set(word, why)
  }
  return why
}

/** What else no file may contain, each with why. */
const FORBIDDEN = [
  [new RegExp(join2('owner', ' decision'), 'i'), 'a decision record'],
  // A path into the repository of Kition One: `<repo>/<something>`. Install paths of the product that
  // merely share the name (`~/<repo>/.env`, `/var/lib/<repo>`) are not repository paths.
  [new RegExp(join2('(?<![\\w~/.-])kition-one', '/[\\w.-]')), 'a path into a private repository'],
  // Internal host names: in-cluster service names.
  [new RegExp(join2('\\.svc\\.cluster', '\\.local\\b')), 'an internal host name'],
  // Secrets: private keys and the token shapes of GitHub, AWS and the model providers.
  [new RegExp(join2('-----BEGIN [A-Z ]*PRIVATE', ' KEY-----|\\bgh[pousr]_[A-Za-z0-9]{30,}|\\bgithub_pat_[A-Za-z0-9_]{30,}|\\bAKIA[0-9A-Z]{16}\\b|\\bsk-(?:ant-)?[A-Za-z0-9_-]{30,}')), 'a secret'],
]

/**
 * One pass over a text finds whether any pattern may match; only a text that may is read pattern by
 * pattern.
 */
const ANY = new RegExp(FORBIDDEN.map(([pattern]) => `(?:${pattern.source})`).join('|'), 'i')

/** Every forbidden string in `text`, as `[reason, matched text]`: each name and each pattern once. */
export function forbiddenIn(text) {
  const names = new Map()
  for (const like of NAME_LIKE) {
    for (const [, start, rest] of text.matchAll(like)) {
      const word = `${start}-${rest}`
      const why = privateName(word)
      if (why) names.set(word, why)
    }
  }
  const hits = [...names].map(([word, why]) => [why, word])
  if (!ANY.test(text)) return hits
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
