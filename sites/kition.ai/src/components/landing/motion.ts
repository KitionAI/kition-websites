import { useEffect, type RefObject } from 'react'

/** True when the visitor asked for reduced motion (never during prerender). */
export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))

/** True when an on-scroll entrance may run: motion allowed and IntersectionObserver present. */
export const canAnimate = () => !prefersReducedMotion() && typeof IntersectionObserver !== 'undefined'

/**
 * Fades in every `[data-rv]` element under `ref` as it scrolls into view. Only elements still
 * below the fold are hidden, so the prerendered page and reduced motion stay fully readable.
 */
export function useReveal(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = ref.current
    if (!root || !canAnimate()) return
    const all = [...root.querySelectorAll<HTMLElement>('[data-rv]')]
    const below = all.filter((el) => el.getBoundingClientRect().top > window.innerHeight)
    below.forEach((el) => el.classList.add('rv'))
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return
      e.target.classList.add('in')
      io.unobserve(e.target)
    }), { threshold: 0.15 })
    below.forEach((el) => io.observe(el))
    return () => {
      io.disconnect()
      below.forEach((el) => el.classList.remove('rv', 'in'))
    }
  }, [ref])
}
