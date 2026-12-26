import { describe, expect, it } from 'vitest'
import { SITE, dropped, options, verdict } from './check-demos.mjs'
import { LIVE_KITS } from './check-fresh.mjs'

describe('check-demos.mjs', () => {
  it('opens every live kit on the live site unless told otherwise', () => {
    expect(options([])).toEqual({ site: SITE, kits: LIVE_KITS })
    expect(options(['note', '--site', 'http://localhost:4332/', 'doc'])).toEqual({ site: 'http://localhost:4332', kits: ['note', 'doc'] })
  })

  it('refuses a kit without a live demo and a site that is no address', () => {
    expect(() => options(['table'])).toThrow('no live demo of table')
    expect(() => options(['--site'])).toThrow('--site needs a base URL')
  })

  it('passes only an editor that opened without a failed request or an error', () => {
    const seen = { problems: [], drops: [], pending: 0 }
    expect(verdict({ ...seen, status: 'ready' })).toBe('ok')
    expect(verdict({ ...seen, status: 'ready', problems: ['404 https://kits.kition.ai/note-ui/assets/a.js'] })).toBe('FAIL')
    expect(verdict({ ...seen, status: 'error' })).toBe('FAIL')
    expect(verdict({ ...seen, status: null })).toBe('FAIL')
  })

  it('does not call a slow or lost connection a broken editor', () => {
    const seen = { problems: [], drops: [], pending: 0 }
    expect(verdict({ ...seen, status: 'loading', pending: 2 })).toBe('SLOW')
    expect(verdict({ ...seen, status: 'error', pending: 1 })).toBe('SLOW')
    expect(verdict({ ...seen, status: null, drops: ['page.goto: Timeout 30000ms exceeded.'] })).toBe('SLOW')
    expect(verdict({ ...seen, status: 'loading', pending: 1, problems: ['404 https://kits.kition.ai/doc-ui/engine/a.wasm'] })).toBe('FAIL')
  })

  it('tells a request lost on the way from one the servers or the browser refused', () => {
    for (const error of ['net::ERR_TIMED_OUT', 'net::ERR_CONNECTION_RESET', 'net::ERR_HTTP2_PROTOCOL_ERROR', 'page.goto: Timeout 30000ms exceeded.']) expect(dropped(error), error).toBe(true)
    for (const error of ['net::ERR_FAILED', 'net::ERR_BLOCKED_BY_RESPONSE', 'csp', 'TypeError: x is not a function']) expect(dropped(error), error).toBe(false)
  })
})
