// The docs layout's browser side (components/docs/DocsLayout.tsx): the "Browse docs"
// disclosure on narrow screens, and the table of contents marking the heading in view.
import { TOC_ACTIVE, TOC_IDLE } from '../components/docs/DocsToc'

export function wireDocsNav(root: ParentNode = document): void {
  const button = root.querySelector<HTMLButtonElement>('[data-docs-nav-toggle]')
  const panel = root.querySelector<HTMLElement>('[data-docs-nav]')
  if (!button || !panel) return
  button.addEventListener('click', () => {
    const open = button.getAttribute('aria-expanded') !== 'true'
    button.setAttribute('aria-expanded', String(open))
    panel.classList.toggle('block', open)
    panel.classList.toggle('hidden', !open)
    button.querySelector('[data-docs-nav-chevron]')?.classList.toggle('rotate-180', open)
  })
}

/** Marks the first heading in view (under the header) in the table of contents. */
export function followToc(root: Document = document): void {
  const toc = root.querySelector<HTMLElement>('[data-docs-toc]')
  if (!toc || typeof IntersectionObserver === 'undefined') return
  const links = [...toc.querySelectorAll<HTMLAnchorElement>('a[href^="#"]')]
  const ids = links.map((a) => decodeURIComponent(a.hash.slice(1)))
  const elements = ids.map((id) => root.getElementById(id)).filter((el): el is HTMLElement => el !== null)
  if (!elements.length) return
  const visible = new Set<string>()
  const mark = (active: string) => {
    links.forEach((a, i) => {
      const on = ids[i] === active
      a.classList.remove(...(on ? TOC_IDLE : TOC_ACTIVE).split(' '))
      a.classList.add(...(on ? TOC_ACTIVE : TOC_IDLE).split(' '))
      if (on) a.setAttribute('aria-current', 'location')
      else a.removeAttribute('aria-current')
    })
  }
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) visible.add(entry.target.id)
        else visible.delete(entry.target.id)
      }
      const first = ids.find((id) => visible.has(id))
      if (first) mark(first)
    },
    { rootMargin: '-96px 0px -66% 0px', threshold: 0 },
  )
  elements.forEach((el) => observer.observe(el))
}

export function initDocsLayout(): void {
  wireDocsNav()
  followToc()
}
