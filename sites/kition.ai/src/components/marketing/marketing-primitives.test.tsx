import { render, screen } from '@testing-library/react'
import { MemoryRouter } from '@kition-websites/ui/routed/router'
import { describe, it, expect } from 'vitest'
import { SocialCard } from './SocialCard'

describe('SocialCard', () => {
  it('renders a link when href is available', () => {
    render(<MemoryRouter><SocialCard title="Discord" desc="chat" href="https://discord.gg/x" cta="Join" /></MemoryRouter>)
    expect(screen.getByRole('link', { name: /join/i })).toHaveAttribute('href', 'https://discord.gg/x')
  })
  it('renders a disabled state when href is missing', () => {
    render(<MemoryRouter><SocialCard title="Reddit" desc="Discuss workflows" href={null} cta="Coming soon" /></MemoryRouter>)
    expect(screen.queryByRole('link')).toBeNull()
    expect(screen.getByText('Coming soon')).toBeInTheDocument()
    expect(screen.getByText('Discuss workflows')).toBeInTheDocument()
  })
})
