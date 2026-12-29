import { describe, expect, it } from 'vitest'
import {
  DESCRIPTION_MAX, KIT_REEL, catId, clip, clock, esc, hashName, homeDescription, homeLd, homeTitle, kitDescription, kitLd, kitTitle, llmsTxt, newest,
  orList, pickHero, playgroundUrl, PLAYGROUND_KITS, rankReplays, sampleDescription, sampleFiles, sampleLd, sampleTitle, scriptJson, sitemap,
  sitemapEntry, urls, yamlHtml,
} from './text.mjs'

const sample = { kit: 'doc', slug: 'academic-cv' }
const parseScript = (data) => {
  const text = scriptJson(data)
  expect(text).not.toMatch(/<\//)
  return JSON.parse(text)
}

describe('addresses', () => {
  it('are under /showcase, without trailing slashes, root-relative', () => {
    for (const base of ['/showcase', '/showcase/', 'showcase', '/showcase//']) {
      const u = urls({ base })
      expect(u.home).toBe('/showcase')
      expect(u.kit('doc')).toBe('/showcase/doc')
      expect(u.kitInfo('doc')).toBe('/showcase/doc/info')
      expect(u.sample(sample)).toBe('/showcase/doc/academic-cv')
      expect(u.file(sample, 'thumb.png')).toBe('/showcase/doc/academic-cv/thumb.png')
      expect(u.asset('fonts/a.woff2')).toBe('/showcase/fonts/a.woff2')
      expect(u.abs(u.sample(sample))).toBe('https://kition.ai/showcase/doc/academic-cv')
    }
  })
  it('encode their segments', () => {
    expect(urls().file(sample, 'a b#.docx')).toBe('/showcase/doc/academic-cv/a%20b%23.docx')
  })
})

describe('titles and descriptions', () => {
  it('clip long text to a sentence within the limit', () => {
    expect(clip('A short summary.')).toBe('A short summary.')
    const long = 'A printable algebra worksheet — name and date lines, a shaded formula box with the quadratic formula, and eight numbered problems in two columns with inline equations and room to work.'
    const out = clip(long)
    expect(out.length).toBeLessThanOrEqual(DESCRIPTION_MAX)
    expect(out).toMatch(/\.$/)
    expect(long.startsWith(out.slice(0, -1))).toBe(true)
    const words = clip('word '.repeat(80))
    expect(words.length).toBeLessThanOrEqual(DESCRIPTION_MAX)
    expect(words).toMatch(/…$/)
  })
  it('name the sample, the kit and the showcase, with numbers computed', () => {
    const s = { title: 'Academic CV', ext: '.docx', summary: 'A two-page academic CV.' }
    expect(sampleTitle(s, 'Doc')).toBe('Academic CV — Doc sample (.docx) | Kition Showcase')
    expect(sampleDescription(s)).toBe('A two-page academic CV.')
    const kit = { title: 'Doc', count: 36, ext: '.docx', tagline: 'Word documents: text, styles, tables. Saved as .docx.' }
    expect(kitTitle(kit)).toBe('Doc samples — 36 .docx files built by commands | Kition Showcase')
    expect(kitDescription(kit).startsWith("36 Doc samples built by the kit's own commands.")).toBe(true)
    expect(kitDescription({ ...kit, tagline: 'x '.repeat(200) }).length).toBeLessThanOrEqual(DESCRIPTION_MAX)
    const totals = { samples: 1364, kits: 16 }
    expect(homeTitle(totals)).toBe('Kition Showcase — 1,364 sample documents built by AI-callable commands')
    expect(homeDescription(totals).length).toBeLessThanOrEqual(DESCRIPTION_MAX)
  })
})

describe('JSON-LD', () => {
  it('describes a sample page, and no text can close its script element', () => {
    const ld = parseScript(sampleLd({
      crumbs: [['Showcase', 'https://kition.ai/showcase'], ['Film', 'https://kition.ai/showcase/film'], ['Aurora </script>', 'https://kition.ai/showcase/film/aurora']],
      sample: {
        title: 'Aurora </script>', summary: 'An opening title.', tags: ['titles', 'keyframes'], category: 'Titles', since: '2026-11-09',
        url: 'https://kition.ai/showcase/film/aurora', image: { url: 'https://kition.ai/showcase/film/aurora/thumb.png', width: 640, height: 360 },
        preview: 'https://kition.ai/showcase/film/aurora/preview.webp', format: null, ext: '.kfilm', kitTitle: 'Film', kitUrl: 'https://kition.ai/showcase/film',
        document: 'https://kition.ai/showcase/film/aurora/aurora.kfilm', documentName: 'aurora.kfilm',
      },
    }))
    const [crumbs, work] = ld['@graph']
    expect(crumbs.itemListElement.map((i) => i.position)).toEqual([1, 2, 3])
    expect(work).toMatchObject({ '@type': 'CreativeWork', name: 'Aurora </script>', keywords: 'titles, keyframes', dateCreated: '2026-11-09', fileFormat: '.kfilm', license: 'https://www.apache.org/licenses/LICENSE-2.0' })
    expect(work.encodingFormat).toBeUndefined()
    expect(work.image[1].url.endsWith('preview.webp')).toBe(true)
  })
  it('describes the home page and a kit page', () => {
    const home = parseScript(homeLd({ url: 'https://kition.ai/showcase', title: 'T', description: 'D', kits: [{ title: 'Doc', url: 'https://kition.ai/showcase/doc' }] }))
    expect(home['@graph'].map((n) => n['@type'])).toEqual(['WebSite', 'CollectionPage'])
    const kit = parseScript(kitLd({ url: 'https://kition.ai/showcase/doc', title: 'T', description: 'D', homeUrl: 'https://kition.ai/showcase', crumbs: [['Showcase', 'https://kition.ai/showcase']], samples: [{ title: 'A', url: 'https://kition.ai/showcase/doc/a' }] }))
    expect(kit['@graph'][0].mainEntity.numberOfItems).toBe(1)
  })
})

describe('the sitemap and llms.txt', () => {
  it('writes absolute, XML-escaped sitemap entries with dates and images', () => {
    const entry = sitemapEntry({ loc: 'https://kition.ai/showcase/doc/a', lastmod: '2026-11-09', images: [{ loc: 'https://kition.ai/showcase/doc/a/thumb.png', title: 'Fish & Chips' }] })
    expect(entry).toContain('<lastmod>2026-11-09</lastmod>')
    expect(entry).toContain('<image:title>Fish &amp; Chips</image:title>')
    expect(sitemapEntry({ loc: 'https://kition.ai/showcase' })).not.toMatch(/lastmod|image/)
    expect(sitemap([{ loc: 'https://kition.ai/showcase' }])).toMatch(/^<\?xml version="1.0" encoding="UTF-8"\?>\n<urlset [^]*<\/urlset>\n$/)
    expect(newest(['2026-11-01', null, '2026-11-09', '2025-01-01'])).toBe('2026-11-09')
  })
  it('lists every sample by kit in llms.txt, with counts computed and absolute addresses', () => {
    const u = urls()
    const kits = [{ id: 'motion', title: 'Motion', path: u.kit('motion'), infoPath: u.kitInfo('motion') }, { id: 'doc', title: 'Doc', path: u.kit('doc'), infoPath: u.kitInfo('doc') }]
    const mk = (kit, slug, title) => ({ kit, slug, title, summary: `${title}  summary.`, path: u.sample({ kit, slug }), yamlUrl: u.file({ kit, slug }, 'showcase.yaml') })
    const samples = [mk('motion', 'neon-sign', 'Neon Sign'), mk('doc', 'academic-cv', 'Academic CV'), mk('doc', 'invoice', 'Invoice')]
    const text = llmsTxt({ u, kits, samples, totals: { samples: samples.length, kits: kits.length } })
    expect(text).toMatch(/^# Kition Showcase\n\n> 3 sample documents made by 2 Kition kits\./)
    expect(text.indexOf('## Motion (1 sample)')).toBeLessThan(text.indexOf('## Doc (2 samples)'))
    expect(text).toContain('- [Academic CV](https://kition.ai/showcase/doc/academic-cv): Academic CV summary. Steps: [showcase.yaml](https://kition.ai/showcase/doc/academic-cv/showcase.yaml)')
    expect(text).toContain('(https://kition.ai/showcase/sitemap.xml)')
  })
})

describe('choosing samples', () => {
  it("picks a kit's hero: the featured sample with the most commands, else the busiest", () => {
    const own = [{ slug: 'a', featured: false, steps: 90, commands: 90 }, { slug: 'b', featured: true, steps: 20, commands: 20 }, { slug: 'c', featured: true, steps: 3, commands: 300 }]
    expect(pickHero(own).slug).toBe('b')
    expect(pickHero(own.map((s) => ({ ...s, featured: false }))).slug).toBe('c')
  })
  it('ranks replays: featured first, then the most beats, capped', () => {
    const own = [
      { slug: 'a', replayUrl: '/a/', featured: false, replayBeats: 30, commands: 10 },
      { slug: 'b', replayUrl: null, featured: true, replayBeats: 0, commands: 99 },
      { slug: 'c', replayUrl: '/c/', featured: true, replayBeats: 5, commands: 10 },
      { slug: 'd', replayUrl: '/d/', featured: false, replayBeats: 30, commands: 20 },
      { slug: 'e', replayUrl: '/e/', featured: true, replayBeats: 9, commands: 1 },
    ]
    expect(rankReplays(own).map((s) => s.slug)).toEqual(['e', 'c', 'd', 'a'])
    expect(rankReplays(own, 2).map((s) => s.slug)).toEqual(['e', 'c'])
    expect(KIT_REEL).toBe(5)
  })
  it('opens only the browser kits in the playground, up to 20 MB', () => {
    expect([...PLAYGROUND_KITS].sort()).toEqual(['doc', 'note', 'photo', 'sheet', 'slide'])
    expect(playgroundUrl({ kit: 'sheet', slug: 'break-even-analysis', documentBytes: 8388 })).toBe('https://developer.kition.ai/playground?kit=sheet&sample=break-even-analysis')
    expect(playgroundUrl({ kit: 'cad', slug: 'floor-plan', documentBytes: 1000 })).toBeNull()
    expect(playgroundUrl({ kit: 'photo', slug: 'huge', documentBytes: 21 * 1024 * 1024 })).toBeNull()
  })
  it("copies a sample's thumbnail, preview when animated, showcase.yaml and document", () => {
    expect(sampleFiles({ build: { document: { name: 'cv.docx' } } })).toEqual(['thumb.png', 'showcase.yaml', 'cv.docx'])
    expect(sampleFiles({ preview: { from: 0 }, build: { document: { name: 'a.kfilm' } } })).toEqual(['thumb.png', 'preview.webp', 'showcase.yaml', 'a.kfilm'])
    expect(sampleFiles({ build: { document: { name: 'a.kmusic' }, sound: { file: 'sound.mp3' } } })).toEqual(['thumb.png', 'sound.mp3', 'showcase.yaml', 'a.kmusic'])
  })
  it("shows a sound's length and describes it", () => {
    expect([clock(53.8), clock(59.6), clock(125)]).toEqual(['0:54', '1:00', '2:05'])
    const [, song] = sampleLd({ crumbs: [], sample: { title: 'Song', url: 'u', tags: [], image: {}, sound: { url: 'https://kition.ai/showcase/music/song/sound.mp3', seconds: 53.8 } } })['@graph']
    expect(song.audio).toEqual({ '@type': 'AudioObject', name: 'Song', contentUrl: 'https://kition.ai/showcase/music/song/sound.mp3', encodingFormat: 'audio/mpeg', duration: 'PT54S' })
  })
})

describe('markup helpers', () => {
  it('colours YAML without changing its text', () => {
    const src = 'steps:\n  - { command: text.insert, params: { text: "<b>Hi</b>", n: 2, ok: true } } # first'
    const html = yamlHtml(src)
    expect(html).toContain('<span class="cmd">text.insert</span>')
    expect(html).toContain('<span class="n">2</span>')
    expect(html).toContain('<span class="w">true</span>')
    expect(html).toContain('<span class="c"># first</span>')
    expect(html.replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"')).toBe(src)
  })
  it('leaves a line longer than plainOver uncoloured, its text the same', () => {
    const mesh = `  - { command: mesh.add, params: { vertices: [${Array.from({ length: 400 }, (_, i) => `${i}.5`).join(', ')}], tag: "<m>" } }`
    const src = `steps:\n  - { command: render.set, params: { width: 1920 } }\n${mesh}`
    const html = yamlHtml(src, { plainOver: 1000 })
    const lines = html.split('\n')
    expect(lines[1]).toContain('<span class="cmd">render.set</span>')
    expect(lines[2]).not.toContain('<span')
    expect(lines[2]).toBe(esc(mesh))
    expect(html.replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"')).toBe(src)
    // Without the option every line is coloured, as before.
    expect(yamlHtml(src).split('\n')[2]).toContain('<span class="cmd">mesh.add</span>')
  })
  it('escapes, names categories and joins lists', () => {
    expect(esc(`<a href="x">Tom & Jerry's</a>`)).toBe('&lt;a href=&quot;x&quot;&gt;Tom &amp; Jerry&#39;s&lt;/a&gt;')
    expect(catId('Floor Plans & Sites')).toBe('c-floor-plans-sites')
    expect(orList(['Photoshop', 'Lightroom', 'Illustrator'])).toBe('Photoshop, Lightroom or Illustrator')
    expect(hashName('og.jpg', 'a')).toMatch(/^og\.[0-9a-f]{10}\.jpg$/)
  })
})
