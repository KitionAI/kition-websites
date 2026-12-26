import { describe, expect, it } from 'vitest'
import { ogBuildCard, statedOgBuildCards } from './og-build.mjs'
import { cardAssets, cardHtml } from './og-cards.mjs'
import { repoRoot } from './og-image.mjs'

describe('share cards a build makes', () => {
  it('states a card under /og/ and gives its address, its 1200×630 size and its alt text at once', () => {
    const card = { headline: 'A post', strip: ['#8b7cf0'] }
    expect(ogBuildCard({ path: '/og/blog/a-post.jpg', alt: 'A post: an article', card, origin: 'https://kition.ai' }))
      .toEqual({ url: 'https://kition.ai/og/blog/a-post.jpg', width: 1200, height: 630, alt: 'A post: an article' })
    expect(statedOgBuildCards().get('/og/blog/a-post.jpg')).toEqual({ card, picture: null })
    // The same page rendered twice states the same card; two pages may not share an address.
    expect(() => ogBuildCard({ path: '/og/blog/a-post.jpg', alt: 'x', card, origin: 'https://kition.ai' })).not.toThrow()
    expect(() => ogBuildCard({ path: '/og/blog/a-post.jpg', alt: 'x', card: { headline: 'Another' }, origin: 'https://kition.ai' })).toThrow(/stated twice/)
    expect(() => ogBuildCard({ path: '/media/a.png', alt: 'x', card, origin: 'https://kition.ai' })).toThrow(/under \/og\//)
  })
})

describe('the cards design', () => {
  it('writes the words escaped, the accent for **…**, the mark and the fonts of the repository', () => {
    const html = cardHtml({ headline: 'The open pro suite for **AI.**', sub: 'A <b> & c', facts: ['**5,700+ commands**'], strip: ['#fff'] }, cardAssets(repoRoot()))
    expect(html).toContain('The open pro suite for <b>AI.</b>')
    expect(html).toContain('A &lt;b&gt; &amp; c')
    expect(html).toContain('<b>5,700+ commands</b>')
    expect(html).toContain('<svg')
    expect(html.match(/font\/woff2/g)).toHaveLength(3)
  })
})
