// The Go server's tests of the public sites, case for case, against the Worker (packages/edge).
// Each `describe` names the Go test file and each test its Go test; the expectations are the Go
// tests' own. Where the edge answers differently by design (the origin answers instead, a 301 to a
// page's own address), the test says so. docs/deploy.md lists the Go tests not ported and why.
//
// The admin console's path is set at deploy time (ORIGIN_PATHS); these tests use /ops/console, the
// stand-in the Go tests use for a configured path.

import { describe, expect, it } from 'vitest'
import { normalizeHost } from './paths'
import { recordedPath, shouldRecord } from './pageviews'
import { hostRules, portalDist, run } from './fixtures'

const ADMIN = { ORIGIN_PATHS: '/ops/console' }
const AI = 'kition.ai'
const ONE = 'one.kition.ai'
const DEV = 'developer.kition.ai'

describe('domain_routing_test.go', () => {
  it('TestRegisterStaticServesAdminLoginThroughSPA: the admin console goes to the origin', async () => {
    const r = await run(AI, portalDist(), '/ops/console/login', { env: ADMIN })
    expect(r.origin.map((q) => new URL(q.url).pathname)).toEqual(['/ops/console/login'])
    expect(r.response.headers.get('X-From')).toBe('origin')
  })

  it('TestRegisterStaticStillServesAccessDenied: with its query', async () => {
    const r = await run(AI, portalDist(), '/ops/console/access-denied?email=blocked@example.com', { env: ADMIN })
    expect(r.origin.map((q) => q.url)).toEqual(['https://kition.ai/ops/console/access-denied?email=blocked@example.com'])
  })

  it('TestRegisterStaticServesAppShellThroughSPA: /app/billing goes to the origin', async () => {
    const r = await run(AI, portalDist(), '/app/billing')
    expect(r.origin).toHaveLength(1)
    expect(r.body).toBe('origin: /app/billing')
  })

  it('TestRegisterStaticServesPrerenderedMarketingPage', async () => {
    const r = await run(AI, portalDist(), '/pricing')
    expect(r.response.status).toBe(200)
    expect(r.body).toBe('pricing')
  })

  describe('TestRegisterStaticNegotiatesAgentMarkdownForMarketingPages', () => {
    it('negotiated', async () => {
      const r = await run(AI, portalDist(), '/pricing', { headers: { Accept: 'text/markdown, text/html;q=0.8' } })
      expect([r.response.status, r.body]).toEqual([200, '# Pricing'])
      expect(r.response.headers.get('Content-Type')).toBe('text/markdown; charset=utf-8')
      expect(r.response.headers.get('Content-Location')).toBe('/pricing.md')
      expect(r.response.headers.get('Vary')).toContain('Accept')
      expect(r.response.headers.get('X-Robots-Tag')).toBeNull()
    })
    it('explicit alternate', async () => {
      const r = await run(AI, portalDist(), '/pricing.md')
      expect([r.response.status, r.body]).toEqual([200, '# Pricing'])
      expect(r.response.headers.get('X-Robots-Tag')).toBe('noindex, follow')
      expect(r.response.headers.get('Link')).toBe('</pricing>; rel="canonical"')
    })
    it('quality zero keeps html', async () => {
      const r = await run(AI, portalDist(), '/pricing', { headers: { Accept: 'text/markdown;q=0, text/html' } })
      expect([r.response.status, r.body]).toEqual([200, 'pricing'])
    })
    it('app remains html: the origin answers /app, whatever it asks for', async () => {
      const r = await run(AI, portalDist(), '/app', { headers: { Accept: 'text/markdown' } })
      expect(r.origin.map((q) => q.headers.get('Accept'))).toEqual(['text/markdown'])
    })
  })

  it('TestRegisterStaticDoesNotServeShellForSubresources', async () => {
    const files = portalDist({ '/assets/entry-REAL.js': 'ok' })
    // RR7's /__manifest: the origin answers it (the console's own build still asks for it).
    const manifest = await run(AI, files, '/__manifest?p=%2Fpricing&version=abc123')
    expect(manifest.origin).toHaveLength(1)
    // The Worker's own answer to a missing subresource. kition.ai passes a missing /assets/ file and
    // a missing .data to the origin for now (originWhenMissing, edge.test), so the Worker's answer is
    // checked where it answers them itself; the origin's answer is a 404 too, never the shell.
    for (const host of [ONE, DEV]) {
      const missing = await run(host, files, '/assets/does-not-exist-DEADBEEF.js')
      expect(missing.response.status, host).toBe(404)
      expect(missing.body, host).not.toContain('spa-fallback')
      expect(missing.response.headers.get('Cache-Control'), host).not.toContain('immutable')
      expect(missing.response.headers.get('X-Robots-Tag'), host).toBe('noindex, nofollow')
      const data = await run(host, files, '/pricing.data')
      expect(data.response.status, host).toBe(404)
      expect(data.body, host).not.toContain('spa-fallback')
    }
    for (const target of ['/assets/does-not-exist-DEADBEEF.js', '/pricing.data']) {
      const passed = await run(AI, files, target, { originAnswer: () => new Response('{"error":"not found"}', { status: 404 }) })
      expect([passed.response.status, passed.origin.length, passed.body], target).toEqual([404, 1, '{"error":"not found"}'])
    }
  })

  it('TestRegisterStaticServesPortalIndexAtRoot', async () => {
    const r = await run(AI, portalDist(), '/')
    expect([r.response.status, r.body]).toEqual([200, 'portal-index'])
  })

  describe('TestRegisterStaticServesRootAssetsUnderBasePath', () => {
    const svg = '<svg xmlns="http://www.w3.org/2000/svg"></svg>'
    it('portal', async () => {
      const r = await run(AI, portalDist({ '/logo-mark.svg': svg }), '/logo-mark.svg')
      expect([r.response.status, r.body]).toEqual([200, svg])
      expect(r.response.headers.get('Content-Type')).toContain('image/svg+xml')
    })
    it('admin: the origin answers under the console path', async () => {
      const r = await run(AI, portalDist({ '/logo-mark.svg': svg }), '/ops/console/logo-mark.svg', { env: ADMIN })
      expect(r.origin).toHaveLength(1)
    })
  })

  it('TestServeIndexFromEmbeddedFSDoesNotRedirectToCurrentDirectory: /app is not redirected', async () => {
    const r = await run(AI, portalDist(), '/app')
    expect(r.response.headers.get('Location')).toBeNull()
    expect(r.origin).toHaveLength(1)
  })

  it('TestRegisterStaticServesWellKnownAndManifestFiles', async () => {
    for (const [path, body, type] of [
      ['/.well-known/security.txt', 'Contact: https://kition.ai/contact', 'text/plain; charset=utf-8'],
      ['/site.webmanifest', '{"name":"Kition"}', 'application/manifest+json'],
    ]) {
      const r = await run(AI, portalDist(), path)
      expect([r.response.status, r.body], path).toEqual([200, body])
      expect(r.response.headers.get('Content-Type'), path).toBe(type)
    }
  })

  it('TestRegisterStaticServesAppThroughSPAOnFormerSiteDomain', async () => {
    for (const path of ['/app', '/app/usage']) {
      const r = await run(AI, portalDist(), path)
      expect(r.body, path).toBe(`origin: ${path}`)
    }
  })

  it('TestRegisterStaticReturnsReal404ForUnknownMarketingPath', async () => {
    const r = await run(AI, portalDist(), '/not-a-real-page')
    expect(r.response.status).toBe(404)
    expect(r.body).toBe('spa-fallback')
    expect(r.response.headers.get('X-Robots-Tag')).toBe('noindex, nofollow')
    expect(r.response.headers.get('Cache-Control')).toBe('no-cache')
  })
})

/** The three builds of the Go tests' threeSiteEngine: each file names its site. */
const site = (label: string) =>
  portalDist({
    '/index.html': `home-${label}`,
    [`/assets/app-${label}.js`]: `js-${label}`,
    '/.well-known/security.txt': `Canonical: security-${label}\n`,
  })
const BUILDS: Record<string, Record<string, string>> = { [AI]: site('main'), [ONE]: site('one'), [DEV]: site('dev') }
const get = (host: string, target: string, options = {}) => run(host, BUILDS[host], target, options)

describe('site_hosts_test.go', () => {
  it("TestPortalServesEachHostItsOwnSite: each host's Worker has its own build", async () => {
    for (const [host, want] of [[AI, 'home-main'], [ONE, 'home-one'], [DEV, 'home-dev']]) {
      const r = await get(host, '/')
      expect([r.response.status, r.body], host).toEqual([200, want])
    }
    // The Go server mapped a Host with a port or a trailing dot to its site; Cloudflare routes by
    // host, and a record names the host as the Go server did.
    expect(normalizeHost('developer.kition.ai:8080')).toBe('developer.kition.ai')
    expect(normalizeHost('one.kition.ai.')).toBe('one.kition.ai')
  })

  it('TestPortalServesEachHostItsOwnSecurityTxt', async () => {
    for (const [host, want] of [[AI, 'security-main'], [ONE, 'security-one'], [DEV, 'security-dev']]) {
      const r = await get(host, '/.well-known/security.txt')
      expect(r.response.status, host).toBe(200)
      expect(r.body, host).toContain(want)
      expect(r.response.headers.get('Content-Type'), host).toMatch(/^text\/plain/)
      const moved = await get(host, '/security.txt')
      expect([moved.response.status, moved.response.headers.get('Location')], host).toEqual([301, '/.well-known/security.txt'])
    }
  })

  it("TestPortalAssetsComeFromTheHostsBuild", async () => {
    const one = await get(ONE, '/assets/app-one.js')
    expect([one.response.status, one.body]).toEqual([200, 'js-one'])
    expect((await get(ONE, '/assets/app-main.js')).response.status).toBe(404)
    expect((await get(AI, '/assets/app-main.js')).response.status).toBe(200)
  })

  it('TestProductHostsSendTheConsoleToKitionAI', async () => {
    const r = await get(ONE, '/app/billing?plan=pro')
    expect([r.response.status, r.response.headers.get('Location')]).toEqual([302, 'https://kition.ai/app/billing?plan=pro'])
    expect(r.origin).toEqual([])
    // kition.ai: the console itself, from the origin.
    const main = await get(AI, '/app')
    expect([main.response.status, main.origin.length]).toEqual([200, 1])
  })

  it('TestSdkMovesToDevSite', async () => {
    const r = await get(AI, '/sdk')
    expect([r.response.status, r.response.headers.get('Location')]).toEqual([301, 'https://developer.kition.ai/'])
  })

  it('TestTemplatesMoveToSkillsOnTheMainSite', async () => {
    for (const [from, want] of [
      ['/templates', '/skills'],
      ['/templates/', '/skills/'],
      ['/templates/tables', '/skills/tables'],
      ['/templates/tables/task-tracker', '/skills/tables/task-tracker'],
      ['/templates/tables/task-tracker?ref=old', '/skills/tables/task-tracker?ref=old'],
    ]) {
      const r = await get(AI, from)
      expect([r.response.status, r.response.headers.get('Location')], from).toEqual([301, want])
    }
    for (const p of ['/templatesx', '/image-templates', '/skills/tables']) {
      const r = await get(AI, p)
      expect(r.response.status === 301 && (r.response.headers.get('Location') ?? '').startsWith('/skills'), p).toBe(false)
    }
    expect((await get(ONE, '/templates')).response.status).not.toBe(301)
  })

  it('TestKitPagesMoveToTheShowcase', async () => {
    for (const [from, want] of [
      ['/kits', 'https://kition.ai/showcase'],
      ['/kits/', 'https://kition.ai/showcase'],
      ['/kits/cad', 'https://kition.ai/showcase/cad/info'],
      ['/kits/photo/', 'https://kition.ai/showcase/photo/info'],
    ]) {
      const r = await get(AI, from)
      expect([r.response.status, r.response.headers.get('Location')], from).toEqual([301, want])
    }
    for (const p of ['/kitsx', '/kits/cad/more', '/kits/Cad', '/docs/kits/cad']) {
      const r = await get(AI, p)
      expect(r.response.status === 301 && (r.response.headers.get('Location') ?? '').includes('/showcase'), p).toBe(false)
    }
    expect((await get(DEV, '/kits/cad')).response.status).not.toBe(301)
  })

  it('TestRetiredPagesMoveToTheirSuccessors', async () => {
    for (const [from, want] of [
      ['/image-templates', 'https://kition.ai/showcase/photo/info'],
      ['/image-templates/category/posters-typography', 'https://kition.ai/showcase/photo/info'],
      ['/image-templates/gpt-image-2-case-261', 'https://kition.ai/showcase/photo/info'],
      ['/features/image-generation', 'https://kition.ai/showcase/photo/info'],
      ['/docs/images/edit-reference', 'https://kition.ai/showcase/photo/info'],
      ['/ai-design', 'https://kition.ai/showcase/design/info'],
      ['/zh-CN/ai-design', 'https://kition.ai/showcase/design/info'],
      ['/ai-office', 'https://kition.ai/'],
      ['/zh-CN/ai-office', 'https://kition.ai/'],
      ['/ai-workspace/', 'https://kition.ai/'],
      ['/ai-table', 'https://kition.ai/showcase/table/info'],
      ['/zh-CN/ai-table', 'https://kition.ai/showcase/table/info'],
      ['/ai-layout', 'https://kition.ai/showcase/layout/info'],
      ['/ai-docs', 'https://kition.ai/showcase/note/info'],
      ['/docs/design/export', 'https://kition.ai/showcase/design/info'],
      ['/docs/email/sync-inbox', '/docs/what-is-kition'],
      ['/de-DE/docs/email/sync-inbox', '/de-DE/docs/what-is-kition'],
      ['/docs/workflows/run-history', '/docs/what-is-kition'],
      ['/docs/create-first-vault', '/docs/open-workspace'],
      ['/docs/backup-and-sync', '/docs/back-up-a-workspace'],
      ['/docs/editor/command-palette', '/docs/kits/command-palette'],
      ['/docs/agent/hooks-intro', '/docs/agent/agent-permissions'],
      ['/docs/recipes/headless-mode', 'https://developer.kition.ai/docs/headless'],
      ['/docs/recipes/enterprise-team-vault', 'https://one.kition.ai/'],
      ['/features/workflows', '/features'],
      ['/skills/workflows', '/skills'],
      ['/skills/workflows/normalize-contact-details', '/skills'],
      ['/docs/agent/browser-tool/', '/docs/agent/web-research'],
      ['/use-cases/email-operations', '/use-cases'],
      ['/examples/email-inbox-sync-table-example', '/skills'],
    ]) {
      const r = await get(AI, from)
      expect([r.response.status, r.response.headers.get('Location')], from).toEqual([301, want])
    }
    for (const p of ['/image-templatesx', '/ai-design-tools', '/docs/designer', '/docs/open-workspace', '/docs/kits/sheet/export', '/features', '/use-cases', '/zh-CN']) {
      expect((await get(AI, p)).response.status, p).not.toBe(301)
    }
    expect((await get(ONE, '/ai-design')).response.status).not.toBe(301)
  })

  it('TestOneDrivePageMovesToDocs', async () => {
    for (const p of ['/product/drive', '/product/drive/']) {
      const r = await get(ONE, p)
      expect([r.response.status, r.response.headers.get('Location')], p).toEqual([301, '/product/docs'])
    }
    for (const host of [AI, DEV]) expect((await get(host, '/product/drive')).response.status, host).not.toBe(301)
    expect((await get(ONE, '/product/docs')).response.status).not.toBe(301)
  })

  it('TestProductHostsSendNewsletterUnsubscribeToKitionAI', async () => {
    const token = 'ab'.repeat(32)
    for (const host of [ONE, DEV]) {
      const r = await get(host, `/newsletter/unsubscribe?token=${token}`)
      expect([r.response.status, r.response.headers.get('Location')], host).toEqual([302, `https://kition.ai/newsletter/unsubscribe?token=${token}`])
    }
    // kition.ai serves the page itself (a page of its build).
    const files = { ...BUILDS[AI], '/newsletter/unsubscribe/index.html': 'unsubscribe page' }
    const main = await run(AI, files, `/newsletter/unsubscribe?token=${token}`)
    expect([main.response.status, main.body]).toEqual([200, 'unsubscribe page'])
  })
})

describe('static_cache_test.go (Cache-Control; compression is Cloudflare\'s)', () => {
  it('TestStaticDeliveryGzipsHashedAssets / SkipsGzipWithoutAcceptEncoding: a hashed asset is immutable', async () => {
    const r = await run(AI, portalDist({ '/assets/app-abc123.js': 'a'.repeat(2048) }), '/assets/app-abc123.js')
    expect(r.response.headers.get('Cache-Control')).toBe('public, max-age=31536000, immutable')
    expect(r.body).toHaveLength(2048)
  })

  it('TestStaticDeliveryHTMLShellIsNoCache', async () => {
    expect((await run(AI, portalDist(), '/pricing')).response.headers.get('Cache-Control')).toBe('no-cache')
  })

  it('TestStaticDeliveryRevalidatesCrawlerFiles', async () => {
    const files = portalDist({ '/robots.txt': 'x', '/sitemap.xml': 'x', '/llms.txt': 'x', '/llms-full.txt': 'x', '/docs/layout/export.md': 'x' })
    for (const path of ['/robots.txt', '/sitemap.xml', '/llms.txt', '/llms-full.txt', '/.well-known/security.txt', '/docs/layout/export.md']) {
      const r = await run(AI, files, `${path}?v=new`)
      expect(r.response.status, path).toBe(200)
      expect(r.response.headers.get('Cache-Control'), path).toBe('no-cache')
    }
  })

  it('TestStaticDeliveryPreservesContentNegotiationVary', async () => {
    expect((await run(AI, portalDist(), '/pricing')).response.headers.get('Vary')).toContain('Accept')
  })

  it('TestStaticDeliveryLeavesAPIUntouched: the origin\'s answer as it is', async () => {
    const r = await run(AI, portalDist(), '/api/admin/users', { headers: { 'Accept-Encoding': 'gzip' } })
    expect(r.response.headers.get('Cache-Control')).toBeNull()
    expect(r.response.headers.get('Content-Encoding')).toBeNull()
    expect(r.body).toBe('origin: /api/admin/users')
  })
})

/** developer.kition.ai's build with its files for AI readers (devAgentEngine). */
const devAgent = () =>
  portalDist({
    '/llms.txt': '# Kition SDK',
    '/llms-full.txt': '# Kition SDK: the full text',
    '/commands.jsonl': '{"kit":"note","id":"text.read"}\n',
    '/skill/SKILL.md': '---\nname: kition-kits\n---\n',
    '/docs/kits/note/commands/text.read/index.html': 'text.read page',
    '/docs/kits/note/commands/text.read.md': '# text.read',
    '/docs/kits/note/commands/text.read.data': 'turbo-stream',
  })
const mainWithLlms = () => portalDist({ '/llms.txt': '# Kition' })

describe('static_agent_files_test.go', () => {
  it('TestDevSiteServesAgentFilesWithTheirContentTypes', async () => {
    for (const [target, body, type] of [
      ['/llms.txt', '# Kition SDK', 'text/plain; charset=utf-8'],
      ['/llms-full.txt', '# Kition SDK: the full text', 'text/plain; charset=utf-8'],
      ['/commands.jsonl', '{"kit":"note","id":"text.read"}\n', 'application/jsonl; charset=utf-8'],
      ['/skill/SKILL.md', '---\nname: kition-kits\n---\n', 'text/markdown; charset=utf-8'],
    ]) {
      const r = await run(DEV, devAgent(), target)
      expect([r.response.status, r.body], target).toEqual([200, body])
      expect(r.response.headers.get('Content-Type'), target).toBe(type)
      expect(r.response.headers.get('Cache-Control'), target).toBe('no-cache')
    }
  })

  it('TestSkillFileIsNotTreatedAsAPageAlternate', async () => {
    const r = await run(DEV, devAgent(), '/skill/SKILL.md')
    expect(r.response.headers.get('Link')).toBeNull()
    expect(r.response.headers.get('X-Robots-Tag')).toBeNull()
  })

  it('TestLlmsFullRedirectsWhereTheSiteHasNone', async () => {
    const r = await run(AI, mainWithLlms(), '/llms-full.txt')
    expect([r.response.status, r.response.headers.get('Location')]).toEqual([301, '/llms.txt'])
  })

  it('TestDevCommandPageWithADotIsServedAndNegotiated', async () => {
    const page = '/docs/kits/note/commands/text.read'
    const html = await run(DEV, devAgent(), page)
    expect([html.response.status, html.body]).toEqual([200, 'text.read page'])
    expect(html.response.headers.get('Vary')).toContain('Accept')
    const md = await run(DEV, devAgent(), page, { headers: { Accept: 'text/markdown' } })
    expect([md.response.status, md.body]).toEqual([200, '# text.read'])
    expect(md.response.headers.get('Content-Type')).toBe('text/markdown; charset=utf-8')
    expect(md.response.headers.get('Content-Location')).toBe(`${page}.md`)
    const alt = await run(DEV, devAgent(), `${page}.md`)
    expect([alt.response.status, alt.response.headers.get('Link')]).toEqual([200, `<${page}>; rel="canonical"`])
    const data = await run(DEV, devAgent(), `${page}.data`)
    expect([data.response.status, data.body]).toEqual([200, 'turbo-stream'])
    expect((await run(DEV, devAgent(), '/docs/kits/note/commands/nope.read')).response.status).toBe(404)
  })
})

describe('portal_redirect_test.go', () => {
  it('TestHelpRedirectsToDocs', async () => {
    for (const [from, want] of [
      ['/help', '/docs'],
      ['/help/getting-started', '/docs'],
      ['/zh/help', '/docs'],
      ['/zh/help/agent/x', '/docs'],
      ['/zh', '/'],
      ['/zh/', '/'],
      ['/zh/pricing', '/pricing'],
      ['/zh/docs', '/docs'],
      ['/zh/blog/some-post', '/blog/some-post'],
    ]) {
      const r = await run(AI, portalDist(), from)
      expect([r.response.status, r.response.headers.get('Location')], from).toEqual([301, want])
    }
  })

  it('TestPortalWellKnownRedirects', async () => {
    for (const [from, want] of [['/manifest.webmanifest', '/site.webmanifest'], ['/security.txt', '/.well-known/security.txt']]) {
      const r = await run(AI, portalDist(), from)
      expect([r.response.status, r.response.headers.get('Location')], from).toEqual([301, want])
    }
    // Owner 2026-12-04 (SEO standard): every build has a real /favicon.ico, so it is served, not
    // redirected to /favicon.png as the Go server did.
    const ico = await run(AI, portalDist({ '/favicon.ico': 'ico' }), '/favicon.ico')
    expect([ico.response.status, ico.response.headers.get('Location'), ico.body]).toEqual([200, null, 'ico'])
  })

  // Owner 2026-12-04: the Blog is restored. The Go server sent /blog to /docs#articles and
  // /blog/<slug> to /docs/articles/<slug>; now /blog and its posts are kition.ai's pages, the
  // articles' addresses under the docs go to the Blog (kition.ai's build lists them:
  // notFoundRedirects), and the other hosts send /blog to kition.ai's.
  it('TestLegacyBlogRedirectsIntoDocs', async () => {
    const blog = portalDist({ '/blog/index.html': 'blog', '/blog/what-is-kition/index.html': 'post', '/blog/what-is-kition.md': '# post' })
    for (const page of ['/blog', '/blog/what-is-kition']) {
      const r = await run(AI, blog, page)
      expect([r.response.status, r.response.headers.get('Location')], page).toEqual([200, null])
    }
    for (const [from, want] of [
      ['/docs/articles/local-rag-pdf', '/blog/pdf-retrieval-pipeline'],
      ['/docs/providers/china-models-setup', '/docs/providers/common-models-setup'],
    ]) {
      const r = await run(AI, blog, from)
      expect([r.response.status, r.response.headers.get('Location')], from).toEqual([301, want])
    }
    const rules = hostRules(AI, { '/docs/articles/what-is-kition': '/blog/what-is-kition', '/docs/articles/what-is-kition.md': '/blog/what-is-kition.md' })
    for (const [from, want] of [['/docs/articles/what-is-kition', '/blog/what-is-kition'], ['/docs/articles/what-is-kition/', '/blog/what-is-kition'], ['/docs/articles/what-is-kition.md', '/blog/what-is-kition.md']]) {
      const r = await run(AI, blog, from, { rules })
      expect([r.response.status, r.response.headers.get('Location')], from).toEqual([301, want])
    }
    for (const host of [ONE, DEV]) {
      for (const [from, want] of [['/blog', 'https://kition.ai/blog'], ['/blog/what-is-kition', 'https://kition.ai/blog/what-is-kition']]) {
        const r = await run(host, portalDist(), from)
        expect([r.response.status, r.response.headers.get('Location')], `${host}${from}`).toEqual([301, want])
      }
    }
  })
})

describe('security_probes_test.go', () => {
  it('TestSecurityProbeGuardReturnsUniform404BeforeAppFallback', async () => {
    for (const target of ['/.env', '/app/.aws/credentials', '/fetch?url=http%3A%2F%2F169.254.169.254%2Flatest']) {
      const r = await run(AI, portalDist(), target)
      expect(r.response.status, target).toBe(404)
      expect(r.response.headers.get('Cache-Control'), target).toBe('no-store')
      expect(r.response.headers.get('X-Robots-Tag'), target).toBe('noindex, nofollow')
      expect(r.origin, target).toEqual([])
    }
  })

  it('TestSecurityProbeGuardAllowsNormalAppRoutes', async () => {
    const r = await run(AI, portalDist(), '/app/billing')
    expect([r.response.status, r.origin.length]).toEqual([200, 1])
  })
})

describe('public_request_analytics_test.go', () => {
  it('TestShouldTrackPublicRequestOnlyKeepsPublicContentTraffic', () => {
    for (const [method, path, want] of [
      ['GET', '/docs/getting-started', true],
      ['HEAD', '/sitemap.xml', true],
      ['GET', '/robots.txt', true],
      ['GET', '/missing-page', true],
      ['POST', '/docs/getting-started', false],
      ['GET', '/api/pricing', false],
      ['GET', '/app', false],
      ['GET', '/ops/console', false],
      ['GET', '/ops/console/users', false],
      ['GET', '/ops/console/assets/index-abc123.js', false],
      ['GET', '/api/admin/session', false],
      ['GET', '/admin/users', true],
      ['GET', '/assets/app-123.js', false],
      ['GET', '/logo.svg', false],
      ['GET', '/app/.aws/credentials', true],
    ] as const) {
      expect(shouldRecord(method, path, '', ['/ops/console']), `${method} ${path}`).toBe(want)
    }
  })

  it('TestNormalizePublicRequestPathNeverStoresQueryAndCapsLength', () => {
    expect(recordedPath('//docs/page')).toBe('/docs/page')
    expect([...recordedPath(`/${'界'.repeat(600)}`)]).toHaveLength(512)
  })

  it('TestSiteHostsMapRequestHostToSite: the host as recorded', () => {
    expect(normalizeHost('One.KITION.ai.:443')).toBe('one.kition.ai')
    expect(normalizeHost('developer.kition.ai:8443')).toBe('developer.kition.ai')
    expect(normalizeHost('[::1]')).toBe('[::1]')
  })

  it('TestPublicRequestAnalyticsSkipTheAdminConsole: records the site\'s pages and none of the console', async () => {
    const env = { ...ADMIN, PAGEVIEW_PATH: '/edge-pageviews', PAGEVIEW_SECRET: 's3cret' }
    const paths: string[] = []
    for (const target of ['/ops/console', '/ops/console/users', '/ops/console/favicon.svg', '/api/admin/session', '/pricing']) {
      const r = await run(AI, portalDist(), target, { env, headers: { 'User-Agent': 'Mozilla/5.0' } })
      for (const q of r.after) paths.push(...((await q.json()) as { views: Array<{ path: string }> }).views.map((v) => v.path))
    }
    expect(paths).toEqual(['/pricing'])
  })
})

describe('sites_only_test.go (the parts that hold at the edge)', () => {
  it('TestSitesOnlyServesTheListedSites: each host its own pages, copies, assets and files', async () => {
    const own = (label: string) =>
      portalDist({
        '/index.html': `home-${label}`,
        '/index.md': `# home-${label}`,
        '/pricing/index.html': `pricing-${label}`,
        '/pricing.md': `# pricing-${label}`,
        '/__spa-fallback.html': `shell-${label}`,
        [`/assets/app-${label}.js`]: `js-${label}`,
        '/llms.txt': `llms-${label}`,
        '/llms-full.txt': `llms-full-${label}`,
        '/sitemap.xml': `<urlset>sitemap-${label}</urlset>`,
        '/robots.txt': `robots-${label}`,
        '/.well-known/security.txt': `Canonical: security-${label}`,
      })
    for (const [host, label] of [[ONE, 'one'], [DEV, 'dev'], [AI, 'main']]) {
      for (const [target, want] of [
        ['/', `home-${label}`],
        ['/pricing', `pricing-${label}`],
        ['/pricing.md', `# pricing-${label}`],
        [`/assets/app-${label}.js`, `js-${label}`],
        ['/llms.txt', `llms-${label}`],
        ['/sitemap.xml', `sitemap-${label}`],
        ['/robots.txt', `robots-${label}`],
        ['/.well-known/security.txt', `security-${label}`],
      ]) {
        const r = await run(host, own(label), target)
        expect(r.response.status, `${host}${target}`).toBe(200)
        expect(r.body, `${host}${target}`).toContain(want)
      }
      if (label !== 'main') {
        const other = await run(host, own(label), '/assets/app-main.js')
        expect(other.response.status).toBe(404)
      }
    }
    const app = await run(ONE, own('one'), '/app/billing')
    expect([app.response.status, app.response.headers.get('Location')]).toEqual([302, 'https://kition.ai/app/billing'])
  })

  it('TestSitesOnlyKeepsHealthzOnEveryHost: the origin answers /healthz', async () => {
    for (const host of [AI, ONE, DEV]) expect((await run(host, portalDist(), '/healthz')).origin, host).toHaveLength(1)
  })

  it('TestSitesOnlyRefusesTheAPIOutsideTheAllowlist: the API is the origin\'s; other methods on the build are a 404 with no body', async () => {
    for (const host of [ONE, DEV]) {
      for (const [method, target] of [
        ['GET', '/api'],
        ['GET', '/api/auth/me'],
        ['POST', '/api/auth/password/login'],
        ['GET', '/api/pricing'],
        ['POST', '/api/stripe/webhook'],
        ['POST', '/api/forms/abc/submissions'],
        ['GET', '/forms/abc'],
        ['PUT', '/api/public/contact'],
      ]) {
        expect((await run(host, portalDist(), target, { method })).origin, `${method} ${host}${target}`).toHaveLength(1)
      }
      for (const [method, target] of [['POST', '/pricing'], ['DELETE', '/']]) {
        const r = await run(host, portalDist(), target, { method })
        expect([r.response.status, r.body, r.origin.length], `${method} ${host}${target}`).toEqual([404, '', 0])
      }
    }
  })

  it('TestPortalWithoutServeOnlyServesEverySiteAndTheAPI', async () => {
    const files = portalDist({ '/llms.txt': 'main', '/sitemap.xml': 'main', '/robots.txt': 'main', '/pricing.md': 'main', '/assets/app-main.js': 'main' })
    for (const target of ['/llms.txt', '/sitemap.xml', '/robots.txt', '/pricing.md', '/assets/app-main.js']) {
      const r = await run(AI, files, target)
      expect([r.response.status, r.body], target).toEqual([200, 'main'])
    }
    expect((await run(DEV, portalDist(), '/api/no-such-route')).origin).toHaveLength(1)
  })
})
