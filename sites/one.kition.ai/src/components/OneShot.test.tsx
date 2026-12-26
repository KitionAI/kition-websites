import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { en } from '@kition-websites/content/i18n/en'
import { ONE_MODULE_CONTENT } from '@kition-websites/content/pages/one/one-modules'
import { ONE_SHOTS, type OneShotSlug } from '@kition-websites/content/pages/one/one-shots'
import { ONE_SHOT_MOBILE_MEDIA, OneShot, SHOT_SIZES } from './OneShot'

const TRANSLATIONS = { en }
/** The site's sources and the One pages' content. */
const SRC = join(__dirname, '..')
const CONTENT = join(__dirname, '../../../../content/pages/one')
const SHOT_DIR = join(CONTENT, 'shots')

const renderShot = (slug: OneShotSlug, hero = false) =>
  render(<OneShot shot={{ slug, caption: `Caption of ${slug}` }} hero={hero} sizes={SHOT_SIZES.split} />).container

describe('One screenshots', () => {
  it.each(Object.keys(ONE_SHOTS) as OneShotSlug[])('%s renders with alt text, width and height, AVIF and WebP', (slug) => {
    const container = renderShot(slug)
    const img = container.querySelector('img')!
    const { desktop } = ONE_SHOTS[slug].light
    expect(img.getAttribute('alt')).toBe(TRANSLATIONS.en.oneShots[desktop.alt])
    expect(img.getAttribute('alt')!.length).toBeGreaterThan(40)
    expect(img).toHaveAttribute('width', String(desktop.width))
    expect(img).toHaveAttribute('height', String(desktop.height))
    expect(img).toHaveAttribute('loading', 'lazy')
    expect(img.getAttribute('srcset')).toMatch(/ 960w, .* 1600w, .* 2400w$/)
    expect(container.querySelector('source[type="image/avif"]:not([media])')).not.toBeNull()
    expect(container.querySelector('figcaption')).toHaveTextContent(`Caption of ${slug}`)
  })

  it('loads the hero eagerly, with high priority', () => {
    const img = renderShot('home', true).querySelector('img')!
    expect(img).toHaveAttribute('loading', 'eager')
    expect(img).toHaveAttribute('fetchpriority', 'high')
  })

  it('gives phones the mobile shot, with its own width and height', () => {
    const container = renderShot('inbox')
    const sources = container.querySelectorAll(`source[media="${ONE_SHOT_MOBILE_MEDIA}"]`)
    expect([...sources].map((s) => s.getAttribute('type'))).toEqual(['image/avif', 'image/webp'])
    expect(sources[0]).toHaveAttribute('width', '390')
    expect(sources[0]).toHaveAttribute('height', '844')
    expect(renderShot('sheet').querySelector('source[media]')).toBeNull()
  })

  it('has alt text for every shot, and every locale has all of it', () => {
    for (const [locale, t] of Object.entries(TRANSLATIONS)) {
      for (const slug of Object.keys(ONE_SHOTS) as OneShotSlug[]) {
        expect(t.oneShots[ONE_SHOTS[slug].light.desktop.alt], `${locale}: ${slug}`).toBeTruthy()
      }
    }
  })

  it('every page places a shot that was imported', () => {
    for (const m of ONE_MODULE_CONTENT) expect(ONE_SHOTS[m.shot.slug], m.slug).toBeDefined()
    const home = readFileSync(join(SRC, 'components/pages/Home.tsx'), 'utf8')
    for (const [, slug] of home.matchAll(/slug: '([a-z-]+)'/g)) expect(ONE_SHOTS[slug as OneShotSlug], slug).toBeDefined()
  })

  it('every asset the data file imports exists, and every asset is imported', () => {
    const data = readFileSync(join(CONTENT, 'one-shots.ts'), 'utf8')
    const imported = [...data.matchAll(/from '\.\/shots\/([^'?]+)\?url'/g)].map((m) => m[1])
    expect(imported.length).toBeGreaterThan(0)
    for (const file of imported) expect(existsSync(join(SHOT_DIR, file)), file).toBe(true)
    expect(readdirSync(SHOT_DIR).sort()).toEqual([...imported].sort())
  })

  it('no page draws a product illustration any more', () => {
    for (const dir of [join(SRC, 'components'), join(SRC, 'components/pages'), join(SRC, 'components/islands'), CONTENT]) {
      for (const name of readdirSync(dir)) {
        if (!/\.(tsx?)$/.test(name) || name.endsWith('.test.tsx')) continue
        const text = readFileSync(join(dir, name), 'utf8')
        expect(text, `${dir}/${name}`).not.toMatch(/OneWorkspace|OneFileGrid|OneAdmin|OneAgentDraft|OneModule\b|components\/one\/chrome|one\/thumbs|one\.css/)
      }
    }
  })
})
