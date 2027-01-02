import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, relative } from 'node:path'
import { describe, expect, it, vi } from 'vitest'
import { BASE_RENAMED, GIT, ROOT, compareVersions, newestVersion, outRoot, platformOf, sha256, sinceTag, sourceRecord, submoduleCommit, writeGroup } from './lib/sync.mjs'
import { AGENT_CLOSED, agentSurface, callShape, checkAgreement, commandChanges, commandHref, commandRecord, editorCommandRecord, editorOnly, editorOnlyEntries, editorOnlyInstead, typeOf, withheldParams } from './sync-commands.mjs'
import { formatsRow, releaseFacts } from './sync-viewer-formats.mjs'
import { settingsPages } from './sync-desktop.mjs'
import { DOCS_LATEST, DOC_GROUPS, HEADERLESS, PAGES, buildVersion, deadLinks, frontMatter, githubSlug, groupSlug, orderGroup, rewriteLink, svgSize, transform, versionLinks, pinKind } from './sync-sdk-docs.mjs'
import { pluginInstall, skillGroup, skillMeta } from './sync-skills.mjs'
import { installLine, platformRecord } from './sync-sdk-release.mjs'
import { cliMissingText, cliRunsOn, cliSystemsText } from '../content/kits/sdk-release-text.mjs'

/** The groups under content/generated/ and the tool that writes each. */
const GROUPS = {
  'content/generated/commands': 'tools/sync-commands.mjs',
  'content/generated/sdk-docs': 'tools/sync-sdk-docs.mjs',
  'content/generated/sdk-docs-versions': 'tools/sync-sdk-docs.mjs',
  'content/generated/sdk-docs-zh': 'tools/sync-sdk-docs.mjs',
  'content/generated/skills': 'tools/sync-skills.mjs',
  'content/generated/viewer-formats': 'tools/sync-viewer-formats.mjs',
  'content/generated/sdk-release': 'tools/sync-sdk-release.mjs',
  'content/generated/desktop-release': 'tools/sync-desktop.mjs',
}

const filesUnder = (dir) => readdirSync(dir).flatMap((name) => (statSync(join(dir, name)).isDirectory() ? filesUnder(join(dir, name)) : [join(dir, name)]))

describe('content/generated', () => {
  it('has a group per sync tool and nothing else', () => {
    expect(readdirSync(join(ROOT, 'content/generated')).sort()).toEqual(Object.keys(GROUPS).map((g) => g.split('/').pop()).sort())
  })

  for (const [group, tool] of Object.entries(GROUPS)) {
    it(`${group}: every file is the one its source.json records, written by ${tool} from public sources`, () => {
      const record = JSON.parse(readFileSync(join(ROOT, group, 'source.json'), 'utf8'))
      expect(record.tool).toBe(tool)
      expect(existsSync(join(ROOT, tool))).toBe(true)
      expect(Array.isArray(record.upstream) && record.upstream.length > 0).toBe(true)
      for (const line of record.upstream) expect(line, line).toMatch(/^(@kition\/|github\.com\/KitionAI\/kition-sdk at sdk-v|github\.com\/KitionPkg\/kition-base at [0-9a-f]{40}: |github\.com\/KitionAI\/kition at v\d|this repository: )/)
      const present = filesUnder(join(ROOT, group)).map((p) => relative(join(ROOT, group), p)).filter((p) => p !== 'source.json').sort()
      expect(present).toEqual(Object.keys(record.files).sort())
      for (const name of present) expect(sha256(readFileSync(join(ROOT, group, name))), name).toBe(record.files[name])
    })
  }

  it('the SDK docs, skills, commands and release are one published release', () => {
    const release = JSON.parse(readFileSync(join(ROOT, 'content/generated/sdk-release/release.json'), 'utf8'))
    const commands = JSON.parse(readFileSync(join(ROOT, 'content/generated/commands/index.json'), 'utf8'))
    const docs = JSON.parse(readFileSync(join(ROOT, 'content/generated/sdk-docs/index.json'), 'utf8'))
    const skills = JSON.parse(readFileSync(join(ROOT, 'content/generated/skills/agent-skills/source.json'), 'utf8'))
    expect(commands.source).toBe(`@kition/kits@${release.packages['@kition/kits']} and @kition/cli@${release.packages['@kition/cli']} (darwin-arm64)`)
    // The docs may be ahead of the release (DOCS_LATEST in tools/sync-sdk-docs.mjs, owner 2026-12-17):
    // then `released` names the release they come after, and that release is the older version.
    const releasedDocs = `kition-sdk@${release.sdk.tag} (${release.sdk.commit.slice(0, 7)})`
    expect(docs.released ?? docs.source).toBe(releasedDocs)
    if (docs.released) {
      expect(docs.source).toMatch(new RegExp(`^kition-sdk@[0-9a-f]{7} \\(\\d+\\.\\d+\\.\\d+, after ${release.sdk.tag}\\)$`))
      const versions = JSON.parse(readFileSync(join(ROOT, 'content/generated/sdk-docs-versions/index.json'), 'utf8'))
      expect(versions.versions.find((v) => v.released && !v.latest)?.source).toBe(releasedDocs)
    }
    expect(skills.source).toBe(releasedDocs)
    expect(Object.fromEntries(commands.kits.map((k) => [k.kit, k.version]))).toEqual(Object.fromEntries(release.kits.map((k) => [k.kit, k.version])))
  })
})

describe('tools/lib/sync.mjs', () => {
  it('orders versions and takes the newest of a kit', () => {
    expect(compareVersions('0.1.10', '0.1.9')).toBeGreaterThan(0)
    expect(newestVersion({ versions: { '0.1.0': {}, '0.1.10': {}, '0.1.9': {} } })).toBe('0.1.10')
    expect(newestVersion({ versions: {} })).toBeNull()
    expect(newestVersion(undefined)).toBeNull()
    expect(platformOf('darwin', 'arm64')).toBe('darwin-arm64')
    expect(platformOf('win32', 'x64')).toBe('win32-x64')
  })

  it('writes a group with its source.json, removes what it no longer writes, and --check lists every difference', async () => {
    const root = mkdtempSync(join(tmpdir(), 'kw-sync-test-'))
    const group = 'content/generated/x'
    const first = await writeGroup({ root, group, files: { 'a.json': '{}\n', 'old.md': 'old' }, upstream: ['@kition/x@1'], tool: 'tools/sync-x.mjs' })
    expect(first.sort()).toEqual([`${group}/a.json`, `${group}/old.md`, `${group}/source.json`])
    expect(JSON.parse(readFileSync(join(root, group, 'source.json'), 'utf8'))).toEqual({ upstream: ['@kition/x@1'], tool: 'tools/sync-x.mjs', files: { 'a.json': sha256('{}\n'), 'old.md': sha256('old') } })
    expect(await writeGroup({ root, group, files: { 'a.json': '{}\n', 'old.md': 'old' }, upstream: ['@kition/x@1'], tool: 'tools/sync-x.mjs', check: true })).toEqual([])
    writeFileSync(join(root, group, 'a.json'), 'edited by hand')
    const differ = await writeGroup({ root, group, files: { 'a.json': '{}\n' }, upstream: ['@kition/x@1'], tool: 'tools/sync-x.mjs', check: true })
    expect(differ.sort()).toEqual([`${group}/a.json`, `${group}/old.md (no longer written)`, `${group}/source.json`])
    await writeGroup({ root, group, files: { 'a.json': '{}\n' }, upstream: ['@kition/x@1'], tool: 'tools/sync-x.mjs' })
    expect(existsSync(join(root, group, 'old.md'))).toBe(false)
    expect(sourceRecord({ upstream: [], tool: 't', files: { b: 'x', a: 'y' } })).toBe(`${JSON.stringify({ upstream: [], tool: 't', files: { a: sha256('y'), b: sha256('x') } }, null, 2)}\n`)
  })
})

describe('tools/lib/sync.mjs --out', () => {
  it('writes a dry run elsewhere, never over this repository', () => {
    expect(outRoot(['node', 'x'])).toBeNull()
    expect(outRoot(['node', 'x', '--out', '/tmp/kw-out'])).toBe('/tmp/kw-out')
    expect(() => outRoot(['node', 'x', '--out'])).toThrow(/needs a folder/)
    expect(() => outRoot(['node', 'x', '--out', ROOT])).toThrow(/this repository/)
  })
})

describe('tools/sync-commands.mjs', () => {
  it('keeps from agents what the manifest\'s agent.editorOnly and Kition\'s defaults keep', () => {
    const entries = editorOnlyEntries({ editorOnly: { 'shape.insert': 'drawing.insert', 'effect.*': 'effect.apply', 'text.mark#units': 'characters', 'page.add#*': 'page.add {name?}' } })
    expect(editorOnly(entries, 'shape.insert')).toBe(true)
    expect(editorOnly(entries, 'drawing.insert')).toBe(false)
    expect(editorOnly(entries, 'effect.blur')).toBe(true)
    expect(editorOnly(entries, 'effect.color.curves')).toBe(true)
    expect(editorOnly(entries, 'effects.list')).toBe(false)
    expect(editorOnly(entries, 'effect')).toBe(false)
    // Kition closes the reads its tools do in every kit.
    for (const id of ['file.inspect', 'file.render', 'file.export']) expect(editorOnly(entries, id)).toBe(true)
    expect(editorOnly(entries, 'file.properties')).toBe(false)
    expect(withheldParams(entries, 'text.mark')).toEqual(['units'])
    expect(withheldParams(entries, 'page.add')).toEqual([])
    expect(withheldParams(entries, 'comment.add').sort()).toEqual(['author', 'created', 'name'])
    expect(withheldParams(entries, 'edit.undo')).toEqual(['scope'])
    expect(AGENT_CLOSED).toContain('comment.edit#author')
    // `false` opens one of Kition's defaults, an exact key wins over its family, and nothing else may be `false`.
    const opened = editorOnlyEntries({ editorOnly: { 'file.render': false, 'edit.undo#scope': false, 'file.*': 'x_inspect' } })
    expect(editorOnly(opened, 'file.render')).toBe(false)
    expect(editorOnly(opened, 'file.inspect')).toBe(true)
    expect(editorOnly(opened, 'file.save')).toBe(true)
    expect(withheldParams(opened, 'edit.undo')).toEqual([])
    // Who a comment is by is the caller: no manifest opens it.
    expect(withheldParams(editorOnlyEntries({ editorOnly: { 'comment.add#name': false, 'comment.add#created': false } }), 'comment.add').sort()).toEqual(['author', 'name'])
    expect(() => editorOnlyEntries({ editorOnly: { 'shape.insert': false } })).toThrow(/only opens/)
    expect(() => editorOnlyEntries({ editorOnly: { 'shape.insert': '' } })).toThrow(/uses instead/)
    expect(() => editorOnlyEntries({ exclude: ['a'] })).toThrow(/agent.exclude/)
    expect(editorOnlyEntries(undefined).map(([key]) => key)).toEqual(AGENT_CLOSED)
  })

  it('takes the agent surface from the catalogue: no editor-only command, no withheld parameter', () => {
    const catalogue = [
      { id: 'comment.add', params: { type: 'object', properties: { anchor: {}, body: {}, author: {}, created: {} }, required: ['anchor', 'body', 'author'] } },
      { id: 'file.inspect', params: { properties: {} } },
      { id: 'shape.insert', params: { properties: {} } },
      { id: 'drawing.insert', params: { properties: { kind: {} }, required: ['kind'] } },
    ]
    expect(agentSurface(catalogue, { editorOnly: { 'shape.insert': 'drawing.insert {kind: "shape"}' } })).toEqual([
      { id: 'comment.add', params: { type: 'object', properties: { anchor: {}, body: {} }, required: ['anchor', 'body'] } },
      { id: 'drawing.insert', params: { properties: { kind: {} }, required: ['kind'] } },
    ])
    expect(catalogue[0].params.properties.author).toEqual({})
  })

  it('writes a call shape with typed placeholders for the required parameters only', () => {
    const params = { type: 'object', properties: { level: { type: 'integer' }, heading: { type: 'array', items: { type: 'string' } }, style: { enum: ['atx'] } }, required: ['level', 'heading'] }
    expect(callShape('note', 'md', 'heading.setLevel', params)).toBe('note_run {\n  "path": "<file>.md",\n  "steps": [{ "command": "heading.setLevel", "params": { "level": <integer>, "heading": <string[]> } }]\n}')
    expect(callShape('note', 'md', 'outline.read', { type: 'object', properties: {} })).toContain('[{ "command": "outline.read" }]')
    expect(typeOf({ anyOf: [{ type: 'string' }, { type: 'null' }] })).toBe('string | null')
    expect(typeOf({ type: 'array', items: { enum: ['a', 'b'] } })).toBe('("a" | "b")[]')
  })

  it('fails when the kit, the catalogue and the manifest disagree', () => {
    const catalogue = [
      { id: 'a', params: { properties: { x: {} }, required: ['x'] } },
      { id: 'b', params: { properties: {}, required: [] } },
    ]
    expect(checkAgreement('k', catalogue, [{ id: 'a', params: { properties: { x: {} }, required: ['x'] } }, { id: 'b', params: { properties: {} } }])).toEqual([])
    expect(checkAgreement('k', catalogue, [{ id: 'a', params: { properties: { x: {} }, required: [] } }])).toEqual([
      'k: b is in the catalogue and offered to agents, but the kit does not answer it',
      'k: a: required parameters differ (catalogue x; kit )',
    ])
    expect(checkAgreement('k', catalogue.slice(0, 1), [{ id: 'c', params: {} }])[1]).toBe('k: the kit answers c, which the catalogue lacks or Kition keeps from agents')
    // The surface Kition offers agents still has to match what kition lists, parameter by parameter.
    const surface = agentSurface([{ id: 'comment.add', params: { properties: { body: {}, author: {} } } }, { id: 'file.inspect', params: {} }], {})
    expect(checkAgreement('k', surface, [{ id: 'comment.add', params: { properties: { body: {} } } }])).toEqual([])
    expect(checkAgreement('k', surface, [{ id: 'comment.add', params: { properties: { body: {}, author: {} } } }, { id: 'file.inspect', params: {} }])).toEqual([
      'k: the kit answers file.inspect, which the catalogue lacks or Kition keeps from agents',
      'k: comment.add: parameters differ (catalogue body; kit author,body)',
    ])
  })

  it('takes title, schemas and targets from the kit and mutates from the catalogue', () => {
    const record = commandRecord(
      { kit: 'note', prefix: 'note', extension: 'md' },
      { mutates: true, params: { type: 'object', properties: {} } },
      { id: 'task.toggle', title: 'Toggle a task', description: 'Checks a task.', params: { type: 'object', properties: { task: { type: 'string' } }, required: ['task'] }, output: { type: 'object' }, targets: { param: 'task', takes: 'one id' } },
    )
    expect(record).toMatchObject({ id: 'task.toggle', title: 'Toggle a task', mutates: true, result: { type: 'object' }, targets: { param: 'task', takes: 'one id' }, url: '/docs/kits/note/commands/task.toggle' })
    expect(commandHref('note', 'a b')).toBe('/docs/kits/note/commands/a%20b')
  })

  it('records an editor command with what the manifest gives an agent instead', () => {
    const agent = { editorOnly: { 'effect.*': 'effect.apply', 'effect.color.*': 'adjust.run', 'shape.insert': 'drawing.insert' } }
    expect(editorOnlyInstead(agent, 'shape.insert')).toBe('drawing.insert')
    expect(editorOnlyInstead(agent, 'effect.blur')).toBe('effect.apply')
    expect(editorOnlyInstead(agent, 'effect.color.curves')).toBe('adjust.run')
    expect(editorOnlyInstead(agent, 'file.render')).toBeNull()
    const record = editorCommandRecord(
      { kit: 'photo', agent },
      { id: 'effect.blur', title: 'Blur', description: 'Blurs a layer.', mutates: true, params: { type: 'object', properties: {} }, output: { type: 'object' }, menu: ['Filter'], shortcut: null, enabled: false, group: 'effect' },
    )
    expect(record).toEqual({ id: 'effect.blur', title: 'Blur', description: 'Blurs a layer.', mutates: true, params: { type: 'object', properties: {} }, result: { type: 'object' }, menu: ['Filter'], shortcut: null, instead: 'effect.apply', url: '/docs/kits/photo/commands/effect.blur' })
  })

  it('lists the commands two snapshots differ by', () => {
    expect(commandChanges(['a', 'b'], ['b', 'c', 'd'])).toEqual({ added: ['c', 'd'], removed: ['a'] })
  })
})

describe('tools/sync-viewer-formats.mjs', () => {
  it('splits a manifest\'s formats by role, lower case and without dots', () => {
    expect(formatsRow('pdf', { id: 'kit.pdf', name: 'PDF', formats: [{ extensions: ['.PDF'] }, { role: 'view', extensions: ['xps', 'pdf'] }] }, 'abc1234')).toEqual({ kit: 'pdf', id: 'kit.pdf', name: 'PDF', edit: ['pdf'], view: ['xps'], source: 'kition-pdf@abc1234' })
    expect(() => formatsRow('x', { formats: [] }, 'abc')).toThrow(/no formats/)
  })

  it('reads a manifest\'s exports, each once, and its KHP level', () => {
    expect(releaseFacts({ id: 'kit.film', level: 'basic', exports: [{ extension: 'mp4' }, { extension: '.MOV' }, { extension: 'mp4' }] })).toEqual({ exports: ['mp4', 'mov'], level: 'basic' })
    expect(releaseFacts({ id: 'kit.x', level: 'agent-ready' })).toEqual({ exports: [], level: 'agent-ready' })
    expect(() => releaseFacts({ id: 'kit.x' })).toThrow(/no KHP level/)
  })
})

describe('tools/sync-desktop.mjs', () => {
  it('names the Settings pages in the registry\'s order, and refuses one without a label', () => {
    const registry = "const settingsSections = [\n  { key: 'general' },\n  { key: 'models', settingKeys: ['a'] },\n] as const satisfies\n[{ key: 'other' }]"
    expect(settingsPages(registry, { sections: { general: { label: 'General' }, models: { label: 'Models & providers' } } })).toEqual(['General', 'Models & providers'])
    expect(() => settingsPages(registry, { sections: { general: { label: 'General' } } })).toThrow(/models/)
  })
})

describe('tools/sync-sdk-docs.mjs', () => {
  it('points sibling guides at the site and other files at GitHub at the release tag', () => {
    expect(rewriteLink('embed.md#drafts', 'agent', 'sdk-v0.1.2')).toBe('/docs/embed#drafts')
    expect(rewriteLink('README.md', 'agent', 'sdk-v0.1.2')).toBe('/docs')
    expect(rewriteLink('cli.md#your-agent', 'agent', 'sdk-v0.1.2')).toBe('/docs/cli#your-agent')
    expect(rewriteLink('gateway-page.md#the-page', 'agent', 'sdk-v0.1.2')).toBe('https://github.com/KitionAI/kition-sdk/blob/sdk-v0.1.2/docs/sdk/gateway-page.md#the-page')
    expect(rewriteLink('../../examples/agent-mcp', 'agent', 'sdk-v0.1.2')).toBe('https://github.com/KitionAI/kition-sdk/tree/sdk-v0.1.2/examples/agent-mcp')
    expect(rewriteLink('#open-embed-agentport', 'agent', 'sdk-v0.1.2')).toBe('#agent-port')
    expect(githubSlug('Open embed (agentPort)')).toBe('open-embed-agentport')
  })

  it('points a guide\'s images at /docs/images/ and reads an SVG\'s size', () => {
    expect(rewriteLink('images/architecture.svg', 'architecture', 'sdk-v0.2.6')).toBe('/docs/images/architecture.svg')
    const { body } = transform({ slug: 'architecture' }, '# T\n\n![The pieces](images/a.svg)\n', 'sdk-v0.2.6')
    expect(body).toBe('![The pieces](/docs/images/a.svg)\n')
    expect(svgSize('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 650" width="960" height="650">')).toEqual({ width: 960, height: 650 })
    expect(svgSize('<svg viewBox="0 0 400 300">')).toEqual({ width: 400, height: 300 })
    expect(() => svgSize('<svg>')).toThrow(/width and height/)
  })

  it('pins the latest docs to a full commit with a version, and keeps an older version\'s links in it', () => {
    if (DOCS_LATEST) {
      expect(DOCS_LATEST.version).toMatch(/^\d+\.\d+\.\d+$/)
      expect(DOCS_LATEST.commit).toMatch(/^[0-9a-f]{40}$/)
    }
    const md = '[Embed](/docs/embed#drafts), [Docs](/docs), [Note](/docs/kits/note), [fig](/docs/images/a.svg)\n```\n[x](/docs/embed)\n```\n'
    expect(versionLinks(md, '/docs/0.2.6')).toBe('[Embed](/docs/0.2.6/embed#drafts), [Docs](/docs/0.2.6), [Note](/docs/kits/note), [fig](/docs/images/a.svg)\n```\n[x](/docs/embed)\n```\n')
    expect(versionLinks(md, '/docs')).toBe(md)
  })

  it('docs-sites-1231: a pin of the released version shows a later text of its docs, and nothing that is not released', () => {
    const pin = { version: '0.2.8', commit: 'a'.repeat(40) }
    expect(pinKind(null, '0.2.8')).toBe('released')
    expect(pinKind(pin, '0.2.7')).toBe('ahead')
    expect(pinKind(pin, '0.2.8', ['docs/sdk/errors.md', 'cases/regressions/x/case.yaml', 'features.yaml', 'tools/errors-page.test.mjs'])).toBe('same')
    // Code, a package, the submodule and a tool are the next release's.
    for (const file of ['packages/embed/src/errors.ts', 'base', 'sdk.json', 'tools/sdk-bundle.mjs', 'crates/x/tests/docs/a.rs']) expect(() => pinKind(pin, '0.2.8', ['docs/sdk/errors.md', file]), file).toThrow(new RegExp(`not only the docs of 0\\.2\\.8[\\s\\S]*\n${file}$`))
    expect(() => pinKind(pin, '0.2.9')).toThrow(/older than the released 0\.2\.9/)
    // What is in the repository: a pin names the text's commit, and that is where the pages' links to GitHub go.
    const docs = JSON.parse(readFileSync(join(ROOT, 'content/generated/sdk-docs/index.json'), 'utf8'))
    const { latest, versions } = JSON.parse(readFileSync(join(ROOT, 'content/generated/sdk-docs-versions/index.json'), 'utf8'))
    const shown = versions.find((v) => v.latest)
    expect(shown).toMatchObject({ id: latest, source: docs.text ?? docs.source })
    if (DOCS_LATEST) expect(shown).toMatchObject({ id: DOCS_LATEST.version, source: expect.stringContaining(`kition-sdk@${DOCS_LATEST.commit.slice(0, 7)} `) })
    if (docs.text) expect(versions).toEqual([expect.objectContaining({ released: true })])
    // A Chinese page's link to a page of the docs stays on the site at its heading, as the English one's does.
    const zh = readFileSync(join(ROOT, `content/generated/sdk-docs-zh/${latest}/agent.md`), 'utf8')
    expect(zh).toContain('](/docs/platform/sets/agent#6-recover)')
    expect(zh).not.toMatch(/kition-(?:base|sdk)\/blob\/main\/docs\/(?:sdk|platform|standards|architecture)\//)
  })

  it('docs-sites-1231: what a commit changed since a tag includes a moved submodule, and a moved tag is seen', () => {
    const dir = mkdtempSync(join(tmpdir(), 'since-tag-'))
    try {
      const work = join(dir, 'work')
      const env = { ...process.env, GIT_CONFIG_GLOBAL: join(dir, 'config'), GIT_CONFIG_NOSYSTEM: '1', GIT_AUTHOR_NAME: 't', GIT_AUTHOR_EMAIL: 't@example.com', GIT_COMMITTER_NAME: 't', GIT_COMMITTER_EMAIL: 't@example.com' }
      // A computer whose git is told not to show submodules.
      writeFileSync(join(dir, 'config'), '[diff]\n\tignoreSubmodules = all\n[uploadpack]\n\tallowFilter = true\n\tallowAnySHA1InWant = true\n')
      vi.stubEnv('GIT_CONFIG_GLOBAL', env.GIT_CONFIG_GLOBAL)
      const git = (...args) => execFileSync(GIT, ['-C', work, ...args], { encoding: 'utf8', env }).trim()
      mkdirSync(join(work, 'docs'), { recursive: true })
      git('init', '--quiet')
      const commit = (page, base) => {
        writeFileSync(join(work, 'docs', 'a.md'), page)
        git('add', 'docs/a.md')
        git('update-index', '--add', '--cacheinfo', `160000,${base.repeat(40)},base`)
        git('commit', '--quiet', '-m', page)
        return git('rev-parse', 'HEAD')
      }
      const first = commit('one', '1')
      git('tag', '-a', 'v1', '-m', 'v1')
      const docs = commit('two', '1')
      const moved = commit('three', '2')
      const history = join(dir, 'history.git')
      const since = (at) => sinceTag('v1', at, `file://${work}`, history)
      expect(since(docs)).toEqual({ release: first, descends: true, changed: ['docs/a.md'] })
      expect(since(moved)).toEqual({ release: first, descends: true, changed: ['base', 'docs/a.md'] })
      git('tag', '-f', '-a', 'v1', '-m', 'v1 later', docs)
      expect(since(moved)).toEqual({ release: docs, descends: true, changed: ['base', 'docs/a.md'] })
      git('tag', '-f', '-a', 'v1', '-m', 'v1 again', moved)
      expect(since(docs)).toEqual({ release: moved, descends: false, changed: ['base', 'docs/a.md'] })
    } finally {
      vi.unstubAllEnvs()
      rmSync(dir, { recursive: true, force: true })
    }
  })

  it('fails when a cut no longer matches, and finds links to no docs heading', () => {
    expect(() => transform({ slug: 'x', source: 'x.md', cut: ['gone'] }, '# T\n\ntext\n', 'sdk-v0')).toThrow(/cut no longer matches/)
    const { body, headings } = transform({ slug: 'collab' }, '# T\n\n## Rooms\n\nSee [the guide](embed.md#nowhere).\n', 'sdk-v0')
    expect(headings).toEqual([{ depth: 2, text: 'Rooms', id: 'rooms' }])
    expect(deadLinks([{ slug: 'collab', headings, body }, { slug: 'embed', headings: [], body: '' }])).toEqual(['collab: /docs/embed#nowhere'])
  })

  it('keeps the guides at their addresses, in their order', () => {
    expect(PAGES.map((p) => p.slug)).toEqual(['overview', 'architecture', 'one-way', 'agents-why', 'khp', 'kca', 'kdm', 'quick-start', 'embed', 'url', 'viewer', 'comments', 'document-data', 'script', 'headless', 'cli', 'hosts', 'agent', 'errors', 'collab', 'distribution'])
    // No group's root is a guide's address (the group's other pages are under /docs/<group>/).
    const guides = new Set(PAGES.map((p) => p.slug))
    for (const g of DOC_GROUPS) expect(guides.has(g.root), g.root).toBe(false)
    expect(DOC_GROUPS.map((g) => g.id)).toEqual(['architecture', 'standards', 'platform'])
  })

  it('strips a page\'s front matter and reads its flat keys', () => {
    const raw = '---\nlayer: contract\nsummary: The rules of a set: M and C.\nread-when: You change it.\nrules: C1-C16\n---\n\n# `KitModel 1.2`: the model\n\nBody.\n'
    expect(frontMatter(raw)).toEqual({ meta: { layer: 'contract', summary: 'The rules of a set: M and C.', 'read-when': 'You change it.', rules: 'C1-C16' }, body: '# `KitModel 1.2`: the model\n\nBody.\n' })
    expect(frontMatter('# T\n\n---\n\nx\n')).toEqual({ meta: null, body: '# T\n\n---\n\nx\n' })
    expect(() => frontMatter('---\nnot a pair\n---\n# T\n')).toThrow(/key: value/)
    // A guide's header is dropped with its title.
    expect(transform({ slug: 'kdm' }, '---\nlayer: architecture\nsummary: S.\n---\n\n# KDM\n\nText.\n', 'sdk-v0').body).toBe('Text.\n')
  })

  it('gives a group\'s pages their addresses, subfolders included', () => {
    expect(groupSlug('platform', 'index.md')).toBe('platform')
    expect(groupSlug('platform', 'sets/model.md')).toBe('platform/sets/model')
    expect(groupSlug('platform', 'reference/UI-Protocol.md')).toBe('platform/reference/ui-protocol')
    expect(groupSlug('platform', 'kits/README.md')).toBe('platform/kits')
    expect(groupSlug('standards', 'README.md')).toBe('standards')
    expect(groupSlug('standards', 'vocabulary-lock.md')).toBe('standards/vocabulary-lock')
    // The guide "architecture" keeps /docs/architecture: the map is /docs/architecture/map.
    expect(groupSlug('architecture', 'README.md')).toBe('architecture/map')
    expect(groupSlug('architecture', 'layers.md')).toBe('architecture/layers')
    expect(() => groupSlug('platform', 'a b.md')).toThrow(/address/)
  })

  it('orders a group: its index, then the pages in the order the index links them, then the rest alphabetically', () => {
    const index = '# P\n\n[c](c.md), [a](sets/a.md#x), [c again](c.md#y), [out](../sdk/kdm.md), [web](https://x.y/b.md)\n\n```\n[b](b.md)\n```\n'
    expect(orderGroup(['b.md', 'index.md', 'sets/a.md', 'c.md', 'a.md'], index)).toEqual(['index.md', 'c.md', 'sets/a.md', 'a.md', 'b.md'])
    expect(orderGroup(['z.md', 'm.md'], '')).toEqual(['m.md', 'z.md'])
  })

  /** kition-sdk at a commit, in memory: `read` a file, `list` the files under a folder. */
  const fakeSdk = (tree) => ({
    read: async (rel) => {
      if (!(rel in tree)) throw new Error(`ENOENT ${rel}`)
      return tree[rel]
    },
    list: async (dir) => Object.keys(tree).filter((p) => p.startsWith(`${dir}/`)).map((p) => p.slice(dir.length + 1)),
  })
  const header = (summary) => `---\nlayer: contract\nsummary: ${summary}\nread-when: Always.\n---\n\n`
  // The overview without its cut (the passage is not in these pages).
  const GUIDES = PAGES.filter((p) => ['overview', 'kdm'].includes(p.slug)).map((p) => ({ ...p, cut: undefined }))
  const tree = () => ({
    'docs/sdk/README.md': `${header('The guides.')}# Kition SDK\n\n## Ways in\n\nThe [platform](../platform/index.md) and [the map](../architecture/README.md).\n`,
    'docs/README.md': `${header('The docs folder.')}# Kition docs\n\nNot a page of the site.\n`,
    'docs/sdk/kdm.md': `${header('KDM.')}# KDM: storage\n\n## Objects\n\nSee [the data model](../platform/sets/model.md#schema) and [comments](comments.md).\n`,
    'docs/architecture/README.md': `${header('The map: the layers.')}# Kition architecture: the map\n\n## Layers\n\n[KDM](../sdk/kdm.md#objects), [ways in](../sdk/README.md#ways-in), [all docs](../README.md#ways-in), [requirements](../platform/index.md#51-where-each-requirement-lives), [dev](../development.md#the-vocabulary-gate), [schemas](../../schemas/shared-types.json).\n`,
    'docs/platform/index.md': `${header('The directory.')}# Kition kit platform\n\n![Layers](layers.svg)\n\n## 5. Map\n\n[model](sets/model.md), [shared](shared-types.md), [host](kits/host.md).\n\n### 5.1 Where each requirement lives\n\n[up](#5-map).\n`,
    'docs/platform/layers.svg': '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 400"></svg>',
    'docs/platform/sets/model.md': `${header('The KDM rules: M and C.')}# \`KitModel 1.2\`: the Kit Data Model\n\n## Schema\n\nBack to [the index](../index.md#5-map) and [the host](../kits/host.md).\n`,
    'docs/platform/kits/host.md': `${header('The host contract.')}# Host contract\n\n## H rules\n\nText.\n`,
    'docs/platform/conformance.md': `${header('Conformance per set.')}# Conformance\n\nText.\n`,
    'docs/platform/shared-types.md': '# Shared types\n\nGenerated.\n\n## kdm.AssetRef\n\nBytes.\n',
  })

  it('builds the latest version with the architecture, standards and platform groups', async () => {
    const { files, index, site } = await buildVersion({ sdk: fakeSdk(tree()), label: 'test', ref: 'abc123', prefix: '/docs', images: true, groups: true, pages: GUIDES })
    expect(index.map((p) => p.slug)).toEqual(['overview', 'kdm', 'architecture/map', 'platform', 'platform/sets/model', 'platform/shared-types', 'platform/kits/host', 'platform/conformance'])
    expect(index.map((p) => p.order)).toEqual([0, 1, 2, 3, 4, 5, 6, 7])
    // A guide keeps its own title and description; a group page takes them from its heading and its summary.
    expect(index[0]).toMatchObject({ title: PAGES[0].title, nav: 'Overview', description: PAGES[0].description, source: 'kition-sdk docs/sdk/README.md' })
    expect(index[0].group).toBeUndefined()
    expect(index.find((p) => p.slug === 'platform/sets/model')).toMatchObject({ title: 'KitModel 1.2: the Kit Data Model', nav: 'KitModel 1.2', description: 'The KDM rules: M and C.', source: 'kition-sdk docs/platform/sets/model.md', group: 'platform' })
    expect(index.find((p) => p.slug === 'architecture/map')).toMatchObject({ title: 'Kition architecture: the map', nav: 'Kition architecture', group: 'architecture' })
    // A page without a header on the allowlist: its description is the one the list gives.
    expect(index.find((p) => p.slug === 'platform/shared-types').description).toBe(HEADERLESS['platform/shared-types.md'])
    // The front matter and the title are not in the page's Markdown.
    expect(files['platform/sets/model.md']).not.toMatch(/summary:|^# /m)
    expect(files['platform/sets/model.md']).toMatch(/^<!-- Generated by tools\/sync-sdk-docs\.mjs from kition-sdk docs\/platform\/sets\/model\.md \(test\)/)
    // Links between the groups and the guides, with their anchors (a GitHub heading slug becomes the page's id).
    // kition-sdk's docs/README.md is no page: a link to it goes to /docs.
    expect(files['architecture/map.md']).toContain('[KDM](/docs/kdm#objects), [ways in](/docs#ways-in), [all docs](/docs#ways-in), [requirements](/docs/platform#5-1-where-each-requirement-lives)')
    expect(files['architecture/map.md']).toContain('[dev](https://github.com/KitionAI/kition-sdk/blob/abc123/docs/development.md#the-vocabulary-gate), [schemas](https://github.com/KitionAI/kition-sdk/blob/abc123/schemas/shared-types.json)')
    expect(files['overview.md']).toContain('The [platform](/docs/platform) and [the map](/docs/architecture/map).')
    expect(files['kdm.md']).toContain('[the data model](/docs/platform/sets/model#schema) and [comments](https://github.com/KitionAI/kition-sdk/blob/abc123/docs/sdk/comments.md)')
    expect(files['platform/sets/model.md']).toContain('[the index](/docs/platform#5-map) and [the host](/docs/platform/kits/host)')
    expect(files['platform.md']).toContain('[model](/docs/platform/sets/model), [shared](/docs/platform/shared-types), [host](/docs/platform/kits/host)')
    expect(files['platform.md']).toContain('[up](#5-map)')
    // A figure of a group page is copied and served under /docs/images/<group>/.
    expect(files['platform.md']).toContain('![Layers](/docs/images/platform/layers.svg)')
    expect(files['images/platform/layers.svg']).toBe(tree()['docs/platform/layers.svg'])
    expect(index.find((p) => p.slug === 'platform').images).toEqual([{ src: '/docs/images/platform/layers.svg', width: 800, height: 400 }])
    // Standards has no folder at this commit: no pages, no error.
    expect(index.some((p) => p.group === 'standards')).toBe(false)
    expect(site.get('docs/platform/sets/model.md').slug).toBe('platform/sets/model')
  })

  it('names kition-base for the pages of the submodule, and links its other files there', async () => {
    const pages = tree()
    const shared = 'f'.repeat(40)
    // The two repositories' pages link to each other's by address, at main.
    pages['docs/sdk/kdm.md'] = `${header('KDM.')}# KDM: storage\n\n## Objects\n\nSee [the data model](https://github.com/KitionPkg/kition-base/blob/main/docs/platform/sets/model.md#schema) and [notes](https://github.com/KitionPkg/kition-base/blob/main/docs/development.md).\n`
    pages['docs/platform/conformance.md'] = `${header('Conformance per set.')}# Conformance\n\nSee [KDM](https://github.com/KitionAI/kition-sdk/blob/main/docs/sdk/kdm.md#objects).\n`
    const sdk = { ...fakeSdk(pages), base: { commit: shared, has: (rel) => !rel.startsWith('docs/sdk/') } }
    const { files, index } = await buildVersion({ sdk, label: 'test', ref: 'abc123', prefix: '/docs', images: true, groups: true, pages: GUIDES })
    expect(index.find((p) => p.slug === 'platform/sets/model').source).toBe('kition-base docs/platform/sets/model.md')
    expect(index.find((p) => p.slug === 'kdm').source).toBe('kition-sdk docs/sdk/kdm.md')
    expect(files['platform/sets/model.md']).toMatch(/^<!-- Generated by tools\/sync-sdk-docs\.mjs from kition-base docs\/platform\/sets\/model\.md \(test\)\. Do not edit; edit kition-base and re-run\. -->/)
    expect(files['architecture/map.md']).toContain(`[dev](https://github.com/KitionPkg/kition-base/blob/${shared}/docs/development.md#the-vocabulary-gate), [schemas](https://github.com/KitionPkg/kition-base/blob/${shared}/schemas/shared-types.json)`)
    expect(files['kdm.md']).toContain('[the data model](/docs/platform/sets/model#schema) and [notes](https://github.com/KitionPkg/kition-base/blob/main/docs/development.md)')
    expect(files['platform/conformance.md']).toContain('[KDM](/docs/kdm#objects)')
  })

  it("reads the submodule's commit from a listing of the tree", () => {
    expect(submoduleCommit(`160000 commit ${'a'.repeat(40)}\tbase\n`)).toBe('a'.repeat(40))
    expect(submoduleCommit('')).toBeNull()
    expect(submoduleCommit(`040000 tree ${'a'.repeat(40)}\tbase\n`)).toBeNull()
  })

  it('reads a commit of Kition Base that has a new id under the new one, and names a full id on both sides', () => {
    expect(Object.keys(BASE_RENAMED).length).toBeGreaterThan(0)
    for (const [old, now] of Object.entries(BASE_RENAMED)) {
      expect(old).toMatch(/^[0-9a-f]{40}$/)
      expect(now).toMatch(/^[0-9a-f]{40}$/)
      expect(Object.keys(BASE_RENAMED)).not.toContain(now)
    }
  })

  it('fails on a group page without a header, naming it, and on a link to a heading its page lacks', async () => {
    const noHeader = { ...tree(), 'docs/platform/kits/levels.md': '# Kit conformance levels\n\nText.\n' }
    await expect(buildVersion({ sdk: fakeSdk(noHeader), label: 't', ref: 'abc', prefix: '/docs', images: false, groups: true, pages: GUIDES })).rejects.toThrow(/platform\/kits\/levels\.md/)
    const deadAnchor = { ...tree(), 'docs/platform/conformance.md': `${header('C.')}# Conformance\n\nSee [the schema](sets/model.md#no-such-heading).\n` }
    await expect(buildVersion({ sdk: fakeSdk(deadAnchor), label: 't', ref: 'abc', prefix: '/docs', images: false, groups: true, pages: GUIDES })).rejects.toThrow(/platform\/conformance: \/docs\/platform\/sets\/model#no-such-heading/)
  })

  it('builds an older version from its guides only: its links into the platform go to GitHub at its tag', async () => {
    const { files, index } = await buildVersion({ sdk: fakeSdk(tree()), label: 'old', ref: 'sdk-v0.2.6', prefix: '/docs/0.2.6', images: false, groups: false, pages: GUIDES })
    expect(index.map((p) => p.slug)).toEqual(['overview', 'kdm'])
    expect(files['overview.md']).toContain('The [platform](https://github.com/KitionAI/kition-sdk/blob/sdk-v0.2.6/docs/platform/index.md) and [the map](https://github.com/KitionAI/kition-sdk/blob/sdk-v0.2.6/docs/architecture/README.md).')
    expect(Object.keys(files).some((f) => f.startsWith('platform'))).toBe(false)
  })
})

describe('tools/sync-skills.mjs', () => {
  it('reads the plugin install commands, the skill front matter and its group', () => {
    const readme = '# P\n\n## Install\n\nFrom a checkout:\n\n```sh\nclaude plugin install x@y\n```\n\nMore.\n\n## Next\n'
    expect(pluginInstall(readme)).toEqual({ lead: 'From a checkout:', commands: 'claude plugin install x@y' })
    expect(() => pluginInstall('# P\n')).toThrow(/Install/)
    expect(skillMeta('---\nname: kition-kits\ndescription: "Edit files."\n---\n# x')).toEqual({ name: 'kition-kits', description: 'Edit files.' })
    expect(skillGroup('note-editing')).toEqual({ group: 'kit', kit: 'note' })
    expect(skillGroup('drafts-merge')).toEqual({ group: 'drafts', kit: null })
    expect(() => skillGroup('other')).toThrow()
  })
})

describe('tools/sync-sdk-release.mjs and how the sites say it', () => {
  const release = (platforms) => ({ packages: { '@kition/cli': '9.9.9' }, cli: { platforms: platforms.map((p) => ({ platform: p, libc: p.startsWith('linux') ? ['glibc'] : [] })) } })

  it('reads the install command an install script gives in its header', () => {
    expect(installLine('#!/bin/sh\n# Installs.\n#\n#   curl -fsSL https://unpkg.com/@kition/cli/dist/install.sh | sh\n#   curl -fsSL https://unpkg.com/@kition/cli/dist/install.sh | sh -s -- 0.1.0     # a version\n', 'sh')).toBe('curl -fsSL https://unpkg.com/@kition/cli/dist/install.sh | sh')
    expect(installLine('# x\n#   irm https://unpkg.com/@kition/cli/dist/install.ps1 | iex\n', 'ps1')).toBe('irm https://unpkg.com/@kition/cli/dist/install.ps1 | iex')
    expect(() => installLine('# nothing\n', 'sh')).toThrow()
    expect(platformRecord('@kition/cli-linux-x64', { os: ['linux'], cpu: ['x64'], libc: ['glibc'] })).toEqual({ platform: 'linux-x64', package: '@kition/cli-linux-x64', os: ['linux'], cpu: ['x64'], libc: ['glibc'] })
  })

  it('names every system with a build, and says plainly which listed system has none', () => {
    const all = release(['darwin-arm64', 'darwin-x64', 'linux-arm64', 'linux-x64', 'win32-x64'])
    expect(cliSystemsText(all)).toBe('macOS (Apple silicon and Intel), Linux (x64 and arm64, glibc) and Windows (x64)')
    expect(cliMissingText(all)).toBe('Windows on ARM has no build')
    expect(cliRunsOn(all)).toBe('kition 9.9.9 runs on macOS (Apple silicon and Intel), Linux (x64 and arm64, glibc) and Windows (x64); Windows on ARM has no build.')
    const mac = release(['darwin-arm64'])
    expect(cliRunsOn(mac)).toBe('kition 9.9.9 runs on macOS (Apple silicon); an Intel Mac has no build.')
    expect(cliMissingText(release(['darwin-arm64', 'darwin-x64', 'win32-x64', 'win32-arm64']))).toBe('')
  })

  it('states what the synced release ships', () => {
    const synced = JSON.parse(readFileSync(join(ROOT, 'content/generated/sdk-release/release.json'), 'utf8'))
    expect(cliRunsOn(synced)).toMatch(new RegExp(`^kition ${synced.packages['@kition/cli'].replace(/\./g, '\\.')} runs on `))
  })
})
