import { render, screen } from '@testing-library/react'
import type { ReactNode } from 'react'
import { MemoryRouter } from '@kition-websites/ui/routed/router'
import { describe, expect, it } from 'vitest'
import { LocaleProvider } from '@kition-websites/ui/routed/i18n'
import Login from './Login'

function renderPage(page: ReactNode) {
  return render(
    <LocaleProvider>
      <MemoryRouter>{page}</MemoryRouter>
    </LocaleProvider>,
  )
}

describe('marketing account pages', () => {
  it('links the login page to the available app sign-in flow', () => {
    renderPage(<Login />)

    expect(screen.getByRole('link', { name: 'Sign in to workspace' })).toHaveAttribute('href', '/app/login')
    expect(screen.queryByText(/coming soon/i)).not.toBeInTheDocument()
  })
})
