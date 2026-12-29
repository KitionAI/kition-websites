import { Link, useLoaderData, useParams } from '@kition-websites/ui/routed/router'
import { ArrowUpRightIcon } from '@kition/tessera/icons/react'
import { SITE_URL } from '@kition-websites/ui/site'
import { ogImage } from '@kition-websites/seo/og'
import { Seo, breadcrumbJsonLd } from '@kition-websites/ui/routed/seo'
import { claim } from '@kition-websites/content/claims/claims'
import { CLAUDE_PLUGIN, DSH_PLUGIN } from '@kition-websites/content/kits/agent-setup'
import {
  AGENT_SKILLS_SOURCE,
  GENERAL_SKILL_LEGACY_URL,
  GENERAL_SKILL_SOURCE,
  HARNESS_NAMES,
  SKILLS_HREF,
  getAgentSkill,
  sdkFileUrl,
  skillHref,
  skillKitName,
  skillKitReference,
  type AgentSkill,
} from '@kition-websites/content/kits/agent-skills'
import { commandHref } from '@kition-websites/content/kits/dev-commands'
import { siteKit } from '@kition-websites/content/kits/next-release.mjs'
import { kitCommands, kitEditorCommands } from '@kition-websites/content/kits/dev-commands-data'
import { ReferenceSection, ReferenceShell } from '../dev/Reference'
import { TermBlock } from '../dev/AgentSetup'
import { SkillMarkdown, skillBody, skillHeadings } from '../dev/SkillMarkdown'
import { Inline, inlineText } from '@kition-websites/ui/components/Inline'
import NotFound from '@kition-websites/ui/routed/NotFound'

/** The synced files, loaded one at a time by the loader. */
const FILES = import.meta.glob(['../../../../../content/generated/skills/agent-skills/*/SKILL.md', '../../../../../content/generated/skills/dev-skill/SKILL.md'], { query: '?raw', import: 'default' }) as Record<string, () => Promise<string>>

const fileKey = (s: AgentSkill) => (s.group === 'general' ? '../../../../../content/generated/skills/dev-skill/SKILL.md' : `../../../../../content/generated/skills/agent-skills/${s.name}/SKILL.md`)

/**
 * Runs when the page is prerendered (and is left out of the browser's bundle): the skill's text,
 * and which of the kit command pages it links to exist in the reference (the others render as text).
 */
export async function loader({ params }: { params: { name?: string } }) {
  const skill = getAgentSkill(params.name ?? '')
  if (!skill) return { markdown: null, commandPages: [] as string[] }
  const markdown = await FILES[fileKey(skill)]()
  const commandPages = new Set<string>()
  for (const m of markdown.matchAll(/\]\(\/kits\/([a-z]+)\/commands\/([^)/?#]+)\/?\)/g)) {
    const id = decodeURIComponent(m[2])
    const kit = siteKit(m[1]) ?? m[1]
    if ([...kitCommands(kit), ...kitEditorCommands(kit)].some((c) => c.id === id)) commandPages.add(commandHref(kit, id))
  }
  return { markdown, commandPages: [...commandPages] }
}

const linkClass = 'font-medium text-primary underline underline-offset-4'

/** Which harness ships the skill, and how to get it there (the install commands of /agents). */
function HowToGet({ skill }: { skill: AgentSkill }) {
  if (skill.group === 'general') {
    return (
      <p className="mt-4 text-base leading-relaxed text-white/70">
        Not part of a plugin: give this file to any coding agent, with <code className="dref-inline">kition mcp</code> registered as its MCP server (setup for each client on{' '}
        <Link to="/agents" className={linkClass}>Agents</Link>). It is also at <a href={GENERAL_SKILL_LEGACY_URL} className={linkClass}>{GENERAL_SKILL_LEGACY_URL}</a>.
      </p>
    )
  }
  return (
    <>
      {skill.harnesses.includes('claude-code') && (
        <div className="mt-5">
          <p className="text-base leading-relaxed text-white/70">
            <b className="font-semibold text-ink">Claude Code:</b> the <code className="dref-inline">kition-kits</code> plugin. This page shows its copy.
          </p>
          <TermBlock className="mt-3" snippet={{ where: 'terminal · kition-sdk checkout', lang: 'sh', code: CLAUDE_PLUGIN }} placement="dev-skill-plugin" contentId={`skill-${skill.name}-claude`} />
        </div>
      )}
      {skill.harnesses.includes('deepseek-harness') && (
        <div className="mt-5">
          <p className="text-base leading-relaxed text-white/70">
            <b className="font-semibold text-ink">DeepSeek Harness:</b> the <code className="dref-inline">@kition/dsh-kits</code> plugin
            {skill.group === 'office' ? '. ' : ', with its own copy of this skill (its tool names are DeepSeek Harness’s). '}
            {skill.group === 'office' ? claim('D85').text : null}
          </p>
          <TermBlock className="mt-3" snippet={{ where: 'terminal', lang: 'sh', code: DSH_PLUGIN }} placement="dev-skill-plugin" contentId={`skill-${skill.name}-dsh`} />
        </div>
      )}
    </>
  )
}

function SkillPage({ skill, markdown, commandPages }: { skill: AgentSkill; markdown: string; commandPages: string[] }) {
  const href = skillHref(skill.name)
  const kitName = skillKitName(skill)
  const reference = skillKitReference(skill)
  const toc = skillHeadings(skillBody(markdown)).filter((h) => h.depth <= 2).map((h) => ({ id: h.id, label: h.text }))
  const title = kitName ? `${skill.name}: the ${kitName} kit’s agent skill` : `${skill.name}: an agent skill for the Kition kits`
  const source = skill.group === 'general' ? GENERAL_SKILL_SOURCE : AGENT_SKILLS_SOURCE
  return (
    <>
      <Seo
        ogImage={ogImage('dev-docs')}
        title={`${title} — Kition SDK`}
        description={inlineText(skill.description)}
        canonical={href}
        ogType="article"
        jsonLd={breadcrumbJsonLd([
          { name: 'Developers', url: SITE_URL + '/' },
          { name: 'Docs', url: SITE_URL + '/docs' },
          { name: 'Agent skills', url: SITE_URL + SKILLS_HREF },
          { name: skill.name, url: SITE_URL + href },
        ])}
      />
      <ReferenceShell active="skills" toc={[{ id: 'get-it', label: 'How to get it' }, { id: 'skill', label: 'The skill' }, ...toc]} crumbs={[{ label: 'Docs', to: '/docs' }, { label: 'Agent skills', to: SKILLS_HREF }, { label: skill.name }]}>
        <header className="border-b border-hairline pb-8">
          <p className="text-xs font-semibold uppercase tracking-wider text-primary">
            Agent skill · {skill.harnesses.length ? skill.harnesses.map((h) => HARNESS_NAMES[h]).join(' and ') : 'any agent'}
          </p>
          <h1 className="mt-3 break-words font-mono text-h3 text-ink md:text-h2">{skill.name}</h1>
          <p className="mt-4 text-lg leading-relaxed text-white/70"><Inline text={skill.description} codeClassName="dref-inline" /></p>
          <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm">
            <li><a href={skill.url} className={linkClass}>SKILL.md, as the agent reads it</a></li>
            <li>
              <a href={sdkFileUrl(skill.from)} className={`${linkClass} inline-flex items-center gap-1`} target="_blank" rel="noreferrer">
                Source on GitHub <ArrowUpRightIcon size={13} aria-hidden="true" />
              </a>
            </li>
            {skill.deepseekHarness && skill.deepseekHarness !== skill.from && (
              <li>
                <a href={sdkFileUrl(skill.deepseekHarness)} className={`${linkClass} inline-flex items-center gap-1`} target="_blank" rel="noreferrer">
                  DeepSeek Harness copy on GitHub <ArrowUpRightIcon size={13} aria-hidden="true" />
                </a>
              </li>
            )}
            {reference && kitName && (
              <li><Link to={reference} className={linkClass}>{kitName} kit command reference</Link></li>
            )}
          </ul>
        </header>

        <ReferenceSection id="get-it" title="How to get it">
          <HowToGet skill={skill} />
        </ReferenceSection>

        <ReferenceSection id="skill" title="The skill">
          <p className="mt-4 text-sm leading-relaxed text-white/55">
            The text of <code className="dref-inline">{skill.from}</code> in {source}, unchanged; its front matter is shown above.
          </p>
          <div className="mt-8">
            <SkillMarkdown markdown={markdown} commandPages={commandPages} />
          </div>
        </ReferenceSection>

        <p className="mt-12 border-t border-hairline pt-5 text-xs leading-relaxed text-white/45">
          From {source} <code className="dref-inline">{skill.from}</code>, sha256 <code className="dref-inline [overflow-wrap:anywhere]">{skill.sha256}</code>. All skills:{' '}
          <Link to={SKILLS_HREF} className="underline underline-offset-4 hover:text-primary">Agent skills</Link>.
        </p>
      </ReferenceShell>
    </>
  )
}

export default function Skill() {
  const { name = '' } = useParams()
  const { markdown, commandPages } = useLoaderData<typeof loader>()
  const skill = getAgentSkill(name)
  if (!skill || markdown === null) return <NotFound />
  return <SkillPage skill={skill} markdown={markdown} commandPages={commandPages} />
}
