import { describe, expect, it, vi } from 'vitest'
import { EMBED_MESSAGE, readSignal, signalParent } from './embed-signal'

describe("an embed's signal to the page that frames it", () => {
  it('says its state on its root and to its parent, at its own origin only', () => {
    const post = vi.fn()
    const parent = { postMessage: post }
    const win = { document, parent, location: { origin: 'https://kition.ai' } } as unknown as Window
    signalParent('motion', 'playing', win)
    expect(document.documentElement.dataset.embed).toBe('playing')
    expect(post).toHaveBeenCalledWith({ type: EMBED_MESSAGE, kit: 'motion', state: 'playing' }, 'https://kition.ai')
  })

  it('posts nothing when it is not framed', () => {
    const win = { document, location: { origin: 'https://kition.ai' } } as unknown as Window & { parent: unknown }
    win.parent = win
    expect(() => signalParent('motion', 'still', win)).not.toThrow()
    expect(document.documentElement.dataset.embed).toBe('still')
  })

  it('is read only from the same origin and in its own shape', () => {
    const at = (data: unknown, origin = 'https://kition.ai') => readSignal(new MessageEvent('message', { data, origin }), 'https://kition.ai')
    expect(at({ type: EMBED_MESSAGE, kit: 'pdf', state: 'still' })).toEqual({ type: EMBED_MESSAGE, kit: 'pdf', state: 'still' })
    expect(at({ type: EMBED_MESSAGE, kit: 'pdf', state: 'playing' }, 'https://example.com')).toBeNull()
    expect(at({ type: EMBED_MESSAGE, kit: 'pdf', state: 'done' })).toBeNull()
    expect(at({ type: 'other', kit: 'pdf', state: 'still' })).toBeNull()
    expect(at('kition:embed')).toBeNull()
    expect(at(null)).toBeNull()
  })
})
