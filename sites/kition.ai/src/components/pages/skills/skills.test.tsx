import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter, Route, Routes } from '@kition-websites/ui/routed/router'
import { describe, expect, it } from 'vitest'
import { LocaleProvider } from '@kition-websites/ui/routed/i18n'
import { CATEGORY_KIT, TEMPLATE_ASSETS, skillCount, skillName, templatePath } from '@kition-websites/content/pages/template-catalog'
import { findKit } from '@kition-websites/content/kits/kits'
import { marketingPaths } from '../../../lib/paths'
import SkillsIndex from './Index'
import SkillCategory from './Category'

const render = (path: string, element: React.ReactNode, route = '*') =>
  renderToStaticMarkup(<MemoryRouter initialEntries={[path]}><LocaleProvider><Routes><Route path={route} element={element} /></Routes></LocaleProvider></MemoryRouter>)

describe('Skills catalogue (D30, D33)', () => {
  it('lives under /skills and prerenders every Skill', () => {
    const paths = new Set(marketingPaths('ai'))
    expect(paths.has('/skills')).toBe(true)
    for (const category of ['tables', 'whiteboards']) expect(paths.has('/skills/' + category)).toBe(true)
    for (const asset of TEMPLATE_ASSETS) {
      expect(templatePath(asset).startsWith('/skills/')).toBe(true)
      expect(paths.has(templatePath(asset)), templatePath(asset)).toBe(true)
    }
    expect([...paths].some((p) => p === '/templates' || p.startsWith('/templates/'))).toBe(false)
  })

  it('explains what a Skill is and shows the counted number of Skills', () => {
    const html = render('/skills', <SkillsIndex />)
    expect(html).toContain('A Skill is a template your AI runs with the kits')
    expect(skillCount()).toBe(TEMPLATE_ASSETS.length)
    expect(html).toContain(`Browse ${skillCount()} verified Skills`)
    expect(html).toContain(`${skillCount('tables')} Skills`)
    const category = render('/skills/tables', <SkillCategory />, '/skills/:category')
    expect(category).toContain(`${skillCount('tables')} verified Skills`)
  })

  it('points to the agent skills on the developer site, so the two are not confused', () => {
    const html = render('/skills', <SkillsIndex />)
    expect(html).toContain('Looking for the agent skills that teach Claude Code or DeepSeek Harness to use the kits?')
    expect(html).toContain('<a href="https://developer.kition.ai/skills">They are on the developer site</a>')
  })

  it('says where each Skill’s source is, for tables and whiteboards alike', () => {
    const html = render('/skills', <SkillsIndex />)
    expect(html).toContain(`the ${skillCount('tables')} table Skills to .ktable starters in KitionAI/kition, the ${skillCount('whiteboards')} whiteboard Skills to the Board kit’s built-in templates in KitionAI/kition-board`)
    expect(html).not.toContain('in the public Kition repository.')
  })

  it('never hard-codes the internal 1600 target', () => {
    for (const name of readdirSync(__dirname).filter((n) => n.endsWith('.tsx') && !n.includes('.test.'))) {
      const text = readFileSync(join(__dirname, name), 'utf8')
      expect(text, name).not.toMatch(/\b1,?600\b/)
    }
  })

  describe('Skill preview wall', () => {
    const html = render('/skills', <SkillsIndex />)
    const wall = html.slice(html.indexOf('id="skill-wall"'), html.indexOf('id="template-library"'))
    const hrefs = [...wall.matchAll(/<a [^>]*class="skill-tile-link"[^>]*>/g)].map((m) => /href="([^"]+)"/.exec(m[0])![1])

    it('sits at the top of /skills, inside the .kl landing style', () => {
      expect(html.indexOf('id="skill-wall"')).toBeGreaterThan(-1)
      expect(html.indexOf('id="skill-wall"')).toBeLessThan(html.indexOf('id="template-library"'))
      expect(html.indexOf('class="kl"')).toBeLessThan(html.indexOf('id="skill-wall"'))
      expect(wall).toContain('class="kit-facts skill-wall"')
    })

    it('has one tile per published Skill and nothing else, with the real count', () => {
      expect(hrefs).toEqual(TEMPLATE_ASSETS.map(templatePath))
      expect(new Set(hrefs).size).toBe(TEMPLATE_ASSETS.length)
      expect(wall).toContain(`data-skill-count="${skillCount()}"`)
      expect(wall).toContain(`${skillCount()} Skills`)
      expect(html).toContain(`${skillCount()} Skills. See each one first.`)
    })

    it('links every tile to a prerendered Skill page', () => {
      const paths = new Set(marketingPaths('ai'))
      for (const href of hrefs) expect(paths.has(href), href).toBe(true)
    })

    it('shows each Skill’s name, one line, kit colour, and a real image or the drawn kit art', () => {
      for (const asset of TEMPLATE_ASSETS) {
        const at = wall.indexOf(`href="${templatePath(asset)}"`)
        const tile = wall.slice(wall.lastIndexOf('<li', at), wall.indexOf('</li>', at))
        const kit = CATEGORY_KIT[asset.category]
        expect(findKit(kit), kit).toBeDefined()
        expect(tile).toContain(`--c:${findKit(kit)!.color}`)
        expect(tile).toContain(`<h3>${skillName(asset).replace(/&/g, '&amp;')}</h3>`)
        expect(asset.line.length, asset.slug).toBeGreaterThan(10)
        expect(asset.line.length, asset.slug).toBeLessThanOrEqual(80)
        if (asset.image) {
          expect(tile).toContain(`src="${asset.image}"`)
          expect(readFileSync(join(__dirname, '../../../../public', asset.image)).length).toBeGreaterThan(0)
        } else {
          expect(tile).toContain('<svg')
          expect(tile).toContain('aria-label="Illustration of the')
          expect(tile).not.toContain('<img')
        }
      }
    })
  })
})
