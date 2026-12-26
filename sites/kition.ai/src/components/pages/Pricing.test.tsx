import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from '@kition-websites/ui/routed/router'
import { describe, expect, it } from 'vitest'
import { LocaleProvider } from '@kition-websites/ui/routed/i18n'
import { ONE_CONNECTION_PRICE, ONE_FREE_CONNECTIONS, usd } from '@kition-websites/content/pages/one/one-compare'
import Pricing from './Pricing'
import { CREDIT_PACKS } from './price-values'
import { BUNDLES } from './pricing-bundles'

describe('marketing pricing page', () => {
  it('answers what each product costs in one table, each row linking to where it starts', () => {
    render(
      <LocaleProvider>
        <MemoryRouter>
          <Pricing />
        </MemoryRouter>
      </LocaleProvider>,
    )

    const table = screen.getByRole('table', { name: 'Every Kition product, who it is for and what it costs' })
    const rows = [...table.querySelectorAll('tbody tr')].map((tr) => {
      const link = tr.querySelector('a')!
      return [link.textContent, link.getAttribute('href'), tr.lastElementChild!.textContent]
    })
    expect(rows).toEqual([
      ['Kition Desktop', '/download', 'Free'],
      ['The kition command', '/agents', 'Free'],
      ['Kition Cloud credits', '/app/billing', `From $${BUNDLES[0].monthlyUsd} a month`],
      ['Kition One, in early access', 'https://one.kition.ai/pricing', `Free for up to ${ONE_FREE_CONNECTIONS} concurrent connections, then ${usd(ONE_CONNECTION_PRICE)} a year for each one more`],
      ['Kition SDK', 'https://developer.kition.ai/pricing', 'Free, no key'],
    ])
    // Every placeholder of the copy is filled, the FAQ's too.
    expect(document.body.textContent).not.toMatch(/\{\w+\}/)
  })

  it('exposes the selected billing interval without including promotional copy in the button name', () => {
    render(
      <LocaleProvider>
        <MemoryRouter>
          <Pricing />
        </MemoryRouter>
      </LocaleProvider>,
    )

    const monthly = screen.getByRole('button', { name: 'Monthly' })
    const annual = screen.getByRole('button', { name: 'Annual' })
    expect(screen.getByRole('group', { name: 'Billing interval' })).toBeInTheDocument()
    expect(monthly).toHaveAttribute('aria-pressed', 'true')
    expect(annual).toHaveAttribute('aria-pressed', 'false')

    fireEvent.click(annual)

    expect(monthly).toHaveAttribute('aria-pressed', 'false')
    expect(annual).toHaveAttribute('aria-pressed', 'true')
  })

  it('lets cold visitors review a plan before checkout starts', () => {
    render(
      <LocaleProvider>
        <MemoryRouter>
          <Pricing />
        </MemoryRouter>
      </LocaleProvider>,
    )

    expect(screen.getByRole('link', { name: 'Rent compute: 600 credits a month' })).toHaveAttribute(
      'href',
      '/app/billing?plan=plus&interval=monthly',
    )
    expect(screen.getByRole('link', { name: 'Rent compute: 1,600 credits a month' })).toHaveAttribute(
      'href',
      '/app/billing?plan=pro&interval=monthly',
    )
  })

  it('shows the desktop app as free, with no Pro plan and no trial credits', () => {
    render(
      <LocaleProvider>
        <MemoryRouter>
          <Pricing />
        </MemoryRouter>
      </LocaleProvider>,
    )

    expect(screen.getByRole('heading', { level: 2, name: 'Kition Desktop' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: 'Hosted AI' })).toBeInTheDocument()
    expect(document.body.textContent).not.toMatch(/Kition Pro|\bPro plan\b/)
    expect(document.body.textContent).not.toMatch(/trial credits|5,000/i)
    expect(screen.getByRole('heading', { level: 2, name: /Rent compute/ })).toBeInTheDocument()
  })

  it('leads with the monthly rental and offers the credit packs after it, dearer per credit', () => {
    render(
      <LocaleProvider>
        <MemoryRouter>
          <Pricing />
        </MemoryRouter>
      </LocaleProvider>,
    )

    expect(screen.getByText('From $9')).toBeInTheDocument()
    expect(screen.getByText('a month, for 600 credits')).toBeInTheDocument()
    // The Hosted AI card leads to the rentals further down this page.
    const choose = screen.getByRole('link', { name: 'Choose a rental' })
    const rent = document.querySelector(choose.getAttribute('href')!)!
    expect(rent).toContainElement(screen.getByRole('link', { name: 'Rent compute: 600 credits a month' }))
    const packs = screen.getByText('$5 = 300 · $10 = 600 · $20 = 1,200 credits')
    expect(rent.compareDocumentPosition(packs) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Buy a credit pack' })).toHaveAttribute('href', '/app/billing')
    for (const pack of CREDIT_PACKS) for (const bundle of BUNDLES) expect(pack.usd / pack.credits).toBeGreaterThan(bundle.monthlyUsd / bundle.credits)
    // Compute is what is rented; the software is free.
    expect(document.body.textContent).not.toMatch(/rent (the )?(software|app)|by usage/i)
  })

  it('is the personal page and links the other two', () => {
    render(
      <LocaleProvider>
        <MemoryRouter>
          <Pricing />
        </MemoryRouter>
      </LocaleProvider>,
    )

    expect(screen.queryByRole('heading', { name: 'Kition SDK' })).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Teams · Kition One' })).toHaveAttribute('href', 'https://one.kition.ai/pricing')
    expect(screen.getByRole('link', { name: 'Developers' })).toHaveAttribute('href', 'https://developer.kition.ai/pricing')
  })
})
