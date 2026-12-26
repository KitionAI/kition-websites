import { fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { Code } from '../components/dev/DevSite'
import { CodeBlock } from '../components/dev/DevDocs'
import { wireCodeCopy, wireCopyButtons } from './copy-buttons'

vi.mock('@kition-websites/ui/lib/analytics', () => ({ trackEvent: vi.fn() }))
import { trackEvent } from '@kition-websites/ui/lib/analytics'

describe('copy buttons', () => {
  let writeText: ReturnType<typeof vi.fn>
  beforeEach(() => {
    writeText = vi.fn().mockResolvedValue(undefined)
    vi.stubGlobal('navigator', { ...navigator, clipboard: { writeText } })
  })
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.mocked(trackEvent).mockReset()
  })

  it('copies a docs code block without its last newline, says so and tracks it', async () => {
    const { container } = render(<CodeBlock><code className="language-sh">npm i @kition/sdk{'\n'}</code></CodeBlock>)
    wireCopyButtons(container)
    fireEvent.click(screen.getByRole('button', { name: 'Copy to clipboard' }))
    expect(await screen.findByText('Copied')).toBeInTheDocument()
    expect(writeText).toHaveBeenCalledWith('npm i @kition/sdk')
    expect(trackEvent).toHaveBeenCalledWith('cta_click', { surface: 'site', placement: 'dev-docs-code', content_id: 'docs-code' })
  })

  it('says "Select it" when the browser refuses, without tracking', async () => {
    writeText.mockRejectedValue(new Error('denied'))
    const { container } = render(<CodeBlock><code>x</code></CodeBlock>)
    wireCopyButtons(container)
    fireEvent.click(screen.getByRole('button', { name: 'Copy to clipboard' }))
    expect(await screen.findByText('Select it')).toBeInTheDocument()
    expect(trackEvent).not.toHaveBeenCalled()
  })

  it('copies a way-in page’s code block', async () => {
    const { container } = render(<Code file="embed.ts" code={'const a = 1\nconst b = 2'} copy />)
    wireCodeCopy(container)
    fireEvent.click(screen.getByRole('button', { name: 'Copy' }))
    expect(await screen.findByRole('button', { name: 'Copied' })).toBeInTheDocument()
    expect(writeText).toHaveBeenCalledWith('const a = 1\nconst b = 2')
  })
})
