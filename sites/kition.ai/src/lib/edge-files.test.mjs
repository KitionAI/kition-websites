import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import { moveEdgeFiles } from './edge-files.mjs'

let dir
afterEach(() => dir && fs.rmSync(dir, { recursive: true, force: true }))

describe("kition.ai's files for its Cloudflare Worker", () => {
  it('leave the build: dist/edge/*.json go to .edge/ beside dist, and dist/edge is gone', () => {
    dir = fs.mkdtempSync(path.join(os.tmpdir(), 'edge-files-'))
    const dist = path.join(dir, 'dist')
    fs.mkdirSync(path.join(dist, 'edge'), { recursive: true })
    fs.writeFileSync(path.join(dist, 'edge', 'not-found-redirects.json'), '{"/a":"/b"}\n')
    fs.writeFileSync(path.join(dist, 'index.html'), 'home')
    expect(moveEdgeFiles(dist)).toEqual(['not-found-redirects.json'])
    expect(fs.readFileSync(path.join(dir, '.edge', 'not-found-redirects.json'), 'utf8')).toBe('{"/a":"/b"}\n')
    expect(fs.existsSync(path.join(dist, 'edge'))).toBe(false)
    expect(fs.readdirSync(dist)).toEqual(['index.html'])
    expect(moveEdgeFiles(dist)).toEqual([])
  })
})
