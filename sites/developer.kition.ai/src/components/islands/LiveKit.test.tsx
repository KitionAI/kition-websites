import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('@kition-websites/ui/lib/analytics', () => ({ trackEvent: vi.fn() }))

const loadEmbed = vi.fn()
vi.mock('./embed-loader', () => ({ loadEmbed: (url: string) => loadEmbed(url) }))

import { KITS_ORIGIN } from '@kition-websites/content/kits/kits-origin'
import { LiveKit, MemoryFile, downloadName } from './LiveKit'

class ConflictError extends Error {}

function fakeEmbed() {
  const editor = { ready: vi.fn().mockResolvedValue(undefined), save: vi.fn().mockResolvedValue({ saved: false, version: null }), on: vi.fn(), agentPort: vi.fn(), destroy: vi.fn() }
  const mount = vi.fn().mockResolvedValue(editor)
  return { module: { KitionEmbed: { mount }, EmbedConflictError: ConflictError }, mount, editor }
}

beforeEach(() => {
  loadEmbed.mockReset()
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(new Uint8Array([1, 2, 3]))))
})

afterEach(() => vi.unstubAllGlobals())

describe('LiveKit', () => {
  it('renders the poster and the button without touching the network', () => {
    render(<LiveKit kit="sheet" />)
    expect(screen.getByRole('button', { name: 'Try it live' })).toBeInTheDocument()
    expect(screen.getByText(/Opens household-budget\.xlsx in the real Sheet editor/)).toBeInTheDocument()
    // The poster is the picture the kit rendered of the sample (an image, not a fetch).
    expect(document.querySelector('.lk-poster-thumb')).toHaveAttribute('src', `${KITS_ORIGIN}/samples/sheet/household-budget/thumb.png`)
    expect(loadEmbed).not.toHaveBeenCalled()
    expect(fetch).not.toHaveBeenCalled()
  })

  it('loads the embed from the kits origin and mounts the kit on click', async () => {
    const { module, mount, editor } = fakeEmbed()
    loadEmbed.mockResolvedValue(module)
    const { unmount } = render(<LiveKit kit="photo" />)

    fireEvent.click(screen.getByRole('button', { name: 'Try it live' }))
    expect(await screen.findByRole('status')).toHaveTextContent('Loading the Photo editor')
    await waitFor(() => expect(screen.getByRole('button', { name: 'Download' })).toBeInTheDocument())

    expect(loadEmbed).toHaveBeenCalledWith(`${KITS_ORIGIN}/embed/index.js`)
    expect(fetch).toHaveBeenCalledWith(`${KITS_ORIGIN}/samples/photo/autumn-sale-poster/autumn-sale-poster.psd`)
    const [element, options] = mount.mock.calls[0]
    expect(element).toBe(screen.getByTestId('livekit-host'))
    expect(options.kit).toEqual({ id: 'kit.photo', url: `${KITS_ORIGIN}/photo-ui/` })
    expect(options.file).toEqual({ id: 'sample-photo', name: 'autumn-sale-poster.psd' })
    const read = await options.storage.read('sample-photo')
    expect([...new Uint8Array(read.bytes)]).toEqual([1, 2, 3])

    unmount()
    expect(editor.destroy).toHaveBeenCalled()
  })

  it('opens another sample of the kit from its /samples/<kit>/<slug>/ folder, and Note from note-ui', async () => {
    const { module, mount } = fakeEmbed()
    loadEmbed.mockResolvedValue(module)
    render(<LiveKit kit="note" autostart sample={{ kit: 'note', slug: 'lakeside-camping-checklist', file: 'lakeside-camping-checklist.md', title: 'Lakeside Camping Checklist', bytes: 900 }} />)
    await waitFor(() => expect(mount).toHaveBeenCalled())
    expect(fetch).toHaveBeenCalledWith(`${KITS_ORIGIN}/samples/note/lakeside-camping-checklist/lakeside-camping-checklist.md`)
    const [, options] = mount.mock.calls[0]
    expect(options.kit).toEqual({ id: 'kit.note', url: `${KITS_ORIGIN}/note-ui/` })
    expect(options.file).toEqual({ id: 'sample-note', name: 'lakeside-camping-checklist.md' })
  })

  it('falls back to the poster with a playground link when the editor cannot load', async () => {
    loadEmbed.mockRejectedValue(new Error('offline'))
    vi.spyOn(console, 'error').mockImplementation(() => {})
    render(<LiveKit kit="doc" />)
    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Try it live' })))
    expect(await screen.findByRole('alert')).toHaveTextContent("Couldn't load the live editor")
    expect(screen.getByRole('link', { name: 'Open the playground' })).toHaveAttribute('href', '/playground')
    expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument()
  })
})

describe('LiveKit as a viewer (developer.kition.ai/viewer)', () => {
  it('mounts read-only with no toolbar, hands the editor out, and never offers a download of edits', async () => {
    const { module, mount, editor } = fakeEmbed()
    loadEmbed.mockResolvedValue(module)
    const onEditor = vi.fn()
    const { unmount } = render(<LiveKit kit="doc" mode="view" onEditor={onEditor} />)
    expect(screen.getByText(/Opens project-proposal\.docx read-only in the real Doc kit/)).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Try it live' }))
    expect(await screen.findByRole('status')).toHaveTextContent('Loading the Doc viewer')
    expect(await screen.findByText('Opened read-only: nothing you do here changes the file.')).toBeInTheDocument()
    expect(screen.queryByText('Edits stay in this tab.')).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Download' })).not.toBeInTheDocument()

    const [, options] = mount.mock.calls[0]
    expect(options.permissions).toEqual({ mode: 'view' })
    expect(options.ui).toEqual({ toolbar: 'none' })
    expect(onEditor).toHaveBeenLastCalledWith(editor)
    // The storage reads; a viewer writes nothing.
    const read = await options.storage.read('sample-doc')
    expect(await options.storage.stamp('sample-doc')).toBe(read.version)
    await expect(options.storage.write('sample-doc', new Uint8Array([4]), { expectedVersion: read.version })).rejects.toThrow('read-only')
    await expect(options.storage.create('copy.docx', new Uint8Array([4]))).rejects.toThrow('read-only')

    unmount()
    expect(editor.destroy).toHaveBeenCalled()
    expect(onEditor).toHaveBeenLastCalledWith(null)
  })

  it('an editor keeps its full mount: no view mode, no hidden toolbar', async () => {
    const { module, mount } = fakeEmbed()
    loadEmbed.mockResolvedValue(module)
    render(<LiveKit kit="note" autostart />)
    await waitFor(() => expect(mount).toHaveBeenCalled())
    const [, options] = mount.mock.calls[0]
    expect(options.permissions).toBeUndefined()
    expect(options.ui).toBeUndefined()
  })
})

describe('LiveKit with the visitor’s own file', () => {
  it('opens the given bytes on autostart and never fetches a sample', async () => {
    const { module, mount } = fakeEmbed()
    loadEmbed.mockResolvedValue(module)
    render(<LiveKit kit="sheet" autostart file={{ name: 'Mine.xlsx', bytes: new Uint8Array([9, 8]) }} />)
    await waitFor(() => expect(mount).toHaveBeenCalled())
    expect(fetch).not.toHaveBeenCalled()
    const [, options] = mount.mock.calls[0]
    expect(options.file).toEqual({ id: 'own-sheet', name: 'Mine.xlsx' })
    const read = await options.storage.read('own-sheet')
    expect([...new Uint8Array(read.bytes)]).toEqual([9, 8])
  })
})

describe('MemoryFile', () => {
  it('keeps the latest write and refuses a stale version', async () => {
    const file = new MemoryFile('f', 'a.xlsx', new Uint8Array([1]))
    const storage = file.storage({ EmbedConflictError: ConflictError }, () => {})
    const { version } = await storage.read('f')
    const next = await storage.write('f', new Uint8Array([2]), { expectedVersion: version })
    expect([...file.bytes]).toEqual([2])
    expect(await storage.stamp('f')).toBe(next.version)
    await expect(storage.write('f', new Uint8Array([3]), { expectedVersion: version })).rejects.toBeInstanceOf(ConflictError)
  })
})

describe('downloadName', () => {
  const zip = (entry: string) => new TextEncoder().encode(`PK\u0003\u0004....${entry}....`)
  it('keeps a real pptx and renames the native slide format the editor wrote', () => {
    expect(downloadName('slide', 'Q3-review.pptx', zip('ppt/presentation.xml'))).toBe('Q3-review.pptx')
    expect(downloadName('slide', 'Q3-review.pptx', zip('slide.json'))).toBe('Q3-review.kslide')
    expect(downloadName('sheet', 'Sales.xlsx', zip('xl/workbook.xml'))).toBe('Sales.xlsx')
  })
})
