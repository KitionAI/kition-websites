import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { basename, dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { JSDOM } from 'jsdom'
import { DIST, ORIGIN, SITE, sectionOf } from './site.mjs'
import { DESKTOP_INSTALLERS, DESKTOP_RELEASE_PAGE, DESKTOP_VERSION } from '@kition-websites/content/site/desktop-installers.mjs'
import { INFRA_HTML, htmlIsNoindex, htmlToUrlPath, walk } from './generate-sitemap.mjs'
import { REFERENCE_HREF, SKILLS_HREF, absolutizeLinks, agentConnect, commandsJsonl, demoteHeadings, kitDescription, kitHref, loadAgentSkills, loadDevCommands, loadDevDocImages, loadDevDocs, loadDevSkill, loadSdkRelease, markdownHref, skillBody, skillHref, skillLinks } from './dev-content.mjs'
import { cliNode, cliRunsOn } from '@kition-websites/content/kits/sdk-release-text.mjs'
import { KIT_ORDER } from '@kition-websites/content/kits/kit-groups.mjs'
import { NAMES, RELEASED_AS, RETIRED } from '@kition-websites/content/kits/next-release.mjs'
import { KIT_INFO } from '@kition-websites/content/showcase/kit-info/index.mjs'

/** The One site's llms.txt; `origin` is its build origin (site.mjs ORIGINS.one, default https://one.kition.ai). */
const oneLlms = (origin) => `# Kition One\n\n> A team workspace you host yourself, where professional files of every kind open in their kits' editors, built only on the Kition SDK. Free for up to 10 concurrent connections; beyond that, $240 per connection per year.\n\n- [Kition One](${origin}/): overview\n- [Pricing](${origin}/pricing): free up to 10 concurrent connections, then per connection per year\n- [Kition](https://kition.ai/): the brand site and free desktop app\n- [Kition for Developers](https://developer.kition.ai/): the Kition SDK, which One is built on (open source, Apache-2.0)\n`

/** Which kits are published: claim D35 (content/claims/claims.ts), from the same command index. */
const publishedText = ({ kits, published, unpublished }) =>
  unpublished.length
    ? `${published.length} of the ${kits.length} kits are published, on GitHub and on npm: all but ${unpublished.map((k) => k.name).join(' and ')}.`
    : `All ${kits.length} kits are published, on GitHub and on npm.`

/** developer.kition.ai's summary: the blockquote of llms.txt and llms-full.txt. */
export function devSummary(commands) {
  return `Kition SDK: an SDK (open source, Apache-2.0) that puts kits in your product. A kit is the engine, the editor and the agent tools for one kind of file; Kition has ${commands.kits.length} (documents, sheets, slides, PDF, images, posters, app screens, video, music, CAD and more). Embed the editors (in your page with @kition/sdk/embed, or by signed iframe link with @kition/sdk/embed/server), script the files, run them headless, give them to AI agents over MCP. Free, no key. Real-time co-editing is part of Kition One. ${publishedText(commands)}`
}

/** The way-in pages in the order the site presents them; pages not listed follow, by path. */
const WAY_IN_ORDER = ['/', '/playground', '/embed', '/viewer', '/url', '/headless', '/cli', '/agents', '/kiv', '/collaboration', '/pricing']

const isDocsPath = (path) => path === '/docs' || path.startsWith('/docs/')
/** A skill's own page (`/skills/<name>`): llms.txt lists it under Skills, with its file. */
const isSkillPage = (path) => path.startsWith(`${SKILLS_HREF}/`)

/** What each group of skills is, in llms.txt's Skills section. */
const SKILL_GROUP_NOTES = {
  general: 'the general skill, for any coding agent',
  kit: 'editing skill, in the Claude Code and DeepSeek Harness plugins',
  drafts: 'draft review, in the Claude Code and DeepSeek Harness plugins',
  office: 'Office router, in the DeepSeek Harness plugin (kition-sdk main)',
}

/** The Skills section of developer.kition.ai's llms.txt: every skill's file, with its page. */
export function skillsSection({ origin, skills }) {
  return [
    '## Skills',
    '',
    `Every agent skill as its SKILL.md, the file an agent loads, copied unchanged from kition-sdk (${skills.source}); the [skills index](${origin}${markdownHref(SKILLS_HREF)}) groups them, and each has a page at ${origin}${SKILLS_HREF}/<name>.`,
    '',
    ...skills.skills.map((s) => `- [${s.name}](${origin}${s.url}) (${SKILL_GROUP_NOTES[s.group]}; [page](${origin}${markdownHref(skillHref(s.name))})): ${s.description}`),
    '',
  ]
}

/** Every indexable prerendered page of a build, with its head (title, description, canonical). */
export async function builtPages(dist) {
  const pages = []
  for (const file of await walk(dist)) {
    if (INFRA_HTML.has(basename(file))) continue
    const path = htmlToUrlPath(file, dist)
    if (path === '/app' || path.startsWith('/app/')) continue
    // A section's HTML files besides its pages are samples' documents (generate-markdown.mjs).
    if (sectionOf(path) && basename(file) !== 'index.html') continue
    const html = await readFile(file, 'utf8')
    if (htmlIsNoindex(html)) continue
    // Only the head is parsed: developer.kition.ai has 5,700 pages.
    const end = html.search(/<\/head>/i)
    const dom = new JSDOM(end >= 0 ? `${html.slice(0, end)}</head></html>` : html)
    const doc = dom.window.document
    pages.push({
      path,
      title: doc.querySelector('title')?.textContent?.trim() ?? path,
      description: doc.querySelector('meta[name="description"]')?.getAttribute('content')?.trim() ?? '',
    })
    dom.window.close()
  }
  const rank = (p) => (WAY_IN_ORDER.includes(p.path) ? WAY_IN_ORDER.indexOf(p.path) : WAY_IN_ORDER.length)
  return pages.sort((a, b) => rank(a) - rank(b) || a.path.localeCompare(b.path))
}

/**
 * llms.txt's section of the pages in other languages (docs/i18n.md): each language's translated
 * pages, by their Markdown copies, under the language's directory. The scenario docs and the
 * blueprint's chapters in other languages are listed where their English is.
 */
export function languagesSection(pages, origin) {
  const byLocale = new Map()
  for (const p of pages) {
    const m = /^\/([a-z]{2}-[A-Z]{2})(?=\/|$)/.exec(p.path)
    if (!m || /^\/[a-z]{2}-[A-Z]{2}\/(?:docs|blueprint)(?:\/|$)/.test(p.path)) continue
    if (!byLocale.has(m[1])) byLocale.set(m[1], [])
    byLocale.get(m[1]).push(p)
  }
  if (!byLocale.size) return []
  const md = (path) => `${origin}${path}.md`
  return [
    '## Pages in other languages',
    '',
    'The main pages, translated; each names its English page and its other languages with hreflang. Every other page is in English.',
    '',
    ...[...byLocale.keys()].sort().flatMap((locale) => [`### ${locale}`, '', ...byLocale.get(locale).sort((a, b) => a.path.localeCompare(b.path)).map((p) => `- [${label(p.title)}](${md(p.path)})`), '']),
  ]
}

/** A page title without the site name suffix (" — Kition"). */
const label = (title) => title.replace(/\s+—\s+Kition(?: for Developers)?$/, '')

/** The text of a generated `.md` without its front matter and canonical line. */
export function markdownBody(md) {
  return md
    .replace(/^---\n[\s\S]*?\n---\n+/, '')
    .replace(/^> Canonical HTML: .*\n+/, '')
    .trim()
}

/** developer.kition.ai's /llms.txt (llms.txt convention: H1, summary, H2 sections of links with notes). */
/**
 * The groups of kition-sdk's layered docs in llms.txt, after the guides: Architecture and Standards
 * first (the pages to read before a change), then the Platform reference (content/kits/dev-docs.ts
 * DOC_GROUPS has the same names). A group the docs do not have is left out.
 */
export const DEV_DOC_GROUPS = [
  { id: 'architecture', title: 'Architecture' },
  { id: 'standards', title: 'Standards' },
  { id: 'platform', title: 'Platform reference' },
]

function docGroupSections(docs, md) {
  return DEV_DOC_GROUPS.flatMap((g) => {
    const pages = docs.pages.filter((p) => p.group === g.id)
    return pages.length ? [`## ${g.title}`, '', ...pages.map((p) => `- [${p.title}](${md(p.href)}): ${p.description}`), ''] : []
  })
}

/** A line that joins the names in the released docs and skills to the kits' names here, while they differ (content/kits/next-release.mjs). */
function oldNames() {
  const renamed = Object.entries(RELEASED_AS).map(([kit, id]) => `the kit they call \`${id}\` is ${NAMES[kit]} on this site`)
  return renamed.length ? [`These guides and the skills are the released SDK's: ${renamed.join(', and ')}${RETIRED.length ? `; ${RETIRED.map((id) => `\`${id}\``).join(' and ')} are earlier kits` : ''}.`, ''] : []
}

export function devLlms({ origin, pages, docs, commands, skill, skills = loadAgentSkills(skill) }) {
  const md = (path) => `${origin}${markdownHref(path)}`
  const mdPaths = new Set(pages.map((p) => p.path))
  const wayIn = pages.filter((p) => !isDocsPath(p.path) && !isSkillPage(p.path))
  const agent = docs.pages.find((p) => p.slug === 'agent')
  const { intro, connect, table } = agentConnect(agent.body)
  const moved = (text) => absolutizeLinks(text, { origin, mdPaths, self: md(agent.href) })
  const out = [
    '# Kition SDK',
    '',
    `> ${devSummary(commands)}`,
    '',
    `Every link below is the Markdown copy of a page (the HTML page is the same address without \`.md\`; each copy names it in its front matter). The docs, the way-in pages and every agent skill in one file: [llms-full.txt](${origin}/llms-full.txt). Every kit command an agent can run, as JSON Lines: [commands.jsonl](${origin}/commands.jsonl).`,
    '',
    '## Docs',
    '',
    ...oldNames(),
    ...docs.pages.filter((p) => !p.group).map((p) => `- [${p.title}](${md(p.href)}): ${p.description}`),
    '',
    ...docGroupSections(docs, md),
    '## Kit command reference',
    '',
    `- [Kit command reference](${md(REFERENCE_HREF)}): the agent commands of ${commands.unpublished.length ? commands.published.map((k) => k.name).join(', ') : `all ${commands.published.length} kits`}; each command has a page with its parameters, result and call shape`,
    ...commands.published.map((k) => `- [${k.name} kit commands](${md(kitHref(k.kit))}): ${kitDescription(k)}`),
    `- [commands.jsonl](${origin}/commands.jsonl): one JSON object per command (kit, id, title, description, mutates, params and result JSON Schema, page URL)`,
    '',
    '## Pages',
    '',
    ...wayIn.map((p) => `- [${label(p.title)}](${md(p.path)}): ${p.description}`),
    '',
    '## Connect an agent',
    '',
    `From the [agent guide](${md(agent.href)}).`,
    '',
    moved(intro),
    '',
    moved(connect),
    '',
    `The tools each kit adds (prefix = the kit, such as \`note\`${commands.published.filter((k) => k.prefix !== k.kit).map((k) => `; ${k.name}'s is \`${k.prefix}\``).join('')}):`,
    '',
    moved(table),
    '',
    '## Agent skill and Claude Code plugin',
    '',
    `- [Agent skill \`${skill.skill.name}\`](${origin}${skill.skill.url}): ${skill.skill.description}`,
    `- [Claude Code plugin \`${skill.plugin.name}\`](${skill.plugin.repository}) (marketplace \`${skill.plugin.marketplace}\`): ${skill.plugin.description}`,
    '',
    `Install the plugin. ${skill.plugin.install.lead}`,
    '',
    '```sh',
    skill.plugin.install.commands,
    '```',
    '',
    ...skillsSection({ origin, skills }),
    '## Optional',
    '',
    `- [Kition Tessera](https://tessera.kition.ai/llms.txt): the design system the editors use`,
    '- [Kit Harness Protocol](https://kitharness.org): the open protocol for AI to use the kits',
    '- [Kition Universe](https://universe.kition.ai/llms.txt): every kit, as a star map',
    '- [Kition Desktop](https://kition.ai/llms.txt): the desktop app built on the kits',
    '',
  ]
  return out.join('\n')
}

/** The `#` heading and addresses that open each page in an llms-full.txt. */
const fullHeader = (origin, title, path) => [`# ${title}`, '', `URL: ${origin}${path === '/' ? '/' : path}`, `Markdown: ${origin}${markdownHref(path)}`, '']

/** One built page in an llms-full.txt: its heading and addresses, then its Markdown copy's body, headings one level down. */
async function fullPage({ dist, origin, page, title = label(page.title) }) {
  const md = await readFile(join(dist, markdownHref(page.path).slice(1)), 'utf8')
  return ['---', '', ...fullHeader(origin, title, page.path), demoteHeadings(markdownBody(md)), '']
}

/**
 * One agent skill in an llms-full.txt: its name, its page's addresses and its file's, its
 * description, then its SKILL.md without the front matter (as the page shows it), headings one level
 * down and links as the page resolves them (skillLinks).
 */
export function fullSkill({ origin, skill, commands }) {
  const page = skillHref(skill.name)
  const body = skillLinks(skillBody(skill.text), { origin, commands, self: `${origin}${page}` })
  return ['---', '', ...fullHeader(origin, skill.name, page).slice(0, -1), `SKILL.md: ${origin}${skill.url}`, '', skill.description, '', demoteHeadings(body).trim(), '']
}

/** developer.kition.ai's /llms-full.txt: every docs page, then every way-in page, in reading order, then every agent skill. */
export async function devLlmsFull({ dist, origin, pages, docs, commands, skills = loadAgentSkills() }) {
  const mdPaths = new Set(pages.map((p) => p.path))
  const header = (title, path) => fullHeader(origin, title, path)
  const out = [
    '# Kition SDK: the full text',
    '',
    `> ${devSummary(commands)}`,
    '',
    `Every docs page of ${origin}, in reading order, then the site's way-in pages, then every agent skill's SKILL.md in the order of the Skills section of llms.txt, each under its own \`#\` heading with its address. The index is [llms.txt](${origin}/llms.txt); the kit commands are in [commands.jsonl](${origin}/commands.jsonl) and under [${origin}${REFERENCE_HREF}](${origin}${markdownHref(REFERENCE_HREF)}).`,
    '',
  ]
  for (const page of docs.pages) {
    out.push('---', '', ...header(page.title, page.href), page.description, '', absolutizeLinks(page.body, { origin, mdPaths, self: `${origin}${markdownHref(page.href)}` }).trim(), '')
  }
  for (const page of pages.filter((p) => !isDocsPath(p.path) && !isSkillPage(p.path))) out.push(...(await fullPage({ dist, origin, page })))
  for (const skill of skills.skills) out.push(...fullSkill({ origin, skill, commands }))
  return out.join('\n')
}

/** The kition.ai pages of its llms-full.txt, in order; the English blueprint chapters go after /pricing. */
export const AI_FULL_PAGES = ['/', '/why-kition', '/khp', '/agents', '/agents/kition', '/features', '/pricing', 'blueprint', '/docs']

/**
 * kition.ai's /llms-full.txt: the home page, /why-kition, /khp, /features, /pricing, every English
 * blueprint chapter in its sidebar's order, and the docs index, from their built Markdown copies (the
 * same code path as devLlmsFull). A page the build does not serve is left out.
 */
export async function aiLlmsFull({ dist, origin, pages, blueprint, commands, desktop = null }) {
  const byPath = new Map(pages.map((p) => [p.path, p]))
  const paths = AI_FULL_PAGES.flatMap((p) => (p === 'blueprint' ? blueprint : [p])).filter((p) => byPath.has(p))
  const out = [
    '# Kition: the full text',
    '',
    `> ${aiSummary()}`,
    '',
    `The main pages of ${origin}, the blueprint's chapters and the docs index, each under its own \`#\` heading with its address. The index is [llms.txt](${origin}/llms.txt); the developer docs are in [developer.kition.ai/llms-full.txt](https://developer.kition.ai/llms-full.txt).`,
    '',
    ...desktopSection(desktop, origin),
  ]
  for (const path of paths) {
    const page = byPath.get(path)
    out.push(...(await fullPage({ dist, origin, page, title: path.startsWith('/blueprint') ? blueprintLabel(page.title) : label(page.title) })))
  }
  return out.join('\n')
}

/** The hundred below a count, for "more than N": always less than the count. */
export const roundedBelow = (count) => Math.floor((count - 1) / 100) * 100

/**
 * kition.ai's summary, the blockquote of its llms.txt. Every statement is a claim of the register
 * (content/claims/claims.ts): 16 kits (D1, D36), real files (the home page and /why-kition), targeted edits (D60),
 * MCP and KHP (D9), with a window or headless (D60), free (the home page),
 * Apache-2.0 (D40).
 */
export function aiSummary() {
  const n = KIT_ORDER.length
  return `Kition is the open pro suite for AI: ${n} professional editors, called kits, that you and your AI agent use on the same real files (.docx, .xlsx, .pptx, .pdf, .psd, .dxf and more). Ask your agent to update a cell, move a layer or trim a clip, then check the result. Agents drive the kits over MCP, following the Kit Harness Protocol (KHP), with a window or headless. Kition Desktop, the desktop app, is free for macOS, Windows and Linux; the Kition SDK and all ${n} kits are open source under Apache-2.0.`
}

/** The files a kit opens and saves in place, as its Info page says it: ".kdesign, .svg". */
const savedFiles = (kit) => KIT_INFO[kit].formats.filter((f) => f.open && f.save && !f.exports).map((f) => `.${f.ext}`).join(', ')

/** The agent install line (claim D61, content/kits/agent-setup.ts AGENT_INSTALL). */
const AGENT_INSTALL = 'npm i -g @kition/cli && kition agent add claude'

/** kition.ai pages listed by hand in its llms.txt, by section (a path may end in #fragment): each is listed only while the build serves it. */
const AI_LISTS = [
  ['Product', [
    ['Home', '/'],
    ['Features', '/features'],
    ['Use cases', '/use-cases'],
    ['Pricing', '/pricing'],
    ['Download', '/download'],
    ['Why Kition', '/why-kition'],
    ['KHP: the Kit Harness Protocol', '/khp'],
  ]],
  ['Kition in your agent', [
    ['Agents: give your agent real files', '/agents'],
    ['Claude Code', '/agents/claude-code'],
    ['Codex', '/agents/codex'],
    ['Cursor', '/agents/cursor'],
    ['DeepSeek Harness: the @kition/dsh-kits plugin', '/agents/deepseek-harness'],
    ['Any MCP client: kition mcp', '/agents/mcp'],
    ['The kition command: pull and run kits, as Docker does images', '/agents/kition'],
  ]],
  ['Documentation and updates', [
    ['Documentation index', '/docs'],
    ['Blog', '/blog'],
    ['Getting started: What is Kition?', '/docs/what-is-kition'],
    ['Install Kition', '/docs/install-kition'],
    ['AI agent basics', '/docs/agent/agent-basics'],
    ['Model provider setup', '/docs/configure-provider'],
    ['Real-world scenarios', '/docs/scenarios'],
    ['Campaign asset generation', '/docs/scenarios/campaign-assets'],
    ['Receipt OCR records', '/docs/scenarios/receipt-ocr'],
    ['Product asset pipeline', '/docs/scenarios/product-asset-pipeline'],
    ['Research evidence table', '/docs/recipes/research-evidence'],
    ['Campaign asset review', '/docs/recipes/campaign-review'],
    ['Project handoff', '/docs/recipes/project-handoff'],
    ['Board: whiteboards and mind maps', '/showcase/board/info'],
    ['Design: posters, covers and social posts', '/showcase/design/info'],
    ['Create a poster', '/docs/kits/design/get-started'],
    ['One design in several sizes', '/docs/kits/design/sizes'],
    ['Mockup: websites and apps', '/showcase/mockup/info'],
    ['Music: songs and backing tracks', '/showcase/music/info'],
    ['Write a song', '/docs/kits/music/get-started'],
    ['Changelog', '/changelog'],
  ]],
  ['Trust and company', [
    ['Security', '/security'],
    ['Privacy', '/privacy'],
    ['Terms', '/terms'],
    ['About', '/about'],
    ['Contact', '/contact'],
  ]],
]

/** The blueprint's chapters in the order of its own sidebar (the built /blueprint page), English. */
export async function blueprintOrder(dist) {
  let html
  try { html = await readFile(join(dist, 'blueprint', 'index.html'), 'utf8') } catch { return [] }
  const dom = new JSDOM(html)
  const paths = [...dom.window.document.querySelectorAll('nav[aria-label="Blueprint"] a[href]')].map((a) => a.getAttribute('href').replace(/\/$/, '') || '/')
  dom.window.close()
  return paths.filter((p) => p === '/blueprint' || p.startsWith('/blueprint/'))
}

/** A blueprint page's title without its suffix (" — Kition blueprint", " — Kition 蓝图"). */
const blueprintLabel = (title) => title.replace(/\s+—\s+Kition (?:blueprint|蓝图)$/, '')

/**
 * kition.ai's /llms.txt (llms.txt convention: H1, summary, H2 sections of links with notes), from the
 * build: the blueprint's chapters from its prerendered pages, the kits and the command count from the
 * command index (content/generated/commands/index.json), the hand lists only where the build serves the page.
 */
export function aiLlms({ origin, pages, blueprint, commands, skill, desktop = null, dev = 'https://developer.kition.ai', release = loadSdkRelease() }) {
  const md = (path) => `${origin}${markdownHref(path)}`
  const byPath = new Map(pages.map((p) => [p.path, p]))
  const chapters = blueprint.filter((path) => byPath.has(path))
  const zhIndex = byPath.get('/zh-CN/blueprint')
  const showcase = `${origin}/showcase`
  const names = Object.fromEntries([...commands.published, ...commands.unpublished].map((k) => [k.kit, k.name]))
  const agentCommands = commands.published.reduce((sum, k) => sum + k.commands, 0)
  const out = [
    '# Kition',
    '',
    `> ${aiSummary()}`,
    '',
    `Every kition.ai link below is the Markdown copy of a page (the HTML page is the same address without \`.md\`; each copy names it in its front matter). Every page is in the [sitemap](${origin}/sitemap.xml).`,
    '',
    ...desktopSection(desktop, origin),
    '## For AI agents',
    '',
    `Connect Claude Code, Codex or Cursor to the kits, in your project folder (Node.js ${cliNode(release)} or later; for Codex or Cursor, put \`codex\` or \`cursor\` in place of \`claude\`). ${cliRunsOn(release)}`,
    '',
    '```sh',
    AGENT_INSTALL,
    '```',
    '',
    `- [Agent setup](${dev}/agents): Claude Code, Codex, Cursor, DeepSeek Harness and any MCP client`,
    `- [Kition SDK llms.txt](${dev}/llms.txt): the developer site's index: the docs, the kit command reference, how to connect an agent`,
    `- [llms-full.txt](${origin}/llms-full.txt): this site's main pages, the blueprint and the docs index in one file`,
    `- [Kition SDK llms-full.txt](${dev}/llms-full.txt): the developer docs and pages in one file`,
    `- [commands.jsonl](${dev}/commands.jsonl): more than ${roundedBelow(agentCommands).toLocaleString('en-US')} commands your agent can call, one JSON object per line (kit, id, title, description, parameters and result as JSON Schema)`,
    `- [Agent skill \`${skill.skill.name}\`](${dev}${skill.skill.url}): how a coding agent uses the kit tools`,
    `- [Agent skills](${dev}${markdownHref(SKILLS_HREF)}): every skill, each readable and as its SKILL.md: the general skill, an editing skill for each kit (Claude Code and DeepSeek Harness plugins), draft review and the Office routers`,
    '- [Kit Harness Protocol](https://kitharness.org/): the open protocol for AI agents to use kits',
    '',
    '## How Kition is designed',
    '',
    'The blueprint: the design documents of Kition.',
    '',
    ...chapters.map((path) => `- [${blueprintLabel(byPath.get(path).title)}](${md(path)}): ${byPath.get(path).description}`),
    ...(zhIndex ? [`- [Kition 蓝图（简体中文）](${md(zhIndex.path)}): the same chapters in Simplified Chinese`] : []),
    '',
    '## The kits',
    '',
    `- [Kition Showcase](${showcase}): sample documents made by every kit with the kit's own commands`,
    `- [Kition Showcase llms.txt](${showcase}/llms.txt): every sample by kit, with its page and its showcase.yaml (the kit commands that build it, and its checks)`,
    ...KIT_ORDER.map((kit) => `- [${names[kit]}](${showcase}/${kit}/info): the ${names[kit]} kit and its samples; files: ${savedFiles(kit)}`),
    `- [Kit command reference](${dev}${markdownHref(REFERENCE_HREF)}): every command an agent can call, kit by kit, with its parameters`,
    '',
    ...AI_LISTS.flatMap(([heading, items]) => {
      const served = items.map(([name, at]) => [name, ...at.split('#')]).filter(([, path]) => byPath.has(path))
      return served.length ? [`## ${heading}`, '', ...served.map(([name, path, fragment]) => `- [${name}](${md(path)}${fragment ? `#${fragment}` : ''})`), ''] : []
    }),
    ...languagesSection(pages, origin),
    '## Discovery',
    '',
    `- [XML sitemap](${origin}/sitemap.xml)`,
    `- [Showcase XML sitemap](${showcase}/sitemap.xml)`,
    `- Canonical origin: ${origin}`,
    '- Public-content crawler access is defined in robots.txt. Cite the canonical page.',
    '',
  ]
  return out.join('\n')
}

/**
 * The dev site's robots.txt: public/robots.txt's rules (kition.ai's), without its block of other
 * bulk crawlers, so every crawler may read the docs, the llms files and the reference.
 */
export function devRobots(robots) {
  return robots.replace(/\n# Other bulk crawlers[^\n]*\n(?:User-agent:[^\n]*\n)+Disallow: \/\n?/, '\n')
}

async function writeDevFiles({ dist, origin }) {
  const pages = await builtPages(dist)
  const docs = loadDevDocs()
  const commands = loadDevCommands()
  const skill = loadDevSkill()
  const skills = loadAgentSkills(skill)
  const files = {
    'llms.txt': devLlms({ origin, pages, docs, commands, skill, skills }),
    'llms-full.txt': await devLlmsFull({ dist, origin, pages, docs, commands, skills }),
    'commands.jsonl': commandsJsonl(commands, { origin }),
    [skill.skill.url.slice(1)]: skill.text,
    // Each skill's file, byte for byte, beside its page (/skills/<name>/SKILL.md).
    ...Object.fromEntries(skills.skills.map((s) => [s.url.slice(1), s.text])),
  }
  for (const [name, text] of Object.entries(files)) {
    await mkdir(dirname(join(dist, name)), { recursive: true })
    await writeFile(join(dist, name), text, 'utf8')
  }
  return Object.keys(files).map((name) => join(dist, name))
}

/**
 * developer.kition.ai's docs figures: every SVG a docs page shows, at its address
 * (`/docs/images/<name>.svg`), byte for byte as synced. Returns the paths written.
 */
export async function writeDevImages({ dist, images = loadDevDocImages() }) {
  const out = []
  for (const { href, svg } of images) {
    const path = join(dist, href.slice(1))
    await mkdir(dirname(path), { recursive: true })
    await writeFile(path, svg, 'utf8')
    out.push(path)
  }
  return out
}

/**
 * Kition Desktop's release as kition.ai's build offers it: the version and installers of
 * content/site/desktop-installers.mjs when the built /download page lists the installers (its
 * `#installers` list, there once the release is published), else null.
 */
export async function builtDesktopRelease(dist) {
  let html
  try { html = await readFile(join(dist, 'download', 'index.html'), 'utf8') } catch { return null }
  if (!/\bid="installers"/.test(html)) return null
  return { version: DESKTOP_VERSION, page: DESKTOP_RELEASE_PAGE, installers: DESKTOP_INSTALLERS }
}

/** The download facts of kition.ai's llms files: the version and every installer, as /download lists them. */
export function desktopSection(desktop, origin) {
  if (!desktop) return []
  return [
    '## Download Kition Desktop',
    '',
    `Kition Desktop ${desktop.version}, the latest release, is free for macOS, Windows and Linux. [Download page](${origin}${markdownHref('/download')}); [release on GitHub](${desktop.page}). The installers:`,
    '',
    ...desktop.installers.map((i) => `- [${i.system}](${i.url}): ${i.file}`),
    '',
  ]
}

/** kition.ai's llms.txt and llms-full.txt, written from its build (aiLlms, aiLlmsFull). */
async function writeAiFiles({ dist, origin }) {
  const pages = await builtPages(dist)
  const blueprint = await blueprintOrder(dist)
  const commands = loadDevCommands()
  const desktop = await builtDesktopRelease(dist)
  const files = {
    'llms.txt': aiLlms({ origin, pages, blueprint, commands, skill: loadDevSkill(), desktop }),
    'llms-full.txt': await aiLlmsFull({ dist, origin, pages, blueprint, commands, desktop }),
  }
  for (const [name, text] of Object.entries(files)) await writeFile(join(dist, name), text, 'utf8')
  return Object.keys(files).map((name) => join(dist, name))
}

/**
 * kition.ai uses assets/public/robots.txt as is: its own sitemap, then its showcase's
 * (/showcase/sitemap.xml, which its sitemap.xml also takes in), and writes its llms files. The other sites drop every
 * Sitemap: line and list only theirs.
 */
export async function writeSitePublic({ dist = DIST, site = SITE, origin = ORIGIN } = {}) {
  if (site === 'ai') return writeAiFiles({ dist, origin })
  const robotsPath = join(dist, 'robots.txt')
  let robots = (await readFile(robotsPath, 'utf8'))
    .split('\n')
    .filter((line) => !line.startsWith('Sitemap:'))
    .join('\n')
    .trimEnd()
  if (site === 'dev') robots = devRobots(robots + '\n').trimEnd()
  await writeFile(robotsPath, `${robots}\n\nSitemap: ${origin}/sitemap.xml\n`, 'utf8')
  if (site === 'dev') return [robotsPath, ...(await writeDevFiles({ dist, origin }))]
  const languages = languagesSection(await builtPages(dist), origin)
  await writeFile(join(dist, 'llms.txt'), languages.length ? `${oneLlms(origin).trimEnd()}\n\n${languages.join('\n')}` : oneLlms(origin), 'utf8')
  return [robotsPath, join(dist, 'llms.txt')]
}

const invokedPath = process.argv[1] ? resolve(process.argv[1]) : ''
if (invokedPath === fileURLToPath(import.meta.url)) {
  writeSitePublic().then((files) => console.log(`[site-public] ${SITE}: rewrote ${files.length} files`)).catch((err) => {
    console.error(err)
    process.exit(1)
  })
}
