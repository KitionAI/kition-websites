import { Link } from '@kition-websites/ui/routed/router'
import { SITE_URL } from '@kition-websites/ui/site'
import { ogImage } from '@kition-websites/seo/og'
import { Seo, breadcrumbJsonLd } from '@kition-websites/ui/routed/seo'
import { claim } from '@kition-websites/content/claims/claims'
import { AGENT_SKILLS, AGENT_SKILLS_SOURCE, HARNESS_NAMES, SKILLS_HREF, skillGroups, skillHref } from '@kition-websites/content/kits/agent-skills'
import { ReferenceSection, ReferenceShell } from '../dev/Reference'
import { Inline } from '@kition-websites/ui/components/Inline'

const SKILLS_TITLE = 'Agent skills'

/** The index's lead: what a skill is, and claims D83 and D84. */
const skillsLead = () =>
  `A skill is a Markdown file a coding agent loads when a task needs it: what the kit tools are for and how to use them well. ${claim('D83').text} ${claim('D84').text}`

/** developer.kition.ai/skills: every agent skill in its group, with its name and its own description. */
export default function Skills() {
  const lead = skillsLead()
  return (
    <>
      <Seo
        ogImage={ogImage('dev-docs')}
        title="Agent skills for the Kition kits — Claude Code, DeepSeek Harness and any agent"
        description={`The ${AGENT_SKILLS.length} agent skills of the Kition SDK: the general skill, an editing skill for each kit, draft review and the Office routers, each readable here and as its SKILL.md.`}
        canonical={SKILLS_HREF}
        jsonLd={breadcrumbJsonLd([
          { name: 'Developers', url: SITE_URL + '/' },
          { name: 'Docs', url: SITE_URL + '/docs' },
          { name: SKILLS_TITLE, url: SITE_URL + SKILLS_HREF },
        ])}
      />
      <ReferenceShell active="skills" crumbs={[{ label: 'Docs', to: '/docs' }, { label: SKILLS_TITLE }]}>
        <header className="border-b border-hairline pb-8">
          <p className="text-xs font-semibold uppercase tracking-wider text-primary">Skills</p>
          <h1 className="mt-3 text-h2 text-ink md:text-h1">{SKILLS_TITLE}</h1>
          <p className="mt-4 text-lg leading-relaxed text-white/70">{lead}</p>
          <p className="mt-4 text-sm leading-relaxed text-white/55">
            Copied unchanged from the Kition SDK repository; how to install each plugin is on{' '}
            <Link to="/agents" className="font-medium text-primary underline underline-offset-4">Agents</Link>.
          </p>
        </header>

        {skillGroups().map((group) => (
          <ReferenceSection key={group.id} id={`group-${group.id}`} title={group.title}>
            <p className="mt-4 text-base leading-relaxed text-white/70"><Inline text={group.text} /></p>
            {group.id === 'office' && <p className="mt-3 text-sm leading-relaxed text-white/55">{claim('D85').text}</p>}
            <ul className="mt-5 grid gap-4 sm:grid-cols-2">
              {group.skills.map((s) => (
                <li key={s.name}>
                  <Link
                    to={skillHref(s.name)}
                    className="group block h-full rounded-2xl border border-hairline bg-canvas p-5 transition hover:-translate-y-0.5 hover:border-primary hover:shadow-card"
                  >
                    <h3 className="font-mono text-[15px] font-semibold text-ink group-hover:text-primary">{s.name}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-white/70"><Inline text={s.description} links={false} /></p>
                    <p className="mt-3 text-xs text-white/45">{s.harnesses.length ? s.harnesses.map((h) => HARNESS_NAMES[h]).join(' · ') : 'Any agent'}</p>
                  </Link>
                </li>
              ))}
            </ul>
          </ReferenceSection>
        ))}

        <p className="mt-12 border-t border-hairline pt-5 text-xs leading-relaxed text-white/45">
          The plugins’ skills are from {AGENT_SKILLS_SOURCE}. Every skill as a file is listed in{' '}
          <a href="/llms.txt" className="underline underline-offset-4 hover:text-primary">llms.txt</a>.
        </p>
      </ReferenceShell>
    </>
  )
}
