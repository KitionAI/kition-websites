import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { staticCandidates } from './check-landing.mjs'
import { BASE, KITION_AI_DIST, widthsFrom } from './check-showcase.mjs'

describe('check-showcase', () => {
  it("serves the showcase from kition.ai's build, where it is a section under /showcase", () => {
    expect(KITION_AI_DIST).toBe('sites/kition.ai/dist')
    expect(BASE).toBe('/showcase')
    expect(staticCandidates('/b/ai', '/showcase')).toEqual(['/b/ai/showcase', join('/b/ai/showcase', 'index.html')])
    expect(staticCandidates('/b/ai', '/showcase/doc?q=x')).toEqual(['/b/ai/showcase/doc', join('/b/ai/showcase/doc', 'index.html')])
    expect(staticCandidates('/b/ai', '/showcase/assets/og.0dbfcc9f29.jpg')[0]).toBe('/b/ai/showcase/assets/og.0dbfcc9f29.jpg')
    expect(staticCandidates('/b/ai', '/')).toEqual(['/b/ai/index.html'])
    expect(staticCandidates('/b/ai', '/showcase/../../etc/passwd')).toEqual([])
  })
  it('checks 360, 390 and 1440 px unless told other widths', () => {
    expect(widthsFrom([])).toEqual([360, 390, 1440])
    expect(widthsFrom(['--widths', '414,768'])).toEqual([414, 768])
    expect(() => widthsFrom(['--widths', 'wide'])).toThrow(/--widths/)
  })
})
