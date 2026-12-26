import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { markCode, markLatinNames } from './translate-marks.mjs'

describe('translate-marks', () => {
  it('keeps code as written and lets the rest of the page be translated', () => {
    const html = '<p>Run <code class="x">note_run</code>, then <kbd>Cmd+S</kbd>.</p><pre><code>{"a":1}</code></pre><samp>ok</samp><preview>t</preview>'
    expect(markCode(html)).toBe('<p>Run <code class="x" translate="no">note_run</code>, then <kbd translate="no">Cmd+S</kbd>.</p><pre translate="no"><code translate="no">{"a":1}</code></pre><samp translate="no">ok</samp><preview>t</preview>')
  })

  it('leaves a code element that says otherwise, and scripts and styles, as they are', () => {
    const html = '<code translate="yes">a</code><script type="application/json">{"x":"<code>b</code>"}</script><style>code{color:red}</style>'
    expect(markCode(html)).toBe(html)
  })

  it('no longer stops a whole page from being translated', () => {
    const shell = readFileSync(fileURLToPath(new URL('../../ui/src/layouts/SiteShell.astro', import.meta.url)), 'utf8')
    expect(shell).not.toMatch(/notranslate/)
    expect(shell).toContain('<html lang={lang}>')
  })

  it('marks Latin names as English in a page’s text, so Turkish capitals keep KITION, and leaves tags, titles and scripts', () => {
    const html = '<title>Kition One’ı</title><a href="/Kition" title="Kition">Kition One’ı Windows ve Linux için</a><script>"Kition"</script><astro-island x><b>Kition</b><astro-island><i>Linux</i></astro-island>Windows</astro-island>Linux'
    expect(markLatinNames(html)).toBe('<title>Kition One’ı</title><a href="/Kition" title="Kition"><span lang="en">Kition</span> One’ı <span lang="en">Windows</span> ve <span lang="en">Linux</span> için</a><script>"Kition"</script><astro-island x><b>Kition</b><astro-island><i>Linux</i></astro-island>Windows</astro-island><span lang="en">Linux</span>')
  })
})
