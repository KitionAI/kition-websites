import { describe, expect, it, vi } from 'vitest'
import type { AgentPortMessage, EmbedAgentPort } from './embed-loader'
import { answer, cellPlace, cellValue, presets, rangeCells, runsText } from './mock-ai'

type Tools = Record<string, (args: Record<string, unknown>) => unknown>

function fakePort(tools: Tools) {
  const calls: { name: string; args: Record<string, unknown> }[] = []
  const port: EmbedAgentPort = {
    close: vi.fn(),
    handle: async (message: AgentPortMessage) => {
      const params = message.params as { name: string; arguments: Record<string, unknown> }
      calls.push({ name: params.name, args: params.arguments })
      if (params.name.endsWith('_run')) {
        const error = { code: 'read-only', message: 'the document is open read-only here: it cannot be edited' }
        return { jsonrpc: '2.0', id: message.id, result: { content: [{ type: 'text', text: `${error.message}\nerror: ${JSON.stringify(error)}` }], structuredContent: { error }, isError: true } }
      }
      const out = tools[params.name]?.(params.arguments)
      if (out === undefined) return { jsonrpc: '2.0', id: message.id, error: { code: -32602, message: `unknown tool \`${params.name}\`` } }
      return { jsonrpc: '2.0', id: message.id, result: { content: [{ type: 'text', text: `Read \`${String(params.arguments.path)}\`.\n${JSON.stringify(out)}` }], structuredContent: out, isError: false } }
    },
  }
  return { port, calls }
}

const inspect = (details: Record<string, unknown>) => () => ({ document: { details }, live: true })
const commands = (ids: [string, boolean][]) => () => ({ commands: ids.map(([id, mutates]) => ({ id, mutates })), total: ids.length })

const DOC: Tools = {
  doc_inspect: inspect({
    words: 478,
    pages: [{ index: 0 }, { index: 1 }, { index: 2 }, { index: 3 }],
    blocks: [
      { text: 'PROJECT PROPOSAL' },
      { text: 'Riverside Community Solar Garden' },
      { text: 'A 480 kW shared solar array on the roof of the old Mill Street bus depot.' },
      { text: '' },
      { text: 'Planning application submitted (January 2027).' },
      { text: 'Members would buy shares from £250.' },
      { text: 'Contents' },
    ],
  }),
  doc_commands: commands([['view.outline', false], ['para.style', true]]),
}

describe('the mock AI', () => {
  it('asks four presets, worded for the kit, the last one a change', () => {
    expect(presets('doc').map((p) => p.question)).toEqual(['What is this file about?', 'How many pages does it have?', 'Find the amounts and dates.', 'Change the title for me.'])
    expect(presets('sheet')[1].question).toBe('How many sheets does it have?')
    expect(presets('slide')[1].question).toBe('How many slides does it have?')
  })

  it('answers from what _inspect read, and lists the call', async () => {
    const { port, calls } = fakePort(DOC)
    const about = await answer(port, 'doc', 'proposal.docx', 'about')
    expect(calls[0]).toEqual({ name: 'doc_inspect', args: { path: 'proposal.docx', preview: false } })
    expect(about.text).toContain('“PROJECT PROPOSAL · Riverside Community Solar Garden”')
    expect(about.text).toContain('4 pages and 478 words')
    expect(about.calls).toEqual([{ tool: 'doc_inspect', args: { path: 'proposal.docx', preview: false }, summary: 'Read `proposal.docx`.' }])

    expect((await answer(port, 'doc', 'proposal.docx', 'count')).text).toBe('4 pages, 6 paragraphs with text and 478 words.')
    const find = await answer(port, 'doc', 'proposal.docx', 'find')
    expect(find.text).toContain('3 paragraphs name amounts or dates')
    expect(find.text).toContain('£250')
    expect(find.text).not.toContain('Contents')
  })

  it('tries a real change and shows the read-only refusal, without any write', async () => {
    const { port, calls } = fakePort(DOC)
    const change = await answer(port, 'doc', 'proposal.docx', 'change')
    // It looks up a real command that changes the document, then runs it: the port refuses.
    expect(calls.map((c) => c.name)).toEqual(['doc_commands', 'doc_run'])
    expect(calls[1].args).toEqual({ path: 'proposal.docx', steps: [{ command: 'para.style' }], draft: false })
    expect(change.text).toMatch(/^I can’t: the document is open read-only here, so the agent port refused the change \(read-only: /)
    expect(change.text).toContain('there is no draft')
    expect(change.calls[1].error).toEqual({ code: 'read-only', message: 'the document is open read-only here: it cannot be edited' })
  })

  it('reads a note’s open tasks from its Markdown', async () => {
    const { port } = fakePort({
      note_inspect: inspect({ heading: 'Weekly Team Sync', words: 147, tasks: { done: 2, open: 3 }, tables: [{}], outline: [{ path: ['Weekly Team Sync'] }, { path: ['Weekly Team Sync', 'Agenda'] }, { path: ['Weekly Team Sync', 'Action items'] }] }),
      note_query: () => ({ objects: [{ id: 'note', fields: { body: '# Weekly Team Sync\n\n- [x] Noor: share the top five\n- [ ] Bastian: spike the cache\n- [ ] Keoni: draft the listing\n' } }] }),
    })
    expect((await answer(port, 'note', 'sync.md', 'about')).text).toBe('“Weekly Team Sync”: a note of 147 words with the sections “Agenda” and “Action items”. It has 5 tasks, 2 done.')
    expect((await answer(port, 'note', 'sync.md', 'find')).text).toBe('2 open items:\n• Bastian: spike the cache\n• Keoni: draft the listing')
  })

  it('finds a sheet’s largest typed amount with its row and column labels, from the cells of the used range', async () => {
    const cell = (at: string, fields: Record<string, unknown>) => ({ id: `cell:1!${at}`, type: 'Cell', fields: { text: [], input: null, ...fields } })
    const { port, calls } = fakePort({
      sheet_inspect: inspect({ tabs: [{ name: 'Sheet1' }], sheet: 'Sheet1', used: 'A1:C3', content: 'November Budget' }),
      sheet_query: () => ({
        objects: [
          cell('A1', { text: [{ insert: 'Category' }] }), cell('B1', { text: [{ insert: 'Planned' }] }), cell('C1', { text: [{ insert: 'Actual' }] }),
          cell('A2', { text: [{ insert: 'Rent' }] }), cell('B2', { input: '1450.0' }), cell('C2', { input: 1450 }),
          cell('A3', { text: [{ insert: 'Groceries' }] }), cell('B3', { input: '520.0' }), cell('C3', { input: '=B3*2' }),
        ],
      }),
    })
    const find = await answer(port, 'sheet', 'budget.xlsx', 'find')
    expect(calls[1].args.objects).toEqual(rangeCells('A1:C3'))
    expect(find.text).toContain('The largest amount typed in is 1,450: B2 (Rent, Planned) and C2 (Rent, Actual). Then 520 in B3 (Groceries, Planned).')
    expect((await answer(port, 'sheet', 'budget.xlsx', 'count')).text).toBe('1 sheet (“Sheet1”); the data on “Sheet1” fills A1:C3.')
  })

  it('reads a slide’s text by following its shapes to their paragraphs', async () => {
    const { port, calls } = fakePort({
      slide_inspect: inspect({ title: 'quarterly-review', slides: [{ index: 0 }], slideSize: { width: 960, height: 540 } }),
      slide_query: (args) =>
        args.follow === 'slides.0.shapes'
          ? { objects: [{ fields: { name: 'Title', body: 'b1' } }, { fields: { name: 'Picture', body: null } }, { fields: { name: 'Revenue', body: 'b2' } }] }
          : { objects: [{ fields: { text: [{ insert: args.follow === 'slides.0.shapes.0.body.paragraphs' ? 'Q3 Business Review' : 'Revenue up 12%' }] } }] },
    })
    const find = await answer(port, 'slide', 'deck.pptx', 'find')
    expect(calls.map((c) => c.args.follow).filter(Boolean)).toEqual(['slides.0.shapes', 'slides.0.shapes.0.body.paragraphs', 'slides.0.shapes.2.body.paragraphs'])
    expect(find.text).toBe('2 texts with numbers:\n• “Q3 Business Review”\n• “Revenue up 12%”')
    expect((await answer(port, 'slide', 'deck.pptx', 'count')).text).toBe('1 slide, 960 × 540 points each.')
  })

  it('names the text layers of an image', async () => {
    const { port } = fakePort({
      photo_inspect: inspect({ width: 1200, height: 800, layers: [{ name: 'Dates', kind: 'Type', text: { text: 'Nov 11 – Nov 30' } }, { name: 'Rule', kind: 'Shape' }] }),
    })
    expect((await answer(port, 'photo', 'poster.psd', 'count')).text).toBe('2 layers: 1 type and 1 shape.')
    expect((await answer(port, 'photo', 'poster.psd', 'find')).text).toBe('1 text layer:\n• “Nov 11 – Nov 30” (layer “Dates”)')
  })
})

describe('reading the object model', () => {
  it('names the cells of a used range and reads what each holds', () => {
    expect(rangeCells('A1:B2')).toEqual(['cell:1!A1', 'cell:1!B1', 'cell:1!A2', 'cell:1!B2'])
    expect(rangeCells('Z1:AB1')).toEqual(['cell:1!Z1', 'cell:1!AA1', 'cell:1!AB1'])
    expect(rangeCells('nonsense')).toEqual([])
    expect(cellValue({ id: 'cell:1!B5', fields: { text: [], input: '1450.0' } })).toEqual({ at: 'B5', col: 'B', row: 5, text: '1,450', number: 1450 })
    expect(cellValue({ id: 'cell:1!C6', fields: { text: [], input: '586.4' } })?.text).toBe('586.4')
    expect(cellValue({ id: 'cell:1!D5', fields: { text: [], input: '=B5-C5' } })).toBeNull()
    const label = cellValue({ id: 'cell:1!A5', fields: { text: [{ insert: 'Rent' }] } })!
    const head = cellValue({ id: 'cell:1!B4', fields: { text: [{ insert: 'Planned' }] } })!
    expect(cellPlace(cellValue({ id: 'cell:1!B5', fields: { input: 1 } })!, [label, head])).toBe('Rent, Planned')
    expect(runsText([{ insert: 'a' }, { insert: 'b' }])).toBe('ab')
  })
})
