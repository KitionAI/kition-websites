import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import {
  RESEARCH_STARTER_PDF,
  RESEARCH_STARTER_ZIP,
  ResearchStarterProof,
} from './ResearchStarterProof'

describe('ResearchStarterProof', () => {
  it('links the audited starter assets and exposes a measurable placement', () => {
    const { container } = render(<ResearchStarterProof />)

    const download = screen.getByRole('link', { name: /download the free starter/i })
    expect(download).toHaveAttribute('href', RESEARCH_STARTER_ZIP)
    expect(download).toHaveAttribute('download')
    expect(download).toHaveAttribute('data-analytics-placement', 'research-starter-section')

    expect(screen.getByRole('link', { name: /preview the pdf/i })).toHaveAttribute(
      'href',
      RESEARCH_STARTER_PDF,
    )

    // The recorded run's video and poster show an earlier Kition's review screens, which 0.1.3 does
    // not have: the section shows no picture of them, and links the guides of today's review.
    expect(container.querySelector('video, img')).toBeNull()
    expect(screen.getByRole('link', { name: /live edits and drafts/i })).toHaveAttribute('href', '/docs/agent/plan-mode')
  })
})
