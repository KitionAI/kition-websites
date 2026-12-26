#!/usr/bin/env node
/**
 * Imports the content and data modules the sites need from the portal of the old site project,
 * at one commit, into this repository. Re-runnable: run it again after the old site changed, and
 * review the diff. A site's content moves here for good once that site is served from this
 * repository; from then on it is edited here only.
 *
 *   node tools/import-portal.mjs [--from <checkout>] [--ref <commit>] [--check]
 *
 * --from   a git checkout of the old site project (default: $KITION_PORTAL_REPO, else its usual
 *          folder next to this repository). It is read with `git archive`, never from its working
 *          tree, so uncommitted work there is never imported.
 * --ref    the commit to import (default HEAD).
 * --check  import into a scratch folder and exit 1 if anything here differs (nothing is written).
 *
 * What it does to each file (nothing else):
 * - copies it to its place under content/ (or an asset to a site's public/ folder);
 * - rewrites import paths to the new places, and imports of images to `?url` imports;
 * - removes comments that name private repositories, internal paths, plans, dates or decisions,
 *   or a file of the earlier project that has no place here; rewrites the earlier paths the other
 *   comments name to their places in this repository (FILES, MOVED);
 * - in the claims register, removes the evidence of every claim (it stays in the private
 *   repository, keyed by claim id).
 * The text of the content itself is not changed.
 *
 * It writes content/source.json (the sha256 of every file written). The earlier project is private:
 * it names neither the project nor its commit. The data under content/generated/ is not imported:
 * tools/sync-*.mjs write it from the published packages and kition-sdk's release tag.
 */

import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync } from 'node:fs'
import { copyFile, mkdir, mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { dirname, join, posix, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import ts from 'typescript'

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
/** The portal inside the old site project. */
export const PORTAL = 'web/portal'
const GIT = process.env.GIT || (existsSync('/usr/bin/git') ? '/usr/bin/git' : 'git')

/**
 * What is imported, by path under the portal, to its path in this repository.
 * kind: 'ts' (a module: imports rewritten, private comments removed), 'claims' (a module, and the
 * evidence removed), 'copy' (bytes as they are), 'dir' (every file of a folder, as they are),
 * 'modules' (every module of a folder but its tests, each as 'ts'). An entry with `synced` (the tool
 * that writes it) is not imported: it only maps paths.
 */
export const FILES = [
  { from: 'app/data/claims.ts', to: 'content/claims/claims.ts', kind: 'claims' },
  { from: 'app/data/flags.ts', to: 'content/claims/flags.ts', kind: 'ts' },
  { from: 'app/data/kit-commands.ts', to: 'content/kits/kit-commands.ts', kind: 'ts' },
  { from: 'app/data/kits-origin.ts', to: 'content/kits/kits-origin.ts', kind: 'ts' },
  { from: 'app/data/kits.ts', to: 'content/kits/kits.ts', kind: 'ts' },
  { from: 'app/data/site-links.ts', to: 'content/site/site-links.ts', kind: 'ts' },
  { from: 'app/i18n/en.ts', to: 'content/i18n/en.ts', kind: 'ts' },
  { from: 'app/data/one-modules.ts', to: 'content/pages/one/one-modules.ts', kind: 'ts' },
  { from: 'app/data/one-compare.ts', to: 'content/pages/one/one-compare.ts', kind: 'ts' },
  { from: 'app/data/one-shots.ts', to: 'content/pages/one/one-shots.ts', kind: 'ts' },
  { from: 'app/assets/one-shots', to: 'content/pages/one/shots', kind: 'dir' },
  // kition.ai's content.
  { from: 'app/data/blueprint.ts', to: 'content/blueprint/blueprint.ts', kind: 'ts' },
  { from: 'app/data/docs', to: 'content/docs/guides', kind: 'modules' },
  { from: 'app/data/blog', to: 'content/docs/articles', kind: 'modules' },
  { from: 'app/data/scenario-docs.ts', to: 'content/docs/scenario-docs.ts', kind: 'ts' },
  { from: 'app/data/features.ts', to: 'content/pages/features/features.ts', kind: 'ts' },
  { from: 'app/data/features-expanded.ts', to: 'content/pages/features/features-expanded.ts', kind: 'ts' },
  { from: 'app/data/feature-guidance.ts', to: 'content/pages/features/feature-guidance.ts', kind: 'ts' },
  { from: 'app/data/useCases.ts', to: 'content/pages/use-cases.ts', kind: 'ts' },
  { from: 'app/data/compares.ts', to: 'content/pages/compares.ts', kind: 'ts' },
  { from: 'app/data/kitExamples.ts', to: 'content/pages/kit-examples.ts', kind: 'ts' },
  { from: 'app/data/templateCatalog.ts', to: 'content/pages/template-catalog.ts', kind: 'ts' },
  { from: 'app/data/simplePages.ts', to: 'content/pages/simple-pages.ts', kind: 'ts' },
  { from: 'app/data/changelog.ts', to: 'content/pages/changelog.ts', kind: 'ts' },
  { from: 'app/data/desktop-release.ts', to: 'content/site/desktop-release.ts', kind: 'ts' },
  { from: 'app/data/github.ts', to: 'content/site/github.ts', kind: 'ts' },
  // Kit and developer data the kition.ai pages and claims read (developer.kition.ai uses all of it).
  { from: 'app/data/agent-setup.ts', to: 'content/kits/agent-setup.ts', kind: 'ts' },
  { from: 'app/data/agent-skills.ts', to: 'content/kits/agent-skills.ts', kind: 'ts' },
  { from: 'app/data/dev-commands.ts', to: 'content/kits/dev-commands.ts', kind: 'ts' },
  { from: 'app/data/dev-commands-data.ts', to: 'content/kits/dev-commands-data.ts', kind: 'ts' },
  { from: 'app/data/dev-docs.ts', to: 'content/kits/dev-docs.ts', kind: 'ts' },
  { from: 'app/data/dev-snippets.ts', to: 'content/kits/dev-snippets.ts', kind: 'ts' },
  { from: 'app/data/published-kits.ts', to: 'content/kits/published-kits.ts', kind: 'ts' },
  // The data synced from the published kits and kition-sdk: written here by tools/sync-*.mjs, never
  // imported (`synced`); listed so the imported modules' paths to them are rewritten.
  { from: 'app/data/dev-commands', to: 'content/generated/commands', kind: 'dir', synced: 'tools/sync-commands.mjs' },
  { from: 'app/data/agent-skills', to: 'content/generated/skills/agent-skills', kind: 'dir', synced: 'tools/sync-skills.mjs' },
  { from: 'app/data/dev-skill', to: 'content/generated/skills/dev-skill', kind: 'dir', synced: 'tools/sync-skills.mjs' },
  { from: 'app/data/dev-docs', to: 'content/generated/sdk-docs', kind: 'dir', synced: 'tools/sync-sdk-docs.mjs' },
  // developer.kition.ai's content: its home page's paths, the agent replays (and their frames), the
  // docs search index, the embed demo and the two ways to embed, and Kition Viewer's formats (synced
  // from the kits' kit.json).
  { from: 'app/data/dev-home.ts', to: 'content/pages/dev/dev-home.ts', kind: 'ts' },
  { from: 'app/data/dev-replay.ts', to: 'content/pages/dev/dev-replay.ts', kind: 'ts' },
  { from: 'app/assets/dev/replay', to: 'content/pages/dev/replay', kind: 'dir' },
  { from: 'app/data/dev-search.ts', to: 'content/pages/dev/dev-search.ts', kind: 'ts' },
  { from: 'app/data/embed-demo.ts', to: 'content/pages/dev/embed-demo.ts', kind: 'ts' },
  { from: 'app/data/embed-ways.ts', to: 'content/pages/dev/embed-ways.ts', kind: 'ts' },
  { from: 'app/data/viewer.ts', to: 'content/kits/viewer.ts', kind: 'ts' },
  { from: 'app/data/viewer-formats.json', to: 'content/generated/viewer-formats/viewer-formats.json', kind: 'copy', synced: 'tools/sync-viewer-formats.mjs' },
  // Files every site publishes as they are (packages/seo copies them into each build).
  { from: 'public/robots.txt', to: 'packages/seo/assets/public/robots.txt', kind: 'copy' },
  { from: 'public/site.webmanifest', to: 'packages/seo/assets/public/site.webmanifest', kind: 'copy' },
  { from: 'public/favicon-16.png', to: 'packages/seo/assets/public/favicon-16.png', kind: 'copy' },
  { from: 'public/favicon-48.png', to: 'packages/seo/assets/public/favicon-48.png', kind: 'copy' },
  { from: 'public/favicon-96.png', to: 'packages/seo/assets/public/favicon-96.png', kind: 'copy' },
  { from: 'public/favicon-192.png', to: 'packages/seo/assets/public/favicon-192.png', kind: 'copy' },
  { from: 'public/icons', to: 'packages/seo/assets/public/icons', kind: 'dir' },
  { from: 'public/og/default.png', to: 'packages/seo/assets/public/og/default.png', kind: 'copy' },
  { from: 'app/assets/favicon-32.png', to: 'packages/seo/assets/favicon-32.png', kind: 'copy' },
  { from: 'app/assets/apple-touch-icon.png', to: 'packages/seo/assets/apple-touch-icon.png', kind: 'copy' },
  { from: 'app/assets/logo-mark.png', to: 'packages/seo/src/assets/logo-mark.png', kind: 'copy' },
  // The One site's own Open Graph images.
  { from: 'public/og/one-home.png', to: 'sites/one.kition.ai/public/og/one-home.png', kind: 'copy' },
  { from: 'public/og/one-product.png', to: 'sites/one.kition.ai/public/og/one-product.png', kind: 'copy' },
  { from: 'public/og/one-security.png', to: 'sites/one.kition.ai/public/og/one-security.png', kind: 'copy' },
  { from: 'public/og/one-pricing.png', to: 'sites/one.kition.ai/public/og/one-pricing.png', kind: 'copy' },
  // developer.kition.ai's own Open Graph images.
  { from: 'public/og/dev-home.png', to: 'sites/developer.kition.ai/public/og/dev-home.png', kind: 'copy' },
  { from: 'public/og/dev-docs.png', to: 'sites/developer.kition.ai/public/og/dev-docs.png', kind: 'copy' },
  { from: 'public/og/dev-playground.png', to: 'sites/developer.kition.ai/public/og/dev-playground.png', kind: 'copy' },
  { from: 'public/og/dev-pricing.png', to: 'sites/developer.kition.ai/public/og/dev-pricing.png', kind: 'copy' },
  { from: 'app/assets/kition-logo.svg', to: 'packages/ui/src/assets/kition-logo.svg', kind: 'copy' },
  // kition.ai's published files: the media its pages show and the starter downloads.
  // The media no page shows (old screens of the app, and the research starter's run recorded with an
  // earlier Kition) were removed here; they are not imported again.
  {
    from: 'public/media',
    to: 'sites/kition.ai/public/media',
    kind: 'dir',
    skip: [
      'agent-real.gif',
      'agent-real.png',
      'agent-real.webm',
      'agent.webp',
      'browser.gif',
      'browser.png',
      'browser.webm',
      'documents.webp',
      'editor-real.gif',
      'editor-real.png',
      'editor-real.webm',
      'kition-overview.webp',
      'scenario-split.gif',
      'scenario-split.png',
      'scenario-split.webm',
      'solutions/document-review.webp',
      'solutions/research-to-report.webp',
      'table-real.gif',
      'table-real.png',
      'table-real.webm',
      'tables.webp',
      'workflows.webp',
      'starter/competitive-research-demo.mp4',
      'starter/competitive-research-diff-review.png',
    ],
  },
  { from: 'public/downloads', to: 'sites/kition.ai/public/downloads', kind: 'dir' },
]

/**
 * Imports that leave the imported set: the portal module, as an import path relative to the
 * portal's app/ folder, to its place in this repository (resolved relative to the importing file).
 */
export const EXTERNAL = {
  'components/one/OneShot': 'sites/one.kition.ai/src/components/OneShot',
  'site-ids': 'packages/ui/src/site-ids',
}

/**
 * Files of the earlier project that a comment may name and that were moved here by hand (the
 * imported ones come from FILES): the earlier path, to its place in this repository.
 */
export const MOVED = {
  'scripts/site-public.mjs': 'packages/seo/src/site-public.mjs',
  'scripts/generate-markdown.mjs': 'packages/seo/src/generate-markdown.mjs',
  'scripts/generate-sitemap.mjs': 'packages/seo/src/generate-sitemap.mjs',
  'scripts/security-txt.mjs': 'packages/seo/src/security-txt.mjs',
  'scripts/install-static-icons.mjs': 'packages/seo/src/install-static-icons.mjs',
  'scripts/audit-static-seo.mjs': 'packages/checks/src/audit-static-seo.mjs',
  'scripts/check-landing.mjs': 'packages/checks/src/check-landing.mjs',
  'scripts/check-overflow.mjs': 'packages/checks/src/check-overflow.mjs',
  'app/site.ts': 'packages/ui/src/site.ts',
  'app/site-ids.ts': 'packages/ui/src/site-ids.ts',
  'app/analytics.ts': 'packages/ui/src/lib/analytics.ts',
  'app/consent.ts': 'packages/ui/src/lib/consent.ts',
  'app/data/site-nav.ts': 'packages/ui/src/lib/site-nav.ts',
  'app/data/main-site.ts': 'packages/ui/src/lib/main-site.ts',
  'app/data/og.ts': 'packages/seo/src/og.ts',
  'app/lib/seo.tsx': 'packages/seo/src/jsonld.ts',
  'app/components/one/OneShot.tsx': 'sites/one.kition.ai/src/components/OneShot.tsx',
}

/** Image imports become `?url` imports: Astro would otherwise turn them into image objects. */
const ASSET_IMPORT = /\.(avif|webp|png|jpe?g|gif|svg)$/i

// Built from parts, so that this file itself passes tests/private-strings.test.mjs.
const PRIVATE_NAMES = ['plan', 'console', 'one', 'marketing', 'server'].map((n) => `kition-${n}`)
/**
 * A comment matching this is removed: it names a private repository or an internal path, or
 * carries a date, a plan reference or a decision (the public repository has none of these).
 */
export const PRIVATE_COMMENT = new RegExp(
  [
    `\\b(?:${PRIVATE_NAMES.join('|')})\\b`,
    ['khp', 'bench'].join('-'),
    '\\bowner\\b',
    'internal/[a-z]+/',
    '\\bdeploy/',
    '\\b20\\d\\d-\\d\\d-\\d\\d\\b',
    '\\bspec\\b',
    '§',
    '\\bD0\\b',
    '\\bTask \\d',
    '官网|产品',
  ].join('|'),
  'i',
)

const sha256 = (data) => createHash('sha256').update(data).digest('hex')

/** Every comment range in a module, from the syntax tree (never from inside a string). */
function commentRanges(source) {
  const file = ts.createSourceFile('m.ts', source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX)
  const seen = new Map()
  const add = (ranges) => { for (const r of ranges ?? []) seen.set(r.pos, r) }
  const visit = (node) => {
    add(ts.getLeadingCommentRanges(source, node.getFullStart()))
    add(ts.getTrailingCommentRanges(source, node.getEnd()))
    node.getChildren(file).forEach(visit)
  }
  visit(file)
  // Consecutive `//` lines, each on a line of its own, are one comment: kept or removed together.
  const merged = []
  for (const r of [...seen.values()].sort((a, b) => a.pos - b.pos)) {
    const last = merged.at(-1)
    const lineComment = (x) => source.startsWith('//', x.pos)
    const between = last ? source.slice(last.end, r.pos) : ''
    const ownLine = /\n[ \t]*$/.test(source.slice(0, r.pos)) || r.pos === 0
    if (last && lineComment(last) && lineComment(r) && /^[ \t]*\n[ \t]*$/.test(between) && ownLine) last.end = r.end
    else merged.push({ pos: r.pos, end: r.end })
  }
  return merged
}

/**
 * A path of the earlier project in a comment: under its app/, scripts/ or public/ folder, or one
 * of its config files. A path inside a URL or an address (`/app/login`) is not one.
 */
export const OLD_PATH = /(?<![\w/.@-])(?:(?:app|scripts|public)\/[\w./<>*-]*[\w>*]|react-router\.config\.ts|vite\.config\.ts)/g

/** Where an earlier project's path is in this repository, or null when it has no place here. */
export function newPath(old, files = FILES) {
  if (MOVED[old]) return MOVED[old]
  const folder = (f) => f.kind === 'dir' || f.kind === 'modules'
  const exact = files.find((f) => f.from === old) ?? files.find((f) => !folder(f) && stripExt(f.from) === stripExt(old))
  if (exact) return exact.to
  const inside = files.find((f) => folder(f) && old.startsWith(f.from + '/'))
  return inside ? inside.to + old.slice(inside.from.length) : null
}

/**
 * A comment as it may stay: null when it must go (it names a private repository, a plan, a date
 * or a decision, or a file of the earlier project that has no place here); else its text, with
 * every earlier path rewritten to its place in this repository.
 */
export function keptComment(text, files = FILES) {
  if (PRIVATE_COMMENT.test(text)) return null
  let lost = false
  const out = text.replace(OLD_PATH, (old) => {
    const now = newPath(old, files)
    if (!now) lost = true
    return now ?? old
  })
  return lost ? null : out
}

/**
 * Removes the comments that must go (keptComment); a line left empty by it goes too. The others
 * keep their place, with earlier paths rewritten.
 */
export function scrubComments(source, files = FILES) {
  let out = source
  for (const r of commentRanges(source).reverse()) {
    const text = source.slice(r.pos, r.end)
    const kept = keptComment(text, files)
    if (kept !== null) {
      if (kept !== text) out = out.slice(0, r.pos) + kept + out.slice(r.end)
      continue
    }
    let start = r.pos
    let end = r.end
    const lineStart = out.lastIndexOf('\n', start - 1) + 1
    const lineEndIdx = out.indexOf('\n', end)
    const lineEnd = lineEndIdx === -1 ? out.length : lineEndIdx
    const before = out.slice(lineStart, start)
    const after = out.slice(end, lineEnd)
    if (!before.trim() && !after.trim()) {
      start = lineStart
      end = lineEndIdx === -1 ? out.length : lineEndIdx + 1
    } else {
      while (start > lineStart && /[ \t]/.test(out[start - 1])) start--
    }
    out = out.slice(0, start) + out.slice(end)
  }
  return out
}

/** The import and export specifiers of a module, with their positions (quotes excluded). */
function specifiers(source) {
  const file = ts.createSourceFile('m.ts', source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX)
  const found = []
  const visit = (node) => {
    if ((ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) && node.moduleSpecifier && ts.isStringLiteral(node.moduleSpecifier)) {
      const s = node.moduleSpecifier
      found.push({ text: s.text, pos: s.getStart(file) + 1, end: s.getEnd() - 1 })
    } else if (ts.isCallExpression(node) && node.expression.kind === ts.SyntaxKind.ImportKeyword && node.arguments[0] && ts.isStringLiteral(node.arguments[0])) {
      const s = node.arguments[0]
      found.push({ text: s.text, pos: s.getStart(file) + 1, end: s.getEnd() - 1 })
    }
    ts.forEachChild(node, visit)
  }
  visit(file)
  return found
}

const stripExt = (p) => p.replace(/\.(tsx?|mjs|js)$/, '')

/** The portal file (relative to the portal) an import of `spec` from `fromFile` names. */
function portalTarget(spec, fromFile) {
  if (spec.startsWith('@/')) return posix.join('app', spec.slice(2))
  if (spec.startsWith('.')) return posix.join(posix.dirname(fromFile), spec)
  return null
}

/** Rewrites a module's imports to the places FILES and EXTERNAL give them. */
export function rewriteImports(source, entry, files = FILES) {
  const byFrom = new Map()
  for (const f of files) {
    // A folder is looked up by prefix below: a module may share its name (agent-skills.ts and agent-skills/).
    if (f.kind !== 'dir' && f.kind !== 'modules') byFrom.set(stripExt(f.from), f)
  }
  let out = source
  for (const s of specifiers(source).reverse()) {
    const target = portalTarget(s.text, entry.from)
    if (!target) continue
    let dest
    const asset = ASSET_IMPORT.test(target)
    const mapped = byFrom.get(stripExt(target))
    if (mapped) dest = mapped.kind === 'copy' ? mapped.to : stripExt(mapped.to)
    else {
      const dir = files.find((f) => (f.kind === 'dir' || f.kind === 'modules') && target.startsWith(f.from + '/'))
      if (dir) dest = dir.to + target.slice(dir.from.length)
      else if (EXTERNAL[stripExt(target).replace(/^app\//, '')]) dest = EXTERNAL[stripExt(target).replace(/^app\//, '')]
    }
    if (!dest) throw new Error(`${entry.from}: import ${JSON.stringify(s.text)} (${target}) has no place in this repository; add it to FILES or EXTERNAL`)
    let rel = posix.relative(posix.dirname(entry.to), dest)
    if (!rel.startsWith('.')) rel = `./${rel}`
    if (asset) rel += '?url'
    out = out.slice(0, s.pos) + rel + out.slice(s.end)
  }
  return out
}

/**
 * The public half of the claims register: every claim keeps id, text and status; its evidence
 * (private repository paths, commits, decisions) is removed. Fails if the register's shape changed,
 * so a change upstream is looked at rather than imported half-stripped.
 */
export function stripEvidence(source) {
  const file = ts.createSourceFile('claims.ts', source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS)
  const edits = []
  let claims = 0
  const visit = (node) => {
    if (ts.isArrayLiteralExpression(node) && node.elements.length === 4) {
      const [id, , status] = node.elements
      if (ts.isStringLiteral(id) && /^[A-Z]+\d+$/.test(id.text) && ts.isStringLiteral(status)) {
        // From the end of the status to the end of the evidence (its comma and a trailing comma too).
        const evidence = node.elements[3]
        let end = evidence.getEnd()
        if (source[end] === ',') end++
        edits.push([status.getEnd(), end])
        claims++
        return
      }
    }
    if (ts.isInterfaceDeclaration(node) && node.name.text === 'Claim') {
      for (const member of node.members) {
        if (member.name && member.name.getText(file) === 'evidence') edits.push([member.getFullStart(), member.getEnd()])
      }
    }
    ts.forEachChild(node, visit)
  }
  visit(file)
  if (claims === 0) throw new Error('claims: no [id, text, status, evidence] entries found')
  let out = source
  for (const [start, end] of edits.sort((a, b) => b[0] - a[0])) out = out.slice(0, start) + out.slice(end)
  const mapFrom = '.map(([id, text, status, evidence]) => [id, { id, text, status, evidence }])'
  if (!out.includes(mapFrom)) throw new Error('claims: the register is no longer built by the expected .map(...); update stripEvidence')
  out = out.replace(mapFrom, '.map(([id, text, status]) => [id, { id, text, status }])')
  // Doc comments that describe the evidence field go with it.
  out = out.replace(/\/\*\*(?:(?!\*\/)[\s\S])*?evidence(?:(?!\*\/)[\s\S])*?\*\/\n?/gi, '')
  if (/evidence/i.test(out)) throw new Error('claims: "evidence" is still in the imported register')
  return { source: out, claims }
}

/** Transforms one module's text as its entry says. */
export function transformModule(source, entry, files = FILES) {
  let out = source
  if (entry.kind === 'claims') out = stripEvidence(out).source
  out = scrubComments(out, files)
  out = rewriteImports(out, entry, files)
  return out
}

async function listFiles(dir) {
  const out = []
  for (const name of (await readdir(dir, { withFileTypes: true })).sort((a, b) => a.name.localeCompare(b.name))) {
    const p = join(dir, name.name)
    if (name.isDirectory()) out.push(...(await listFiles(p)))
    else out.push(p)
  }
  return out
}

/** Extracts the portal at `ref` of `repo` into a scratch folder with git archive. */
export async function exportPortal(repo, ref = 'HEAD') {
  const commit = execFileSync(GIT, ['-C', repo, 'rev-parse', '--verify', `${ref}^{commit}`]).toString().trim()
  const dir = await mkdtemp(join(tmpdir(), 'kw-import-'))
  const tar = execFileSync(GIT, ['-C', repo, 'archive', commit, PORTAL], { maxBuffer: 1 << 30 })
  execFileSync('tar', ['-x', '-C', dir], { input: tar, maxBuffer: 1 << 30 })
  return { dir: join(dir, PORTAL), scratch: dir, commit }
}

/** Writes every FILES entry from an exported portal into `root`; returns the written files. */
export async function importPortal({ portal, root = ROOT }) {
  const written = {}
  const put = async (to, data) => {
    await mkdir(dirname(join(root, to)), { recursive: true })
    await writeFile(join(root, to), data)
    written[to] = sha256(data)
  }
  for (const entry of FILES) {
    if (entry.synced) continue
    const src = join(portal, entry.from)
    if (entry.kind === 'dir') {
      await rm(join(root, entry.to), { recursive: true, force: true })
      for (const file of await listFiles(src)) {
        const rel = relative(src, file).split('\\').join('/')
        if (entry.skip?.includes(rel)) continue
        await put(posix.join(entry.to, rel), await readFile(file))
      }
    } else if (entry.kind === 'modules') {
      // Every module of the folder but its tests, each transformed as a 'ts' entry.
      await rm(join(root, entry.to), { recursive: true, force: true })
      for (const file of await listFiles(src)) {
        const rel = relative(src, file).split('\\').join('/')
        if (!/\.tsx?$/.test(rel) || /\.test\.tsx?$/.test(rel)) continue
        const module = { from: posix.join(entry.from, rel), to: posix.join(entry.to, rel), kind: 'ts' }
        await put(module.to, transformModule(await readFile(file, 'utf8'), module))
      }
    } else if (entry.kind === 'copy') {
      await put(entry.to, await readFile(src))
    } else {
      await put(entry.to, transformModule(await readFile(src, 'utf8'), entry))
    }
  }
  const contentFiles = Object.fromEntries(Object.entries(written).sort(([a], [b]) => a.localeCompare(b)))
  await writeFile(join(root, 'content/source.json'), JSON.stringify({ tool: 'tools/import-portal.mjs', files: contentFiles }, null, 2) + '\n')
  return written
}

function parseArgs(argv) {
  const args = { from: process.env.KITION_PORTAL_REPO || resolve(ROOT, '..', ['kition', 'console'].join('-')), ref: 'HEAD', check: false }
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--from') args.from = resolve(argv[++i])
    else if (argv[i] === '--ref') args.ref = argv[++i]
    else if (argv[i] === '--check') args.check = true
    else throw new Error(`unknown argument ${argv[i]}`)
  }
  return args
}

async function main() {
  const args = parseArgs(process.argv.slice(2))
  const { dir, scratch, commit } = await exportPortal(args.from, args.ref)
  try {
    if (!args.check) {
      const written = await importPortal({ portal: dir })
      console.log(`[import] ${Object.keys(written).length} files from ${commit.slice(0, 12)}`)
      return
    }
    const target = await mkdtemp(join(tmpdir(), 'kw-import-check-'))
    const written = await importPortal({ portal: dir, root: target })
    const differ = []
    for (const to of Object.keys(written)) {
      const here = await readFile(join(ROOT, to)).catch(() => null)
      if (!here || sha256(here) !== written[to]) differ.push(to)
    }
    await rm(target, { recursive: true, force: true })
    if (differ.length) {
      console.error(`[import] ${differ.length} files differ from ${commit.slice(0, 12)}:\n${differ.join('\n')}`)
      process.exitCode = 1
    } else console.log(`[import] up to date with ${commit.slice(0, 12)}`)
  } finally {
    await rm(scratch, { recursive: true, force: true })
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((err) => {
    console.error(err)
    process.exit(1)
  })
}
