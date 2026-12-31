import { readFileSync, readdirSync } from 'node:fs'
import { expect, test } from 'vitest'
import { NOTE_KIT_HOST } from '../content/kits/dev-snippets.ts'
import { NOTE_PACKAGE } from '../content/kits/published-kits.ts'
import { KIT_VERSIONS } from '../content/kits/sdk-release.ts'
import { softwareApplicationJsonLd } from '../packages/seo/src/jsonld.ts'
import { kitInfoTitle } from '../sites/kition.ai/src/lib/showcase/text.mjs'
import { aiSummary } from '../packages/seo/src/site-public.mjs'
import { claim } from '../content/claims/claims.ts'
import { KIT_INFO } from '../content/showcase/kit-info/index.mjs'
import { releasedId } from '../content/kits/next-release.mjs'
import { VIEWER_FORMATS } from '../content/kits/viewer.ts'
import { publicDocPages } from '../content/docs/guides/index.ts'
import { getSimplePage } from '../content/pages/simple-pages.ts'

const content = (name) => readFileSync(new URL('../content/' + name, import.meta.url), 'utf8')

test('WEB-COPY-1211: kit introductions describe capabilities without a hand-maintained command count', () => {
  const pitches = [claim('D7').text, claim('D60').text, aiSummary()]
  for (const pitch of pitches) expect(pitch).not.toMatch(/[\d,]+\+? (?:agent |editor )?commands\b/i)
  for (const kit of Object.values(KIT_INFO)) {
    expect(kit, kit.id).not.toHaveProperty('commands')
    expect(JSON.stringify(kit), kit.id).not.toMatch(/more than [\d,]+ of .*commands/i)
    expect(JSON.stringify(kit), kit.id).not.toMatch(/\b[\d,]{2,} (?:agent |editor )?commands\b/i)
  }
})

// Since 0.2.2026122601 a kit's npm package lists its fonts and does not hold them: unpacked alone, the editor
// lacks them. `kition kit export` writes the editor and the fonts.
test('WEB-COPY-1211, problems-close-1226: Note embedding uses the kit index and hosts the fonts with the editor', () => {
  expect(NOTE_PACKAGE.spec).toBe('note@' + KIT_VERSIONS.note)
  expect(NOTE_KIT_HOST).toContain(`npx -y @kition/cli kit export ${NOTE_PACKAGE.spec} --out kition`)
  for (const file of ['pages/dev/sdk-quick-start.md', 'docs-zh/quick-start.md']) expect(content(file), file).toContain('npx -y @kition/cli kit export note --out kition')
  for (const text of [NOTE_KIT_HOST, content('pages/dev/sdk-quick-start.md'), content('docs-zh/quick-start.md')]) {
    expect(text).toContain('note-ui/ and resources/ from kition/ side by side')
    expect(text).not.toContain('npm pack')
  }
})

test('WEB-COPY-1211: sample prompts and Sheet import guidance reflect available tools', () => {
  expect(JSON.stringify(KIT_INFO.note.prompts)).not.toContain('edit.replace')
  expect(KIT_INFO.sheet.formats.some(({ ext, open }) => ext === 'xls' && open)).toBe(true)
  expect(JSON.stringify(KIT_INFO.sheet.formats)).toMatch(/preserv\w* [^"]*macro/i)
})

/** The kits a release has the commands of: a kit no release has yet is not checked against one (tests/next-release.test.mjs ends that). */
const RELEASED_KITS = Object.keys(KIT_INFO).filter((kit) => releasedId(kit))

test('WEB-COPY-1211: kit format tables distinguish saving in place from exporting a copy', () => {
  for (const { kit, edit, view } of VIEWER_FORMATS) {
    const formats = KIT_INFO[kit].formats
    const writable = formats.filter((f) => f.open && f.save && !f.exports).map((f) => f.ext)
    expect(writable.sort(), kit).toEqual([...edit].sort())
    for (const ext of view) expect(formats.find((f) => f.ext === ext)?.open, kit + ' .' + ext).toBe(true)
  }
})

test('websites-refresh-1222: a kit page lists every format the published kit exports, and no other', () => {
  for (const { kit, edit, exports } of VIEWER_FORMATS) {
    const listed = KIT_INFO[kit].formats.filter((f) => f.save && (!f.open || f.exports)).map((f) => f.ext)
    // An edit format that is also an export (Vector's .svg) is on the page as one it opens and saves.
    expect(listed.sort(), kit).toEqual(exports.filter((ext) => !edit.includes(ext)).sort())
  }
})

/** The command ids a text quotes (`text.insert`); a name whose first word is no command namespace of the kit is not one (`mcp.toml`). */
const quotedCommands = (value, commands) => {
  const namespaces = new Set([...commands].map((id) => id.split('.')[0]))
  const names = [...JSON.stringify(value).matchAll(/`([a-z][A-Za-z]*(?:\.[a-z][A-Za-z0-9]*)+)`/g)].map((m) => m[1])
  return [...new Set(names)].filter((id) => namespaces.has(id.split('.')[0]))
}
const kitCommands = (kit) => {
  const { commands, editor } = JSON.parse(content('generated/commands/' + releasedId(kit) + '.json'))
  return new Set([...commands, ...editor].map((c) => c.id))
}

test('websites-refresh-1222: every command a kit page or a guide names is a command of the published kits', () => {
  const byKit = new Map(RELEASED_KITS.map((kit) => [kit, kitCommands(kit)]))
  const every = new Set([...byKit.values()].flatMap((ids) => [...ids]))
  for (const [kit, commands] of byKit) expect(quotedCommands(KIT_INFO[kit], commands).filter((id) => !commands.has(id)), kit).toEqual([])
  for (const page of publicDocPages()) {
    const kit = page.path.match(/^kits\/([a-z]+)(?:\/|$)/)?.[1]
    if (KIT_INFO[kit] && !releasedId(kit)) continue
    const commands = byKit.get(kit) ?? every
    expect(quotedCommands(page, commands).filter((id) => !commands.has(id)), page.path).toEqual([])
  }
})

test('websites-refresh-1222: the commands a kit page shows an agent running are ones the kit offers agents', () => {
  for (const kit of RELEASED_KITS.map((id) => KIT_INFO[id])) {
    const { commands } = JSON.parse(content('generated/commands/' + releasedId(kit.id) + '.json'))
    const agent = new Set(commands.map((c) => c.id))
    expect(quotedCommands([kit.prompts, kit.agentChecks], kitCommands(kit.id)).filter((id) => !agent.has(id)), kit.id).toEqual([])
  }
})

test('websites-refresh-1222: titles and search data write a kit\'s product name, not its id (Kition Film, Kition PDF)', () => {
  expect(kitInfoTitle({ id: 'html', title: 'HTML' })).toMatch(/^Kition HTML — /)
  const { featureList } = softwareApplicationJsonLd()
  expect(featureList.map((line) => line.split(':')[0])).toEqual(expect.arrayContaining(['Kition Film', 'Kition PDF', 'Kition HTML', 'Kition CAD']))
  for (const line of featureList) expect(line).toMatch(/^Kition [A-Z]/)
})

/** What a guide says to its reader: the title, the summary and the body, without the list of its sources. */
const guideText = (page) => JSON.stringify([page.title, page.summary, page.body.filter((section) => section.heading !== 'Version and sources')])

test('websites-refresh-1222: a guide names only settings pages the released app has', () => {
  const { settingsPages } = JSON.parse(content('generated/desktop-release/desktop.json'))
  const named = []
  for (const page of publicDocPages()) {
    for (const [, name] of guideText(page).matchAll(/Settings\*{0,2} › \*{0,2}([A-Za-z][A-Za-z& -]*)/g)) {
      named.push(name)
      expect(settingsPages.some((title) => name.startsWith(title)), page.path + ': Settings › ' + name).toBe(true)
    }
  }
  expect(named.length).toBeGreaterThan(10)
})

test('websites-refresh-1222: the commands an agent guide shows are ones the kit offers agents', () => {
  const guides = publicDocPages().filter((page) => /^kits\/[a-z]+\/agent$/.test(page.path) || page.path === 'whiteboards/agent-review')
  let checked = 0
  for (const page of guides) {
    const kit = page.path.match(/^kits\/([a-z]+)\//)?.[1] ?? { whiteboards: 'board' }[page.path.split('/')[0]]
    if (!releasedId(kit)) continue
    checked++
    const agent = new Set(JSON.parse(content('generated/commands/' + releasedId(kit) + '.json')).commands.map((c) => c.id))
    expect(quotedCommands(page, kitCommands(kit)).filter((id) => !agent.has(id)), page.path).toEqual([])
  }
  expect(checked).toBeGreaterThan(10)
})

test('websites-refresh-1222: the guides and the Blueprint use the app\'s names: How the agent writes, Edit directly, Draft first, Models & providers', () => {
  const retired = /Kit edits|AI Providers|Lantern Coffee/
  for (const page of publicDocPages()) expect(guideText(page), page.path).not.toMatch(retired)
  expect(content('blueprint/blueprint.ts')).not.toMatch(/\*\*(?:Live|Draft)\*\*/)
  expect(content('blueprint/blueprint.ts')).toContain('**Edit directly**')
  expect(content('blueprint/blueprint.ts')).toContain('**Draft first**')
})

// Kition Desktop sends an install ID (X-Kition-Instance) with update checks and its account's requests, on by
// default (kition src/services/desktopSettings.ts `shareUsageStats`, crates/kition-desktop/src/instance.rs).
test('launch-fix-1228: the pages that speak of usage data say that Kition Desktop sends an install ID, and how to turn it off', () => {
  const policy = getSimplePage('privacy').sections.filter((section) => section.title.startsWith('Desktop app')).map((section) => section.body).join(' ')
  for (const fact of ['install ID', 'update check', 'sign in', 'your account', 'on by default', 'Settings › Privacy', '**Include an anonymous install ID**']) expect(policy).toContain(fact)

  const { items } = JSON.parse(content('locales/en/home.json')).faq
  const at = items.findIndex((item) => item.q === 'Does Kition collect usage data?')
  expect(items[at].a).toMatch(/install ID.*your account.*Settings › Privacy/)
  const languages = readdirSync(new URL('../content/locales', import.meta.url), { withFileTypes: true }).filter((d) => d.isDirectory() && d.name !== 'en').map((d) => d.name)
  expect(languages.length).toBeGreaterThan(10)
  for (const language of languages) {
    const answer = JSON.parse(content('locales/' + language + '/home.json'))['faq.items.' + at + '.a'].text
    expect(answer, language).toMatch(/\bID\b|identifiant/)
    expect(answer, language).toContain(' › ')
  }

  const said = [['/privacy', policy], ...items.map((item) => ['/', item.a]), ...publicDocPages().map((page) => ['/docs/' + page.path, guideText(page)])]
  for (const [path, text] of said) if (/no usage analytics|usage data/i.test(text)) expect(text, path).toContain('install ID')
})

// Vector and Layout left the kits; their files are designs (.kdesign), and an .svg opens in Design.
test('launch-fix-1228: the agent pages list the kinds of file the 16 kits have, in both languages', () => {
  const agents = content('pages/agents.ts')
  expect(agents).toContain('PDF, images, designs, video, CAD and more')
  expect(agents).toContain('PDF、图片、设计稿、视频、CAD 等')
  expect(agents).not.toMatch(/\bvectors\b|矢量图/)
})

// kition-design web/src/panels/Pages.tsx: Another size starts at `active.source ?? active.id`.
test('launch-fix-1228: Another size starts from the page you are on, in the guide and on the Info tab', () => {
  const guide = guideText(publicDocPages().find((page) => page.path === 'kits/design/sizes'))
  expect(guide).toContain('The new sizes are made from the page you are on.')
  for (const text of [guide, content('showcase/kit-info/design.mjs')]) expect(text).not.toMatch(/made from the first page/)
})

// kition-pdf docs/gaps.md: the editor has no tool for these; `comment.add` makes them.
test('launch-fix-1228: the PDF page gives the marks the editor has no tool for to the AI', () => {
  const { pdf } = KIT_INFO
  const lines = [...pdf.features.flatMap((f) => [f.lead, ...f.items]), ...pdf.switchingFrom.map((s) => s.line)].filter((line) => /polygon|cloud|callout|stamp|squiggly|replace-text/i.test(line))
  expect(lines.length).toBeGreaterThan(0)
  for (const line of lines) expect(line).toMatch(/^Your AI also adds what the editor has no tool for/)
})

// Kition Desktop since 0.2.2026122908 (crates/kition-workspace/src/earlier_design.rs): opening such a file writes the .kmockup beside it.
test('launch-fix-1228: the Mockup pages say what Kition Desktop does with a .kdesign file of the earlier Design', () => {
  const guide = guideText(publicDocPages().find((page) => page.path === 'kits/mockup/get-started'))
  const [limit, ...others] = KIT_INFO.mockup.limits.filter((line) => line.includes('.kdesign'))
  expect(others).toEqual([])
  for (const text of [guide, limit]) {
    expect(text).toMatch(/Kition Desktop makes a `?\.kmockup`? file with the same content beside it when you open it, and leaves the old file unchanged/)
    expect(text).not.toMatch(/Export what you want to keep|save what you want to keep/)
  }
})
