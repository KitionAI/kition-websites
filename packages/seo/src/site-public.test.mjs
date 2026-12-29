import { afterEach, describe, expect, it } from 'vitest'
import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { tmpdir } from 'node:os'
import { fileURLToPath } from 'node:url'
import { loadAgentSkills, loadDevCommands, loadDevDocImages, loadDevDocs } from './dev-content.mjs'
import { devRobots, markdownBody, roundedBelow, writeDevImages, writeSitePublic } from './site-public.mjs'
import { DESKTOP_INSTALLERS, DESKTOP_VERSION } from '@kition-websites/content/site/desktop-installers.mjs'

const origin = 'https://developer.kition.ai'

describe('site-public', () => {
  let workDir
  afterEach(async () => {
    if (workDir) await rm(workDir, { recursive: true, force: true })
  })

  const write = async (dist, name, body) => {
    await mkdir(dirname(join(dist, name)), { recursive: true })
    await writeFile(join(dist, name), body, 'utf8')
  }
  const html = (title, description, path) =>
    `<html><head><title>${title}</title><meta name="description" content="${description}"><link rel="canonical" href="${origin}${path}"></head><body><main><h1>${title}</h1></main></body></html>`
  const md = (path, body) => `---\ntitle: "t"\ndescription: "d"\ncanonical: "${origin}${path}"\n---\n\n> Canonical HTML: [${origin}${path}](${origin}${path})\n\n${body}\n`

  it('drops only the bulk-crawler block from the dev robots.txt', () => {
    const robots = 'User-agent: *\nAllow: /\nDisallow: /app\n\n# Other bulk crawlers are outside this public crawling policy.\nUser-agent: CCBot\nUser-agent: Bytespider\nDisallow: /\n'
    expect(devRobots(robots)).toBe('User-agent: *\nAllow: /\nDisallow: /app\n\n')
  })

  it('strips a generated .md down to its text', () => {
    expect(markdownBody(md('/x', '# X\n\nbody'))).toBe('# X\n\nbody')
  })

  it('writes every figure a docs page shows at the address the page names, byte for byte', async () => {
    workDir = await mkdtemp(join(tmpdir(), 'kition-site-public-'))
    const dist = join(workDir, 'client')
    const images = loadDevDocImages()
    const zh = JSON.parse(await readFile(fileURLToPath(new URL('../../../content/generated/sdk-docs-zh/index.json', import.meta.url)), 'utf8'))
    const named = [...loadDevDocs().pages, ...Object.values(zh.versions).flat()].flatMap((p) => (p.images ?? []).map((i) => i.src))
    expect(images.map((i) => i.href).sort()).toEqual([...new Set(named)].sort())
    for (const page of loadDevDocs().pages) for (const image of page.images ?? []) {
      expect(page.body, `${page.slug} shows ${image.src}`).toContain(`](${image.src})`)
      expect(image.width > 0 && image.height > 0, image.src).toBe(true)
    }
    const files = await writeDevImages({ dist })
    expect(files.map((f) => f.slice(dist.length))).toEqual(images.map((i) => i.href))
    for (const image of images) expect(await readFile(join(dist, image.href.slice(1)), 'utf8')).toBe(image.svg)
  })

  it('writes llms.txt, llms-full.txt, commands.jsonl and the skill for developer.kition.ai from the data', async () => {
    workDir = await mkdtemp(join(tmpdir(), 'kition-site-public-'))
    const dist = join(workDir, 'client')
    await write(dist, 'robots.txt', 'User-agent: *\nAllow: /\n\n# Other bulk crawlers are outside this public crawling policy.\nUser-agent: CCBot\nDisallow: /\n\nSitemap: https://kition.ai/sitemap.xml\n')
    await write(dist, 'index.html', html('Kition SDK — kits', 'The SDK.', '/'))
    await write(dist, 'index.md', md('/', '# Kits\n\n## Ways in\n\n```sh\nnpm i @kition/embed\n```'))
    await write(dist, 'agents/index.html', html('Agents — tools', 'MCP tools.', '/agents'))
    await write(dist, 'agents.md', md('/agents', '# Agents'))
    await write(dist, 'login/index.html', '<html><head><meta name="robots" content="noindex"></head></html>')
    await write(dist, 'skills/index.html', html('Agent skills — index', 'Every skill.', '/skills'))
    await write(dist, 'skills.md', md('/skills', '# Agent skills\n\nThe skills index.'))
    await write(dist, 'skills/board-editing/index.html', html('board-editing — skill', 'Board skill page.', '/skills/board-editing'))
    await write(dist, 'skills/board-editing.md', md('/skills/board-editing', '# board-editing\n\nBoard skill text.'))
    for (const page of loadDevDocs().pages) await write(dist, `${page.href.slice(1)}/index.html`, html(page.title, page.description, page.href))

    const files = await writeSitePublic({ dist, site: 'dev', origin })
    const skills = loadAgentSkills()
    expect(files.map((f) => f.slice(dist.length + 1)).sort()).toEqual(['commands.jsonl', 'llms-full.txt', 'llms.txt', 'robots.txt', 'skill/SKILL.md', ...skills.skills.map((s) => s.url.slice(1))].sort())
    // Every skill's file is the synced file, byte for byte; the general skill is at both its addresses.
    for (const s of skills.skills) expect(await readFile(join(dist, s.url.slice(1)), 'utf8'), s.name).toBe(s.text)
    expect(await readFile(join(dist, 'skill/SKILL.md'), 'utf8')).toBe(skills.skills[0].text)

    const robots = await readFile(join(dist, 'robots.txt'), 'utf8')
    expect(robots).not.toContain('CCBot')
    expect(robots.trimEnd().endsWith(`Sitemap: ${origin}/sitemap.xml`)).toBe(true)

    const llms = await readFile(join(dist, 'llms.txt'), 'utf8')
    expect(llms.startsWith('# Kition SDK\n\n> Kition SDK: ')).toBe(true)
    expect(llms).toMatch(/^## Docs$/m)
    expect(llms).toContain(`- [Quick start: a real editor in your page](${origin}/docs/quick-start.md): `)
    // kition-sdk's layered docs after the guides: Architecture and Standards (when synced) before the Platform reference.
    const section = (title) => llms.indexOf(`\n## ${title}\n`)
    expect(section('Docs')).toBeGreaterThan(0)
    expect(section('Architecture')).toBeGreaterThan(section('Docs'))
    expect(section('Platform reference')).toBeGreaterThan(section('Architecture'))
    if (section('Standards') >= 0) expect(section('Standards')).toBeGreaterThan(section('Architecture'))
    if (section('Standards') >= 0) expect(section('Platform reference')).toBeGreaterThan(section('Standards'))
    const docsPart = llms.slice(section('Docs'), section('Architecture'))
    expect(docsPart).not.toContain(`${origin}/docs/platform`)
    expect(llms.slice(section('Architecture'))).toContain(`](${origin}/docs/architecture/map.md): `)
    expect(llms.slice(section('Platform reference'))).toContain(`](${origin}/docs/platform/sets/model.md): `)
    expect(llms).toContain(`- [Kition SDK — kits](${origin}/index.md): The SDK.`)
    expect(llms).toContain(`- [Agents — tools](${origin}/agents.md): MCP tools.`)
    expect(llms).not.toContain('login')
    expect(llms).toContain(`(${origin}/docs/kits/note.md)`)
    expect(llms).not.toContain('Not in this reference yet')
    // Every kit a release has is in the reference; the ones no release has come next, by name.
    const { kits, published, unpublished } = loadDevCommands()
    expect(kits).toHaveLength(16)
    expect(llms).toContain(`the agent commands of ${unpublished.length ? published.map((k) => k.name).join(', ') : 'all 16 kits'}; `)
    for (const k of published) expect(llms).toContain(`- [${k.name} kit commands](${origin}/docs/kits/${k.kit}.md)`)
    for (const k of unpublished) expect(llms).not.toContain(`(${origin}/docs/kits/${k.kit}.md)`)
    expect(llms).toContain(`(${origin}/docs/kits/sheet.md)`)
    expect(llms).toContain(unpublished.length ? `${published.length} of the 16 kits are published, on GitHub and on npm; ${unpublished.map((k) => k.name).join(' and ')} come next.` : 'All 16 kits are published, on GitHub and on npm')
    expect(llms).not.toMatch(/the other kits on this site are previews/)
    expect(llms).toMatch(/^## Connect an agent$/m)
    expect(llms).toContain('claude mcp add kition')
    expect(llms).toContain('| `<prefix>_run` |')
    expect(llms).toContain(`(${origin}/skill/SKILL.md)`)
    expect(llms).toContain('claude plugin install kition-kits@kition')
    // Skills: every skill's file with its page; the skill pages are not repeated under Pages.
    expect(llms).toMatch(/^## Skills$/m)
    for (const s of skills.skills) expect(llms).toContain(`- [${s.name}](${origin}/skills/${s.name}/SKILL.md) (`)
    expect(llms).toContain(`(${origin}/skills.md)`)
    expect(llms).toContain(`; [page](${origin}/skills/board-editing.md)): `)
    expect(llms).toContain(`- [Agent skills — index](${origin}/skills.md): Every skill.`)
    expect(llms).not.toContain('Board skill page.')
    expect(llms).not.toMatch(/\]\(\/[^)]/)
    expect(llms).not.toMatch(/\]\(#/)

    const full = await readFile(join(dist, 'llms-full.txt'), 'utf8')
    const quick = full.indexOf('# Quick start: a real editor in your page\n\nURL: https://developer.kition.ai/docs/quick-start\n')
    expect(quick).toBeGreaterThan(full.indexOf(`URL: ${origin}/docs\n`))
    expect(full.indexOf('# Kition SDK — kits\n\nURL: https://developer.kition.ai/\n')).toBeGreaterThan(quick)
    expect(full).toContain('## Kits\n\n### Ways in\n\n```sh\nnpm i @kition/embed\n```')
    // The skills index is a way-in page; a skill's page is not (its SKILL.md follows instead).
    expect(full).toContain('The skills index.')
    expect(full).not.toContain('Board skill text.')
    // Every skill's SKILL.md, once each, after the way-in pages, in llms.txt's order: its name, its
    // page and file, its description, then its text without the front matter, headings one level down.
    let last = full.indexOf('The skills index.')
    for (const s of skills.skills) {
      const head = `\n---\n\n# ${s.name}\n\nURL: ${origin}/skills/${s.name}\nMarkdown: ${origin}/skills/${s.name}.md\nSKILL.md: ${origin}${s.url}\n\n${s.description}\n\n`
      expect(full.split(head), s.name).toHaveLength(2)
      expect(full.indexOf(head), s.name).toBeGreaterThan(last)
      last = full.indexOf(head)
    }
    expect(full).not.toContain('\nname: board-editing\n')
    expect(full).not.toContain('<!-- Generated from')
    expect(full).toContain(`\n## Kition kits\n`)
    // Links as the skill pages resolve them: no site-relative link, and no link to a kit command
    // path (/kits/<kit>/commands/<id>/) that exists on no site; reference commands go to their page.
    expect(full).not.toMatch(/\]\(\/[^)]/)
    expect(full).not.toMatch(/\]\([^)\s]*(?<!\/docs)\/kits\/[a-z]+\/(?:commands|checks)\//)
    expect(full).toContain(`[\`change.acceptAll\`](${origin}/docs/kits/doc/commands/change.acceptAll.md)`)

    const jsonl = (await readFile(join(dist, 'commands.jsonl'), 'utf8')).trimEnd().split('\n')
    expect(jsonl).toHaveLength(loadDevCommands().published.reduce((n, k) => n + k.list.length, 0))
  })

  it('keeps the One site as it was, on its origin', async () => {
    workDir = await mkdtemp(join(tmpdir(), 'kition-site-public-'))
    const dist = join(workDir, 'client')
    await write(dist, 'robots.txt', 'User-agent: *\nAllow: /\n\n# Other bulk crawlers are outside this public crawling policy.\nUser-agent: CCBot\nDisallow: /\n\nSitemap: https://kition.ai/sitemap.xml\n')
    await writeSitePublic({ dist, site: 'one', origin: 'https://one.kition.ai' })
    expect(await readFile(join(dist, 'robots.txt'), 'utf8')).toContain('CCBot')
    const llms = await readFile(join(dist, 'llms.txt'), 'utf8')
    expect(llms.startsWith('# Kition One\n')).toBe(true)
    expect(llms).toContain('- [Kition One](https://one.kition.ai/): overview\n- [Pricing](https://one.kition.ai/pricing)')
    expect(llms).not.toContain('kition.one')
    await expect(readFile(join(dist, 'llms-full.txt'), 'utf8')).rejects.toThrow()
  })
  it('lists the showcase sitemap after kition.ai\'s own, and only on kition.ai', async () => {
    const source = await readFile(fileURLToPath(new URL('../assets/public/robots.txt', import.meta.url)), 'utf8')
    const sitemaps = (text) => text.split('\n').filter((line) => line.startsWith('Sitemap:'))
    expect(source.trimEnd().endsWith('Sitemap: https://kition.ai/sitemap.xml\nSitemap: https://kition.ai/showcase/sitemap.xml')).toBe(true)
    for (const [site, siteOrigin] of [['ai', 'https://kition.ai'], ['one', 'https://one.kition.ai'], ['dev', origin]]) {
      workDir = await mkdtemp(join(tmpdir(), 'kition-site-public-'))
      const dist = join(workDir, 'client')
      await write(dist, 'robots.txt', source)
      // The dev build needs its pages for llms.txt; robots.txt is all this test reads.
      if (site === 'dev') for (const page of loadDevDocs().pages) await write(dist, `${page.href.slice(1)}/index.html`, html(page.title, page.description, page.href))
      await writeSitePublic({ dist, site, origin: siteOrigin })
      const robots = await readFile(join(dist, 'robots.txt'), 'utf8')
      if (site === 'ai') {
        expect(robots).toBe(source)
        expect(sitemaps(robots)).toEqual(['Sitemap: https://kition.ai/sitemap.xml', 'Sitemap: https://kition.ai/showcase/sitemap.xml'])
      } else {
        expect(sitemaps(robots)).toEqual([`Sitemap: ${siteOrigin}/sitemap.xml`])
        expect(robots).not.toContain('showcase')
        expect(robots.trimEnd().endsWith(`Sitemap: ${siteOrigin}/sitemap.xml`)).toBe(true)
      }
      await rm(workDir, { recursive: true, force: true })
      workDir = undefined
    }
  })

  it('writes kition.ai\'s llms.txt from its build: today\'s product, agents first, the blueprint in its order, the kits', async () => {
    workDir = await mkdtemp(join(tmpdir(), 'kition-site-public-'))
    const dist = join(workDir, 'client')
    const ai = 'https://kition.ai'
    const page = (title, description, path, body = '') =>
      `<html><head><title>${title}</title><meta name="description" content="${description}"><link rel="canonical" href="${ai}${path}"></head><body><main>${body}</main></body></html>`
    // The blueprint's sidebar sets the chapters' order (here not the paths' alphabetical order).
    const sidebar = '<nav aria-label="Blueprint"><a href="/blueprint">A new paradigm</a><a href="/blueprint/why-now">Why now</a><a href="/blueprint/commands">Commands</a></nav>'
    await write(dist, 'robots.txt', 'User-agent: *\nAllow: /\n')
    await write(dist, 'index.html', page('Kition — The open pro suite for AI', 'Home.', '/'))
    await write(dist, 'docs/index.html', page('Docs — Kition', 'Docs.', '/docs'))
    await write(dist, 'blog/index.html', page('Kition Blog', 'Articles.', '/blog'))
    await write(dist, 'pricing/index.html', page('Pricing — Kition', 'Pricing.', '/pricing'))
    await write(dist, 'blueprint/index.html', page('A new paradigm — Kition blueprint', 'Seven principles.', '/blueprint', sidebar))
    await write(dist, 'blueprint/why-now/index.html', page('Why now — Kition blueprint', 'The shift.', '/blueprint/why-now', sidebar))
    await write(dist, 'blueprint/commands/index.html', page('Commands — Kition blueprint', 'How commands are named.', '/blueprint/commands', sidebar))
    await write(dist, 'zh-CN/blueprint/index.html', page('新范式 — Kition 蓝图', '七条原则。', '/zh-CN/blueprint'))
    // The Markdown copies llms-full.txt is made from (generate-markdown.mjs writes them before site-public).
    const aiMd = (path, body) => `---\ntitle: "t"\ndescription: "d"\ncanonical: "${ai}${path}"\n---\n\n> Canonical HTML: [${ai}${path}](${ai}${path})\n\n${body}\n`
    for (const [file, path, body] of [
      ['index.md', '/', '# The open pro suite for AI\n\nHome text.'],
      ['docs.md', '/docs', '# Docs\n\nDocs index text.'],
      ['pricing.md', '/pricing', '# Pricing\n\nPricing text.'],
      ['blueprint.md', '/blueprint', '# A new paradigm\n\nPrinciples text.'],
      ['blueprint/why-now.md', '/blueprint/why-now', '# Why now\n\nWhy now text.'],
      ['blueprint/commands.md', '/blueprint/commands', '# Commands\n\nCommands text.'],
      ['zh-CN/blueprint.md', '/zh-CN/blueprint', '# 新范式\n\n中文。'],
    ]) await write(dist, file, aiMd(path, body))
    const files = await writeSitePublic({ dist, site: 'ai', origin: ai })
    expect(files.map((f) => f.slice(dist.length + 1))).toEqual(['llms.txt', 'llms-full.txt'])
    expect(await readFile(join(dist, 'robots.txt'), 'utf8')).toBe('User-agent: *\nAllow: /\n')

    const llms = await readFile(join(dist, 'llms.txt'), 'utf8')
    const commands = loadDevCommands()
    const agentCommands = commands.published.reduce((sum, k) => sum + k.commands, 0)
    expect(llms.startsWith('# Kition\n\n> Kition is the open pro suite for AI: 16 professional editors, called kits, ')).toBe(true)
    expect(llms).toContain(`more than ${roundedBelow(agentCommands).toLocaleString('en-US')} commands your agent can call`)
    expect(roundedBelow(agentCommands)).toBeLessThan(agentCommands)
    expect(llms).toContain('Kit Harness Protocol (KHP), with a window or headless')
    // The old product is gone.
    expect(llms).not.toMatch(/desktop AI workspace|visual workflows|ai-docs\.md|ai-office|AppImage/)
    // Sections in order.
    const order = ['## For AI agents', '## How Kition is designed', '## The kits', '## Product', '## Documentation and updates', '## Discovery'].map((h) => llms.indexOf(`\n${h}\n`))
    expect(order.every((at) => at > 0)).toBe(true)
    expect([...order].sort((a, b) => a - b)).toEqual(order)
    expect(llms).toContain('npm i -g @kition/cli && kition agent add claude')
    for (const url of [`${ai}/llms-full.txt`, 'https://developer.kition.ai/skills.md', `${ai}/showcase/llms.txt`, 'https://developer.kition.ai/agents', 'https://developer.kition.ai/llms.txt', 'https://developer.kition.ai/llms-full.txt', 'https://developer.kition.ai/commands.jsonl', 'https://developer.kition.ai/skill/SKILL.md', 'https://kitharness.org/']) expect(llms).toContain(`(${url})`)
    // The blueprint: every chapter's Markdown, in the sidebar's order, then the Chinese index.
    const chapters = ['/blueprint.md): Seven principles.', '/blueprint/why-now.md): The shift.', '/blueprint/commands.md): How commands are named.'].map((tail) => llms.indexOf(`${ai}${tail}`))
    expect(chapters.every((at) => at > 0)).toBe(true)
    expect([...chapters].sort((a, b) => a - b)).toEqual(chapters)
    expect(llms).toContain('- [Commands](https://kition.ai/blueprint/commands.md): ')
    expect(llms).toContain(`(${ai}/zh-CN/blueprint.md)`)
    // The kits: the showcase and each kit's page there.
    expect(llms).toContain(`- [Kition Showcase](${ai}/showcase): `)
    for (const k of commands.published) expect(llms).toContain(`- [${k.name}](${ai}/showcase/${k.kit}/info): `)
    // Hand-listed pages only while the build serves them; navigation stays on live Markdown routes.
    expect(llms).toContain(`- [Pricing](${ai}/pricing.md)`)
    // Owner 2026-12-04: the articles are the Blog's (they were the docs' #articles).
    expect(llms).toContain(`- [Blog](${ai}/blog.md)`)
    expect(llms).not.toContain(`${ai}/docs.md#articles`)
    expect(llms).not.toContain(`${ai}/features.md`)
    expect(llms).not.toContain('## Trust and company')
    expect(llms).not.toMatch(/\]\(\/[^)]/)

    // llms-full.txt: the summary, then home, pricing, every English chapter in the sidebar's order, the
    // docs index; each page under its heading and addresses, its own headings one level down.
    const full = await readFile(join(dist, 'llms-full.txt'), 'utf8')
    expect(full.startsWith('# Kition: the full text\n\n> Kition is the open pro suite for AI: ')).toBe(true)
    const heads = [
      `# Kition — The open pro suite for AI\n\nURL: ${ai}/\nMarkdown: ${ai}/index.md\n\n## The open pro suite for AI\n\nHome text.`,
      `# Pricing\n\nURL: ${ai}/pricing\nMarkdown: ${ai}/pricing.md\n\n## Pricing\n\nPricing text.`,
      `# A new paradigm\n\nURL: ${ai}/blueprint\nMarkdown: ${ai}/blueprint.md\n\n## A new paradigm`,
      `# Why now\n\nURL: ${ai}/blueprint/why-now\n`,
      `# Commands\n\nURL: ${ai}/blueprint/commands\n`,
      `# Docs\n\nURL: ${ai}/docs\nMarkdown: ${ai}/docs.md\n\n## Docs\n\nDocs index text.`,
    ].map((h) => full.indexOf(h))
    expect(heads.every((at) => at > 0)).toBe(true)
    expect([...heads].sort((a, b) => a - b)).toEqual(heads)
    // English only: the Chinese blueprint stays in llms.txt.
    expect(full).not.toContain('中文。')
  })

  it('gives kition.ai\'s llms files the download facts of its /download page: the version and every installer', async () => {
    workDir = await mkdtemp(join(tmpdir(), 'kition-site-public-'))
    const ai = 'https://kition.ai'
    const page = (title, path, body = '') =>
      `<html><head><title>${title}</title><meta name="description" content="d"><link rel="canonical" href="${ai}${path}"></head><body><main>${body}</main></body></html>`
    const build = async (dist, downloadBody) => {
      await write(dist, 'robots.txt', 'User-agent: *\nAllow: /\n')
      await write(dist, 'index.html', page('Kition', '/'))
      await write(dist, 'index.md', `---\ntitle: "t"\ndescription: "d"\ncanonical: "${ai}/"\n---\n\n# Kition\n`)
      await write(dist, 'download/index.html', page('Download Kition Desktop', '/download', downloadBody))
      await writeSitePublic({ dist, site: 'ai', origin: ai })
      return [await readFile(join(dist, 'llms.txt'), 'utf8'), await readFile(join(dist, 'llms-full.txt'), 'utf8')]
    }
    // Released: /download lists the installers (#installers), and so do both files, before the agents' section.
    for (const text of await build(join(workDir, 'released'), '<div id="installers"><h2>Every installer</h2></div>')) {
      expect(text).toContain('\n## Download Kition Desktop\n')
      expect(text).toContain(`Kition Desktop ${DESKTOP_VERSION}, the latest release, is free for macOS, Windows and Linux. [Download page](${ai}/download.md)`)
      for (const i of DESKTOP_INSTALLERS) expect(text).toContain(`- [${i.system}](${i.url}): ${i.file}`)
    }
    const [llms] = await build(join(workDir, 'released-order'), '<div id="installers"></div>')
    expect(llms.indexOf('## Download Kition Desktop')).toBeLessThan(llms.indexOf('## For AI agents'))
    // Before the first release /download has no list, and the files name no installer.
    for (const text of await build(join(workDir, 'before'), '<p>The first public release comes in December 2026.</p>')) {
      expect(text).not.toContain('## Download Kition Desktop')
      expect(text).not.toContain('/releases/download/')
    }
  })
})

it('llms.txt lists the pages in other languages by language, without the scenario docs and blueprint chapters', async () => {
  const { languagesSection } = await import('./site-public.mjs')
  const O = 'https://kition.ai'
  const pages = [
    { path: '/pricing', title: 'Pricing — Kition' },
    { path: '/ja-JP', title: 'Kition — ホーム' },
    { path: '/ja-JP/pricing', title: '料金 — Kition' },
    { path: '/de-DE/pricing', title: 'Preise — Kition' },
    { path: '/de-DE/docs/scenarios', title: 'Szenarien — Kition' },
    { path: '/zh-CN/blueprint', title: '蓝图' },
  ]
  expect(languagesSection(pages, O).join('\n')).toBe([
    '## Pages in other languages', '',
    'The main pages, translated; each names its English page and its other languages with hreflang. Every other page is in English.', '',
    '### de-DE', '', `- [Preise](${O}/de-DE/pricing.md)`, '',
    '### ja-JP', '', `- [Kition — ホーム](${O}/ja-JP.md)`, `- [料金](${O}/ja-JP/pricing.md)`, '',
  ].join('\n'))
  expect(languagesSection([{ path: '/pricing', title: 'Pricing' }], O)).toEqual([])
})
