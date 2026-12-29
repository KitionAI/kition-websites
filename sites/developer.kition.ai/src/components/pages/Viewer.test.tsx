import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter } from '@kition-websites/ui/routed/router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('@kition-websites/ui/lib/analytics', () => ({ trackEvent: vi.fn() }))
const loadEmbed = vi.fn()
vi.mock('../islands/embed-loader', () => ({ loadEmbed: (url: string) => loadEmbed(url) }))

import { LocaleProvider } from '@kition-websites/ui/routed/i18n'
import { claim } from '@kition-websites/content/claims/claims'
import { KITS } from '@kition-websites/content/kits/kits'
import { releasedId } from '@kition-websites/content/kits/next-release.mjs'
import { CHROME } from '@kition-websites/ui/lib/site-nav'
import { devPaths } from '../../lib/paths'
import Viewer from './Viewer'
import DevHome from './Home'
import Embed from './Embed'
import Playground from './Playground'
import Agents from './Agents'

const at = (ui: React.ReactNode) =>
  render(
    <LocaleProvider>
      <MemoryRouter>{ui}</MemoryRouter>
    </LocaleProvider>,
  )

function fakeEmbed() {
  const port = { handle: vi.fn(), close: vi.fn() }
  const editor = { ready: vi.fn().mockResolvedValue(undefined), save: vi.fn(), on: vi.fn(), agentPort: vi.fn().mockReturnValue(port), destroy: vi.fn() }
  const mount = vi.fn().mockResolvedValue(editor)
  return { module: { KitionEmbed: { mount }, EmbedConflictError: Error }, mount, editor, port }
}

beforeEach(() => {
  loadEmbed.mockReset()
  vi.stubGlobal('fetch', vi.fn().mockImplementation(async () => new Response(new Uint8Array([1]))))
})
afterEach(() => vi.unstubAllGlobals())

describe('developer.kition.ai/viewer', () => {
  it('is a prerendered page of its own, in the nav and found by search', () => {
    expect(devPaths()).toContain('/viewer')
    // In the Embed group (owner 2026-12-09: the nav groups its pages).
    expect(CHROME.dev.nav.find((i) => i.label === 'Embed')?.children).toContainEqual({ label: 'Viewer', href: '/viewer', text: 'Preview files read-only, with your assistant' })
  })

  it('says what it is for, shows the code, the comparison, permissions, what may be taken out, the files and the size', () => {
    at(<Viewer />)
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Preview any attachment, and ask your AI about it')
    expect(document.body).toHaveTextContent(/OA, CRM and other business systems mostly show attachments/)
    for (const h of ['Five files, one viewer', 'One call per attachment', 'Editor or viewer', 'Your permissions decide', 'What a viewer may take out', 'Ask about the file, never change it', 'What it opens', 'How much loads']) {
      expect(screen.getByRole('heading', { level: 2, name: h })).toBeInTheDocument()
    }
    for (const id of ['D53', 'D54', 'D55', 'D56', 'D58', 'D59']) expect(document.querySelector(`[data-claim="${id}"]`)?.textContent).toBe(claim(id).text)
    expect(document.body).toHaveTextContent('KitionViewer.mount(element')
    const compare = screen.getByRole('table', { name: 'Editor and Kition Viewer: the differences' })
    expect(within(compare).getByRole('rowheader', { name: 'Your assistant' })).toBeInTheDocument()
    const files = screen.getByRole('table', { name: 'The files Kition Viewer opens, by kit' })
    // The header, and a row for every kit a release has.
    expect(within(files).getAllByRole('row')).toHaveLength(1 + KITS.filter((k) => releasedId(k.id)).length)
    expect(within(files).getByText('.xltm .xls .xlt .et .ett .xlsb .ods .csv')).toBeInTheDocument()
    expect(document.body).toHaveTextContent('Not opened yet: .doc, .ppt, images (.png, .jpg), plain text (.txt)')
    expect(document.body).toHaveTextContent('PDF is not live on this site yet.')
  })

  it('opens the first file read-only in the demo, and the Mock AI gets the viewer’s port', async () => {
    const { module, mount, editor, port } = fakeEmbed()
    loadEmbed.mockResolvedValue(module)
    at(<Viewer />)
    const chat = screen.getByRole('complementary', { name: 'Ask about this file' })
    expect(within(chat).getByText('Mock AI')).toBeInTheDocument()
    expect(within(chat).getByText(claim('D57').text)).toBeInTheDocument()
    expect(within(screen.getByRole('radiogroup', { name: 'File' })).getAllByRole('radio').map((r) => r.textContent)).toEqual(['Proposal .docx', 'Budget .xlsx', 'Review deck .pptx', 'Meeting notes .md', 'Poster .psd'])

    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Try it live' })))
    await waitFor(() => expect(within(chat).getByRole('button', { name: 'What is this file about?' })).toBeEnabled())
    const [, options] = mount.mock.calls[0]
    expect(options.kit.id).toBe('kit.doc')
    expect(options.permissions).toEqual({ mode: 'view' })
    expect(options.ui).toEqual({ toolbar: 'none' })
    expect(editor.agentPort).toHaveBeenCalledWith({ label: 'Mock AI', draft: false })
    expect(screen.getByText('Opened read-only: nothing you do here changes the file.')).toBeInTheDocument()

    // Another file: the kit its extension picks; the old viewer's port is closed.
    await act(async () => fireEvent.click(screen.getByRole('radio', { name: /Budget/ })))
    await waitFor(() => expect(mount).toHaveBeenCalledTimes(2))
    expect(mount.mock.calls[1][1].kit.id).toBe('kit.sheet')
    expect(mount.mock.calls[1][1].permissions).toEqual({ mode: 'view' })
    expect(port.close).toHaveBeenCalled()
    expect(screen.queryByRole('checkbox')).toBeNull()
  })
})

describe('the viewer page and its guides', () => {
  it('links the viewer guide and the embed guide’s “Two modes”', () => {
    at(<Viewer />)
    expect(document.querySelector('a[href="/docs/viewer"]')).not.toBeNull()
    expect(document.querySelector('a[href="/docs/embed#two-modes"]')).toHaveTextContent('embed guide, “Two modes”')
  })
})

describe('the way to the viewer from the rest of the site', () => {
  it('the home page has it in one click', () => {
    at(<DevHome />)
    expect(document.querySelector('a[href="/viewer"][data-analytics-placement="dev-home-viewer"]')).toHaveTextContent('Only need to preview attachments?')
  })

  it('/embed says it at the top, and lists read-only in its comparison', () => {
    at(<Embed />)
    expect(screen.getByRole('link', { name: 'See the viewer' })).toHaveAttribute('href', '/viewer')
    expect(document.body).toHaveTextContent('Only need to preview? See the viewer')
    expect(screen.getByRole('rowheader', { name: 'Read-only preview' })).toBeInTheDocument()
  })

  it('the playground and the agents page point to it', () => {
    at(<Playground />)
    expect(screen.getByRole('link', { name: 'Kition Viewer' })).toHaveAttribute('href', '/viewer')
    at(<Agents />)
    expect(screen.getAllByRole('link', { name: 'viewer' })[0]).toHaveAttribute('href', '/viewer')
  })
})
