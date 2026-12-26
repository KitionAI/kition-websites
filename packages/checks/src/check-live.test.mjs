import { describe, expect, it } from 'vitest'
import { CHECKS, problemsOf, runCheck, runChecks } from './check-live.mjs'
import { STUB_SCRIPT, STUB_SHELL, stubAnswer } from './stub-origin.mjs'

const answer = (status, headers = {}, body = '') => new Response(status === 204 || status === 304 ? null : body, { status, headers })

describe('check-live', () => {
  it('has the go-live list for each host: a page, its copy, negotiation, a 301, a 404, the files, the origin', () => {
    expect(Object.keys(CHECKS)).toEqual(['kition.ai', 'one.kition.ai', 'developer.kition.ai'])
    for (const [host, checks] of Object.entries(CHECKS)) {
      const names = checks.map((c) => c.name).join('\n')
      for (const want of ['page ', 'Markdown copy ', 'Accept: text/markdown', '301 ', '404 ', '/robots.txt', '/sitemap.xml', '/llms.txt', '/api/auth/me']) expect(names, `${host}: ${want}`).toContain(want)
      for (const check of checks) {
        expect(check.expect.status, check.name).toBeTypeOf('number')
        expect(check.expect.header ?? check.expect.body, check.name).toBeDefined()
        expect(check.method ?? 'GET').toMatch(/^(GET|HEAD)$/)
      }
    }
    const ai = CHECKS['kition.ai'].map((c) => c.path)
    for (const path of ['/rss.xml', '/showcase/doc/academic-cv/showcase.yaml', '/app', '/login']) expect(ai).toContain(path)
    expect(CHECKS['developer.kition.ai'].map((c) => c.path)).toContain('/commands.jsonl')
  })

  it('reports the status, the header and the body it misses', () => {
    const check = { name: 'x', path: '/x', expect: { status: 200, header: ['vary', 'Accept'], body: '<h1' } }
    expect(problemsOf(check, 200, new Headers({ Vary: 'Accept-Encoding, Accept' }), '<h1>Hi</h1>')).toEqual([])
    expect(problemsOf(check, 404, new Headers(), 'nope')).toEqual(['status 404, want 200', 'vary: (none), want Accept', 'body has no "<h1"'])
    expect(problemsOf({ name: 'r', expect: { status: 200, header: ['content-type', /json/] } }, 200, new Headers({ 'Content-Type': 'application/json' }), '')).toEqual([])
  })

  it("follows /app to its first /assets/ script, as the browser loads the console's shell", async () => {
    const seen = []
    const fetchImpl = async (url) => {
      seen.push(url)
      const [status, headers, body] = stubAnswer('GET', new URL(url).pathname)
      return answer(status, headers, body)
    }
    const app = CHECKS['kition.ai'].find((c) => c.path === '/app')
    const results = await runCheck('http://127.0.0.1:4411', app, fetchImpl)
    expect(results.map((r) => [r.name, r.problems])).toEqual([[app.name, []], [app.then.name, []]])
    expect(seen).toEqual(['http://127.0.0.1:4411/app', `http://127.0.0.1:4411${STUB_SCRIPT}`])
    expect(STUB_SHELL).toContain(STUB_SCRIPT)
  })

  it('counts a failed request as a failed check and goes on', async () => {
    const { results, failed } = await runChecks('one.kition.ai', 'http://127.0.0.1:1', async () => {
      throw new Error('connection refused')
    })
    expect(failed).toBe(results.length)
    expect(results[0].problems).toEqual(['connection refused'])
  })

  it('answers as the origin does on the paths the Worker hands it', () => {
    expect(stubAnswer('GET', '/api/auth/me')[0]).toBe(401)
    expect(stubAnswer('GET', '/assets/gone.js')[0]).toBe(404)
    expect(stubAnswer('GET', '/blueprint.data')[0]).toBe(404)
    expect(stubAnswer('GET', '/__manifest')[0]).toBe(204)
    expect(stubAnswer('GET', '/app/login')[2]).toBe(STUB_SHELL)
  })
})
