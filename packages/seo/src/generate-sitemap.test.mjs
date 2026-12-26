import { afterEach, describe, expect, it } from 'vitest'
import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { generateSitemap, htmlIsNoindex } from './generate-sitemap.mjs'

let workDir

afterEach(async () => {
  if (workDir) await rm(workDir, { recursive: true, force: true })
  workDir = undefined
})

async function writePage(dist, relativePath, html) {
  const target = join(dist, relativePath)
  await mkdir(join(target, '..'), { recursive: true })
  await writeFile(target, html, 'utf8')
}

describe('sitemap generation', () => {
  it('recognizes noindex regardless of directive order', () => {
    expect(htmlIsNoindex('<meta name="robots" content="follow, noindex">')).toBe(true)
    expect(htmlIsNoindex('<meta name="robots" content="index, follow">')).toBe(false)
  })

  it('includes only indexable prerendered pages without synthetic lastmod dates', async () => {
    workDir = await mkdtemp(join(tmpdir(), 'kition-sitemap-'))
    const dist = join(workDir, 'client')
    await writePage(dist, 'index.html', '<html><head></head></html>')
    await writePage(dist, 'docs/index.html', '<html><head></head></html>')
    await writePage(dist, 'login/index.html', '<meta name="robots" content="noindex, follow">')
    await writePage(dist, 'app/index.html', '<html><head></head></html>')
    await writePage(dist, '__spa-fallback.html', '<html><head></head></html>')

    const outputPath = join(dist, 'sitemap.xml')
    const result = await generateSitemap({ dist, siteUrl: 'https://example.test', outputPath })
    const xml = await readFile(outputPath, 'utf8')

    expect(result.urls.map((entry) => entry.loc)).toEqual([
      'https://example.test/',
      'https://example.test/docs',
    ])
    expect(xml).not.toContain('/login')
    expect(xml).not.toContain('/app')
    expect(xml).not.toContain('<lastmod>')
  })

  it("takes in the entries of the showcase's own sitemap, as they are, after kition.ai's pages", async () => {
    workDir = await mkdtemp(join(tmpdir(), 'kition-sitemap-'))
    const dist = join(workDir, 'client')
    await writePage(dist, 'index.html', '<html><head></head></html>')
    await writePage(dist, 'showcase/index.html', '<html><head></head></html>')
    await writePage(dist, 'showcase/doc/index.html', '<html><head></head></html>')
    const entry = '<url>\n    <loc>https://kition.ai/showcase/doc/memo</loc>\n    <lastmod>2026-11-09</lastmod>\n    <image:image><image:loc>https://kition.ai/showcase/doc/memo/thumb.png</image:loc></image:image>\n  </url>'
    await writePage(dist, 'showcase/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n  ${entry}\n</urlset>\n`)
    const outputPath = join(dist, 'sitemap.xml')
    const result = await generateSitemap({ dist, site: 'ai', siteUrl: 'https://kition.ai', outputPath })
    const xml = await readFile(outputPath, 'utf8')
    // The showcase's pages come from its sitemap only, not twice.
    expect(result.urls.map((u) => u.loc)).toEqual(['https://kition.ai/'])
    expect(result.sections).toBe(1)
    expect(xml).toContain('xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"')
    expect(xml).toContain(`  ${entry}\n</urlset>`)
    expect(xml.match(/<loc>/g)).toHaveLength(2)
  })

  it('stops when the showcase has pages but no sitemap of its own', async () => {
    workDir = await mkdtemp(join(tmpdir(), 'kition-sitemap-'))
    const dist = join(workDir, 'client')
    await writePage(dist, 'showcase/index.html', '<html><head></head></html>')
    await expect(generateSitemap({ dist, site: 'ai', siteUrl: 'https://kition.ai', outputPath: join(dist, 'sitemap.xml') })).rejects.toThrow(/showcase has no sitemap\.xml/)
  })
})
