#!/usr/bin/env node
/**
 * Writes the agent skills developer.kition.ai shows and serves (content/generated/skills/) from
 * kition-sdk at the Kition SDK release tag: the public repository github.com/KitionAI/kition-sdk at
 * `sdk-v<version>`, where `<version>` is KITION_SDK_VERSION, else the latest published @kition/cli.
 *
 *   node tools/sync-skills.mjs            # write
 *   node tools/sync-skills.mjs --check    # exit 1 if the group differs (nothing written)
 *
 * What it writes, each SKILL.md byte for byte as kition-sdk has it:
 * - `agent-skills/<name>/SKILL.md`: the Claude Code plugin's skills
 *   (`plugins/claude-code/kition-kits/skills/<name>/`: one `<kit>-editing` per kit and the
 *   `drafts-*` review skills) and the DeepSeek Harness plugin's Office routers
 *   (`plugins/deepseek-harness/kition-kits/office-skills/<name>/`); `agent-skills/source.json`
 *   records each one's front matter, path, sha256, the plugins that ship it, and the DeepSeek
 *   Harness plugin's own copy where it has one (its tool names differ);
 * - `dev-skill/SKILL.md`: the general skill (`docs/sdk/skill/SKILL.md`); `dev-skill/source.json`
 *   records it and the Claude Code plugin's facts: the marketplace and plugin names
 *   (`plugins/claude-code/.claude-plugin/marketplace.json`) and the install commands, the first `sh`
 *   block under "## Install" of `plugins/claude-code/kition-kits/README.md` with the sentence that
 *   introduces them.
 */
import { readdir } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { SCOPE, isMain, latestVersion, runSync, sdkAt, sdkTag, sha256 } from './lib/sync.mjs'

const TOOL = 'tools/sync-skills.mjs'
export const GROUP = 'content/generated/skills'

export const CLAUDE_SKILLS = 'plugins/claude-code/kition-kits/skills'
export const DSH_SKILLS = 'plugins/deepseek-harness/kition-kits/skills'
export const DSH_OFFICE_SKILLS = 'plugins/deepseek-harness/kition-kits/office-skills'

/** A front-matter value: plain, or a YAML double- or single-quoted string. */
function scalar(raw) {
  const value = raw.trim()
  if (value.startsWith('"')) return JSON.parse(value)
  if (value.startsWith("'")) return value.slice(1, -1).replace(/''/g, "'")
  return value
}

/** The skill's front matter `name` and `description`. */
export function skillMeta(skill) {
  const front = skill.match(/^---\n([\s\S]*?)\n---/)
  if (!front) throw new Error('SKILL.md: no front matter')
  const field = (key) => {
    const line = front[1].match(new RegExp(`^${key}:\\s*(.+)$`, 'm'))?.[1]
    return line === undefined ? null : scalar(line)
  }
  const name = field('name')
  const description = field('description')
  if (!name || !description) throw new Error('SKILL.md: front matter needs name and description')
  return { name, description }
}

/** The group a Claude Code plugin skill belongs to, and its kit for a `<kit>-editing` skill. */
export function skillGroup(name) {
  const kit = /^([a-z]+)-editing$/.exec(name)?.[1]
  if (kit) return { group: 'kit', kit }
  if (name.startsWith('drafts-')) return { group: 'drafts', kit: null }
  throw new Error(`${CLAUDE_SKILLS}/${name}: neither <kit>-editing nor drafts-*`)
}

/**
 * The record of one copied skill. `from` is its path in kition-sdk; `harnesses` the plugins that
 * ship it; `deepseekHarness` the path of the DeepSeek Harness plugin's own copy, when it has one.
 */
export function skillRecord({ text, from, group, kit = null, harnesses, deepseekHarness = null }) {
  const meta = skillMeta(text)
  return { ...meta, group, kit, from, url: `/skills/${meta.name}/SKILL.md`, sha256: sha256(text), harnesses, deepseekHarness }
}

/** The install section of the plugin README: its lead-in line and its first `sh` block. */
export function pluginInstall(readme) {
  const section = readme.split(/^## Install\s*$/m)[1]?.split(/^## /m)[0]
  if (!section) throw new Error('plugin README: no "## Install" section')
  const block = section.match(/```sh\n([\s\S]*?)```/)
  if (!block) throw new Error('plugin README: no sh block under "## Install"')
  const lead = section.slice(0, block.index).trim().replace(/\s+/g, ' ')
  return { lead, commands: block[1].trimEnd() }
}

/** The skill folders under `dir` of a checkout that hold a SKILL.md, sorted. */
async function skillDirs(root, dir) {
  const names = []
  for (const entry of await readdir(join(root, dir), { withFileTypes: true })) {
    if (entry.isDirectory() && existsSync(join(root, dir, entry.name, 'SKILL.md'))) names.push(entry.name)
  }
  return names.sort()
}

async function build() {
  const version = process.env.KITION_SDK_VERSION ?? latestVersion(`${SCOPE}/cli`)
  const tag = sdkTag(version)
  const sdk = await sdkAt(tag, ['docs/sdk/skill/', 'plugins/claude-code/', 'plugins/deepseek-harness/kition-kits/skills/', 'plugins/deepseek-harness/kition-kits/office-skills/'])
  const rev = `${tag} (${sdk.commit.slice(0, 7)})`
  const files = {}

  const dshNames = new Set(await skillDirs(sdk.dir, DSH_SKILLS))
  const copies = []
  for (const name of await skillDirs(sdk.dir, CLAUDE_SKILLS)) {
    const from = `${CLAUDE_SKILLS}/${name}/SKILL.md`
    const text = await sdk.read(from)
    const dsh = dshNames.has(name) ? `${DSH_SKILLS}/${name}/SKILL.md` : null
    copies.push({ text, record: skillRecord({ text, from, ...skillGroup(name), harnesses: dsh ? ['claude-code', 'deepseek-harness'] : ['claude-code'], deepseekHarness: dsh }) })
  }
  for (const name of await skillDirs(sdk.dir, DSH_OFFICE_SKILLS)) {
    const from = `${DSH_OFFICE_SKILLS}/${name}/SKILL.md`
    const text = await sdk.read(from)
    copies.push({ text, record: skillRecord({ text, from, group: 'office', harnesses: ['deepseek-harness'], deepseekHarness: from }) })
  }
  const names = copies.map((c) => c.record.name)
  const twice = names.find((n, i) => names.indexOf(n) !== i)
  if (twice) throw new Error(`two skills named ${twice}`)
  for (const { text, record } of copies) files[`agent-skills/${record.name}/SKILL.md`] = text
  files['agent-skills/source.json'] = JSON.stringify({
    generated: `Generated by ${TOOL}. Do not edit; edit kition-sdk and re-run.`,
    source: `kition-sdk@${rev}`,
    skills: copies.map((c) => c.record),
  }, null, 2) + '\n'

  const skill = await sdk.read('docs/sdk/skill/SKILL.md')
  const marketplace = JSON.parse(await sdk.read('plugins/claude-code/.claude-plugin/marketplace.json'))
  const readme = await sdk.read('plugins/claude-code/kition-kits/README.md')
  const plugin = marketplace.plugins?.[0]
  if (!plugin) throw new Error('marketplace.json: no plugin')
  files['dev-skill/SKILL.md'] = skill
  files['dev-skill/source.json'] = JSON.stringify({
    generated: `Generated by ${TOOL}. Do not edit; edit kition-sdk and re-run.`,
    source: `kition-sdk@${rev}`,
    skill: { from: 'kition-sdk docs/sdk/skill/SKILL.md', url: '/skill/SKILL.md', sha256: sha256(skill), ...skillMeta(skill) },
    plugin: {
      from: 'kition-sdk plugins/claude-code',
      marketplace: marketplace.name,
      name: plugin.name,
      description: plugin.description,
      repository: `https://github.com/KitionAI/kition-sdk/tree/${tag}/plugins/claude-code`,
      install: pluginInstall(readme),
    },
  }, null, 2) + '\n'

  const count = (group) => copies.filter((c) => c.record.group === group).length
  console.log(`[sync-skills] ${copies.length} plugin skills (${count('kit')} kit, ${count('drafts')} drafts, ${count('office')} Office) and the general skill from kition-sdk@${rev}`)
  const upstream = [`github.com/KitionAI/kition-sdk at ${tag} (${sdk.commit}): docs/sdk/skill/, ${CLAUDE_SKILLS}/, ${DSH_SKILLS}/, ${DSH_OFFICE_SKILLS}/, plugins/claude-code/.claude-plugin/marketplace.json, plugins/claude-code/kition-kits/README.md`]
  return [{ group: GROUP, files, upstream, tool: TOOL }]
}

if (isMain(import.meta.url)) {
  runSync('sync-skills', build).catch((err) => {
    console.error(err)
    process.exit(1)
  })
}
