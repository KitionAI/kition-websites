import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { plain, rich } from './rich'

describe('copy with inline markup', () => {
  it('renders the plain tags and the parts a component gives', () => {
    const { container } = render(<p>{rich('Ready when <em>you are.</em> See <a1>the showcase</a1> or <os/>.', { a1: (x) => <a href="/showcase">{x}</a>, os: <b>macOS</b> })}</p>)
    expect(container.innerHTML).toBe('<p>Ready when <em>you are.</em> See <a href="/showcase">the showcase</a> or <b>macOS</b>.</p>')
  })
  it('fails on an unknown or unclosed tag, and strips tags for an attribute', () => {
    expect(() => rich('<x>no</x>')).toThrow()
    expect(() => rich('<em>open')).toThrow()
    expect(plain('Ready when <em>you are.</em>')).toBe('Ready when you are.')
  })
})
