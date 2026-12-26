import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { DocSearchTrigger } from './DocSearch'
import { wireDocSearch } from '../../lib/doc-search'
import * as palette from '../../lib/doc-search-palette'

// The trigger is static markup; lib/doc-search.ts wires it and the keys, and opens the palette
// (lib/doc-search-palette.ts). `navigate` stands in for the browser going to a result.
let unwire = () => undefined as void
const navigate = vi.fn()
const setup = () => {
  render(<DocSearchTrigger />)
  unwire = wireDocSearch(document, { loadPalette: () => Promise.resolve(palette), navigate })
}

afterEach(() => {
  unwire()
  palette.closePalette()
  navigate.mockReset()
  cleanup()
})

describe('DocSearch', () => {
  it('opens on Ctrl+K, filters, and opens the active result on Enter', async () => {
    setup()
    expect(screen.queryByRole('dialog')).toBeNull()
    fireEvent.keyDown(window, { key: 'k', ctrlKey: true })
    const box = await screen.findByRole('combobox')
    expect(box).toHaveFocus()
    expect(screen.getAllByRole('option').length).toBeGreaterThan(0)
    fireEvent.input(box, { target: { value: 'connect your agent' } })
    const first = screen.getAllByRole('option')[0]
    expect(first).toHaveAttribute('aria-selected', 'true')
    expect(box).toHaveAttribute('aria-activedescendant', first.id)
    fireEvent.keyDown(box, { key: 'Enter' })
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(navigate).toHaveBeenCalledWith('/docs/agent#connect-your-agent')
  })

  it('opens from the trigger and on /, moves with the arrows, closes on Escape', async () => {
    setup()
    fireEvent.click(screen.getByRole('button', { name: 'Search the docs' }))
    const box = await screen.findByRole('combobox')
    fireEvent.keyDown(box, { key: 'ArrowDown' })
    expect(screen.getAllByRole('option')[1]).toHaveAttribute('aria-selected', 'true')
    fireEvent.keyDown(box, { key: 'Escape' })
    expect(screen.queryByRole('dialog')).toBeNull()
    fireEvent.keyDown(document.body, { key: '/' })
    expect(await screen.findByRole('dialog', { name: 'Search the Kition SDK docs' })).toBeInTheDocument()
  })

  it('says when nothing matches', async () => {
    setup()
    fireEvent.keyDown(window, { key: 'k', metaKey: true })
    fireEvent.input(await screen.findByRole('combobox'), { target: { value: 'zzqqxx' } })
    expect(screen.queryAllByRole('option')).toHaveLength(0)
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('Nothing matches'))
  })
})
