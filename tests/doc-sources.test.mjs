import { execFileSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { expect, test } from 'vitest'
import { DEV_DOCS } from '../content/kits/dev-docs.ts'
import { DOCS_LATEST, DOCS_VERSIONS, docSource, docsOf } from '../content/kits/dev-docs-versions.ts'

const REPO = fileURLToPath(new URL('..', import.meta.url))
const GIT = existsSync('/usr/bin/git') ? '/usr/bin/git' : 'git'
const git = (dir, ...args) => execFileSync(GIT, ['-C', dir, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] })

/** The files of `docs/` a checkout beside this repository has at a revision, or null without the checkout or the revision. */
const docsAt = (() => {
  const seen = new Map()
  return (name, revision) => {
    const key = name + '@' + revision
    if (!seen.has(key)) {
      const dir = join(REPO, '..', name)
      let files = null
      if (existsSync(join(dir, '.git'))) try { files = new Set(git(dir, 'ls-tree', '-r', '--name-only', revision, 'docs/').split('\n')) } catch { /* it has not fetched that revision */ }
      seen.set(key, files)
    }
    return seen.get(key)
  }
})()

test('launch-fix-1228: each docs page links the file it was synced from, in its repository at the revision it was read at', () => {
  const pages = DOCS_VERSIONS.flatMap((v) => docsOf(v.id).map((page) => ({ page, version: v.id })))
  expect(pages.length).toBeGreaterThanOrEqual(DEV_DOCS.length)
  for (const { page, version } of pages) {
    const source = docSource(page, version)
    if (page.source === null) { expect(source, page.slug).toBeNull(); continue }
    expect(source, `${page.slug}: no repository or revision for "${page.source}"`).not.toBeNull()
    const [name, path] = page.source.split(' ')
    // A file moves or goes at main; the revision keeps it.
    expect(source.url, page.slug).toMatch(new RegExp(`^https://github\\.com/${name === 'kition-base' ? 'KitionPkg' : 'KitionAI'}/${name}/blob/(?!main/)[^/]+/`))
    expect(source.url.endsWith(`/${source.revision}/${path}`), source.url).toBe(true)
    const files = docsAt(name, source.revision)
    if (files) expect(files.has(path), `${name} has no ${path} at ${source.revision}`).toBe(true)
  }
})

test('launch-fix-1228: a page of kition-base links kition-base at the commit the release names, one of kition-sdk its tag', () => {
  const from = { source: 'kition-sdk@sdk-v9.9.9 (abcdef0)', base: 'f'.repeat(40) }
  expect(docSource({ source: 'kition-base docs/platform/sets/model.md' }, DOCS_LATEST, from).url).toBe(`https://github.com/KitionPkg/kition-base/blob/${from.base}/docs/platform/sets/model.md`)
  expect(docSource({ source: 'kition-sdk docs/sdk/embed.md' }, DOCS_LATEST, from).url).toBe('https://github.com/KitionAI/kition-sdk/blob/sdk-v9.9.9/docs/sdk/embed.md')
  expect(docSource({ source: 'kition-sdk docs/sdk/embed.md' }, DOCS_LATEST, { source: 'kition-sdk@abcdef0 (9.9.10, after sdk-v9.9.9)' }).url).toBe('https://github.com/KitionAI/kition-sdk/blob/abcdef0/docs/sdk/embed.md')
  // Without the commit there is no link, and the test above fails.
  expect(docSource({ source: 'kition-base docs/platform/sets/model.md' }, DOCS_LATEST, { source: from.source })).toBeNull()
})
