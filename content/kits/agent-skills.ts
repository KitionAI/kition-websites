import SKILLS_SOURCE from '../generated/skills/agent-skills/source.json'
import DEV_SKILL from '../generated/skills/dev-skill/source.json'
import { COMMAND_KITS, kitReferenceHref } from './dev-commands'
import { siteSkills } from './next-release.mjs'


export type SkillGroupId = 'general' | 'kit' | 'drafts' | 'office'
export type HarnessId = 'claude-code' | 'deepseek-harness'

export interface AgentSkill {
  name: string
  /** The front matter description, as written (inline Markdown). */
  description: string
  group: SkillGroupId
  /** The kit of a `<kit>-editing` skill. */
  kit: string | null
  /** Its path in kition-sdk. */
  from: string
  /** Where developer.kition.ai serves the file. */
  url: string
  sha256: string
  /** The plugins that ship it; empty for the general skill, which any agent is given. */
  harnesses: HarnessId[]
  /** The DeepSeek Harness plugin's own copy, when it ships one. */
  deepseekHarness: string | null
}

/** The kition-sdk commit the plugins' skills were copied from (`kition-sdk@<sha>`). */
export const AGENT_SKILLS_SOURCE: string = SKILLS_SOURCE.source
/** The kition-sdk commit the general skill was copied from. */
export const GENERAL_SKILL_SOURCE: string = DEV_SKILL.source

/** The general skill's first address, kept: developer.kition.ai/skill/SKILL.md. */
export const GENERAL_SKILL_LEGACY_URL = DEV_SKILL.skill.url

const GENERAL: AgentSkill = {
  name: DEV_SKILL.skill.name,
  description: DEV_SKILL.skill.description,
  group: 'general',
  kit: null,
  from: DEV_SKILL.skill.from.replace(/^kition-sdk\s+/, ''),
  url: `/skills/${DEV_SKILL.skill.name}/SKILL.md`,
  sha256: DEV_SKILL.skill.sha256,
  harnesses: [],
  deepseekHarness: null,
}

const KIT_ORDER = COMMAND_KITS.map((k) => k.kit)
const kitRank = (s: AgentSkill) => (s.kit ? KIT_ORDER.indexOf(s.kit) : -1)

/** Every skill: the general one, then the kit skills (in the reference's kit order), drafts, Office. */
export const AGENT_SKILLS: AgentSkill[] = [
  GENERAL,
  ...(siteSkills(SKILLS_SOURCE.skills) as AgentSkill[]).sort((a, b) => {
    const groups: SkillGroupId[] = ['general', 'kit', 'drafts', 'office']
    return groups.indexOf(a.group) - groups.indexOf(b.group) || kitRank(a) - kitRank(b) || a.name.localeCompare(b.name)
  }),
]

export interface SkillGroup {
  id: SkillGroupId
  title: string
  /** One or two sentences under the heading. */
  text: string
  skills: AgentSkill[]
}

const inGroup = (id: SkillGroupId) => AGENT_SKILLS.filter((s) => s.group === id)

/** The index page's groups, in order. */
export function skillGroups(): SkillGroup[] {
  const kits = inGroup('kit')
  return [
    { id: 'general', title: 'The general skill', text: 'How a coding agent uses the kit tools of `kition mcp`: inspect, find commands, run, check. Not part of a plugin: give the file to any agent.', skills: inGroup('general') },
    { id: 'kit', title: `One skill per kit (${kits.length})`, text: 'Each kit’s own guide for agents: how its documents are built, how objects are addressed, the workflow and worked examples. In the Claude Code plugin and the DeepSeek Harness plugin.', skills: kits },
    { id: 'drafts', title: 'Draft review', text: 'Commands for the person who reviews an agent’s drafts: list, compare, merge, discard. Merging and discarding stay the person’s decisions.', skills: inGroup('drafts') },
    { id: 'office', title: 'Office routers for DeepSeek Harness', text: 'They take the place of DeepSeek Harness’s Office skills of the same names while its officeSkills setting is on, and send .docx, .pptx and .xlsx work to the Doc, Slide and Sheet kits.', skills: inGroup('office') },
  ]
}

export const SKILLS_HREF = '/skills'
export const skillHref = (name: string) => `/skills/${name}`
export const getAgentSkill = (name: string) => AGENT_SKILLS.find((s) => s.name === name)

/** Every prerendered skills path: the index and one page per skill. */
export function agentSkillPaths(): string[] {
  return [SKILLS_HREF, ...AGENT_SKILLS.map((s) => skillHref(s.name))]
}

/** The file on GitHub (kition-sdk main). */
export const sdkFileUrl = (path: string) => `https://github.com/KitionAI/kition-sdk/blob/main/${path}`

/** The kit's command reference, for a kit skill. */
export const skillKitReference = (s: AgentSkill) => (s.kit ? kitReferenceHref(s.kit) : null)

/** The kit's name ("Board", "CAD"), for a kit skill. */
export const skillKitName = (s: AgentSkill) => COMMAND_KITS.find((k) => k.kit === s.kit)?.name ?? null

export const HARNESS_NAMES: Record<HarnessId, string> = {
  'claude-code': 'Claude Code',
  'deepseek-harness': 'DeepSeek Harness',
}

/** The number of kit skills (`<kit>-editing`), counted from the synced files. */
export const KIT_SKILL_COUNT = inGroup('kit').length
