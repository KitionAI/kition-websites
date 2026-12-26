import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { connectionsFor, oneYearly, oneYearlyForTeam } from '@kition-websites/content/pages/one/one-compare'
import { buyPath } from '@kition-websites/ui/lib/main-site'
import { ConnectionCalculator } from './ConnectionCalculator'

describe('Kition One prices by concurrent connection', () => {
  it('is free up to 10 connections, then $240 each per year', () => {
    expect(oneYearly(1)).toBe(0)
    expect(oneYearly(10)).toBe(0)
    expect(oneYearly(11)).toBe(240)
    expect(oneYearly(30)).toBe(4800)
  })

  it('converts a team to connections at a quarter editing at once, rounded up, for the comparison', () => {
    expect([20, 50, 200].map(connectionsFor)).toEqual([5, 13, 50])
    expect([20, 50, 200].map(oneYearlyForTeam)).toEqual([0, 720, 9600])
  })

  it('prices the connections typed in, and offers a licence for that number', () => {
    render(<ConnectionCalculator initial={10} buy={{ href: (n) => `/buy?connections=${n}`, label: (n) => `Buy for ${n}` }} />)
    expect(screen.getByTestId('connection-total')).toHaveTextContent('$0')
    expect(screen.queryByTestId('connection-buy')).toBeNull()
    fireEvent.change(screen.getByLabelText('Editor tabs open at the same time, at your busiest'), { target: { value: '30' } })
    expect(screen.getByTestId('connection-total')).toHaveTextContent('$4,800')
    expect(screen.getByText('30 connections − 10 free = 20 paid × $240 per year.')).toBeInTheDocument()
    expect(screen.getByTestId('connection-buy')).toHaveAttribute('href', '/buy?connections=30')
  })

  it('prices live readers and editors together and links to the licensed total', () => {
    render(<ConnectionCalculator initial={1} buy={{ href: (n) => `/buy?connections=${n}`, label: (n) => `Buy for ${n}` }} />)
    const readers = screen.getByLabelText('Live read-only tabs at your busiest')
    const change = (value: string) => fireEvent.change(readers, { target: { value } })
    change('10')
    expect(screen.getByTestId('connection-total')).toHaveTextContent('$0')
    change('11')
    expect(screen.getByTestId('connection-total')).toHaveTextContent('$240')
    change('100')
    expect(screen.getByTestId('connection-total')).toHaveTextContent('$2,160')
    expect(screen.getByTestId('connection-buy')).toHaveAttribute('href', '/buy?connections=19')
    fireEvent.change(screen.getByLabelText('Editor tabs open at the same time, at your busiest'), { target: { value: '20' } })
    expect(screen.getByTestId('connection-total')).toHaveTextContent('$2,400')
    expect(screen.getByTestId('connection-buy')).toHaveAttribute('href', '/buy?connections=20')
    change('99910')
    expect(screen.getByTestId('connection-buy')).toHaveAttribute('href', '/buy?connections=10000')
    for (const value of ['99911', '1.5', '-1', '']) {
      change(value)
      expect(screen.queryByTestId('connection-buy')).toBeNull()
    }
  })

  it('buys a licence in the Console for a number of connections', () => {
    expect(buyPath({ product: 'one', connections: 30 })).toBe('/app/licences/buy?product=one&connections=30')
  })
})
