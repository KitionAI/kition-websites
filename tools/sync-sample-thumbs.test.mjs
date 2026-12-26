import { existsSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { OUT, ROOT, liveKits, thumbSizes } from './sync-sample-thumbs.mjs'

const sizes = JSON.parse(readFileSync(join(ROOT, OUT), 'utf8'))
const showcase = process.env.KITION_SHOWCASE_DIR || resolve(ROOT, '..', 'kition-showcase')

describe('sample-thumbs.json', () => {
  it('has the thumbnail of every live kit default sample (the ones the pages render at build time)', () => {
    const source = readFileSync(join(ROOT, 'content/kits/kits-origin.ts'), 'utf8')
    const defaults = [...source.matchAll(/sample: \{ kit: '(\w+)', slug: '([\w-]+)'/g)].map((m) => `${m[1]}/${m[2]}`)
    expect(defaults.length).toBe(liveKits(source).length)
    for (const key of defaults) expect(sizes[key], key).toEqual({ width: expect.any(Number), height: expect.any(Number) })
  })
  // kition.ai's build needs the checkout too (docs/development.md), so `pnpm check` always has one.
  it('is what the tool reads from the kition-showcase checkout', () => {
    expect(existsSync(showcase), `no kition-showcase checkout at ${showcase}`).toBe(true)
    expect(thumbSizes(showcase)).toEqual(sizes)
  })
})
