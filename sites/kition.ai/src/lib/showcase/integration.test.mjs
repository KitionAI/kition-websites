import { describe, expect, it } from 'vitest'
import { embedPreloads } from './integration.mjs'

describe("an embed page's preload links", () => {
  // A build as the bundler writes it: the page's entry, a chunk it imports, the module preloader,
  // and the replay player it imports later.
  const files = {
    '/assets/entry.A1.js': 'import{t as e}from"./signal.B2.js";import{n}from"./preload-helper.C3.js";var w=()=>n(()=>import(`./stage.D4.js`).then(()=>window.KitionStage),[]);e()',
    '/assets/signal.B2.js': 'export{t}',
    '/assets/preload-helper.C3.js': 'export{n}',
    '/assets/stage.D4.js': '(function(){})();export{}',
  }
  const read = (url) => files[url] ?? null
  const page = '<html><head><link rel="stylesheet" href="/assets/a.css"></head><body><script type="module" src="/assets/entry.A1.js"></script></body></html>'

  it('lists the entry, every module it imports and the one it imports later, once each', () => {
    expect(embedPreloads(page, read)).toEqual(['/assets/entry.A1.js', '/assets/signal.B2.js', '/assets/preload-helper.C3.js', '/assets/stage.D4.js'])
  })

  it('leaves out what the build does not have, and a page without a module script has none', () => {
    expect(embedPreloads(page, (url) => (url.includes('stage') ? null : read(url)))).toEqual(['/assets/entry.A1.js', '/assets/signal.B2.js', '/assets/preload-helper.C3.js'])
    expect(embedPreloads('<html><body></body></html>', read)).toEqual([])
  })
})
