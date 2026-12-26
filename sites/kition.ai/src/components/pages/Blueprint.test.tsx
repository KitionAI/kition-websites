import { renderToStaticMarkup } from 'react-dom/server'
import { createRoutesStub } from '@kition-websites/ui/routed/router'
import { describe, expect, it, vi } from 'vitest'
import { LocaleProvider } from '@kition-websites/ui/routed/i18n'
import { BLUEPRINT_PAGES, SHARED_COMMAND_IDS, blueprintPath, blueprintPaths } from '@kition-websites/content/blueprint/blueprint'
import { CLAIMS } from '@kition-websites/content/claims/claims'
import { PUBLISHED_COMMAND_KITS } from '@kition-websites/content/kits/dev-commands'
import { kitCommands, kitEditorCommands } from '@kition-websites/content/kits/dev-commands-data'
import Blueprint, { loader, parseBlueprintPath } from './Blueprint'

// The page reads the Commands chapter's figures in its route loader (run when prerendering); here
// the loader's answer is handed to the router as hydration data, so the page renders at once.
const Stub = createRoutesStub([{ id: 'blueprint', path: '*', Component: Blueprint, loader }])
const render = (path: string) =>
  renderToStaticMarkup(
    <LocaleProvider>
      <Stub initialEntries={[path]} hydrationData={{ loaderData: { blueprint: loader() } }} />
    </LocaleProvider>,
  )

/** Every command id of the snapshot, and the kits that have each. */
const kitsWith = new Map<string, string[]>()
for (const k of PUBLISHED_COMMAND_KITS) for (const c of [...kitCommands(k.kit), ...kitEditorCommands(k.kit)]) kitsWith.set(c.id, [...(kitsWith.get(c.id) ?? []), k.kit])

/** Every piece of text on the blueprint pages, gated or not. */
const allText = JSON.stringify(BLUEPRINT_PAGES)

describe('/blueprint', () => {
  it('has eight pages in English and Chinese', () => {
    expect(blueprintPaths()).toHaveLength(16)
    expect(parseBlueprintPath('/zh-CN/blueprint/why-now/')).toEqual({ locale: 'zh-CN', slug: 'why-now' })
    expect(parseBlueprintPath('/blueprint/kits')).toBeNull()
  })

  it.each(blueprintPaths())('%s renders one H1, a self canonical and both languages', (path) => {
    const html = render(path)
    expect(html.match(/<h1/g)).toHaveLength(1)
    expect(html).toContain(`<link rel="canonical" href="https://kition.ai${path}"`)
    const slug = parseBlueprintPath(path)!.slug
    expect(html).toContain(`hrefLang="en" href="https://kition.ai${blueprintPath('en', slug)}"`)
    expect(html).toContain(`hrefLang="zh-CN" href="https://kition.ai${blueprintPath('zh-CN', slug)}"`)
  })

  it('points developers to the dev docs and every pricing page', () => {
    const integrate = render('/blueprint/integrate')
    for (const doc of ['quick-start', 'embed', 'script', 'headless', 'agent', 'collab']) expect(integrate).toContain(`https://developer.kition.ai/docs/${doc}`)
    const open = render('/blueprint/open')
    for (const href of ['href="/pricing"', 'https://one.kition.ai/pricing', 'https://developer.kition.ai/pricing']) expect(open).toContain(href)
  })

  it('uses current names: Kition SDK, kition-<kit>, no "Kition Kits", no server licence for headless', () => {
    expect(allText).not.toMatch(/Kition Kits|kit-slide\b|kit-<kit>|needs a licence/)
    expect(allText).toContain('kition-<kit>')
  })

  it('names only real claims in `requires`, and a claim that holds now is shown with the flags off', async () => {
    const requires = [...allText.matchAll(/"requires":\[([^\]]*)\]/g)].flatMap((m) => JSON.parse(`[${m[1]}]`) as string[])
    for (const id of requires) expect(CLAIMS[id as keyof typeof CLAIMS], id).toBeDefined()

    vi.resetModules()
    vi.doMock('@kition-websites/content/claims/flags', () => ({ FLAGS: { onePublic: false, npmPublic: false, showLaunch: false, showLater: false } }))
    const { BLUEPRINT_PAGES: pages, resolveSection: resolve } = await import('@kition-websites/content/blueprint/blueprint')
    const open = pages.find((p) => p.slug === 'open') ?? pages[0]
    // Ungated copy stays with every flag off: Kition One's price row.
    const body = JSON.stringify(open.copy.en.body.map((section) => resolve(section)))
    expect(body).toContain('Free for up to 10 concurrent connections; $240 per connection per year beyond the first 10')
    expect(body).not.toContain('Kition Server')
    vi.doUnmock('@kition-websites/content/claims/flags')
    vi.resetModules()
  })

  it('has a Commands chapter after the data model, in both languages', () => {
    expect(BLUEPRINT_PAGES.map((p) => p.slug)).toEqual(['', 'why-now', 'architecture', 'data-model', 'commands', 'collaboration', 'integrate', 'open'])
    const en = render('/blueprint/commands')
    expect(en).toContain('<h1 class="mt-3 text-h1 text-ink">Commands</h1>')
    for (const heading of ['1. Why commands', '2. One way to name them', '3. The same action, the same id', '4. One way to call them', '5. Where the catalog is', '6. Why this matters for models']) expect(en).toContain(heading)
    expect(en).toContain('https://developer.kition.ai/docs/kits')
    expect(en).toContain('https://developer.kition.ai/commands.jsonl')
    const zh = render('/zh-CN/blueprint/commands')
    expect(zh).toContain('<h1 class="mt-3 text-h1 text-ink">命令</h1>')
    expect(zh).toContain('1. 为什么是命令')
    // The data model's page leads to the new chapter.
    expect(render('/blueprint/data-model')).toContain('href="/blueprint/commands"')
  })

  it('fills every figure of the Commands chapter from the command snapshot', () => {
    const all = PUBLISHED_COMMAND_KITS.flatMap((k) => kitCommands(k.kit))
    const named = all.filter((c) => /^[a-z][a-zA-Z0-9]*(\.[a-z][a-zA-Z0-9]*){1,2}$/.test(c.id))
    for (const path of ['/blueprint/commands', '/zh-CN/blueprint/commands']) {
      const html = render(path)
      expect(html).not.toContain('{{')
      expect(html).toContain(`${all.length.toLocaleString('en-US')}`)
      expect(html).toContain(`${named.length.toLocaleString('en-US')}`)
    }
    expect(render('/blueprint/commands')).toContain(`how many of the ${PUBLISHED_COMMAND_KITS.length} kits have each`)
    expect(render('/zh-CN/blueprint/commands')).toContain(`${PUBLISHED_COMMAND_KITS.length} 个 kit 里有几个有它`)
    const facts = loader().facts
    for (const id of SHARED_COMMAND_IDS) {
      expect(facts[`kits:${id}`], id).toBe(String(kitsWith.get(id)?.length ?? 0))
      // A shared command is in more than one kit.
      expect(kitsWith.get(id)?.length ?? 0, id).toBeGreaterThan(1)
    }
    const row = (id: string) => new RegExp(`<code[^>]*>${id.replace('.', '\\.')}</code></th><td[^>]*>${facts[`kits:${id}`]}</td>`)
    const en = render('/blueprint/commands')
    for (const id of SHARED_COMMAND_IDS) expect(en, id).toMatch(row(id))
    // Undo and redo are in every kit.
    expect(facts['kits:edit.undo']).toBe(String(PUBLISHED_COMMAND_KITS.length))
  })

  it('names only command ids that a published kit has', () => {
    // Inline code that reads as a command id: two or three dotted lower-camel-case parts.
    const ids = new Set([...allText.matchAll(/`([a-z][a-zA-Z0-9]*(?:\.[a-z][a-zA-Z0-9]*){1,2})`/g)].map((m) => m[1]))
    for (const placeholder of ['namespace.action', 'commands.jsonl']) ids.delete(placeholder)
    expect(ids.size).toBeGreaterThan(20)
    for (const id of ids) expect(kitsWith.has(id), id).toBe(true)
    // The step example runs a real Note command, and every kit an example names has its command.
    expect(kitsWith.get('block.append')).toContain('note')
    const named = [...allText.matchAll(/`([a-z][a-zA-Z0-9.]+)` \((Board|CAD|Doc|Film|Note|Sheet|Slide)\)/g)]
    expect(named.length).toBeGreaterThan(8)
    for (const [, id, kit] of named) expect(kitsWith.get(id), `${id} (${kit})`).toContain(kit.toLowerCase())
  })
})
