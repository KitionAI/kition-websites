// The latest release's version on the pages that state it (latest.ts, `latestDesktop` in content/site/edge.yaml).
import { describe, expect, it, vi } from 'vitest'
import { edgeFile, portalDist, run } from './fixtures'
import { latestRelease, LATEST_RELEASE, releaseOf, stateLatest, statesLatest } from './latest'
import { rulesFor } from './rules'

const BUILT = { version: '0.2.9', date: '2026-12-21' }
const LATEST = { version: '0.2.2026122418', date: '2026-12-24' }
const AI = 'kition.ai'
const rules = rulesFor(edgeFile(), AI, { desktop: BUILT })

const files = portalDist({
  '/download/index.html': '<meta content="Download Kition Desktop 0.2.9, free"><script>{"softwareVersion":"0.2.9"}</script><p>Kition Desktop 0.2.9, published <time dateTime="2026-12-21">21 December 2026</time>. Kit 10.2.9 and 0.2.91 stay.</p><a href="https://github.com/KitionAI/kition/releases/tag/v0.2.9">',
  '/download.md': 'Kition Desktop 0.2.9, published 21 December 2026.',
  '/zh-CN/download/index.html': '<p>Kition Desktop 0.2.9，发布于 <time dateTime="2026-12-21">2026年12月21日</time></p>',
  '/de-DE/download/index.html': '<p>Kition Desktop 0.2.9, veröffentlicht am <time dateTime="2026-12-21">21. Dezember 2026</time></p>',
  '/de-DE/download.md': 'Kition Desktop 0.2.9, veröffentlicht am 21\\. Dezember 2026.',
  '/pricing/index.html': 'Kition Desktop 0.2.9',
  '/llms.txt': 'Kition Desktop 0.2.9, the latest release, is free. [release on GitHub](https://github.com/KitionAI/kition/releases/tag/v0.2.9). The installers:\nThis guide describes Kition Desktop 0.2.9 as of source abc.',
  '/version.json': '{\n  "desktop": "0.2.9",\n  "sdk": "0.2.9"\n}\n',
})

const get = (path: string, latest = async () => LATEST as typeof LATEST | null, options = {}) => run(AI, files, path, { rules, latest, ...options })

describe('a page that states the version', () => {
  it('states the latest release: its version, day and address, everywhere on the page', async () => {
    const { body } = await get('/download')
    expect(body).toBe('<meta content="Download Kition Desktop 0.2.2026122418, free"><script>{"softwareVersion":"0.2.2026122418"}</script><p>Kition Desktop 0.2.2026122418, published <time dateTime="2026-12-24">24 December 2026</time>. Kit 10.2.9 and 0.2.91 stay.</p><a href="https://github.com/KitionAI/kition/releases/tag/v0.2.2026122418">')
  })
  it('does so in every language, and in the Markdown copy, by address and by negotiation', async () => {
    expect((await get('/zh-CN/download')).body).toContain('Kition Desktop 0.2.2026122418，发布于 <time dateTime="2026-12-24">2026年12月24日</time>')
    expect((await get('/de-DE/download')).body).toContain('am <time dateTime="2026-12-24">24. Dezember 2026</time>')
    expect((await get('/de-DE/download.md')).body).toBe('Kition Desktop 0.2.2026122418, veröffentlicht am 24\\. Dezember 2026.')
    const copy = 'Kition Desktop 0.2.2026122418, published 24 December 2026.'
    expect((await get('/download.md')).body).toBe(copy)
    const negotiated = await get('/download', undefined, { headers: { Accept: 'text/markdown' } })
    expect([negotiated.body, negotiated.response.headers.get('Content-Location')]).toEqual([copy, '/download.md'])
  })
  it('leaves the version a guide was checked against, and another package of the same version', async () => {
    const { body } = await get('/llms.txt')
    expect(body).toBe('Kition Desktop 0.2.2026122418, the latest release, is free. [release on GitHub](https://github.com/KitionAI/kition/releases/tag/v0.2.2026122418). The installers:\nThis guide describes Kition Desktop 0.2.9 as of source abc.')
    expect(JSON.parse((await get('/version.json')).body)).toEqual({ desktop: '0.2.2026122418', sdk: '0.2.9' })
  })
  it('is served as it was built when GitHub does not answer', async () => {
    const { response, body } = await get('/download', async () => null)
    expect([response.status, body]).toEqual([200, files['/download/index.html']])
  })
  it('has no ETag, whose file does not change with the release, and is never a 304', async () => {
    const { response } = await get('/download', undefined, { headers: { 'If-None-Match': '"20"' } })
    expect([response.status, response.headers.get('ETag'), response.headers.get('Cache-Control')]).toEqual([200, null, 'no-cache'])
    expect((await get('/download', undefined, { method: 'HEAD' })).response.status).toBe(200)
  })
  it('reads the release for no other page, and changes none', async () => {
    const latest = vi.fn(async () => LATEST)
    const { response, body } = await get('/pricing', latest)
    expect([body, response.headers.get('ETag') !== null]).toEqual(['Kition Desktop 0.2.9', true])
    expect(latest).not.toHaveBeenCalled()
    expect(['/', '/zh-CN', '/changelog', '/docs/install-kition', '/downloads'].filter((p) => statesLatest(rules.latestDesktop, p))).toEqual([])
    expect(['/features', '/de-DE/features.md', '/download/'].filter((p) => statesLatest(rules.latestDesktop, p))).toHaveLength(3)
  })
  it('is unchanged when the build is at the latest release', () => {
    expect(stateLatest(files['/download/index.html'], '/download', LATEST, LATEST)).toBe(files['/download/index.html'])
  })
})

describe('the latest release', () => {
  const manifest = { version: LATEST.version, pub_date: '2026-12-24T13:53:01.478Z', platforms: {} }
  const reader = (now: number, kept: Map<string, Response>, answer: () => Response | Promise<Response> = () => Response.json(manifest)) => {
    const waits: Promise<unknown>[] = []
    const fetch = vi.fn(async (_url: string) => answer())
    const store = { match: async (key: string) => kept.get(key)?.clone(), put: async (key: string, response: Response) => void kept.set(key, response) }
    return { waits, fetch, read: () => latestRelease({ store, fetch, waitUntil: (p) => waits.push(p), now: () => now }) }
  }
  const MINUTE = 60_000

  it('is the manifest the updater reads, and nothing that is not one', () => {
    expect(releaseOf(manifest)).toEqual(LATEST)
    for (const bad of [null, 'x', {}, { version: '<b>', pub_date: manifest.pub_date }, { version: '0.3.0' }, { version: '0.3.0', pub_date: 'soon' }]) expect(releaseOf(bad)).toBeNull()
  })
  it('is read once in five minutes, then after answering, and at once when it is over an hour old', async () => {
    const kept = new Map<string, Response>()
    const first = reader(0, kept)
    expect(await first.read()).toEqual(LATEST)
    expect(first.fetch).toHaveBeenCalledWith(LATEST_RELEASE, expect.anything())
    const soon = reader(4 * MINUTE, kept)
    expect(await soon.read()).toEqual(LATEST)
    expect(soon.fetch).not.toHaveBeenCalled()

    const next = () => Response.json({ ...manifest, version: '0.2.2026123009' })
    const later = reader(20 * MINUTE, kept, next)
    expect(await later.read()).toEqual(LATEST)
    await Promise.all(later.waits)
    expect((await reader(21 * MINUTE, kept).read())?.version).toBe('0.2.2026123009')
    expect((await reader(200 * MINUTE, kept).read())?.version).toBe(LATEST.version)
  })
  it('is the one last read when GitHub does not answer, answers an error or answers something else, and null without one', async () => {
    const down = async () => { throw new Error('down') }
    for (const answer of [down, () => new Response('no', { status: 503 }), () => new Response('<html>')]) {
      expect(await reader(0, new Map(), answer).read()).toBeNull()
      const kept = new Map<string, Response>()
      await reader(0, kept).read()
      for (const minutes of [20, 200]) {
        const failing = reader(minutes * MINUTE, kept, answer)
        expect(await failing.read()).toEqual(LATEST)
        await Promise.all(failing.waits)
      }
    }
  })
})
