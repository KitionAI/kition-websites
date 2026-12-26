import { renderToStaticMarkup } from 'react-dom/server'
import { createRoutesStub } from '@kition-websites/ui/routed/router'
import { describe, expect, it } from 'vitest'
import { LocaleProvider } from '@kition-websites/ui/routed/i18n'
import { publishedPosts } from '@kition-websites/content/docs/articles'
import BlogPost from './Post'

const Stub = createRoutesStub([{ path: '/blog/:slug', Component: BlogPost }])
const page = (slug: string) =>
  new DOMParser().parseFromString(renderToStaticMarkup(<LocaleProvider><Stub initialEntries={[`/blog/${slug}`]} /></LocaleProvider>), 'text/html')

const withFigures = publishedPosts('9999-12-31').filter((post) => post.body.some((section) => section.figure))

describe('figures of the Blog’s articles', () => {
  it('has an article with figures to check', () => {
    expect(withFigures.map((post) => post.slug)).toContain('kition-desktop-and-command-line')
  })

  it.each(withFigures.map((post) => [post.slug, post] as const))('%s draws each figure, with its text alternative and caption', (slug, post) => {
    const figures = [...page(slug).querySelectorAll('article figure')]
    const expected = post.body.flatMap((section) => section.figure ?? [])
    expect(figures.map((figure) => figure.querySelector('figcaption')?.textContent)).toEqual(expected.map((figure) => figure.caption))
    figures.forEach((figure, i) => {
      if (!expected[i].diagram) return
      const picture = figure.querySelector('[role="img"]')
      expect(picture?.getAttribute('aria-label')).toBe(expected[i].alt)
      expect(picture?.textContent, `the diagram ${expected[i].diagram} is registered in DocFigure`).not.toBe('')
      expect(picture?.hasAttribute('data-md-skip')).toBe(true)
    })
  })
})
