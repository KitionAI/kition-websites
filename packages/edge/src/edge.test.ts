// The edge's own rules, beyond the Go server's tests (go-cases.test.ts): what changed on purpose
// (HEAD redirects, one address per page, the earlier in-browser redirects as 301s), the showcase
// section, the headers, the page-view records and the rules file itself.

import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { acceptsMarkdown, markdownPathFor, pageForMarkdown } from './markdown'
import { byteRange, cacheControlFor, contentTypeFor, ranged } from './headers'
import { cleanPath, extOf, matchesPattern } from './paths'
import { isSecurityProbe } from './probes'
import { edgeFile, hostRules, portalDist, run } from './fixtures'
import { hostsOf } from './rules'
import { redirectFor } from './redirects'

const AI = 'kition.ai'
const ONE = 'one.kition.ai'
const DEV = 'developer.kition.ai'

const showcase = () =>
  portalDist({
    '/showcase/index.html': 'showcase',
    '/showcase/index.md': '# Showcase',
    '/showcase/404.html': 'showcase 404',
    '/showcase/doc/index.html': 'doc samples',
    '/showcase/doc.md': '# Doc samples',
    '/showcase/doc/memo/index.html': 'memo',
    '/showcase/doc/memo.md': '# Memo',
    '/showcase/doc/memo/memo.docx': 'DOCX',
    '/showcase/doc/memo/showcase.yaml': 'steps: []\n',
    '/showcase/embed/doc/index.html': 'embed',
    '/showcase/fonts/inter.woff2': 'WOFF2',
  })

describe('the rules file (content/site/edge.yaml)', () => {
  it('has the three hosts, each with its site and build', () => {
    expect(hostsOf(edgeFile())).toEqual(['kition.ai', 'one.kition.ai', 'developer.kition.ai'])
    expect([AI, ONE, DEV].map((h) => [hostRules(h).site, hostRules(h).dist])).toEqual([
      ['ai', 'sites/kition.ai/dist'],
      ['one', 'sites/one.kition.ai/dist'],
      ['dev', 'sites/developer.kition.ai/dist'],
    ])
  })
  it('passes the same paths to the origin on every host, and the console and install script where they live', () => {
    const shared = ['/api', '/api/*', '/mxdp', '/mxdp/*', '/forms', '/forms/*', '/healthz', '/__manifest', 'POST /newsletter/unsubscribe']
    expect(hostRules(AI).origin).toEqual([...shared, '/app', '/app/*'])
    expect(hostRules(ONE).origin).toEqual([...shared, '/install.sh', '/install.sh.json', '/install/*'])
    expect(hostRules(DEV).origin).toEqual(shared)
  })
  it('names no origin host: every target is a path or a public site', () => {
    const targets = JSON.stringify(edgeFile()).match(/https?:\/\/[^/"]+/g) ?? []
    expect([...new Set(targets)].sort()).toEqual(['https://developer.kition.ai', 'https://kition.ai', 'https://one.kition.ai'])
  })
})

describe('paths', () => {
  it("clean as Go's path.Clean", () => {
    expect(cleanPath('/pricing/')).toBe('/pricing')
    expect(cleanPath('//docs//a/./b/../c')).toBe('/docs/a/c')
    expect(cleanPath('/..')).toBe('/')
    expect(extOf('/docs/kits/note/commands/text.read')).toBe('.read')
    expect(extOf('/a.b/c')).toBe('')
  })
  it('match patterns: a path, or every path below one', () => {
    expect(matchesPattern('/api/*', '/api/x')).toBe(true)
    expect(matchesPattern('/api/*', '/api')).toBe(false)
    expect(matchesPattern('/api', '/api')).toBe(true)
    expect(matchesPattern('/install/*', '/installer')).toBe(false)
  })
})

describe('Markdown copies', () => {
  it('accepts text/markdown with a quality above zero', () => {
    expect(acceptsMarkdown('text/markdown')).toBe(true)
    expect(acceptsMarkdown('text/html, TEXT/MARKDOWN;q=0.1')).toBe(true)
    expect(acceptsMarkdown('text/markdown;q=0')).toBe(false)
    expect(acceptsMarkdown('text/markdown;q=abc, text/html')).toBe(false)
    expect(acceptsMarkdown('text/html')).toBe(false)
    expect(acceptsMarkdown(null)).toBe(false)
  })
  it("knows a section's home page copy", () => {
    const sections = { '/showcase': '/showcase/index.md' }
    expect(markdownPathFor('/', sections)).toBe('/index.md')
    expect(markdownPathFor('/showcase', sections)).toBe('/showcase/index.md')
    expect(markdownPathFor('/showcase/doc', sections)).toBe('/showcase/doc.md')
    expect(pageForMarkdown('/showcase/index.md', sections)).toBe('/showcase')
    expect(pageForMarkdown('/index.md', sections)).toBe('/')
    expect(pageForMarkdown('/skill/SKILL.md')).toBe('/skill/SKILL')
    expect(pageForMarkdown('/a.txt')).toBeNull()
  })
  it('negotiates the showcase home page and serves its copy by address', async () => {
    const md = await run(AI, showcase(), '/showcase', { headers: { Accept: 'text/markdown' } })
    expect([md.body, md.response.headers.get('Content-Location'), md.response.headers.get('Link')]).toEqual(['# Showcase', '/showcase/index.md', '</showcase>; rel="canonical"'])
    const direct = await run(AI, showcase(), '/showcase/index.md')
    expect([direct.body, direct.response.headers.get('X-Robots-Tag'), direct.response.headers.get('Link')]).toEqual(['# Showcase', 'noindex, follow', '</showcase>; rel="canonical"'])
    const html = await run(AI, showcase(), '/showcase')
    expect([html.body, html.response.headers.get('Vary')]).toEqual(['showcase', 'Accept'])
  })
  it('sends no Vary on a page without a copy, and the home page copy as /index.md', async () => {
    const embed = await run(AI, showcase(), '/showcase/embed/doc')
    expect([embed.body, embed.response.headers.get('Vary')]).toEqual(['embed', null])
    const home = await run(AI, showcase(), '/', { headers: { Accept: 'text/markdown' } })
    expect([home.body, home.response.headers.get('Content-Location')]).toEqual(['# Kition', '/index.md'])
  })
})

describe('one address per page', () => {
  it('sends /pricing/ (and other spellings) to /pricing with a 301, keeping the query', async () => {
    for (const [from, want] of [['/pricing/', '/pricing'], ['/pricing/?a=1', '/pricing?a=1'], ['//pricing', '/pricing'], ['/showcase/doc/', '/showcase/doc'], ['/site.webmanifest/', '/site.webmanifest']]) {
      const r = await run(AI, showcase(), from)
      expect([r.response.status, r.response.headers.get('Location')], from).toEqual([301, want])
    }
  })
  it('answers an unknown address with a trailing slash with the 404 page, not a redirect', async () => {
    const r = await run(AI, showcase(), '/nope/')
    expect(r.response.status).toBe(404)
  })
})

describe('redirects', () => {
  it('redirect HEAD as well as GET (the Go server answered HEAD on its fixed routes with a 404)', async () => {
    for (const target of ['/help', '/manifest.webmanifest', '/docs/articles/local-rag-pdf', '/sdk']) {
      const r = await run(AI, portalDist(), target, { method: 'HEAD' })
      expect(r.response.status, target).toBe(301)
    }
  })
  it('apply on every host for the earlier site\'s addresses, and only on kition.ai for its own', async () => {
    for (const host of [ONE, DEV]) {
      expect((await run(host, portalDist(), '/help')).response.headers.get('Location'), host).toBe('/docs')
      expect((await run(host, portalDist(), '/sdk')).response.status, host).toBe(404)
    }
  })
  it("send kition.ai's earlier in-browser addresses on with a 301, only where the build has no page", async () => {
    const rules = hostRules(AI, { '/docs/articles/old-slug': '/docs/articles/new-slug', '/pricing': '/elsewhere' })
    const moved = await run(AI, portalDist(), '/docs/articles/old-slug/', { rules })
    expect([moved.response.status, moved.response.headers.get('Location')]).toEqual([301, '/docs/articles/new-slug'])
    const page = await run(AI, portalDist(), '/pricing', { rules })
    expect([page.response.status, page.body]).toEqual([200, 'pricing'])
  })
  it('send the Kition One install files to the origin on one.kition.ai only', async () => {
    for (const target of ['/install.sh', '/install.sh.json', '/install/compose.yaml']) expect((await run(ONE, portalDist(), target)).origin, target).toHaveLength(1)
    expect((await run(AI, portalDist(), '/install.sh')).origin).toHaveLength(0)
  })
  it('send the newsletter unsubscribe POST to the origin on every host', async () => {
    for (const host of [AI, ONE, DEV]) {
      const r = await run(host, portalDist(), '/newsletter/unsubscribe?token=t', { method: 'POST', body: 'List-Unsubscribe=One-Click', headers: { 'Content-Type': 'application/x-www-form-urlencoded' } })
      expect(r.origin.map((q) => q.method), host).toEqual(['POST'])
      expect(await r.origin[0].text(), host).toBe('List-Unsubscribe=One-Click')
    }
  })
})

describe('no redirect chains', () => {
  // Owner 2026-12-04 (the Blog is restored): a redirect goes straight to where the page is now.
  it("no target of a host's redirects is itself redirected, on its own host or the one it names", () => {
    const file = edgeFile()
    const hostOf = (url: string, from: string) => (url.startsWith('https://') ? new URL(url).host : from)
    const pathOf = (url: string) => (url.startsWith('https://') ? new URL(url).pathname : url).split(/[?#]/)[0]
    for (const host of hostsOf(file)) {
      const rules = hostRules(host)
      for (const group of rules.redirects) {
        const targets = [...Object.values(group.exact ?? {}), ...Object.values(group.tree ?? {}), ...Object.values(group.pattern ?? {}).map((t) => t.replace(/:[a-z]+/g, 'x')), ...Object.values(group.retired ?? {}), ...Object.values(group.move ?? {})]
        for (const target of targets) {
          const at = hostOf(target, host)
          if (!hostsOf(file).includes(at)) continue
          expect(redirectFor(hostRules(at).redirects, pathOf(target), ''), `${host}: ${target}`).toBeNull()
        }
      }
    }
  })
})

describe('the origin', () => {
  it('gets the request itself: its method, URL, cookies and body, and its answer goes back untouched', async () => {
    const r = await run(AI, portalDist(), '/api/auth/me?x=1', { method: 'POST', headers: { Cookie: 'session=abc', 'Content-Type': 'application/json' }, body: '{"a":1}' })
    expect(r.origin).toHaveLength(1)
    const [q] = r.origin
    expect([q.method, q.url, q.headers.get('Cookie'), await q.text()]).toEqual(['POST', 'https://kition.ai/api/auth/me?x=1', 'session=abc', '{"a":1}'])
    expect(r.response.headers.get('X-From')).toBe('origin')
    expect(r.response.headers.get('X-Content-Type-Options')).toBeNull()
    expect(r.after).toEqual([])
  })
  it('gets every path ORIGIN_PATHS names, and nothing that only starts with the same letters', async () => {
    const env = { ORIGIN_PATHS: '/ops/console, /internal/*' }
    for (const target of ['/ops/console', '/ops/console/x', '/internal/a']) expect((await run(AI, portalDist(), target, { env })).origin, target).toHaveLength(1)
    for (const target of ['/ops/consoles', '/internal']) expect((await run(AI, portalDist(), target, { env })).origin, target).toHaveLength(0)
  })
  it('keeps an ORIGIN_PATHS address it does not give this visitor to itself: the answer is that of any unknown address', async () => {
    const env = { ORIGIN_PATHS: '/ops/console', PAGEVIEW_PATH: '/edge-pageviews', PAGEVIEW_SECRET: 's3cret' }
    const refuse = () => new Response('{"error":"not found"}', { status: 404, headers: { 'X-From': 'origin' } })
    const seen = (r: Awaited<ReturnType<typeof run>>) => [r.response.status, r.body.replace(/"request_id":"[^"]*"/, ''), [...r.response.headers].filter(([k]) => k !== 'x-request-id')]
    for (const method of ['GET', 'HEAD', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS']) {
      for (const rest of ['', '/', '/users', '/assets/index-abc123.js']) {
        const hidden = await run(AI, portalDist(), `/ops/console${rest}`, { env, method, originAnswer: refuse })
        expect(hidden.origin, rest).toHaveLength(1)
        expect(hidden.response.status, `${method} ${rest}`).toBe(404)
        expect(hidden.response.headers.get('X-From'), `${method} ${rest}`).toBeNull()
        expect(seen(hidden), `${method} ${rest}`).toEqual(seen(await run(AI, portalDist(), `/no/address${rest}`, { env, method })))
        // Asking for it leaves no page view that names it.
        expect(hidden.after, rest).toEqual([])
      }
    }
    // Whoever may see it gets the origin's answer, to a write too; another path keeps the origin's own 404.
    expect((await run(AI, portalDist(), '/ops/console', { env })).response.headers.get('X-From')).toBe('origin')
    expect((await run(AI, portalDist(), '/ops/console', { env, method: 'POST' })).response.headers.get('X-From')).toBe('origin')
    expect((await run(AI, portalDist(), '/api/nothing', { env, originAnswer: refuse })).response.headers.get('X-From')).toBe('origin')
  })
  it('never gets a security probe, even under an origin path', async () => {
    for (const target of ['/api/.env', '/app/.git/config', '/forms/credentials.json']) {
      const r = await run(AI, portalDist(), target)
      expect([r.response.status, r.origin.length], target).toEqual([404, 0])
      expect(JSON.parse(r.body).error, target).toBe('not found')
    }
  })
})

describe('security probes (the Go lists)', () => {
  it('match by prefix, fragment, endpoint, file name and query', () => {
    for (const [path, query] of [['/.git/HEAD', ''], ['/x/etc/passwd', ''], ['/wp-login.php', ''], ['/backup.sql', ''], ['/a/id_rsa', ''], ['/x/.env.local', ''], ['/server.key', ''], ['/redirect', 'to=x'], ['/a', 'u=http://169.254.169.254/']]) {
      expect(isSecurityProbe(path, query), `${path}?${query}`).toBe(true)
    }
    for (const [path, query] of [['/pricing', ''], ['/public.key', ''], ['/redirect', ''], ['/docs/kits/sheet/commands/cell.set', ''], ['/showcase/doc/memo/showcase.yaml', '']]) {
      expect(isSecurityProbe(path, query), `${path}?${query}`).toBe(false)
    }
  })

  it('answer no page of the documentation: every command has an address that opens', () => {
    const data = (name: string) => JSON.parse(readFileSync(new URL(`../../../content/generated/commands/${name}.json`, import.meta.url), 'utf8'))
    let keys = 0
    for (const { kit } of data('index').kits as { kit: string }[]) {
      const { commands, editor } = data(kit) as Record<'commands' | 'editor', { id: string }[]>
      for (const { id } of [...commands, ...editor]) {
        const path = `/docs/kits/${kit}/commands/${id}`
        expect(isSecurityProbe(path, ''), path).toBe(false)
        if (id.endsWith('.key')) keys++
      }
    }
    expect(keys).toBeGreaterThan(1)
  })

  it('serve a command page whose name ends in .key, and still refuse a key file anywhere', async () => {
    const page = '/docs/kits/scene/commands/modal.key'
    const files = portalDist({ [`${page}/index.html`]: 'modal.key', [`${page}.md`]: '# modal.key' })
    const served = await run(DEV, files, page)
    expect([served.response.status, served.body]).toEqual([200, 'modal.key'])
    const moved = await run(DEV, files, '/kits/scene/commands/modal.key')
    expect([moved.response.status, moved.response.headers.get('Location')]).toEqual([301, page])
    for (const target of ['/docs/tls.key', '/docs/kits/scene/commands/server.key', '/docs/kits/scene/commands/a/tls.key', '/tls.key', '/commands/tls.key']) {
      expect(isSecurityProbe(target, ''), target).toBe(true)
      expect((await run(DEV, files, target)).response.status, target).toBe(404)
    }
  })
})

describe('headers', () => {
  it('cache by path as the Go server did', () => {
    expect(cacheControlFor('/assets/a-1.js')).toBe('public, max-age=31536000, immutable')
    expect(cacheControlFor('/showcase/assets/og.1.jpg')).toBe('public, max-age=31536000, immutable')
    expect(cacheControlFor('/pricing')).toBe('no-cache')
    expect(cacheControlFor('/x.html')).toBe('no-cache')
    expect(cacheControlFor('/commands.jsonl')).toBe('no-cache')
    expect(cacheControlFor('/favicon.png')).toBe('public, max-age=86400')
    expect(cacheControlFor('/showcase/doc/memo/memo.docx')).toBe('public, max-age=86400')
  })
  it("revalidate the showcase's sample files on every use, and keep its hashed assets immutable", async () => {
    const ai = hostRules(AI)
    expect(ai.revalidate).toEqual(['/showcase/'])
    expect([ONE, DEV].map((h) => hostRules(h).revalidate)).toEqual([[], []])
    for (const path of ['/showcase/doc/memo/memo.docx', '/showcase/doc/memo/showcase.yaml', '/showcase/doc/memo/thumb.webp', '/showcase/film/x/replay.json', '/showcase/llms.txt']) {
      expect(cacheControlFor(path, ai), path).toBe('public, max-age=0, must-revalidate')
    }
    expect(cacheControlFor('/showcase/assets/og.1.jpg', ai)).toBe('public, max-age=31536000, immutable')
    expect(cacheControlFor('/showcase/fonts/inter.woff2', ai)).toBe('public, max-age=31536000, immutable')
    expect(cacheControlFor('/showcase/doc/memo', ai)).toBe('no-cache')
    expect(cacheControlFor('/showcase/doc/memo.md', ai)).toBe('no-cache')
    expect(cacheControlFor('/favicon.png', ai)).toBe('public, max-age=86400')
    for (const target of ['/showcase/doc/memo/memo.docx', '/showcase/doc/memo/showcase.yaml']) {
      const r = await run(AI, showcase(), target)
      expect([r.response.status, r.response.headers.get('Cache-Control')], target).toEqual([200, 'public, max-age=0, must-revalidate'])
    }
    expect((await run(AI, showcase(), '/showcase/doc/memo')).response.headers.get('Cache-Control')).toBe('no-cache')
    // A direct file that reaches the Worker keeps its own rule (the fonts are immutable, not revalidated).
    expect((await run(AI, showcase(), '/showcase/fonts/inter.woff2')).response.headers.get('Cache-Control')).toBe('public, max-age=31536000, immutable')
  })
  it("keep the stages' pictures and the replays under their content's hash immutable, and a sample's own replay folder revalidated", () => {
    const ai = hostRules(AI)
    for (const path of ['/showcase/assets/poster.0123456789.webp', '/showcase/assets/replay/0123456789/trace.json', '/showcase/assets/replay/0123456789/frames/00.webp']) {
      expect(cacheControlFor(path, ai), path).toBe('public, max-age=31536000, immutable')
      expect(Object.keys(ai.direct).some((pattern) => new RegExp(`^${pattern.replace(/\*/g, '.*')}$`).test(path)), path).toBe(true)
    }
    for (const path of ['/showcase/motion/a/replay/trace.json', '/showcase/motion/a/replay/frames/00.webp', '/showcase/motion/a/thumb.png']) {
      expect(cacheControlFor(path, ai), path).toBe('public, max-age=0, must-revalidate')
    }
  })
  it('set the content types the Go server chose', () => {
    expect([contentTypeFor('a.md'), contentTypeFor('a.txt'), contentTypeFor('a.jsonl'), contentTypeFor('a.webmanifest'), contentTypeFor('a.png')]).toEqual([
      'text/markdown; charset=utf-8', 'text/plain; charset=utf-8', 'application/jsonl; charset=utf-8', 'application/manifest+json', null,
    ])
  })
  it('carry the baseline on every answer of the Worker, and the embed rules on the showcase embeds', async () => {
    // A missing /assets/ file on kition.ai is the origin's answer for now (originWhenMissing); the
    // Worker's own 404 of one is checked on one.kition.ai.
    for (const [host, target] of [[AI, '/pricing'], [AI, '/nope'], [AI, '/help'], [AI, '/.env'], [AI, '/showcase/assets/x.js'], [ONE, '/assets/x.js']]) {
      const r = await run(host, showcase(), target)
      expect(r.response.headers.get('X-Content-Type-Options'), target).toBe('nosniff')
      expect(r.response.headers.get('Referrer-Policy'), target).toBe('strict-origin-when-cross-origin')
    }
    const embed = await run(AI, showcase(), '/showcase/embed/doc')
    expect([embed.response.headers.get('Content-Security-Policy'), embed.response.headers.get('X-Frame-Options')]).toEqual(["frame-ancestors 'self'", 'SAMEORIGIN'])
    expect((await run(AI, showcase(), '/showcase/doc')).response.headers.get('X-Frame-Options')).toBeNull()
  })
})

describe('a sound in parts', () => {
  const files = { ...showcase(), '/showcase/music/song/sound.mp3': '0123456789' }
  const get = (headers: Record<string, string> = {}, method = 'GET', path = '/showcase/music/song/sound.mp3') => run(AI, files, path, { method, headers })
  it('is whole without a Range, and says that parts can be asked for', async () => {
    const { response, body } = await get()
    expect([response.status, body, response.headers.get('Accept-Ranges'), response.headers.get('Content-Type')]).toEqual([200, '0123456789', 'bytes', 'audio/mpeg'])
  })
  it('answers one range with that part (206)', async () => {
    const of = async (range: string) => {
      const { response, body } = await get({ Range: range })
      return [response.status, body, response.headers.get('Content-Range'), response.headers.get('Content-Length')]
    }
    expect(await of('bytes=0-1')).toEqual([206, '01', 'bytes 0-1/10', '2'])
    expect(await of('bytes=4-')).toEqual([206, '456789', 'bytes 4-9/10', '6'])
    expect(await of('bytes=-3')).toEqual([206, '789', 'bytes 7-9/10', '3'])
    expect(await of('bytes=8-99')).toEqual([206, '89', 'bytes 8-9/10', '2'])
  })
  it('answers 416 for bytes the file does not have, and the whole file for several ranges or another version', async () => {
    const beyond = (await get({ Range: 'bytes=10-' })).response
    expect([beyond.status, beyond.headers.get('Content-Range')]).toEqual([416, 'bytes */10'])
    expect((await get({ Range: 'bytes=0-1,4-5' })).response.status).toBe(200)
    expect((await get({ Range: 'bytes=0-1', 'If-Range': '"another"' })).body).toBe('0123456789')
    // If-Range: the part when the file is still the one named, by a strong tag only (RFC 9110 13.1.5).
    const status = async (etag: string, tag: string) => (await ranged(new Request('https://kition.ai/s.mp3', { headers: { Range: 'bytes=0-1', 'If-Range': tag } }), '/s.mp3', new Response('0123456789', { headers: { ETag: etag } }))).status
    expect([await status('"a"', '"a"'), await status('"b"', '"a"'), await status('W/"a"', 'W/"a"')]).toEqual([206, 200, 200])
    // The unit's name in any case (RFC 9110 14.1).
    expect((await get({ Range: 'Bytes=0-1' })).body).toBe('01')
    expect(byteRange('bytes=-', 10)).toBeNull()
  })
  it('leaves every other file whole', async () => {
    const { response, body } = await get({ Range: 'bytes=0-1' }, 'GET', '/showcase/doc/memo/memo.docx')
    expect([response.status, body, response.headers.get('Accept-Ranges')]).toEqual([200, 'DOCX', null])
  })
})

describe("developer.kition.ai's retired command pages", () => {
  it('send a command a kit no longer has to its kit\'s command list with a 301, only where the build has that list', async () => {
    const dist = portalDist({ '/docs/kits/note/index.html': 'note commands', '/docs/kits/note/commands/text.read/index.html': 'text.read' })
    const gone = await run(DEV, dist, '/docs/kits/note/commands/task.toggle')
    expect([gone.response.status, gone.response.headers.get('Location')]).toEqual([301, '/docs/kits/note'])
    const page = await run(DEV, dist, '/docs/kits/note/commands/text.read')
    expect([page.response.status, page.body]).toEqual([200, 'text.read'])
    const noKit = await run(DEV, dist, '/docs/kits/nokit/commands/x.y')
    expect(noKit.response.status).toBe(404)
    expect((await run(AI, dist, '/docs/kits/note/commands/task.toggle')).response.status).toBe(404)
  })
})

describe('the kits renamed or retired on 2026-12-28', () => {
  const at = async (host: string, dist: Record<string, string>, path: string) => {
    const r = await run(host, dist, path)
    return [r.response.status, r.response.headers.get('Location')]
  }

  it("send the old Design's pages to Mockup's, and only where the build has no page of the new Design", async () => {
    const ai = portalDist({
      '/showcase/design/info/index.html': 'the new Design',
      '/showcase/mockup/index.html': 'mockup', '/showcase/mockup.md': 'mockup',
      '/showcase/mockup/shop-app/index.html': 'shop app', '/showcase/mockup/shop-app.md': 'shop app', '/showcase/mockup/shop-app/thumb.png': 'png',
      '/showcase/mockup/shop-app/replay/trace.json': '{}', '/showcase/mockup/shop-app/replay/frames/00.webp': 'webp',
      '/showcase/embed/mockup/index.html': 'embed',
    })
    for (const [from, to] of [
      ['/showcase/design', '/showcase/mockup'],
      ['/showcase/design.md', '/showcase/mockup.md'],
      ['/showcase/design/shop-app', '/showcase/mockup/shop-app'],
      ['/showcase/design/shop-app.md', '/showcase/mockup/shop-app.md'],
      ['/showcase/design/shop-app/thumb.png', '/showcase/mockup/shop-app/thumb.png'],
      ['/showcase/embed/design', '/showcase/embed/mockup'],
      ['/showcase/design/shop-app/replay/trace.json', '/showcase/mockup/shop-app/replay/trace.json'],
      ['/showcase/design/shop-app/replay/frames/00.webp', '/showcase/mockup/shop-app/replay/frames/00.webp'],
      // Mockup's file has another name: its sample's page has the download.
      ['/showcase/design/shop-app/shop-app.kdesign', '/showcase/mockup/shop-app'],
    ]) expect(await at(AI, ai, from), from).toEqual([301, to])
    expect(await at(AI, ai, '/showcase/design/info')).toEqual([200, null])
    expect((await at(AI, ai, '/showcase/design/gone'))[0]).toBe(404)
    // Once the new Design has a gallery, its own page answers.
    expect(await at(AI, { ...ai, '/showcase/design/index.html': 'gallery' }, '/showcase/design')).toEqual([200, null])

    const dev = portalDist({ '/docs/kits/mockup/index.html': 'mockup', '/docs/kits/mockup.md': 'mockup', '/docs/kits/mockup/commands/page.add/index.html': 'page.add', '/zh-CN/docs/kits/mockup/index.html': 'mockup' })
    expect(await at(DEV, dev, '/docs/kits/design')).toEqual([301, '/docs/kits/mockup'])
    expect(await at(DEV, dev, '/docs/kits/design.md')).toEqual([301, '/docs/kits/mockup.md'])
    expect(await at(DEV, dev, '/docs/kits/design/commands/page.add')).toEqual([301, '/docs/kits/mockup/commands/page.add'])
    expect(await at(DEV, dev, '/zh-CN/docs/kits/design')).toEqual([301, '/zh-CN/docs/kits/mockup'])
    // A command neither has: the kit's list, in one redirect.
    expect(await at(DEV, dev, '/docs/kits/design/commands/old.removed')).toEqual([301, '/docs/kits/mockup'])
  })

  it('send every page of Vector and Layout to Design, or to the list it was in', async () => {
    for (const kit of ['vector', 'layout']) {
      for (const path of [`/showcase/${kit}`, `/showcase/${kit}/info`, `/showcase/${kit}/some-sample`, `/showcase/${kit}/some-sample/thumb.png`, `/showcase/embed/${kit}`]) {
        expect(await at(AI, portalDist(), path), path).toEqual([301, 'https://kition.ai/showcase/design/info'])
      }
      expect(await at(AI, portalDist(), `/showcase/${kit}.md`)).toEqual([301, 'https://kition.ai/showcase/design/info.md'])
      expect(await at(AI, portalDist(), `/showcase/${kit}/info.md`)).toEqual([301, 'https://kition.ai/showcase/design/info.md'])
      expect(await at(AI, portalDist(), `/kits/${kit}`)).toEqual([301, 'https://kition.ai/showcase/design/info'])
      expect(await at(AI, portalDist(), `/og/showcase/${kit}/a-sample.jpg`)).toEqual([301, 'https://kition.ai/og/showcase/design/spring-tea-festival-poster.jpg'])
      // A use case's own page is in English only, whatever language the old address was in.
      for (const from of [`/use-cases/${kit}`, `/zh-CN/use-cases/${kit}`]) expect(await at(AI, portalDist(), from), from).toEqual([301, 'https://kition.ai/use-cases/design/posters-in-every-size'])
      expect(await at(AI, portalDist(), `/use-cases/${kit}/a-case.md`)).toEqual([301, 'https://kition.ai/use-cases/design/posters-in-every-size.md'])
      expect(await at(DEV, portalDist(), `/docs/kits/${kit}`)).toEqual([301, '/docs/kits'])
      expect(await at(DEV, portalDist(), `/docs/kits/${kit}/commands/edit.undo`)).toEqual([301, '/docs/kits'])
      expect(await at(DEV, portalDist(), `/zh-CN/docs/kits/${kit}`)).toEqual([301, '/zh-CN/docs/kits'])
      expect(await at(DEV, portalDist(), `/skills/${kit}-editing/SKILL.md`)).toEqual([301, '/skills'])
    }
  })
})

describe("developer.kition.ai's retired docs versions", () => {
  it('send a guide of a version the site no longer has to the latest one with a 301, where the build has that guide', async () => {
    const dist = portalDist({ '/docs/index.html': 'docs', '/docs/embed/index.html': 'embed', '/docs/0.2.12/embed/index.html': 'embed 0.2.12', '/zh-CN/docs/embed/index.html': 'embed zh' })
    const at = async (path: string) => {
      const r = await run(DEV, dist, path)
      return [r.response.status, r.response.headers.get('Location')]
    }
    expect(await at('/docs/0.2.7/embed')).toEqual([301, '/docs/embed'])
    expect(await at('/docs/0.2.7')).toEqual([301, '/docs'])
    expect(await at('/zh-CN/docs/0.2.7/embed')).toEqual([301, '/zh-CN/docs/embed'])
    expect(await at('/docs/0.2.12/embed')).toEqual([200, null])
    // A guide that is gone, and an address that names no version, stay 404.
    expect((await at('/docs/0.2.7/gone'))[0]).toBe(404)
    expect((await at('/docs/nope/embed'))[0]).toBe(404)
    expect((await at('/docs/nope'))[0]).toBe(404)
  })
})

describe('404 pages', () => {
  it("answer an unknown showcase address with the showcase's 404 page, others with the site's", async () => {
    const sc = await run(AI, showcase(), '/showcase/nope')
    expect([sc.response.status, sc.body, sc.response.headers.get('X-Robots-Tag')]).toEqual([404, 'showcase 404', 'noindex, nofollow'])
    const site = await run(AI, showcase(), '/showcases')
    expect([site.response.status, site.body]).toEqual([404, 'spa-fallback'])
  })
  it('answer a missing file with a JSON 404, never a page', async () => {
    const r = await run(AI, showcase(), '/showcase/doc/memo/gone.docx')
    expect(r.response.status).toBe(404)
    expect(r.response.headers.get('Content-Type')).toBe('application/json; charset=utf-8')
  })
})

// The sites in other languages (docs/i18n.md): English is at the root path, each other language in
// its own directory, and only really translated pages exist there.
describe('language directories', () => {
  const localized = () =>
    portalDist({
      '/ja-JP/index.html': 'ja home',
      '/ja-JP/pricing/index.html': 'ja pricing',
      '/ja-JP/pricing.md': '# ja pricing',
    })
  it('send /en/… and /en-US/… to the English page at the root path with a 301, on every host', async () => {
    for (const host of [AI, ONE, DEV]) {
      for (const [from, want] of [['/en', '/'], ['/en/', '/'], ['/en/pricing', '/pricing'], ['/en-US', '/'], ['/en-US/pricing', '/pricing'], ['/en-US/self-hosting', '/self-hosting']]) {
        const r = await run(host, localized(), from)
        expect([r.response.status, r.response.headers.get('Location')], `${host}${from}`).toEqual([301, want])
      }
    }
  })
  it('leave addresses that only start with the same letters alone', async () => {
    for (const path of ['/english', '/en-GB/pricing', '/enterprise']) {
      expect((await run(AI, localized(), path)).response.status, path).toBe(404)
    }
  })
  it('serve a translated page in its directory', async () => {
    for (const [path, body] of [['/ja-JP', 'ja home'], ['/ja-JP/pricing', 'ja pricing']]) {
      const r = await run(AI, localized(), path)
      expect([r.response.status, r.body], path).toEqual([200, body])
    }
  })
  it("answer an unknown address in a language directory with that language's 404 page where the build has one, else the site's", async () => {
    for (const host of [AI, ONE]) {
      const dist = portalDist({ '/ja-JP/index.html': 'ja home', '/ja-JP/404.html': 'ja 404' })
      for (const [path, body] of [['/ja-JP/blog', 'ja 404'], ['/ja-JP/pricing/nope', 'ja 404'], ['/de-DE/pricing', 'spa-fallback'], ['/blog-nope', 'spa-fallback']]) {
        const r = await run(host, dist, path)
        expect([r.response.status, r.response.headers.get('Location'), r.body, r.response.headers.get('X-Robots-Tag')], `${host}${path}`).toEqual([404, null, body, 'noindex, nofollow'])
      }
    }
  })
  it('answer a page that is not translated in a language with a real 404: no redirect to English, no English page in its place', async () => {
    for (const path of ['/ja-JP/blog', '/ja-JP/changelog', '/de-DE/pricing', '/ja-JP/pricing/nope']) {
      const r = await run(AI, localized(), path)
      expect([r.response.status, r.response.headers.get('Location'), r.body], path).toEqual([404, null, 'spa-fallback'])
    }
  })
})

describe('page-view records', () => {
  const env = { PAGEVIEW_PATH: '/edge-pageviews', PAGEVIEW_SECRET: 's3cret' }
  it('send the record the Go server kept, after answering, with the shared secret', async () => {
    const r = await run(ONE, portalDist(), '/pricing?ref=x', { env, headers: { 'User-Agent': 'GPTBot/1.2' } })
    expect(r.after).toHaveLength(1)
    const [q] = r.after
    expect([q.method, q.url, q.headers.get('Authorization'), q.headers.get('Content-Type')]).toEqual(['POST', 'https://one.kition.ai/edge-pageviews', 'Bearer s3cret', 'application/json'])
    expect(await q.json()).toEqual({ views: [{ host: 'one.kition.ai', site: 'one', path: '/pricing', rawQuery: 'ref=x', method: 'GET', statusCode: 200, userAgent: 'GPTBot/1.2', occurredAt: 1733300000000 }] })
  })
  it('record redirects, 404s and probes with their status', async () => {
    const statuses: number[] = []
    for (const target of ['/help', '/nope', '/.env']) {
      const r = await run(AI, portalDist(), target, { env })
      statuses.push(...((await r.after[0].json()) as { views: Array<{ statusCode: number }> }).views.map((v) => v.statusCode))
    }
    expect(statuses).toEqual([301, 404, 404])
  })
  it('send nothing without the endpoint or its secret, or for images and built assets', async () => {
    expect((await run(AI, portalDist(), '/pricing', { env: { PAGEVIEW_PATH: '/edge-pageviews' } })).after).toEqual([])
    expect((await run(AI, portalDist(), '/pricing', { env: { PAGEVIEW_SECRET: 's' } })).after).toEqual([])
    expect((await run(AI, portalDist({ '/logo.svg': '<svg/>' }), '/logo.svg', { env })).after).toEqual([])
  })
})

describe("the interim origin fallback (kition.ai's originWhenMissing)", () => {
  // The origin's console build: its shell under /app, its hashed assets, a page's React Router data.
  const ORIGIN_FILES: Record<string, string> = {
    '/app': '<script type="module" src="/assets/entry.client-OLD.js"></script>',
    '/app/login': '<script type="module" src="/assets/entry.client-OLD.js"></script>',
    '/assets/entry.client-OLD.js': 'console entry',
    '/blueprint.data': 'turbo-stream',
    '/__manifest': '',
  }
  const originAnswer = (r: Request) => {
    const path = new URL(r.url).pathname
    if (path === '/__manifest') return new Response(null, { status: 204, headers: { 'X-Remix-Reload-Document': 'true', 'Cache-Control': 'no-cache' } })
    if (Object.hasOwn(ORIGIN_FILES, path)) return new Response(r.method === 'HEAD' ? null : ORIGIN_FILES[path], { status: 200, headers: { 'X-From': 'origin', 'Cache-Control': 'public, max-age=31536000, immutable' } })
    return new Response(r.method === 'HEAD' ? null : '{"error":"not found"}', { status: 404, headers: { 'X-From': 'origin', 'Content-Type': 'application/json' } })
  }
  const build = () => portalDist({ '/assets/site-NEW.js': 'site js', '/login/index.html': 'login page', '/blueprint/index.html': 'blueprint' })
  const ai = (target: string, options = {}) => run(AI, build(), target, { originAnswer, ...options })

  it('is on kition.ai only: /assets/* and *.data', () => {
    expect(hostRules(AI).originWhenMissing).toEqual(['/assets/*', '*.data'])
    expect([ONE, DEV].map((h) => hostRules(h).originWhenMissing)).toEqual([[], []])
    expect(matchesPattern('*.data', '/blueprint.data')).toBe(true)
    expect(matchesPattern('*.data', '/app.data')).toBe(true)
    expect(matchesPattern('*.data', '/a.data/b')).toBe(false)
    expect(matchesPattern('*.data', '/metadata')).toBe(false)
  })
  it("passes an asset the build lacks to the origin unchanged, and returns the origin's answer", async () => {
    const r = await ai('/assets/entry.client-OLD.js', { headers: { 'If-None-Match': '"x"', Cookie: 'session=1' } })
    expect([r.response.status, r.body, r.response.headers.get('X-From'), r.response.headers.get('Cache-Control')]).toEqual([200, 'console entry', 'origin', 'public, max-age=31536000, immutable'])
    expect(r.origin.map((q) => [q.method, q.url, q.headers.get('If-None-Match'), q.headers.get('Cookie')])).toEqual([['GET', 'https://kition.ai/assets/entry.client-OLD.js', '"x"', 'session=1']])
    const head = await ai('/assets/entry.client-OLD.js', { method: 'HEAD' })
    expect([head.response.status, head.origin.map((q) => q.method)]).toEqual([200, ['HEAD']])
  })
  it("returns the origin's own 404 for an asset neither has, untouched (no Worker headers)", async () => {
    const r = await ai('/assets/gone-DEADBEEF.js')
    expect([r.response.status, r.body, r.response.headers.get('X-From'), r.response.headers.get('X-Content-Type-Options')]).toEqual([404, '{"error":"not found"}', 'origin', null])
    expect(r.origin).toHaveLength(1)
  })
  it("serves an asset the build has from the build, never the origin's", async () => {
    const r = await ai('/assets/site-NEW.js')
    expect([r.response.status, r.body, r.origin.length]).toEqual([200, 'site js', 0])
    expect(r.response.headers.get('Cache-Control')).toBe('public, max-age=31536000, immutable')
  })
  it('passes the React Router data the old shell asks for (<page>.data, /app.data) to the origin', async () => {
    const data = await ai('/blueprint.data?_routes=routes%2Fblueprint')
    expect([data.response.status, data.body]).toEqual([200, 'turbo-stream'])
    expect(data.origin.map((q) => q.url)).toEqual(['https://kition.ai/blueprint.data?_routes=routes%2Fblueprint'])
    const app = await ai('/app.data')
    expect([app.response.status, app.origin.length]).toEqual([404, 1])
    // /app/<x>.data is under /app: the origin's already.
    expect((await ai('/app/billing.data')).origin).toHaveLength(1)
  })
  it('keeps every other method, a probe and a near miss with the Worker', async () => {
    const post = await ai('/assets/entry.client-OLD.js', { method: 'POST', body: 'x' })
    expect([post.response.status, post.origin.length]).toEqual([404, 0])
    const probe = await ai('/assets/.env')
    expect([probe.response.status, probe.origin.length, probe.response.headers.get('Cache-Control')]).toEqual([404, 0, 'no-store'])
    const showcase = await ai('/showcase/assets/gone.js')
    expect([showcase.response.status, showcase.origin.length]).toEqual([404, 0])
    const assets = await ai('/assets')
    expect([assets.response.status, assets.origin.length, assets.body]).toEqual([404, 0, 'spa-fallback'])
  })
  it('leaves one.kition.ai and developer.kition.ai answering a missing asset or .data themselves (a JSON 404)', async () => {
    for (const host of [ONE, DEV]) {
      for (const target of ['/assets/entry.client-OLD.js', '/blueprint.data']) {
        const r = await run(host, build(), target, { originAnswer })
        expect([r.response.status, r.origin.length, r.response.headers.get('Content-Type')], `${host}${target}`).toEqual([404, 0, 'application/json; charset=utf-8'])
      }
    }
  })
  it('signs in through the origin: /login is the build’s page, /app, its assets and /__manifest the origin’s', async () => {
    const login = await ai('/login')
    expect([login.response.status, login.body, login.origin.length]).toEqual([200, 'login page', 0])
    for (const target of ['/app/login', '/app', '/assets/entry.client-OLD.js']) {
      const r = await ai(target)
      expect([r.response.status, r.response.headers.get('X-From')], target).toEqual([200, 'origin'])
    }
    const manifest = await ai('/__manifest?p=%2Fapp&version=abc')
    expect([manifest.response.status, manifest.response.headers.get('X-Remix-Reload-Document'), manifest.origin.length]).toEqual([204, 'true', 1])
    const auth = await ai('/api/auth/me', { headers: { Cookie: 'session=1' } })
    expect([auth.origin.length, auth.origin[0].headers.get('Cookie')]).toEqual([1, 'session=1'])
  })
})
