import { render, screen, within, fireEvent } from '@testing-library/react'
import { MemoryRouter } from '@kition-websites/ui/routed/router'
import { LocaleProvider } from '@kition-websites/ui/routed/i18n'
import { describe, expect, it, vi } from 'vitest'
import { REPLAYS } from '@kition-websites/content/pages/dev/dev-replay'
import { CLAIMS, TOTAL_COMMANDS, claim } from '@kition-websites/content/claims/claims'
import { FLAGS } from '@kition-websites/content/claims/flags'
import { QUICK_START, serverSource } from '@kition-websites/content/kits/agent-setup'
import { KIT_COMMANDS } from '@kition-websites/content/kits/kit-commands'
import { handOffPrompt } from '@kition-websites/content/pages/dev/dev-home'
import { samplesIndexUrl } from '@kition-websites/content/kits/kits-origin'
import Playground from '../pages/Playground'
import { AgentReplay, replayLines } from './AgentReplay'
import { countTarget } from '../../lib/count-up'

describe('agent replay', () => {
  it('ships Note first, then Sheet and Slide, each with its recorded frames', () => {
    expect(REPLAYS.map((r) => r.kit)).toEqual(['note', 'sheet', 'slide'])
    for (const r of REPLAYS) {
      expect(r.frames.length).toBeGreaterThan(0)
      for (const f of r.frames) expect(f.steps.length).toBeGreaterThan(0)
    }
  })

  it('shows only the recorded commands, wrapped in the KHP calls of examples/agent-mcp/live.mjs', () => {
    for (const r of REPLAYS) {
      const lines = replayLines(r)
      const recorded = r.frames.flatMap((f) => f.steps.map((s) => s.c))
      expect(lines.filter((l) => l.kind === 'cmd').map((l) => l.c)).toEqual(recorded)
      const tools = new Set(lines.filter((l) => l.kind === 'call').map((l) => l.text.split(' ')[0]))
      expect([...tools].sort()).toEqual([`${r.kit}_check`, `${r.kit}_draft_ready`, `${r.kit}_inspect`, `${r.kit}_run`].sort())
      expect(lines.filter((l) => l.text.startsWith(`${r.kit}_run`))).toHaveLength(r.frames.length)
      expect(lines.at(-1)?.kind).toBe('done')
    }
  })

  it('renders the finished session first (works without JavaScript), and scrubs by step', () => {
    const r = REPLAYS[0]
    render(<AgentReplay replay={r} />)
    expect(screen.getByText(/Draft ready — a person reviews/)).toBeInTheDocument()
    const last = r.frames.at(-1)!
    expect(screen.getByRole('img', { name: new RegExp(last.say) })).toHaveAttribute('width', String(last.w))
    const steps = screen.getByRole('group', { name: 'Replay steps' })
    expect(within(steps).getAllByRole('button')).toHaveLength(r.frames.length + 2)
    fireEvent.click(within(steps).getAllByRole('button')[1])
    expect(screen.getByText(`1 / ${r.frames.length} · ${r.frames[0].say}`)).toBeInTheDocument()
    expect(screen.queryByText(/Draft ready — a person reviews/)).not.toBeInTheDocument()
    expect(document.querySelector('[data-claim="D43"]')).toHaveTextContent(r.commit)
  })
})

describe('proof band and launch truth-up', () => {
  it('D37 is the computed sum of KIT_COMMANDS', () => {
    const sum = Object.values(KIT_COMMANDS).reduce((a, b) => a + b, 0)
    expect(TOTAL_COMMANDS).toBe(sum)
    expect(claim('D37').text.startsWith(sum.toLocaleString('en-US'))).toBe(true)
  })

  it('counts up from the leading number only', () => {
    expect(countTarget('5,626')).toEqual({ n: 5626, rest: '' })
    expect(countTarget('12/12')).toEqual({ n: 12, rest: '/12' })
    expect(countTarget('Free')).toBeNull()
  })

  it('the packages are on npm (D2, D5 now), the @kition/cli command line too', () => {
    expect(FLAGS.npmPublic).toBe(true)
    expect(serverSource().code).toContain('npm install -g @kition/cli')
    expect(claim('D2').status).toBe('now')
    expect(claim('D5').status).toBe('now')
    for (const id of ['D36', 'D37', 'D39', 'D40', 'D41', 'D42', 'D43']) expect(CLAIMS[id].status).toBe('now')
  })
})

describe('playground exits', () => {
  it('copies the code for the open file and hands it to an agent, with no note that the kit is not agent-ready', () => {
    const fetchSpy = vi.fn()
    vi.stubGlobal('fetch', fetchSpy)
    render(<LocaleProvider><MemoryRouter><Playground /></MemoryRouter></LocaleProvider>)
    expect(screen.getByRole('heading', { level: 2, name: 'Copy the code for this' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: 'Hand this file to an agent' })).toBeInTheDocument()
    expect([...document.querySelectorAll('.dv-handoff pre code')].map((c) => c.textContent)).toContain(handOffPrompt('sheet', 'household-budget.xlsx'))
    expect([...document.querySelectorAll('.dv-handoff pre code')].map((c) => c.textContent)).toContain(QUICK_START.code)
    // Every kit is published (D35): no kit is said to be a preview that an MCP server cannot open.
    expect(screen.queryByText(/package is a preview/)).toBeNull()
    expect(screen.getByRole('link', { name: /Connect your agent/ })).toHaveAttribute('href', '/agents')
    // Only the samples index: no sample, no editor until asked.
    expect(fetchSpy.mock.calls.map(([url]) => url)).toEqual([samplesIndexUrl()])
    vi.unstubAllGlobals()
  })
})
