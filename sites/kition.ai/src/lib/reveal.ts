// The landing pages' entrance: every `[data-rv]` element still below the fold fades in as it
// scrolls into view (landing.css .rv and .in). Elements already on screen, the prerendered page and
// reduced motion stay as they are, fully readable. One small script for every section that only
// needs this (components/landing/motion.ts useReveal did the same per section).
import { canAnimate } from '../components/landing/motion'

export function initReveal(root: ParentNode = document): () => void {
  if (!canAnimate()) return () => {}
  const below = [...root.querySelectorAll<HTMLElement>('[data-rv]')].filter((el) => el.getBoundingClientRect().top > window.innerHeight)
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
}
