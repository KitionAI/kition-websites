import { fireEvent, render, screen, within } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const trackEvent = vi.fn()
vi.mock('../../lib/analytics', () => ({ trackEvent: (...a: unknown[]) => trackEvent(...a) }))

import { CodeTabs } from '../../islands/CodeTabs'
import { ComparisonTable } from './ComparisonTable'
import { wireCopyCommands } from '../../lib/copy-command'
import { CopyCommand } from './CopyCommand'
import { CtaPair } from './CtaPair'
import { Faq } from './Faq'
import { ProductFrame } from './ProductFrame'

beforeEach(() => {
  trackEvent.mockClear()
  Object.assign(navigator, { clipboard: { writeText: vi.fn().mockResolvedValue(undefined) } })
})

describe('ProductFrame', () => {
  it('renders a title bar and children', () => {
    render(<ProductFrame title="kition-sheet"><p>canvas</p></ProductFrame>)
    expect(screen.getByText('kition-sheet')).toBeInTheDocument()
    expect(screen.getByText('canvas')).toBeInTheDocument()
  })

  it('shows a url pill in browser tone', () => {
    render(<ProductFrame title="Playground" url="developer.kition.ai/playground" tone="browser"><p>canvas</p></ProductFrame>)
    expect(screen.getByText('developer.kition.ai/playground')).toBeInTheDocument()
    expect(screen.queryByText('Playground')).not.toBeInTheDocument()
  })
})

describe('CodeTabs', () => {
  const tabs = [
    { label: 'npm', lang: 'embed.ts', code: 'npm i @kition/embed' },
    { label: 'script', lang: 'script.ts', code: 'npm i @kition/script' },
  ]

  it('switches tabs by click and by arrow key', () => {
    render(<CodeTabs tabs={tabs} />)
    expect(screen.getByText('npm i @kition/embed')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('tab', { name: 'script' }))
    expect(screen.getByText('npm i @kition/script')).toBeInTheDocument()

    fireEvent.keyDown(screen.getByRole('tablist'), { key: 'ArrowLeft' })
    expect(screen.getByText('npm i @kition/embed')).toBeInTheDocument()
  })

  it('keeps the tablist scoped to the tab buttons, with the copy button beside it', () => {
    render(<CodeTabs tabs={tabs} />)
    const tablist = screen.getByRole('tablist')
    expect(within(tablist).getAllByRole('tab')).toHaveLength(2)
    expect(within(tablist).queryByRole('button', { name: 'Copy' })).toBeNull()
    expect(screen.getByRole('button', { name: 'Copy' })).toBeInTheDocument()
  })

  it('renders a tabpanel for every tab and hides the inactive ones', () => {
    render(<CodeTabs tabs={tabs} />)
    const panels = screen.getAllByRole('tabpanel', { hidden: true })
    expect(panels).toHaveLength(2)
    expect(panels[0]).not.toHaveAttribute('hidden')
    expect(panels[1]).toHaveAttribute('hidden')
  })

  it('copies the active tab code', async () => {
    render(<CodeTabs tabs={tabs} />)
    fireEvent.click(screen.getByRole('button', { name: 'Copy' }))
    expect(await screen.findByRole('button', { name: 'Copied' })).toBeInTheDocument()
    expect(navigator.clipboard.writeText).toHaveBeenCalledWith('npm i @kition/embed')
  })

  it('shows a failure message when the clipboard write rejects', async () => {
    Object.assign(navigator, { clipboard: { writeText: vi.fn().mockRejectedValue(new Error('denied')) } })
    render(<CodeTabs tabs={tabs} />)
    fireEvent.click(screen.getByRole('button', { name: 'Copy' }))
    expect(await screen.findByRole('button', { name: 'Copy failed — select the text' })).toBeInTheDocument()
  })
})

describe('CopyCommand', () => {
  it('copies the command and tracks a cta_click event', async () => {
    const { container } = render(<CopyCommand command="npm i @kition/embed" placement="dev-hero" />)
    wireCopyCommands(container)
    fireEvent.click(screen.getByRole('button', { name: 'Copy' }))
    expect(await screen.findByRole('button', { name: 'Copied' })).toBeInTheDocument()
    expect(navigator.clipboard.writeText).toHaveBeenCalledWith('npm i @kition/embed')
    expect(trackEvent).toHaveBeenCalledWith('cta_click', { surface: 'site', placement: 'dev-hero', content_id: 'copy-command' })
  })

  it('shows a failure message when the clipboard write rejects, without tracking', async () => {
    Object.assign(navigator, { clipboard: { writeText: vi.fn().mockRejectedValue(new Error('denied')) } })
    const { container } = render(<CopyCommand command="npm i @kition/embed" placement="dev-hero" />)
    wireCopyCommands(container)
    fireEvent.click(screen.getByRole('button', { name: 'Copy' }))
    expect(await screen.findByRole('button', { name: 'Copy failed — select the text' })).toBeInTheDocument()
    expect(trackEvent).not.toHaveBeenCalled()
  })
})

describe('ComparisonTable', () => {
  it('renders the caption, cells and dated source footnote', () => {
    render(
      <ComparisonTable
        caption="Kition One vs the alternatives"
        columns={['Kition One', 'Notion']}
        rows={[{ feature: 'Self-hosted', values: ['yes', 'no'] }]}
        asOf="2026-11-03"
        sources={[{ name: 'Notion pricing', href: 'https://www.notion.com/pricing' }]}
      />,
    )
    expect(screen.getByText('Kition One vs the alternatives')).toBeInTheDocument()
    expect(screen.getByText('Self-hosted')).toBeInTheDocument()
    expect(screen.getByText(/As of 2026-11-03, from public pages/)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Notion pricing' })).toHaveAttribute('href', 'https://www.notion.com/pricing')
  })

  it('renders a free-text cell value as itself, not a prototype property', () => {
    render(
      <ComparisonTable
        caption="Edge cases"
        columns={['Kition One']}
        rows={[{ feature: 'Rollout', values: ['constructor'] }]}
        asOf="2026-11-03"
        sources={[]}
      />,
    )
    expect(screen.getByText('constructor')).toBeInTheDocument()
  })
})

describe('CtaPair', () => {
  it('renders a same-site Link and a cross-site <a>', () => {
    render(
      <>
        <CtaPair
          primary={{ label: 'Deploy free', to: '/self-hosting' }}
          secondary={{ label: 'Book a demo', to: 'https://kition.ai/contact' }}
        />
      </>,
    )
    const primary = screen.getByRole('link', { name: 'Deploy free' })
    expect(primary).toHaveAttribute('href', '/self-hosting')
    const secondary = screen.getByRole('link', { name: 'Book a demo' })
    expect(secondary.tagName).toBe('A')
    expect(secondary).toHaveAttribute('href', 'https://kition.ai/contact')
  })
})

describe('Faq', () => {
  it('renders a details list and no JSON-LD (the page states its FAQPage in its head)', () => {
    const items = [{ q: 'Where does my data live?', a: 'On your own servers.' }]
    const { container } = render(<Faq items={items} />)
    expect(screen.getByText('Where does my data live?')).toBeInTheDocument()
    expect(screen.getByText('On your own servers.')).toBeInTheDocument()
    expect(container.querySelector('script[type="application/ld+json"]')).toBeNull()
  })
})
