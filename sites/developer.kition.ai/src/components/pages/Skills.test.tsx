import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { cleanup, render, screen, within } from '@testing-library/react'
import { createRoutesStub } from '@kition-websites/ui/routed/router'
import { afterEach, describe, expect, it } from 'vitest'
import { LocaleProvider } from '@kition-websites/ui/routed/i18n'
import { claim } from '@kition-websites/content/claims/claims'
import { CLAUDE_PLUGIN, DSH_PLUGIN } from '@kition-websites/content/kits/agent-setup'
import { AGENT_SKILLS, KIT_SKILL_COUNT, getAgentSkill, sdkFileUrl, skillGroups } from '@kition-websites/content/kits/agent-skills'
import { PUBLISHED_COMMAND_KITS } from '@kition-websites/content/kits/dev-commands'
import { releasedId } from '@kition-websites/content/kits/next-release.mjs'
import { headingSlug, skillBody, skillHeadings, skillLinkTarget, tableCodePipes } from '../dev/SkillMarkdown'
import { devPaths } from '../../lib/paths'
// kition.ai's addresses, to check that it has no agent skill pages.
import { mainPaths } from '../../../../kition.ai/src/lib/paths'
import Skills from './Skills'
import Skill, { loader } from './Skill'

const Stub = createRoutesStub([
  { path: '/skills', Component: Skills },
  { path: '/skills/:name', Component: Skill, loader: ({ params }) => loader({ params }) },
])

const at = async (path: string) => {
  render(
    <LocaleProvider>
      <Stub initialEntries={[path]} />
    </LocaleProvider>,
  )
  await screen.findAllByRole('heading', { level: 1 }, { timeout: 15_000 })
}

afterEach(cleanup)

const DATA = join(__dirname, '../../../../../content/generated/skills')

describe('agent skills data', () => {
  it('has the general skill, one skill per kit, the drafts skills and the Office routers, from the synced files', () => {
    expect(AGENT_SKILLS[0]).toMatchObject({ name: 'kition-kits', group: 'general', from: 'docs/sdk/skill/SKILL.md', harnesses: [] })
    const groups = Object.fromEntries(skillGroups().map((g) => [g.id, g.skills.map((s) => s.name)]))
    expect(groups.general).toEqual(['kition-kits'])
    expect(groups.kit).toEqual(PUBLISHED_COMMAND_KITS.map((k) => `${releasedId(k.kit)}-editing`))
    expect(groups.drafts).toEqual(['drafts-compare', 'drafts-discard', 'drafts-list', 'drafts-merge'])
    expect(groups.office).toEqual(['office', 'office-docx', 'office-pptx', 'office-xlsx'])
    expect(new Set(AGENT_SKILLS.map((s) => s.name)).size).toBe(AGENT_SKILLS.length)
  })

  it('claim D83 counts the kit skills, each in both plugins', () => {
    expect(KIT_SKILL_COUNT).toBe(PUBLISHED_COMMAND_KITS.length)
    expect(claim('D83').text).toBe(`An editing skill for each of the ${KIT_SKILL_COUNT} published kits, in the Claude Code and DeepSeek Harness plugins.`)
    for (const s of AGENT_SKILLS.filter((x) => x.group === 'kit' || x.group === 'drafts')) {
      expect(s.harnesses, s.name).toEqual(['claude-code', 'deepseek-harness'])
      expect(s.deepseekHarness, s.name).toBe(`plugins/deepseek-harness/kition-kits/skills/${s.name}/SKILL.md`)
    }
    for (const s of AGENT_SKILLS.filter((x) => x.group === 'office')) expect(s.harnesses, s.name).toEqual(['deepseek-harness'])
  })

  it('prerenders the index and every skill page on developer.kition.ai only', () => {
    const dev = new Set(devPaths())
    expect(dev.has('/skills')).toBe(true)
    for (const s of AGENT_SKILLS) expect(dev.has(`/skills/${s.name}`), s.name).toBe(true)
    // kition.ai keeps its own /skills (the template catalog) and has no agent skill pages.
    expect(mainPaths().some((p) => p === '/skills/board-editing')).toBe(false)
  })
})

describe('skill Markdown', () => {
  it('keeps a table row whole when its code has a |, and shows the |', async () => {
    const md = '| Field | Value |\n| --- | --- |\n| `shape` | `{shape: linear|radial}` and ``a|b`` |\n\nOutside `a|b` stays.\n```\n| `x|y` |\n```\n'
    expect(tableCodePipes(md)).toBe('| Field | Value |\n| --- | --- |\n| `shape` | `{shape: linear\\|radial}` and ``a\\|b`` |\n\nOutside `a|b` stays.\n```\n| `x|y` |\n```\n')
    await at('/skills/mockup-editing')
    const table = screen.getAllByRole('table').find((t) => within(t).queryByText(/linear\|radial/))
    expect(table).toBeDefined()
    expect(document.body.textContent).not.toMatch(/`\{kind: "gradient"/)
  })

  it('drops the front matter and the generator comment, and anchors headings as GitHub does', () => {
    const md = readFileSync(join(DATA, 'agent-skills/board-editing/SKILL.md'), 'utf8')
    const body = skillBody(md)
    expect(body.startsWith('---')).toBe(false)
    expect(body).not.toContain('<!-- Generated')
    expect(headingSlug('Example 4: extrude a face, without leaving Edit Mode behind')).toBe('example-4-extrude-a-face-without-leaving-edit-mode-behind')
    expect(headingSlug('Steps: `on` and `at`'.replace(/`/g, ''))).toBe('steps-on-and-at')
    expect(skillHeadings('# A\n\n```md\n# not a heading\n```\n\n## B\n\n## B\n')).toEqual([
      { depth: 1, text: 'A', id: 'a' },
      { depth: 2, text: 'B', id: 'b' },
      { depth: 2, text: 'B', id: 'b-1' },
    ])
  })

  it('points kit command links at the reference page that exists, and leaves other site links as text', () => {
    const pages = new Set(['/docs/kits/board/commands/diagram.add'])
    expect(skillLinkTarget('/kits/board/commands/diagram.add/', pages)).toEqual({ kind: 'route', href: '/docs/kits/board/commands/diagram.add' })
    expect(skillLinkTarget('/kits/note/commands/format.bold/', pages)).toBeNull()
    expect(skillLinkTarget('/kits/board/checks/', pages)).toBeNull()
    expect(skillLinkTarget('#previews', pages)).toEqual({ kind: 'anchor', href: '#previews' })
    expect(skillLinkTarget('https://example.com/x', pages)).toEqual({ kind: 'url', href: 'https://example.com/x' })
  })
})

describe('/skills', () => {
  it('lists every skill in its group with its name and its own description, and links each page', async () => {
    await at('/skills')
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Agent skills')
    for (const g of skillGroups()) expect(screen.getByRole('heading', { level: 2, name: g.title })).toBeInTheDocument()
    expect(document.body).toHaveTextContent(claim('D83').text)
    expect(document.body).toHaveTextContent(claim('D85').text)
    const hrefs = screen.getAllByRole('link').map((a) => a.getAttribute('href'))
    for (const s of AGENT_SKILLS) expect(hrefs, s.name).toContain(`/skills/${s.name}`)
    // Descriptions render their inline code, never the backticks.
    expect(document.querySelector('main, body')!.textContent).not.toMatch(/`diagram\.add`/)
  })
})

describe('/skills/<name>', () => {
  it('a kit skill: its text, where it ships, the install commands of /agents, the file, GitHub and the kit reference', async () => {
    await at('/skills/board-editing')
    const s = getAgentSkill('board-editing')!
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('board-editing')
    expect(screen.getByRole('heading', { level: 2, name: 'Board kit' })).toBeInTheDocument()
    expect(document.body).toHaveTextContent('Agent skill · Claude Code and DeepSeek Harness')
    const codes = [...document.querySelectorAll('pre code')].map((c) => c.textContent)
    expect(codes).toContain(CLAUDE_PLUGIN)
    expect(codes).toContain(DSH_PLUGIN)
    expect(screen.getByRole('link', { name: /SKILL\.md, as the agent reads it/ })).toHaveAttribute('href', '/skills/board-editing/SKILL.md')
    expect(screen.getByRole('link', { name: /^Source on GitHub/ })).toHaveAttribute('href', sdkFileUrl(s.from))
    expect(screen.getByRole('link', { name: /DeepSeek Harness copy on GitHub/ })).toHaveAttribute('href', 'https://github.com/KitionAI/kition-sdk/blob/main/plugins/deepseek-harness/kition-kits/skills/board-editing/SKILL.md')
    expect(screen.getByRole('link', { name: 'Board kit command reference' })).toHaveAttribute('href', '/docs/kits/board')
    // No link to a page the site does not have.
    for (const a of screen.getAllByRole('link')) expect(a.getAttribute('href') ?? '', a.textContent ?? '').not.toMatch(/^\/kits\//)
  })

  it('the general skill: for any agent, at its first address too', async () => {
    await at('/skills/kition-kits')
    expect(document.body).toHaveTextContent('Agent skill · any agent')
    expect(screen.getByRole('link', { name: '/skill/SKILL.md' })).toHaveAttribute('href', '/skill/SKILL.md')
    expect(screen.getByRole('link', { name: /SKILL\.md, as the agent reads it/ })).toHaveAttribute('href', '/skills/kition-kits/SKILL.md')
  })

  it('an Office router: DeepSeek Harness only, and which plugin build has it', async () => {
    await at('/skills/office-docx')
    const main = document.body
    expect(main).toHaveTextContent('Agent skill · DeepSeek Harness')
    expect(main).toHaveTextContent(claim('D85').text)
    expect(within(main).queryByRole('link', { name: /DeepSeek Harness copy/ })).toBeNull()
    expect([...document.querySelectorAll('pre code')].map((c) => c.textContent)).not.toContain(CLAUDE_PLUGIN)
  })
})
