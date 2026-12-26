import { describe, expect, it } from 'vitest'
import {
  absolutizeLinks,
  agentConnect,
  commandMarkdown,
  commandsJsonl,
  demoteHeadings,
  docMarkdown,
  kitMarkdown,
  loadDevCommands,
  loadDevDocs,
  loadDevSkill,
  referencePaths,
  section,
  skillBody,
  skillLinks,
  splitFences,
} from './dev-content.mjs'

const origin = 'https://developer.kition.ai'

describe('dev content helpers', () => {
  it('rewrites site links to absolute, to the .md copy where there is one, and leaves code alone', () => {
    const md = 'See [Embed](/docs/embed#drafts), [Pricing](/pricing), [x](/nowhere), [ext](https://x.y/) and [here](#a).\n\n```md\n[Embed](/docs/embed)\n```\n'
    const out = absolutizeLinks(md, { origin, mdPaths: new Set(['/docs/embed', '/pricing']), self: `${origin}/docs/agent.md` })
    expect(out).toContain(`[Embed](${origin}/docs/embed.md#drafts)`)
    expect(out).toContain(`[Pricing](${origin}/pricing.md)`)
    expect(out).toContain(`[x](${origin}/nowhere)`)
    expect(out).toContain('[ext](https://x.y/)')
    expect(out).toContain(`[here](${origin}/docs/agent.md#a)`)
    expect(out).toContain('```md\n[Embed](/docs/embed)\n```')
  })

  it('splits fences of any length and demotes headings only in prose', () => {
    const md = '# A\n\n````sh\n# not a heading\n```\n````\n\n## B'
    expect(splitFences(md).filter((p) => p.code)).toHaveLength(1)
    expect(demoteHeadings(md)).toBe('## A\n\n````sh\n# not a heading\n```\n````\n\n### B')
  })

  it('reads a ## section, code included', () => {
    const md = 'intro\n\n## One\n\ntext\n\n```sh\n## not a heading\n```\n\n## Two\n\nmore'
    expect(section(md, 'One')).toBe('text\n\n```sh\n## not a heading\n```')
    expect(section(md, 'Missing')).toBeNull()
  })
})

describe('dev docs as source Markdown', () => {
  const docs = loadDevDocs()

  it('keeps every code block of a guide, fences and language included', () => {
    const embed = docs.pages.find((p) => p.slug === 'embed')
    const md = docMarkdown(embed, { origin, mdPaths: new Set(docs.pages.map((p) => p.href)), head: { title: 'Embed — Kition SDK docs', description: embed.description, canonical: `${origin}/docs/embed` } })
    expect(md.startsWith('---\ntitle: "Embed — Kition SDK docs"\n')).toBe(true)
    expect(md).toContain(`canonical: "${origin}/docs/embed"`)
    expect(md).toContain(`> Canonical HTML: [${origin}/docs/embed](${origin}/docs/embed)`)
    expect(md).toContain(`# ${embed.title}`)
    const fencesIn = (text) => splitFences(text).filter((p) => p.code).map((p) => p.text)
    expect(fencesIn(md)).toEqual(fencesIn(embed.body))
    expect(md).not.toMatch(/\]\(\/docs/)
  })

  it('carries the agent guide sections llms.txt quotes', () => {
    const agent = docs.pages.find((p) => p.slug === 'agent')
    const { intro, connect, table } = agentConnect(agent.body)
    expect(intro).toContain('`kition mcp`')
    expect(connect).toContain('claude mcp add')
    expect(table.split('\n')[0]).toBe('| Tool | Does |')
    expect(table).toContain('`<prefix>_run`')
  })
})

describe('command reference outputs', () => {
  const commands = loadDevCommands()
  const note = commands.published.find((k) => k.kit === 'note')

  it('has one line of JSON per command, each self-contained with absolute URLs', () => {
    const lines = commandsJsonl(commands, { origin }).trimEnd().split('\n')
    expect(lines).toHaveLength(commands.published.reduce((n, k) => n + k.list.length, 0))
    const first = JSON.parse(lines[0])
    expect(Object.keys(first)).toEqual(expect.arrayContaining(['kit', 'id', 'title', 'description', 'params', 'result', 'url', 'markdown']))
    expect(first.url).toBe(`${origin}/docs/kits/${first.kit}/commands/${first.id}`)
    expect(first.markdown).toBe(`${first.url}.md`)
  })

  it('writes a command page and a kit page with fenced code and links to .md copies', () => {
    const command = note.list.find((c) => c.id === 'heading.setLevel')
    const md = commandMarkdown(note, command, { origin })
    expect(md).toContain('# heading.setLevel')
    expect(md).toContain('| `level` | `integer (≥ 1, ≤ 6)` | yes |')
    expect(md).toContain('```text\nnote_run {')
    expect(md).toContain('```json\n{')
    const kit = kitMarkdown(note, { origin })
    expect(kit).toContain(`[\`text.read\`](${origin}/docs/kits/note/commands/text.read.md)`)
    expect(referencePaths(commands)).toContain('/docs/kits/note/commands/heading.setLevel')
  })
})

describe('agent skill snapshot', () => {
  it('is kition-sdk’s SKILL.md byte for byte, with its recorded hash and the plugin install commands', async () => {
    const { createHash } = await import('node:crypto')
    const skill = loadDevSkill()
    expect(createHash('sha256').update(skill.text).digest('hex')).toBe(skill.skill.sha256)
    expect(skill.text.startsWith('---\nname: ')).toBe(true)
    expect(skill.plugin.install.commands).toContain('claude plugin install')
  })
})

describe('agent skills in llms-full.txt', () => {
  const origin = 'https://developer.kition.ai'
  it('drops the front matter and the generator comment, as the skill page does', () => {
    expect(skillBody('---\nname: x\ndescription: d\n---\n\n<!-- Generated -->\n\n# X\n\ntext\n')).toBe('# X\n\ntext\n')
    expect(skillBody('---\nname: x\n---\n\n# X\n')).toBe('# X\n')
  })
  it('resolves links as the skill page does: anchors to the page, reference commands to their copy, other site paths to text', () => {
    const commands = { published: [{ kit: 'board', list: [{ id: 'element.add' }] }] }
    const md = [
      'See [`element.add`](/kits/board/commands/element.add/), [`x.y`](/kits/board/commands/x.y/), [checks](/kits/board/checks/) and [below](#run).',
      '[out](https://example.com/a)',
      '```md',
      '[kept](/kits/board/commands/x.y/)',
      '```',
    ].join('\n')
    expect(skillLinks(md, { origin, commands, self: `${origin}/skills/board-editing` })).toBe([
      `See [\`element.add\`](${origin}/docs/kits/board/commands/element.add.md), \`x.y\`, checks and [below](${origin}/skills/board-editing#run).`,
      '[out](https://example.com/a)',
      '```md',
      '[kept](/kits/board/commands/x.y/)',
      '```',
    ].join('\n'))
  })
})
