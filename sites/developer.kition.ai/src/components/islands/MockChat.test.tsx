import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

vi.mock('@kition-websites/ui/lib/analytics', () => ({ trackEvent: vi.fn() }))

import { claim } from '@kition-websites/content/claims/claims'
import type { AgentPortMessage, EmbedAgentPort } from './embed-loader'
import { MockChat } from './MockChat'

function port(): EmbedAgentPort {
  return {
    close: vi.fn(),
    handle: vi.fn(async (m: AgentPortMessage) => {
      const name = (m.params as { name: string }).name
      if (name === 'note_run') {
        const error = { code: 'read-only', message: 'the document is open read-only here: it cannot be edited' }
        return { jsonrpc: '2.0' as const, id: m.id, result: { content: [{ type: 'text', text: error.message }], structuredContent: { error }, isError: true } }
      }
      if (name === 'note_commands') return { jsonrpc: '2.0' as const, id: m.id, result: { content: [{ type: 'text', text: '1 commands match' }], structuredContent: { commands: [{ id: 'heading.setLevel', mutates: true }] } } }
      const details = { heading: 'Weekly Team Sync', words: 147, tasks: { done: 2, open: 3 }, tables: [], outline: [{ path: ['Weekly Team Sync'] }, { path: ['Weekly Team Sync', 'Agenda'] }] }
      return { jsonrpc: '2.0' as const, id: m.id, result: { content: [{ type: 'text', text: 'Opened `sync.md` in the page’s editor' }], structuredContent: { document: { details } } } }
    }),
  }
}

describe('MockChat', () => {
  it('says it is a mock AI in its head, above the conversation, and asks nothing before the file is open', () => {
    render(<MockChat kit="note" file="sync.md" port={null} />)
    const head = screen.getByRole('complementary').querySelector('.mc-head')!
    expect(within(head as HTMLElement).getByText('Mock AI')).toBeInTheDocument()
    expect(head).toHaveTextContent(claim('D57').text)
    expect(screen.getByRole('heading', { name: 'Ask about this file' })).toBeInTheDocument()
    // Preset questions only: no text box.
    expect(screen.queryByRole('textbox')).toBeNull()
    for (const b of screen.getAllByRole('button')) expect(b).toBeDisabled()
    expect(screen.getByText('Open the file on the left, then pick a question.')).toBeInTheDocument()
  })

  it('answers a preset from the agent port and shows the calls it made', async () => {
    const p = port()
    render(<MockChat kit="note" file="sync.md" port={p} />)
    fireEvent.click(screen.getByRole('button', { name: 'What is this file about?' }))
    expect(await screen.findByText(/“Weekly Team Sync”: a note of 147 words/)).toBeInTheDocument()
    expect(screen.getByText('1 agent port call')).toBeInTheDocument()
    expect(screen.getByText('note_inspect')).toBeInTheDocument()
    expect(p.handle).toHaveBeenCalledWith(expect.objectContaining({ method: 'tools/call', params: { name: 'note_inspect', arguments: { path: 'sync.md', preview: false } } }))
  })

  it('shows the read-only refusal when asked to change the file', async () => {
    render(<MockChat kit="note" file="sync.md" port={port()} />)
    fireEvent.click(screen.getByRole('button', { name: 'Change the title for me.' }))
    await waitFor(() => expect(document.querySelector('.mc-a[data-refused="yes"]')).not.toBeNull())
    expect(screen.getByText(/I can’t: the document is open read-only here/)).toBeInTheDocument()
    expect(screen.getByText('read-only')).toBeInTheDocument()
  })
})
