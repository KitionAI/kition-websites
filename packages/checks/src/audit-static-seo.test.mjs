import { test } from 'vitest'
import assert from 'node:assert/strict'
import { readFile, mkdtemp, mkdir, writeFile, rm } from 'node:fs/promises'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { fileURLToPath } from 'node:url'
import { auditAgentFiles, auditStaticSeo, hreflangProblems, inspectHtml, lastmodProblems, ogImageProblems, robotsAllows, TARGET_BOTS } from './audit-static-seo.mjs'
import { ROBOTS_INDEX } from '@kition-websites/seo/head.mjs'

/** The crawling policy every site starts from. */
const ROBOTS = fileURLToPath(import.meta.resolve('@kition-websites/seo/assets/public/robots.txt'))

/**
 * The head every indexable page has (owner 2026-12-04, the SEO standard): robots, theme colour, the
 * site's name, an Open Graph image with its size and alt text, and one JSON-LD @graph (`ld`).
 */
const GRAPH = '<script type="application/ld+json">{"@context":"https://schema.org","@graph":[{"@type":"WebPage"}]}</script>'
const HEAD = `<meta name="robots" content="${ROBOTS_INDEX}"><meta name="theme-color" content="#0b0f19"><meta name="application-name" content="Kition"><meta name="apple-mobile-web-app-title" content="Kition"><meta property="og:image" content="https://kition.ai/og/default.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="Kition"><meta name="twitter:image" content="https://kition.ai/og/default.png"><meta name="twitter:image:alt" content="Kition">`
const page = (body, head = '', ld = GRAPH) => `<html><head><title>Guide</title><meta name="description" content="A guide"><link rel="canonical" href="https://kition.ai/docs/test">${HEAD}${ld}${head}</head><body><main><h1>Guide</h1>${body}</main></body></html>`

test('every target bot can crawl content while private paths stay excluded', async () => {
  const policy = await readFile(ROBOTS, 'utf8')
  for (const bot of TARGET_BOTS) {
    for (const path of ['/', '/features/layout-studio', '/docs/layout/export', '/docs/layout/export.md']) assert.equal(robotsAllows(policy, bot, path), true, `${bot} ${path}`)
    for (const path of ['/app', '/app/billing', '/api/private', '/admin', '/login', '/download/thanks']) assert.equal(robotsAllows(policy, bot, path), false, `${bot} ${path}`)
  }
})
test('specific robot groups do not inherit wildcard disallows', () => {
  assert.equal(robotsAllows('User-agent: *\nDisallow: /app\nUser-agent: GPTBot\nAllow: /', 'GPTBot', '/app'), true)
})
test('decorative alt is valid; a missing alt is reported', () => {
  assert.deepEqual(inspectHtml(page('<img src="logo.png" alt="" width="32" height="32"><p>Readable guide.</p>'), '/docs/test').errors, [])
  assert.ok(inspectHtml(page('<img src="chart.png">'), '/docs/test').errors.some((e) => e.includes('missing image alt')))
})
test('FAQ text must appear in the static body, not only JSON-LD', () => {
  const faq = '<script type="application/ld+json">{"@context":"https://schema.org","@graph":[{"@type":"FAQPage","mainEntity":[{"name":"What is this?","acceptedAnswer":{"text":"An editable board."}}]}]}</script>'
  assert.ok(inspectHtml(page('<p>A guide.</p>', '', faq), '/docs/test').errors.includes('FAQ schema does not match HTML'))
  assert.deepEqual(inspectHtml(page('<details><summary>What is this?</summary><p>An editable board.</p></details>', '', faq), '/docs/test').errors, [])
})
test('inline Markdown shown as text is reported; code and rendered markup are not', () => {
  const errors = inspectHtml(page('<p>Add a **Getting Started** folder.</p><ol><li>Get it from [kition.ai/download](https://kition.ai/download) or [the docs](/docs).</li><li>Open the `.dmg`.</li></ol>'), '/docs/test').errors
  assert.deepEqual(errors.map((e) => e.split(':')[0]), ['literal Markdown bold', 'literal Markdown link', 'literal Markdown link', 'literal Markdown code'])
  assert.deepEqual(inspectHtml(page('<p>Add a <strong>Getting Started</strong> folder; see <a href="/docs">the docs</a> and <code>.dmg</code>.</p><pre><code>**bold** [x](/y) `z`</code></pre>'), '/docs/test').errors, [])
})
test('archived noindex pages are excluded, including case variations', () => {
  assert.equal(inspectHtml('<meta name="ROBOTS" content="noindex, follow">', '/archive').noindex, true)
})
test('detects duplicate canonical, missing h1, and empty static content', () => {
  const report = inspectHtml('<title>X</title><link rel="canonical" href="https://kition.ai/x"><link rel="canonical" href="https://kition.ai/x"><div id="root"></div>', '/x')
  assert.ok(report.errors.includes('empty static content'))
  assert.ok(report.errors.includes('expected exactly one H1'))
  assert.ok(report.errors.some((e) => e.startsWith('canonical')))
})

test('the head of the SEO standard: robots, theme colour, names, og:image size and alt, one JSON-LD @graph', () => {
  const ok = inspectHtml(page('<p>A guide.</p>'), '/docs/test')
  assert.deepEqual(ok.errors, [])
  const bare = '<html><head><title>Guide</title><meta name="description" content="A guide"><link rel="canonical" href="https://kition.ai/docs/test"><meta property="og:image" content="https://kition.ai/og/default.png"><meta name="twitter:image" content="https://kition.ai/og/default.png"><script type="application/ld+json">{"@type":"WebPage"}</script><script type="application/ld+json">{"@type":"BreadcrumbList"}</script></head><body><main><h1>Guide</h1><p>A guide.</p><img src="/a.png" alt="A"></main></body></html>'
  assert.deepEqual(inspectHtml(bare, '/docs/test').errors, [
    `robots meta must be "${ROBOTS_INDEX}", got []`,
    'missing meta theme-color',
    'missing meta application-name',
    'missing meta apple-mobile-web-app-title',
    'missing or invalid og:image:width',
    'missing or invalid og:image:height',
    'missing og:image:alt',
    'missing twitter:image:alt',
    'expected one JSON-LD script, found 2',
    'image without width and height: /a.png',
  ])
  const notGraph = page('<p>A guide.</p>', '', '<script type="application/ld+json">{"@context":"https://schema.org","@type":"WebPage"}</script>')
  assert.deepEqual(inspectHtml(notGraph, '/docs/test').errors, ['JSON-LD must be one object with @context https://schema.org and a non-empty @graph'])
  const oldRobots = page('<p>A guide.</p>').replace(ROBOTS_INDEX, 'index, follow')
  assert.deepEqual(inspectHtml(oldRobots, '/docs/test').errors, [`robots meta must be "${ROBOTS_INDEX}", got ["index, follow"]`])
})

test('hreflang only on translated pages, naming itself, and reciprocal', () => {
  const en = '<link rel="alternate" hreflang="en" href="https://kition.ai/docs/test"><link rel="alternate" hreflang="x-default" href="https://kition.ai/docs/test">'
  assert.deepEqual(inspectHtml(page('<p>A guide.</p>', en), '/docs/test').errors, ['hreflang on a page in one language: en, x-default'])
  const both = '<link rel="alternate" hreflang="en" href="https://kition.ai/docs/test"><link rel="alternate" hreflang="zh-CN" href="https://kition.ai/zh-CN/docs/test"><link rel="alternate" hreflang="x-default" href="https://kition.ai/docs/test">'
  const enPage = inspectHtml(page('<p>A guide.</p>', both), '/docs/test')
  assert.deepEqual(enPage.errors, [])
  const zhPage = inspectHtml(page('<p>指南。</p>', both).replace('https://kition.ai/docs/test"><meta', 'https://kition.ai/zh-CN/docs/test"><meta'), '/zh-CN/docs/test')
  assert.deepEqual(hreflangProblems([enPage, zhPage]), [])
  const lonely = inspectHtml(page('<p>指南。</p>', '<link rel="alternate" hreflang="zh-CN" href="https://kition.ai/zh-CN/docs/test"><link rel="alternate" hreflang="en" href="https://kition.ai/docs/test">').replace('https://kition.ai/docs/test"><meta', 'https://kition.ai/zh-CN/docs/test"><meta'), '/zh-CN/docs/test')
  assert.deepEqual(hreflangProblems([enPage, lonely]), ['/docs/test: hreflang set differs from that of /zh-CN/docs/test', '/zh-CN/docs/test: hreflang set differs from that of /docs/test'])
  assert.deepEqual(hreflangProblems([enPage]), ['/docs/test: hreflang zh-CN names https://kition.ai/zh-CN/docs/test, not an indexable page of this build'])
})

test('sitemap lastmod is a date of the content, never a build time', () => {
  assert.deepEqual(lastmodProblems('<url><lastmod>2026-09-02</lastmod></url>', '2026-12-04'), [])
  assert.deepEqual(lastmodProblems('<url><lastmod>2026-12-04T10:00:00Z</lastmod></url><url><lastmod>2027-01-01</lastmod></url>', '2026-12-04'), ['sitemap lastmod is not a date of the content: 2026-12-04T10:00:00Z', 'sitemap lastmod is not a date of the content: 2027-01-01'])
})

test('build audit counts only indexable HTML and requires matching discovery artifacts', async () => {
  const dist = await mkdtemp(join(tmpdir(), 'kition-seo-'))
  try {
    await mkdir(join(dist, 'docs/test'), { recursive: true })
    await writeFile(join(dist, 'docs/test/index.html'), page('<p>A readable guide.</p>'))
    await writeFile(join(dist, 'archive.html'), '<meta name="robots" content="noindex">')
    await writeFile(join(dist, 'robots.txt'), await readFile(ROBOTS, 'utf8'))
    await writeFile(join(dist, 'sitemap.xml'), '<urlset><url><loc>https://kition.ai/docs/test</loc></url><url><loc>https://kition.ai/archive</loc></url></urlset>')
    const report = await auditStaticSeo({ dist, minimumPages: 2 })
    assert.equal(report.indexablePages, 1)
    assert.equal(report.noindexPages, 1)
    assert.ok(report.errors.includes('only 1 indexable pages; need 2'))
    assert.ok(report.errors.includes('missing Markdown alternative: /docs/test'))
    assert.ok(report.errors.some((e) => e.includes('sitemap URL has no indexable HTML')))
  } finally { await rm(dist, { recursive: true, force: true }) }
})

test('links to the showcase are checked like any page of the build (it is a section of kition.ai)', async () => {
  const dist = await mkdtemp(join(tmpdir(), 'kition-seo-'))
  const put = async (rel, body) => { await mkdir(join(dist, rel, '..'), { recursive: true }); await writeFile(join(dist, rel), body) }
  const at = (path, body) => page(body).replace('https://kition.ai/docs/test', `https://kition.ai${path}`).replace('<title>Guide</title>', `<title>${path}</title>`)
  try {
    await put('docs/test/index.html', page('<p>A readable guide.</p><a href="https://kition.ai/showcase">Showcase</a><a href="/showcase/note">Note</a><a href="/showcase/gone">Gone</a><a href="/showcases">Typo</a>'))
    await put('docs/test.md', 'https://kition.ai/docs/test')
    await put('showcase/index.html', at('/showcase', '<p>Every sample.</p>'))
    await put('showcase/index.md', 'https://kition.ai/showcase')
    await put('showcase/note/index.html', at('/showcase/note', '<p>Note samples.</p>'))
    await put('showcase/note.md', 'https://kition.ai/showcase/note')
    await put('robots.txt', await readFile(ROBOTS, 'utf8'))
    await put('favicon.ico', 'ico')
    await put('sitemap.xml', '<urlset><url><loc>https://kition.ai/docs/test</loc></url><url><loc>https://kition.ai/showcase</loc></url><url><loc>https://kition.ai/showcase/note</loc></url></urlset>')
    const report = await auditStaticSeo({ dist, minimumPages: 3, site: 'ai' })
    assert.deepEqual(report.errors, ['/docs/test: broken internal link /showcase/gone', '/docs/test: broken internal link /showcases'])
  } finally { await rm(dist, { recursive: true, force: true }) }
})

test('build audit rejects duplicate titles across distinct canonical pages', async () => {
  const dist = await mkdtemp(join(tmpdir(), 'kition-seo-'))
  try {
    for (const name of ['test', 'other']) {
      await mkdir(join(dist, `docs/${name}`), { recursive: true })
      await writeFile(join(dist, `docs/${name}/index.html`), page('<p>A readable guide.</p>').replace('https://kition.ai/docs/test', `https://kition.ai/docs/${name}`))
      await writeFile(join(dist, `docs/${name}.md`), `https://kition.ai/docs/${name}`)
    }
    await writeFile(join(dist, 'robots.txt'), await readFile(ROBOTS, 'utf8'))
    await writeFile(join(dist, 'sitemap.xml'), '<urlset><url><loc>https://kition.ai/docs/test</loc></url><url><loc>https://kition.ai/docs/other</loc></url></urlset>')
    const report = await auditStaticSeo({ dist, minimumPages: 2 })
    assert.equal(report.indexablePages, 2)
    assert.ok(report.errors.some((e) => e.startsWith('duplicate title:')))
  } finally { await rm(dist, { recursive: true, force: true }) }
})

test('developer.kition.ai agent files: present, llms.txt links served, every commands.jsonl line a page', async () => {
  const dist = await mkdtemp(join(tmpdir(), 'kition-agent-files-'))
  const origin = 'https://developer.kition.ai'
  const put = async (rel, body) => { await mkdir(join(dist, rel, '..'), { recursive: true }); await writeFile(join(dist, rel), body) }
  try {
    assert.deepEqual(await auditAgentFiles({ dist, site: 'dev', origin }), ['missing /llms.txt', 'missing /llms-full.txt', 'missing /commands.jsonl', 'missing /skill/SKILL.md'])
    await put('llms.txt', `# Kition SDK\n\n- [Docs](${origin}/docs.md#a): d\n- [Gone](${origin}/gone.md): d\n- [Other](https://kition.ai/x.md): d\n`)
    await put('docs.md', '# Docs')
    await put('llms-full.txt', '# full')
    await put('skill/SKILL.md', '---')
    await put('docs/kits/note/commands/text.read/index.html', '<html></html>')
    await put('commands.jsonl', `${JSON.stringify({ kit: 'note', id: 'text.read', params: {}, url: `${origin}/docs/kits/note/commands/text.read` })}\n${JSON.stringify({ kit: 'note', id: 'x.y', params: {}, url: `${origin}/docs/kits/note/commands/x.y` })}\nnot json\n`)
    assert.deepEqual(await auditAgentFiles({ dist, site: 'dev', origin }), [
      `/llms.txt: link to a missing file: ${origin}/gone.md`,
      `/commands.jsonl: line 2: no page at ${origin}/docs/kits/note/commands/x.y`,
      '/commands.jsonl: line 3 is not JSON',
    ])
    assert.deepEqual(await auditAgentFiles({ dist, site: 'one', origin: 'https://one.kition.ai' }), [])
  } finally { await rm(dist, { recursive: true, force: true }) }
})

test("kition.ai agent files: llms.txt, llms-full.txt and the showcase's llms.txt present, their same-origin links served", async () => {
  const dist = await mkdtemp(join(tmpdir(), 'kition-agent-files-'))
  const origin = 'https://kition.ai'
  const put = async (rel, body) => { await mkdir(join(dist, rel, '..'), { recursive: true }); await writeFile(join(dist, rel), body) }
  try {
    assert.deepEqual(await auditAgentFiles({ dist, site: 'ai', origin }), ['missing /llms.txt', 'missing /llms-full.txt', 'missing /showcase/llms.txt'])
    await put('llms.txt', `# Kition\n\n- [Commands](${origin}/blueprint/commands.md): d\n- [Old](${origin}/ai-docs.md): d\n- [Note](${origin}/showcase/note/info): d\n- [Agents](https://developer.kition.ai/agents): d\n- [Full](${origin}/llms-full.txt): d\n`)
    await put('blueprint/commands.md', '# Commands')
    assert.deepEqual(await auditAgentFiles({ dist, site: 'ai', origin }), ['missing /llms-full.txt', 'missing /showcase/llms.txt', `/llms.txt: link to a missing file: ${origin}/ai-docs.md`, `/llms.txt: link to a missing file: ${origin}/showcase/note/info`, `/llms.txt: link to a missing file: ${origin}/llms-full.txt`])
    await put('llms-full.txt', '# Kition: the full text')
    await put('showcase/note/info/index.html', '<html></html>')
    await put('showcase/llms.txt', '# Kition Showcase\n')
    assert.deepEqual(await auditAgentFiles({ dist, site: 'ai', origin }), [`/llms.txt: link to a missing file: ${origin}/ai-docs.md`])
  } finally { await rm(dist, { recursive: true, force: true }) }
})

test('the showcase section: only its index.html files are pages, its home page has /showcase/index.md, robots.txt names its sitemap', async () => {
  const dist = await mkdtemp(join(tmpdir(), 'kition-showcase-audit-'))
  const put = async (rel, body) => { await mkdir(join(dist, rel, '..'), { recursive: true }); await writeFile(join(dist, rel), body) }
  const at = (path, body) => page(body).replace('https://kition.ai/docs/test', `https://kition.ai${path}`).replace('<title>Guide</title>', `<title>${path}</title>`)
  try {
    await put('index.html', at('/', '<p>Kition.</p><a href="/showcase">Showcase</a>').replace('<title>/</title>', '<title>Home</title>'))
    await put('index.md', 'https://kition.ai/')
    await put('showcase/index.html', at('/showcase', '<p>Every sample.</p><a href="/showcase/doc">Doc</a><a href="https://kition.ai/">Kition</a><a href="/showcase?tag=cv">cv</a>'))
    await put('showcase/doc/index.html', at('/showcase/doc', '<p>Doc samples.</p><a href="/showcase/doc/memo">Memo</a><a href="/showcase/doc/gone">Gone</a>'))
    await put('showcase/doc/memo/index.html', at('/showcase/doc/memo', '<p>A memo.</p><a href="/showcase/doc/memo/memo.docx">Download</a>'))
    // A sample's own HTML document beside its page is a file, not a page.
    await put('showcase/html/card/card.html', '<html><body><h1>Card</h1><h1>Two</h1></body></html>')
    await put('showcase/embed/doc/index.html', '<html><head><meta name="robots" content="noindex"></head><body></body></html>')
    await put('showcase/404.html', '<html><head><meta name="robots" content="noindex, follow"></head><body></body></html>')
    await put('sitemap.xml', '<urlset><url><loc>https://kition.ai/</loc></url><url><loc>https://kition.ai/showcase</loc></url><url><loc>https://kition.ai/showcase/doc</loc></url><url><loc>https://kition.ai/showcase/doc/memo</loc></url></urlset>')
    // The section's home page has its copy inside the section: /showcase/index.md.
    await put('showcase/index.md', 'https://kition.ai/showcase')
    await put('favicon.ico', 'ico')
    await put('showcase/doc.md', 'https://kition.ai/showcase/doc')
    await put('showcase/doc/memo.md', 'https://kition.ai/showcase/doc/memo')
    await put('robots.txt', (await readFile(ROBOTS, 'utf8')).replace('Sitemap: https://kition.ai/showcase/sitemap.xml\n', ''))
    const report = await auditStaticSeo({ dist, minimumPages: 4, site: 'ai' })
    assert.equal(report.indexablePages, 4)
    assert.equal(report.noindexPages, 1)
    assert.deepEqual(report.errors, ['robots.txt does not name https://kition.ai/showcase/sitemap.xml', '/showcase/doc: broken internal link /showcase/doc/gone'])
  } finally { await rm(dist, { recursive: true, force: true }) }
})

test("the showcase's llms.txt: its same-origin links served", async () => {
  const dist = await mkdtemp(join(tmpdir(), 'kition-showcase-agent-'))
  const origin = 'https://kition.ai'
  const put = async (rel, body) => { await mkdir(join(dist, rel, '..'), { recursive: true }); await writeFile(join(dist, rel), body) }
  try {
    await put('llms.txt', '# Kition\n')
    await put('llms-full.txt', '# Kition: the full text')
    await put('showcase/llms.txt', `# Kition Showcase\n\n- [Showcase](${origin}/showcase): d\n- [Memo](${origin}/showcase/doc/memo): d\n- [Steps](${origin}/showcase/doc/memo/showcase.yaml)\n- [Gone](${origin}/showcase/doc/gone)\n- [Pricing](${origin}/pricing)\n- [Reference](https://developer.kition.ai/docs/kits)\n`)
    await put('showcase/index.html', '<html></html>')
    await put('showcase/doc/memo/index.html', '<html></html>')
    await put('showcase/doc/memo/showcase.yaml', 'steps: []\n')
    await put('pricing/index.html', '<html></html>')
    assert.deepEqual(await auditAgentFiles({ dist, site: 'ai', origin }), [`/showcase/llms.txt: link to a missing file: ${origin}/showcase/doc/gone`])
  } finally { await rm(dist, { recursive: true, force: true }) }
})

test("kition.ai's robots.txt lets every target crawler read the showcase and names its sitemap", async () => {
  const policy = await readFile(ROBOTS, 'utf8')
  for (const bot of TARGET_BOTS) for (const path of ['/showcase', '/showcase/doc/memo', '/showcase/embed/doc']) assert.equal(robotsAllows(policy, bot, path), true, `${bot} ${path}`)
  assert.ok(policy.includes('Sitemap: https://kition.ai/showcase/sitemap.xml'))
})

test('a showcase page without its Markdown copy is reported', async () => {
  const dist = await mkdtemp(join(tmpdir(), 'kition-showcase-md-'))
  const put = async (rel, body) => { await mkdir(join(dist, rel, '..'), { recursive: true }); await writeFile(join(dist, rel), body) }
  try {
    await put('showcase/index.html', page('<p>Every sample.</p><a href="/showcase/doc">Doc</a>').replace('https://kition.ai/docs/test', 'https://kition.ai/showcase'))
    await put('showcase/doc/index.html', page('<p>Doc samples.</p>').replace('https://kition.ai/docs/test', 'https://kition.ai/showcase/doc').replace('<title>Guide</title>', '<title>Doc</title>'))
    await put('sitemap.xml', '<urlset><url><loc>https://kition.ai/showcase</loc></url><url><loc>https://kition.ai/showcase/doc</loc></url></urlset>')
    await put('showcase/index.md', 'https://kition.ai/showcase')
    await put('robots.txt', await readFile(ROBOTS, 'utf8'))
    await put('favicon.ico', 'ico')
    const report = await auditStaticSeo({ dist, minimumPages: 2, site: 'ai' })
    assert.deepEqual(report.errors, ['missing Markdown alternative: /showcase/doc'])
  } finally { await rm(dist, { recursive: true, force: true }) }
})

test("kition.ai's Blog: cards link posts, feed pages link their neighbours, posts in the sitemap, the RSS feed in the feed's order", async () => {
  const { auditBlog } = await import('./audit-static-seo.mjs')
  const dist = await mkdtemp(join(tmpdir(), 'kition-blog-'))
  const put = async (rel, body) => { await mkdir(join(dist, rel, '..'), { recursive: true }); await writeFile(join(dist, rel), body) }
  const rssHead = '<link rel="alternate" type="application/rss+xml" title="Kition Blog" href="https://kition.ai/rss.xml">'
  const card = (slug) => `<li><article><h2><a href="/blog/${slug}">${slug}</a></h2></article></li>`
  const feed = (cards, links) => `<html><head>${rssHead}</head><body><main><ol>${cards.map(card).join('')}</ol>${links}</main></body></html>`
  const rss = (slugs) => `<rss><channel><link>https://kition.ai/blog</link>${slugs.map((s) => `<item><title>${s}</title><link>https://kition.ai/blog/${s}</link></item>`).join('')}</channel></rss>`
  const pages = ['/blog', '/blog/2', '/blog/type/guides', '/blog/a', '/blog/b', '/blog/c'].map((path) => ({ path, noindex: false }))
  try {
    await put('blog/index.html', feed(['a', 'b'], '<a href="/blog/2" rel="next">Older</a>'))
    await put('blog/2/index.html', feed(['c'], '<a href="/blog" rel="prev">Newer</a>'))
    await put('blog/type/guides/index.html', feed(['b'], ''))
    await put('sitemap.xml', '<urlset><url><loc>https://kition.ai/blog/a</loc></url><url><loc>https://kition.ai/blog/b</loc></url><url><loc>https://kition.ai/blog/c</loc></url></urlset>')
    await put('rss.xml', rss(['a', 'b', 'c']))
    assert.deepEqual(await auditBlog({ dist, site: 'ai', pages }), [])
    await put('rss.xml', rss(['b', 'a', 'c']))
    assert.deepEqual(await auditBlog({ dist, site: 'ai', pages }), ["/rss.xml: its items are not the feed's posts in the feed's order"])
    await put('rss.xml', rss(['a', 'b', 'c']).replace('https://kition.ai/blog/c<', 'https://kition.ai/blog/c/<'))
    assert.deepEqual(await auditBlog({ dist, site: 'ai', pages }), ['/rss.xml: https://kition.ai/blog/c/ is not the canonical URL of an indexable page', "/rss.xml: its items are not the feed's posts in the feed's order"])
    await put('rss.xml', rss(['a', 'b', 'c']))
    await put('blog/2/index.html', feed(['c', 'gone'], ''))
    await put('sitemap.xml', '<urlset><url><loc>https://kition.ai/blog/a</loc></url><url><loc>https://kition.ai/blog/b</loc></url></urlset>')
    assert.deepEqual(await auditBlog({ dist, site: 'ai', pages }), [
      '/blog/2: a card links /blog/gone, not an indexable post',
      '/blog/2: rel="prev" must link /blog, links nothing',
      '/blog/c: a post missing from sitemap.xml',
      "/rss.xml: its items are not the feed's posts in the feed's order",
    ])
  } finally { await rm(dist, { recursive: true, force: true }) }
})

test('an indexable page states a 1200×630 Open Graph image (owner 2026-12-05: a share card)', () => {
  const thumb = page('<p>A guide.</p>').replace('og:image:width" content="1200"', 'og:image:width" content="640"').replace('og:image:height" content="630"', 'og:image:height" content="480"')
  assert.deepEqual(inspectHtml(thumb, '/docs/test').errors, ['og:image must be 1200×630, the head says 640×480'])
})

test("the Open Graph image's file is 1200×630, and each committed card is still its page's", async () => {
  const dist = await mkdtemp(join(tmpdir(), 'kition-og-'))
  const png = (width, height) => {
    const b = Buffer.alloc(33)
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]).copy(b)
    b.writeUInt32BE(13, 8); b.write('IHDR', 12); b.writeUInt32BE(width, 16); b.writeUInt32BE(height, 20)
    return b
  }
  const put = async (path, content) => { await mkdir(join(dist, path, '..'), { recursive: true }); await writeFile(join(dist, path), content) }
  const origin = 'https://kition.ai'
  const doc = (h1, image, text = '') => `<html><head><meta name="description" content="About it"><meta property="og:image" content="${origin}${image}"></head><body><main><h1>${h1}</h1><p>${text}</p></main></body></html>`
  try {
    await put('og/card.png', png(1200, 630))
    await put('og/thumb.png', png(640, 480))
    await put('index.html', doc('The suite.', '/og/card.png', 'Sixteen kits , together.'))
    await put('khp/index.html', doc('Another headline', '/og/default.png'))
    const pages = [
      { path: '/', noindex: false, ogImage: `${origin}/og/card.png` },
      { path: '/sample', noindex: false, ogImage: `${origin}/og/thumb.png` },
      { path: '/gone', noindex: false, ogImage: `${origin}/og/gone.png` },
      { path: '/elsewhere', noindex: false, ogImage: 'https://example.com/a.png' },
      { path: '/hidden', noindex: true, ogImage: `${origin}/og/thumb.png` },
    ]
    const record = {
      'a.png': { site: 'ai', url: '/og/card.png', h1: { '/': 'The suite.' }, sub: 'Sixteen kits, together.' },
      'b.png': { site: 'ai', url: '/og/khp.png', h1: { '/khp': 'Kit Harness Protocol' }, sub: 'Not on the page.' },
      'c.png': { site: 'dev', url: '/og/dev.png', h1: { '/': 'Elsewhere' } },
    }
    assert.deepEqual(await ogImageProblems({ dist, site: 'ai', origin, pages, record }), [
      '/sample: og:image /og/thumb.png is 640×480, not 1200×630',
      '/gone: og:image /og/gone.png is not an image file of the build',
      '/khp: og:image is https://kition.ai/og/default.png, not its card /og/khp.png',
      'b.png: its page /khp has the H1 "Another headline", the card says "Kit Harness Protocol" (run node tools/og-images.mjs)',
      'b.png: its subtitle is not on its page /khp: "Not on the page." (run node tools/og-images.mjs)',
    ])
  } finally { await rm(dist, { recursive: true, force: true }) }
})
