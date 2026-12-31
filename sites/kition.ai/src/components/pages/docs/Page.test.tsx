import { renderToStaticMarkup } from 'react-dom/server'
import { createRoutesStub } from '@kition-websites/ui/routed/router'
import { describe, expect, it } from 'vitest'
import { LocaleProvider } from '@kition-websites/ui/routed/i18n'
import { DOC_PAGES } from '@kition-websites/content/docs/guides'
import { inlineText } from '@kition-websites/ui/components/Inline'
import DocPageRoute from './Page'

const Stub = createRoutesStub([{ path: '/docs/*', Component: DocPageRoute }])
const render = (path: string) => renderToStaticMarkup(<LocaleProvider><Stub initialEntries={[path]} /></LocaleProvider>)

/** The page's text outside code and pre, where no Markdown syntax may show. */
function prose(html: string) {
  const doc = new DOMParser().parseFromString(html, 'text/html')
  doc.querySelectorAll('code, pre, script, style').forEach((n) => n.remove())
  return doc.body.textContent ?? ''
}
const leaks = (text: string) => [...text.matchAll(/\*\*[^*\s][^*]*\*\*|\]\((?:https?:|\/)[^)\s]*\)|`[^`\n]+`/g)].map((m) => m[0])

describe('docs pages render their inline Markdown', () => {
  it('renders bold, links and inline code in a getting-started paragraph', () => {
    const html = render('/docs/what-is-kition')
    // "called a **workspace**. A `.docx` file opens in Doc" and "(see [Back up a workspace](/docs/back-up-a-workspace))"
    expect(html).toMatch(/<p[^>]*>Your work stays[^<]*<strong[^>]*>workspace<\/strong>\. A <code[^>]*>\.docx<\/code>/)
    expect(html).toContain('<a class="text-primary underline underline-offset-4 hover:opacity-80" href="/docs/back-up-a-workspace" data-discover="true">Back up a workspace</a>')
    const install = render('/docs/install-kition')
    expect(install).toMatch(/<a [^>]*href="https:\/\/kition\.ai\/download"[^>]*>kition\.ai\/download<\/a>/)
    expect(prose(install)).not.toContain('[kition.ai/download](')
  })

  it('renders bold, links and inline code in steps', () => {
    const start = render('/docs/what-is-kition')
    expect(start).toMatch(/<li>Start it\. Kition opens a default workspace and adds a <strong[^>]*>Getting Started<\/strong> folder/)
    expect(start).toMatch(/<li>Install Kition Desktop \(see <a [^>]*href="\/docs\/install-kition"[^>]*>Install Kition Desktop<\/a>\)/)
    const install = render('/docs/install-kition')
    expect(install).toMatch(/<li>Start Kition\. [^<]*<code[^>]*>workspace<\/code>/)
    const provider = render('/docs/configure-provider')
    expect(provider).toMatch(/<li>Open Settings › <strong[^>]*>Models &amp; providers<\/strong> and select OpenAI or DeepSeek, or click <strong[^>]*>Add custom<\/strong> for another endpoint, such as Kimi \(see <a [^>]*href="\/docs\/providers\/common-models-setup"[^>]*>DeepSeek and Kimi<\/a>\)\./)
    expect(provider).toMatch(/<li>Paste the key into <strong[^>]*>API key<\/strong> and click <strong[^>]*>Save<\/strong> beside it\. Kition then asks the provider for its models/)
    expect(provider).toMatch(/<th scope="row"[^>]*>OpenAI<\/th><td[^>]*>An OpenAI API key<\/td><td[^>]*><code[^>]*>https:\/\/api\.openai\.com\/v1<\/code><\/td>/)
  })

  it.each(DOC_PAGES.filter((p) => p.status === 'published').map((p) => p.path))('/docs/%s shows no Markdown syntax as text', (path) => {
    expect(leaks(prose(render(`/docs/${path}`)))).toEqual([])
  })

  it('keeps the meta description plain text', () => {
    expect(inlineText('Write `$…$` and `` ```mermaid `` blocks, see **[Install](/docs/install-kition)**.')).toBe('Write $…$ and ```mermaid blocks, see Install.')
  })
})
