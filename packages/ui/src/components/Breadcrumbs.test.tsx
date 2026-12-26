import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Breadcrumbs } from './Breadcrumbs'

describe('Breadcrumbs', () => {
  it('shows the BreadcrumbList items: each but the last a link (root-relative on this site), the last the page', () => {
    const { container } = render(<Breadcrumbs origin="https://kition.ai" items={[{ name: 'Kition', url: 'https://kition.ai/' }, { name: 'Docs', url: 'https://kition.ai/docs' }, { name: 'Install', url: 'https://kition.ai/docs/install' }]} />)
    const nav = container.querySelector('nav[aria-label="Breadcrumb"]')!
    expect(nav.hasAttribute('data-md-skip')).toBe(true)
    expect([...nav.querySelectorAll('a')].map((a) => [a.textContent, a.getAttribute('href')])).toEqual([['Kition', '/'], ['Docs', '/docs']])
    expect(nav.querySelector('[aria-current="page"]')?.textContent).toBe('Install')
  })
  it('keeps another origin absolute', () => {
    const { container } = render(<Breadcrumbs origin="https://developer.kition.ai" items={[{ name: 'Kition', url: 'https://kition.ai/' }, { name: 'Docs', url: 'https://developer.kition.ai/docs' }]} />)
    expect(container.querySelector('a')?.getAttribute('href')).toBe('https://kition.ai/')
  })
})
