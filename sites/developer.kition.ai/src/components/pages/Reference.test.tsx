import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { createRoutesStub } from '@kition-websites/ui/routed/router'
import { describe, expect, it } from 'vitest'
import { LocaleProvider } from '@kition-websites/ui/routed/i18n'
import { PUBLISHED_KITS } from '@kition-websites/content/kits/published-kits'
import { COMMAND_KITS, DEV_COMMANDS_SOURCE, PUBLISHED_COMMAND_KITS, UNPUBLISHED_COMMAND_KITS, commandHref, schemaRows, schemaType } from '@kition-websites/content/kits/dev-commands'
import { devCommandPaths, getCommand, kitCommands, kitEditorCommands } from '@kition-websites/content/kits/dev-commands-data'
import { DEV_DOCS_REFERENCE } from '@kition-websites/content/kits/dev-docs'
import { KITS } from '@kition-websites/content/kits/kits'
import { RELEASED_AS, UNRELEASED, releasedId } from '@kition-websites/content/kits/next-release.mjs'
import { devPaths } from '../../lib/paths'
import * as content from '@kition-websites/seo/dev-content.mjs'
import Reference from './Reference'
import ReferenceKit, { loader as kitLoader } from './ReferenceKit'
import ReferenceCommand, { loader as commandLoader } from './ReferenceCommand'
import { wireCommandFilter } from '../../lib/command-filter'

// The kit and command pages read their commands in route loaders (run when prerendering), as here.
const Stub = createRoutesStub([
  { path: '/docs/kits', Component: Reference },
  { path: '/docs/kits/:kit', Component: ReferenceKit, loader: ({ params }) => kitLoader({ params }) },
  { path: '/docs/kits/:kit/commands/:command', Component: ReferenceCommand, loader: ({ params }) => commandLoader({ params }) },
])

/** Renders a page and waits for its loader. */
const at = async (path: string) => {
  render(
    <LocaleProvider>
      <Stub initialEntries={[path]} />
    </LocaleProvider>,
  )
  await screen.findAllByRole('heading', { level: 1 }, { timeout: 15_000 })
}

describe('kit command reference data', () => {
  it('has the commands of every published kit, at its published version', () => {
    for (const k of PUBLISHED_COMMAND_KITS) expect(PUBLISHED_KITS).toContain(k.kit)
    for (const k of PUBLISHED_COMMAND_KITS) {
      expect(kitCommands(k.kit)).toHaveLength(k.commands)
      expect(k.commands).toBeGreaterThan(0)
      expect(k.catalogueCommands).toBeGreaterThanOrEqual(k.commands)
      // Packages are 0.2.x; the data names the published package it was read from.
      expect(k.version, k.kit).toMatch(/^0\.2\.\d+$/)
      expect(k.source.catalogue, k.kit).toContain(`@kition/${releasedId(k.kit)}-`)
      expect(k.source.catalogue, k.kit).toContain(`@${k.version}`)
    }
    expect(COMMAND_KITS.map((k) => k.kit).sort()).toEqual(KITS.map((k) => k.id).sort())
    expect(PUBLISHED_COMMAND_KITS.map((k) => k.kit).sort()).toEqual([...PUBLISHED_KITS].sort())
    expect(UNPUBLISHED_COMMAND_KITS.map((k) => k.kit)).toEqual(UNRELEASED)
    expect(DEV_COMMANDS_SOURCE).toMatch(/^@kition\/kits@\S+ and @kition\/cli@\S+/)
  })

  it('gives every command a title, a description, an object parameter schema and a call shape', () => {
    for (const k of PUBLISHED_COMMAND_KITS) {
      for (const c of kitCommands(k.kit)) {
        expect(c.title, c.id).toBeTruthy()
        expect(c.description, c.id).toBeTruthy()
        expect(c.params.type, c.id).toBe('object')
        expect(c.call.startsWith(`${k.prefix}_run {`), c.id).toBe(true)
        expect(c.url).toBe(commandHref(k.kit, c.id))
      }
    }
  })

  it('prerenders the index, each kit and each command', () => {
    const paths = devPaths()
    for (const p of devCommandPaths()) expect(paths).toContain(p)
    expect(paths).toContain('/docs/kits/note/commands/text.read')
  })

  // npm has each kit under its own name (@kition/mockup; @kition/design is the new Design): the earlier id is the index's.
  it('says under which id the kit index has a kit that is released with another, and names no package by it', async () => {
    for (const [kit, id] of Object.entries(RELEASED_AS)) {
      const page = PUBLISHED_COMMAND_KITS.find((k) => k.kit === kit)!
      await at(`/docs/kits/${kit}`)
      const header = document.querySelector('header')!.textContent
      expect(header).toContain(`The kit index that kition installs from has the ${page.name} kit as ${id}, and there its tools begin with ${id}_.`)
      expect(header).not.toContain(`@kition/${id}`)
      cleanup()
    }
  })

  it('exposes the reference to the docs sidebar', () => {
    expect(DEV_DOCS_REFERENCE[0]).toEqual({ label: 'Kit commands', href: '/docs/kits' })
    expect(DEV_DOCS_REFERENCE.map((l) => l.href)).toContain('/docs/kits/note')
  })

  it('describes schemas the same way in the pages and in the Markdown copies', () => {
    for (const k of PUBLISHED_COMMAND_KITS) {
      for (const c of kitCommands(k.kit)) {
        expect(content.schemaRows(c.params)).toEqual(schemaRows(c.params))
        if (c.result) expect(content.schemaRows(c.result)).toEqual(schemaRows(c.result))
        expect(content.schemaType(c.params)).toBe(schemaType(c.params))
      }
    }
  })
})

describe('kit command reference pages', () => {
  it('lists every kit in the reference, with no kit left out', async () => {
    await at('/docs/kits')
    expect(screen.queryByText(/not published/i)).toBeNull()
    expect(screen.queryByText(/These kits are published too/)).toBeNull()
    expect(screen.queryByRole('heading', { name: 'Not in this reference yet' })).toBeNull()
    expect(screen.getByRole('heading', { level: 1, name: 'Kit command reference' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Note kit \d+ commands/ })).toHaveAttribute('href', '/docs/kits/note')
    expect(screen.getByRole('link', { name: /Sheet kit \d+ commands/ })).toHaveAttribute('href', '/docs/kits/sheet')
    for (const k of PUBLISHED_COMMAND_KITS) {
      expect(screen.getByRole('link', { name: new RegExp(`^${k.name} kit ${k.commands} commands .*Version ${k.version.replace(/\./g, '\\.')}\\.$`) })).toHaveAttribute('href', `/docs/kits/${k.kit}`)
    }
    expect(screen.getByText(new RegExp(DEV_COMMANDS_SOURCE.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&')))).toBeInTheDocument()
  })

  it('lists every Note command and filters them in the page', async () => {
    await at('/docs/kits/note')
    const all = kitCommands('note')
    expect(screen.getByRole('heading', { level: 1, name: 'Note kit commands' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /text\.read/ })).toHaveAttribute('href', '/docs/kits/note/commands/text.read')
    expect(screen.getByText(`${all.length} commands`)).toBeInTheDocument()
    // The list is static markup; lib/command-filter.ts filters it.
    wireCommandFilter(document)
    fireEvent.change(screen.getByRole('searchbox', { name: 'Filter commands' }), { target: { value: 'outline' } })
    expect(screen.getByRole('link', { name: /outline\.read/ })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: /text\.read/ })).toBeNull()
  })

  it('shows a command: parameters, call shape and result', async () => {
    const command = getCommand('note', 'heading.setLevel')!
    await at('/docs/kits/note/commands/heading.setLevel')
    expect(screen.getByRole('heading', { level: 1, name: 'heading.setLevel' })).toBeInTheDocument()
    expect(screen.getByText(command.title!)).toBeInTheDocument()
    const params = screen.getByRole('table', { name: 'Parameters of heading.setLevel' })
    expect(within(params).getByText('level')).toBeInTheDocument()
    expect(screen.getByText(/"command": "heading.setLevel"/)).toBeInTheDocument()
    expect(screen.getByRole('table', { name: 'Result of heading.setLevel' })).toBeInTheDocument()
    const list = kitCommands('note')
    const i = list.findIndex((c) => c.id === 'heading.setLevel')
    const nav = screen.getByRole('navigation', { name: 'More commands' })
    expect(within(nav).getByRole('link', { name: new RegExp(list[i - 1].id.replace('.', '\\.')) })).toHaveAttribute('href', commandHref('note', list[i - 1].id))
    expect(within(nav).getByRole('link', { name: new RegExp(list[i + 1].id.replace('.', '\\.')) })).toHaveAttribute('href', commandHref('note', list[i + 1].id))
  })

  it('shows an editor command as one an agent is not offered, with what it uses instead', async () => {
    const command = kitEditorCommands('note').find((c) => c.instead)!
    await at(commandHref('note', command.id))
    expect(screen.getByRole('heading', { level: 1, name: command.id })).toBeInTheDocument()
    expect(screen.getByText('Note kit editor command')).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: 'Not offered to agents' })).toBeInTheDocument()
    expect(screen.queryByText(/"command":/)).toBeNull()
    expect(devCommandPaths()).toContain(commandHref('note', command.id))
    await at('/docs/kits/note')
    expect(screen.getByRole('link', { name: new RegExp(command.id.replace('.', '\\.')) })).toHaveAttribute('href', commandHref('note', command.id))
    expect(screen.getByText(`${kitEditorCommands('note').length} editor commands`)).toBeInTheDocument()
  })

  it('shows the Sheet kit, which joined the reference with the other published kits', async () => {
    await at('/docs/kits/sheet')
    expect(screen.getByRole('heading', { level: 1, name: 'Sheet kit commands' })).toBeInTheDocument()
    expect(screen.getByText(`${kitCommands('sheet').length} commands`)).toBeInTheDocument()
  })

  it('answers the not-found page for an unknown kit or command', async () => {
    await at('/docs/kits/unknown')
    expect(screen.queryByRole('heading', { level: 1, name: /kit commands/ })).toBeNull()
    cleanup()
    await at('/docs/kits/sheet/commands/no.such')
    expect(screen.queryByRole('heading', { level: 1, name: 'no.such' })).toBeNull()
  })
})
