import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('@kition-websites/ui/lib/analytics', () => ({ trackEvent: vi.fn() }))
const loadEmbed = vi.fn()
vi.mock('./embed-loader', () => ({ loadEmbed: (url: string) => loadEmbed(url) }))

import { EMBED_DEMO_ORIGIN } from '@kition-websites/content/pages/dev/embed-demo'
import { LiveLink } from './LiveLink'
import { LiveBoth } from './LiveBoth'

const TOKEN = 'ko1.eyJzdWIiOiJ2aXNpdG9yIn0.c2lnbmF0dXJl'
const answer = (doc: string) => Response.json({ url: `${EMBED_DEMO_ORIGIN}/v1/open?token=${encodeURIComponent(TOKEN)}`, doc, fresh: true, file: 'weekly-team-sync.md', expiresAt: 9, linkExpiresAt: 8 })

function post(data: unknown, origin = EMBED_DEMO_ORIGIN) {
  const frame = screen.getByTestId('livelink-frame') as HTMLIFrameElement
  act(() => {
    window.dispatchEvent(new MessageEvent('message', { data, origin, source: frame.contentWindow }))
  })
}

beforeEach(() => {
  sessionStorage.clear()
  loadEmbed.mockReset()
})
afterEach(() => vi.unstubAllGlobals())

describe('LiveLink (way 2 live)', () => {
  it('while the demo is off: the poster and where to run it yourself, no request (FLAGS.embedDemoLive false)', () => {
    const fetch = vi.fn()
    vi.stubGlobal('fetch', fetch)
    render(<LiveLink live={false} autostart />)
    expect(screen.queryByRole('button', { name: 'Try it live' })).toBeNull()
    expect(document.querySelector('[data-claim="D48"]')).toHaveTextContent('node examples/url-embed/serve.mjs')
    expect(document.querySelector('.lk')).toHaveAttribute('data-status', 'off')
    expect(fetch).not.toHaveBeenCalled()
  })

  it('asks the demo server for a signed link, frames it, and follows ready and saved', async () => {
    const fetch = vi.fn().mockImplementation(async () => answer('copy-1'))
    vi.stubGlobal('fetch', fetch)
    render(<LiveLink live />)
    expect(fetch).not.toHaveBeenCalled()
    fireEvent.click(screen.getByRole('button', { name: 'Try it live' }))
    const frame = await screen.findByTestId('livelink-frame')
    expect(fetch).toHaveBeenCalledWith(`${EMBED_DEMO_ORIGIN}/demo/link`, expect.objectContaining({ method: 'POST' }))
    expect(frame).toHaveAttribute('src', `${EMBED_DEMO_ORIGIN}/v1/open?token=${encodeURIComponent(TOKEN)}`)
    expect(frame).toHaveAttribute('allow', 'clipboard-read; clipboard-write; fullscreen')
    expect(screen.getByRole('status')).toHaveTextContent('Loading the Note editor')

    // Another origin's message is not the editor's.
    post({ kitionDocument: 1, event: 'ready' }, 'https://evil.example')
    expect(screen.getByRole('status')).toBeInTheDocument()
    post({ kitionDocument: 1, event: 'ready' })
    expect(screen.queryByRole('status')).toBeNull()
    expect(screen.getByText(/Edits save to your copy on the demo server/)).toBeInTheDocument()
    post({ kitionDocument: 1, event: 'saved', version: 'v2' })
    expect(screen.getByText('Saved on embed.kition.ai as v2.')).toBeInTheDocument()

    // Reopen asks for a new link to the same copy.
    fireEvent.click(screen.getByRole('button', { name: 'Reopen' }))
    await waitFor(() => expect(fetch).toHaveBeenCalledTimes(2))
    expect(fetch.mock.calls[1][1].body).toBe('{"doc":"copy-1"}')
  })

  it('says so inline and keeps the poster when the demo server cannot be reached, then tries again', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const fetch = vi.fn().mockRejectedValueOnce(new TypeError('Failed to fetch')).mockImplementation(async () => answer('copy-2'))
    vi.stubGlobal('fetch', fetch)
    render(<LiveLink live />)
    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Try it live' })))
    expect(await screen.findByRole('alert')).toHaveTextContent('The demo embed server isn’t reachable right now.')
    expect(document.querySelector('.lk-poster-thumb')).not.toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }))
    expect(await screen.findByTestId('livelink-frame')).toBeInTheDocument()
  })

  it('names a busy demo (503)', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(null, { status: 503 })))
    render(<LiveLink live autostart />)
    expect(await screen.findByRole('alert')).toHaveTextContent('busy')
  })
})

describe('LiveBoth (/embed "See both, live")', () => {
  it('with the demo off: way 1 can open, way 2 is the poster with the docs’ iframe and token code, nothing claims a running server', () => {
    render(<LiveBoth live={false} />)
    expect(screen.getByRole('heading', { level: 2, name: 'The same note, embedded both ways' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Open both' })).toBeNull()
    const [page, link] = screen.getAllByRole('article')
    expect(within(page).getByRole('button', { name: 'Try it live' })).toBeInTheDocument()
    expect(within(page).getByText(/KitionEmbed\.mount\(element/)).toBeInTheDocument()
    expect(within(link).queryByRole('button')).toBeNull()
    expect(link).toHaveTextContent('https://docs.example.com/v1/open?token=ko1.…')
    expect(link).toHaveTextContent("iss: 'acme.app'")
    expect(link).not.toHaveTextContent('embed.kition.ai')
    expect(link.querySelector('[data-claim="D47"]')).toBeNull()
    expect(link.querySelector('[data-claim="D48"]')).not.toBeNull()
  })

  it('with the demo live: "Open both" opens the in-page editor and the framed one, same note, equal heights', async () => {
    const editor = { ready: vi.fn().mockResolvedValue(undefined), save: vi.fn(), on: vi.fn(), destroy: vi.fn() }
    const mount = vi.fn().mockResolvedValue(editor)
    loadEmbed.mockResolvedValue({ KitionEmbed: { mount }, EmbedConflictError: Error })
    const fetch = vi.fn().mockImplementation(async (url: string) => (url.endsWith('/demo/link') ? answer('copy-3') : new Response('# note')))
    vi.stubGlobal('fetch', fetch)
    render(<LiveBoth live />)
    const [page, link] = screen.getAllByRole('article')
    expect(link).toHaveTextContent(`${EMBED_DEMO_ORIGIN}/v1/open?token=ko1.…`)
    expect(link).toHaveTextContent("iss: 'developer.kition.ai', aud: 'kition-embed-demo'")
    expect(link.querySelector('[data-claim="D47"]')).toHaveTextContent('nothing on disk')

    fireEvent.click(screen.getByRole('button', { name: 'Open both' }))
    await waitFor(() => expect(mount).toHaveBeenCalled())
    expect(mount.mock.calls[0][1].file).toEqual({ id: 'sample-note', name: 'weekly-team-sync.md' })
    expect(await within(link).findByTestId('livelink-frame')).toBeInTheDocument()
    // The iframe line shows the link in the frame, token elided.
    expect(link).toHaveTextContent(`the link in the frame now: a ${TOKEN.length}-character token, valid 2 minutes`)
    const stages = [page, link].map((side) => (side.querySelector('.lk-stage') as HTMLElement).style.getPropertyValue('--lk-h'))
    expect(stages).toEqual(['520px', '520px'])
    await waitFor(() => expect(screen.queryByRole('button', { name: 'Open both' })).toBeNull())
  })
})
