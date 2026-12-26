import { afterEach, describe, expect, it } from 'vitest'
import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { tmpdir } from 'node:os'
import { generateMarkdownPages, htmlHead, htmlToMarkdown } from './generate-markdown.mjs'

describe('agent Markdown generation', () => {
  it('reads a page\'s title, description and canonical URL from its head alone', () => {
    const html = '<!doctype html><html><head><title> Embed — Kition </title><meta name="description" content=" Mount a kit. "><link rel="canonical" href="https://developer.kition.ai/embed"></head><body><svg><title>Icon</title></svg><main><h1>Embed</h1></main></body></html>'
    expect(htmlHead(html)).toEqual({ title: 'Embed — Kition', description: 'Mount a kit.', canonical: 'https://developer.kition.ai/embed' })
    expect(htmlHead('<html><body><title>Body title</title></body></html>').title).toBe('Body title')
  })

  let workDir

  afterEach(async () => {
    if (workDir) await rm(workDir, { recursive: true, force: true })
  })

  it('keeps useful content, canonicalizes links, and removes visual previews', () => {
    const markdown = htmlToMarkdown(`<!doctype html>
      <html><head>
        <title>Pricing — Kition</title>
        <meta name="description" content="Simple pricing">
        <link rel="canonical" href="https://kition.ai/pricing">
      </head><body><main>
        <h1>Pricing</h1>
        <p>Start <a href="/download">free</a>.</p>
        <div class="preview-motion">decorative terminal</div>
      </main></body></html>`)

    expect(markdown).toContain('title: "Pricing — Kition"')
    expect(markdown).toContain('# Pricing')
    expect(markdown).toContain('[free](https://kition.ai/download)')
    expect(markdown).not.toContain('decorative terminal')
  })

  it('keeps tables as GFM tables and code blocks fenced with their language', () => {
    const markdown = htmlToMarkdown(`<html><head><title>T</title><link rel="canonical" href="https://kition.ai/t"></head><body><main>
        <h1>T</h1>
        <table><thead><tr><th>Tier</th><th>Has</th></tr></thead><tbody><tr><td><code>basic</code></td><td>a | b<br>c</td></tr></tbody></table>
        <pre><code class="text-white language-sh"># comment
npm i @kition/embed</code></pre>
      </main></body></html>`)
    expect(markdown).toContain('| Tier | Has |\n| --- | --- |\n| `basic` | a \\| b c |')
    expect(markdown).toContain('```sh\n# comment\nnpm i @kition/embed\n```')
  })

  it('writes developer.kition.ai docs and reference pages from their source, other pages from the HTML', async () => {
    workDir = await mkdtemp(join(tmpdir(), 'kition-markdown-'))
    const dist = join(workDir, 'client')
    const writePage = async (name, body) => {
      const target = join(dist, name)
      await mkdir(dirname(target), { recursive: true })
      await writeFile(target, body, 'utf8')
    }
    const page = (title, path) => `<html><head><title>${title}</title><meta name="description" content="d"><link rel="canonical" href="https://developer.kition.ai${path}"></head><body><main><h1>${title}</h1></main></body></html>`
    await writePage('embed/index.html', page('Embed', '/embed'))
    await writePage('docs/embed/index.html', page('Embed guide', '/docs/embed'))
    await writePage('docs/kits/note/commands/text.read/index.html', page('text.read', '/docs/kits/note/commands/text.read'))

    const pages = await generateMarkdownPages({ dist, site: 'dev', origin: 'https://developer.kition.ai' })
    expect(Object.fromEntries(pages.map((p) => [p.urlPath, p.from]))).toEqual({ '/embed': 'html', '/docs/embed': 'source', '/docs/kits/note/commands/text.read': 'source' })
    const guide = await readFile(join(dist, 'docs/embed.md'), 'utf8')
    expect(guide).toContain('title: "Embed guide"')
    expect(guide).toContain('```ts\n')
    expect(await readFile(join(dist, 'docs/kits/note/commands/text.read.md'), 'utf8')).toContain('# text.read')
  })

  it('emits only indexable marketing pages', async () => {
    workDir = await mkdtemp(join(tmpdir(), 'kition-markdown-'))
    const dist = join(workDir, 'client')
    const writePage = async (name, body) => {
      const target = join(dist, name)
      await mkdir(dirname(target), { recursive: true })
      await writeFile(target, body, 'utf8')
    }
    const page = (title, robots = '') => `<html><head><title>${title}</title><link rel="canonical" href="https://kition.ai/"><meta name="robots" content="${robots}"></head><body><main><h1>${title}</h1></main></body></html>`

    await writePage('index.html', page('Home'))
    await writePage('pricing/index.html', page('Pricing'))
    await writePage('login/index.html', page('Login', 'noindex, follow'))
    await writePage('app/index.html', page('App'))
    await writePage('__spa-fallback.html', page('Shell'))

    const pages = await generateMarkdownPages({ dist })

    expect(pages.map((item) => item.urlPath).sort()).toEqual(['/', '/pricing'])
    expect(await readFile(join(dist, 'index.md'), 'utf8')).toContain('# Home')
    expect(await readFile(join(dist, 'pricing.md'), 'utf8')).toContain('# Pricing')
  })

  it("writes a copy of every page of kition.ai's showcase section, its home's as showcase/index.md, and none of a sample's HTML document", async () => {
    workDir = await mkdtemp(join(tmpdir(), 'showcase-markdown-'))
    const write = async (rel, html) => {
      await mkdir(dirname(join(workDir, rel)), { recursive: true })
      await writeFile(join(workDir, rel), html)
    }
    const at = (path, title) => `<html><head><title>${title}</title><link rel="canonical" href="https://kition.ai${path}"></head><body><main><h1>${title}</h1></main></body></html>`
    await write('index.html', at('/', 'Kition'))
    await write('showcase/index.html', at('/showcase', 'Showcase'))
    await write('showcase/doc/index.html', at('/showcase/doc', 'Doc samples'))
    await write('showcase/html/card/index.html', at('/showcase/html/card', 'Card'))
    await write('showcase/html/card/card.html', '<html><head><title>A ticket</title></head><body><h1>A ticket</h1></body></html>')
    await write('showcase/embed/doc/index.html', '<html><head><meta name="robots" content="noindex"><title>Doc replays</title></head><body></body></html>')
    await write('showcase/404.html', at('/showcase/404', 'Not found'))
    const pages = await generateMarkdownPages({ dist: workDir, site: 'ai' })
    expect(pages.map((p) => p.urlPath).sort()).toEqual(['/', '/showcase', '/showcase/doc', '/showcase/html/card'])
    expect(await readFile(join(workDir, 'showcase/index.md'), 'utf8')).toContain('canonical: "https://kition.ai/showcase"')
    expect(await readFile(join(workDir, 'showcase/html/card.md'), 'utf8')).toContain('# Card')
    await expect(readFile(join(workDir, 'showcase.md'), 'utf8')).rejects.toThrow()
  })
})
