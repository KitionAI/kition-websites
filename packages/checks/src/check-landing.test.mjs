import { describe, expect, it } from 'vitest'
import { join } from 'node:path'
import { FRAME_SLOTS, PICTURE_BUDGET_MS, STAND_IN_EMBED, distFrom, kitWindowPictures, staticCandidates } from './check-landing.mjs'

describe('check-landing static server paths', () => {
  const root = join('/srv', 'client')

  it('tries the file, then the directory index', () => {
    expect(staticCandidates(root, '/kits/photo')).toEqual([join(root, 'kits/photo'), join(root, 'kits/photo/index.html')])
    expect(staticCandidates(root, '/')).toEqual([join(root, 'index.html')])
    expect(staticCandidates(root, '/assets/a.js?v=1')[0]).toBe(join(root, 'assets/a.js'))
  })

  it('refuses paths outside the root', () => {
    expect(staticCandidates(root, '/../secret')).toEqual([])
    expect(staticCandidates(root, '/%2e%2e/secret')).toEqual([])
  })

  it('serves kition.ai\'s build unless --dist names another', () => {
    expect(distFrom([], '/repo')).toBe(join('/repo', 'sites/kition.ai/dist'))
    expect(distFrom(['--reduced-motion', '--dist', '/tmp/old'], '/repo')).toBe('/tmp/old')
  })
})

describe('the kit windows of a built home page', () => {
  it('reads each window with its picture, or none', () => {
    const html = '<section id="live"><ul>'
      + '<li class="kwin"><h3 class="kwin-name">motion</h3><div class="kwin-stage"><a class="kwin-pic" href="/showcase/motion"><span><img src="/showcase/assets/poster.1.webp" width="640" height="360" alt="Motion sample"></span></a></div></li>'
      + '<li class="kwin"><h3 class="kwin-name">photo</h3><div class="kwin-stage"><span class="kwin-skel"></span></div></li>'
      + '</ul></section>'
    expect(kitWindowPictures(html)).toEqual([
      { kit: 'motion', picture: { src: '/showcase/assets/poster.1.webp', width: '640', height: '360', alt: 'Motion sample' } },
      { kit: 'photo', picture: null },
    ])
  })

  it('stands in for an embed with its root and the signal an embed sends', () => {
    expect(STAND_IN_EMBED).toContain('id="run"')
    expect(STAND_IN_EMBED).toContain('type:"kition:embed"')
    expect(STAND_IN_EMBED).toContain('location.origin')
    expect(FRAME_SLOTS).toBe(2)
    expect(PICTURE_BUDGET_MS).toBeGreaterThan(0)
  })
})
