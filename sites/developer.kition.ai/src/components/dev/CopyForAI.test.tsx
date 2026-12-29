import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from '@kition-websites/ui/routed/router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { CopyForAI, markdownPath, pagePrompt, RULES } from './CopyForAI'
import { wireCopyForAI } from '../../lib/copy-for-ai'

describe('Copy for AI', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('finds each page’s Markdown twin', () => {
    expect(markdownPath('/')).toBe('/index.md')
    expect(markdownPath('/docs')).toBe('/docs.md')
    expect(markdownPath('/docs/embed')).toBe('/docs/embed.md')
    expect(markdownPath('/agents/')).toBe('/agents.md')
    expect(markdownPath('/docs/agent#drafts')).toBe('/docs/agent.md')
  })

  it('builds a prompt naming the page, its Markdown, llms-full.txt and the rule of thumb', () => {
    const p = pagePrompt({ title: 'Embed', path: '/docs/embed', topic: 'embed' })
    expect(p).toContain('"Embed"')
    expect(p).toContain('https://developer.kition.ai/docs/embed.md')
    expect(p).toContain('https://developer.kition.ai/llms-full.txt')
    expect(p).toContain(`Rule of thumb: ${RULES.embed}`)
    expect(p).toMatch(/^Use only the APIs.* (?:\d+ of the 16 Kition kits are published, all but [A-Z][a-z]+(?: and [A-Z][a-z]+)?|All 16 Kition kits are published)\.$/m)
    expect(p).not.toContain('still previews')
    // An unknown topic falls back to the overview's rule.
    expect(pagePrompt({ title: 'X', path: '/x', topic: 'nope' })).toContain(RULES.overview)
  })

  it('has a rule for every docs page and way-in page', () => {
    for (const t of ['overview', 'quick-start', 'embed', 'script', 'headless', 'agent', 'agents', 'collab', 'distribution', 'url', 'kiv']) expect(RULES[t]).toBeTruthy()
  })

  it('works without JavaScript: plain links to the Markdown and llms.txt', () => {
    render(<MemoryRouter initialEntries={['/docs/embed']}><CopyForAI title="Embed" topic="embed" /></MemoryRouter>)
    expect(screen.getByRole('link', { name: /Copy page as Markdown/ })).toHaveAttribute('href', '/docs/embed.md')
    expect(screen.getByRole('link', { name: /Open Markdown/ })).toHaveAttribute('href', '/docs/embed.md')
    expect(screen.getByRole('link', { name: /Open llms.txt/ })).toHaveAttribute('href', '/llms.txt')
  })

  it('copies the prompt to the clipboard', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    vi.stubGlobal('navigator', { ...navigator, clipboard: { writeText } })
    // The menu is static markup; lib/copy-for-ai.ts makes its items copy.
    const { container } = render(<MemoryRouter><CopyForAI title="Agents" path="/agents" topic="agents" /></MemoryRouter>)
    wireCopyForAI(container)
    fireEvent.click(screen.getByRole('link', { name: /Copy a prompt/ }))
    await waitFor(() => expect(writeText).toHaveBeenCalledTimes(1))
    expect(writeText.mock.calls[0][0]).toContain('https://developer.kition.ai/agents.md')
    expect(await screen.findByText('Prompt copied')).toBeInTheDocument()
  })

  it('copies the page’s Markdown it fetches', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    vi.stubGlobal('navigator', { ...navigator, clipboard: { writeText } })
    vi.stubGlobal('ClipboardItem', undefined)
    const fetch = vi.fn().mockResolvedValue({ ok: true, text: () => Promise.resolve('# Embed') })
    vi.stubGlobal('fetch', fetch)
    const { container } = render(<MemoryRouter><CopyForAI title="Embed" path="/docs/embed" /></MemoryRouter>)
    wireCopyForAI(container)
    fireEvent.click(screen.getByRole('link', { name: /Copy page as Markdown/ }))
    await waitFor(() => expect(writeText).toHaveBeenCalledWith('# Embed'))
    expect(fetch).toHaveBeenCalledWith('/docs/embed.md')
  })
})
