import { render, screen } from '@testing-library/react'
import { MemoryRouter } from '@kition-websites/ui/routed/router'
import { describe, expect, it } from 'vitest'
import { KitCard } from './KitCard'
import { findKit, KITS } from '@kition-websites/content/kits/kits'
import { releaseNote } from '@kition-websites/content/kits/next-release.mjs'

describe('KitCard', () => {
  it('links to the kit\'s Info tab on the showcase and paints the kit colour', () => {
    render(<MemoryRouter><KitCard kit={findKit('photo')!} index={8} /></MemoryRouter>)
    const link = screen.getByRole('link', { name: /photo kit/i })
    expect(link).toHaveAttribute('href', 'https://kition.ai/showcase/photo/info')
    expect(link.style.getPropertyValue('--c')).toBe('#4ccbf0')
    expect(screen.getByText('09')).toBeInTheDocument()
    // A kit in the app carries no maturity label (never "Beta" or "Preview"): the app and the kits give none.
    expect(screen.queryByText('Beta')).toBeNull()
    expect(link.querySelector('.kl-kc-badge')).toBeNull()
  })
  it('gives no kit of the app a maturity label: HTML, Photo and Scene included', () => {
    for (const kit of KITS.filter((k) => !releaseNote(k.id))) {
      const { unmount } = render(<MemoryRouter><KitCard kit={kit} index={0} /></MemoryRouter>)
      const link = screen.getByRole('link', { name: `${kit.id} kit` })
      expect(link.querySelector('.kl-kc-badge'), kit.id).toBeNull()
      expect(link.textContent, kit.id).not.toMatch(/Preview|Beta/)
      unmount()
    }
  })
  it('labels every kit the released app does not have under this name, and only those', () => {
    expect(KITS.filter((k) => k.status === 'soon').map((k) => k.id)).toEqual(KITS.filter((k) => releaseNote(k.id)).map((k) => k.id))
  })
  it('labels kits that are not released yet', () => {
    render(<MemoryRouter><KitCard kit={{ ...findKit('design')!, status: 'soon' }} index={11} /></MemoryRouter>)
    expect(screen.getByRole('link', { name: /design kit \(not released yet\)/i })).toBeInTheDocument()
    expect(screen.getByText('Soon')).toBeInTheDocument()
  })
  it('renders a plain <a> to the href when given one', () => {
    render(<MemoryRouter><KitCard kit={findKit('photo')!} index={8} href="https://kition.ai/showcase/photo" /></MemoryRouter>)
    const link = screen.getByRole('link', { name: /photo kit/i })
    expect(link).toHaveAttribute('href', 'https://kition.ai/showcase/photo')
    expect(link.tagName).toBe('A')
  })
})
