// The home page's numbers count up when they come into view, and cards below the first screen fade
// up as they come into view. Only this script hides them, so without it (or with reduced motion)
// every card simply shows.
import { $, $$, fmt, hasIO, reducedMotion } from './dom'

export function initStats(): void {
  const wrap = $('#stats-wrap')
  if (!wrap || reducedMotion() || !hasIO()) return
  const nums = $$('b[data-n]', wrap)
  const io = new IntersectionObserver(
    (entries) => {
      if (!entries.some((e) => e.isIntersecting)) return
      io.disconnect()
      const t0 = performance.now()
      const tick = (now: number) => {
        const p = Math.min(1, (now - t0) / 1500)
        const e = 1 - Math.pow(1 - p, 3)
        nums.forEach((b, i) => {
          const k = Math.max(0, Math.min(1, e * 1.08 - i * 0.02))
          b.textContent = fmt(Math.round(Number(b.dataset.n) * Math.min(1, k)))
        })
        if (p < 1) requestAnimationFrame(tick)
        else nums.forEach((b) => (b.textContent = fmt(b.dataset.n!)))
      }
      nums.forEach((b) => (b.textContent = '0'))
      requestAnimationFrame(tick)
    },
    { threshold: 0.3 },
  )
  io.observe(wrap)
}

export interface Reveal {
  /** Shows the cards on screen that the observer has not reported (after the list changed). */
  again(): void
}

export function initReveal(): Reveal {
  const none = { again: () => {} }
  if (!hasIO() || reducedMotion()) return none
  // If the observer never reports (an old or odd browser), show what is on screen anyway.
  const fallback = () =>
    setTimeout(() => {
      for (const c of $$('.card.rv:not(.in)')) if (!c.hidden && c.getBoundingClientRect().top < innerHeight) c.classList.add('in')
    }, 1200)
  const io = new IntersectionObserver(
    (entries) => {
      let n = 0
      for (const e of entries) {
        if (!e.isIntersecting) continue
        ;(e.target as HTMLElement).style.setProperty('--d', `${Math.min(n++, 8) * 45}ms`)
        e.target.classList.add('in')
        io.unobserve(e.target)
      }
    },
    { rootMargin: '0px 0px -4% 0px' },
  )
  for (const c of $$('.card')) {
    if (c.getBoundingClientRect().top < innerHeight) continue
    c.classList.add('rv')
    io.observe(c)
  }
  fallback()
  return { again: fallback }
}

/** On a kit's page in the narrow (scrolling) kit strip, bring the kit into view. */
export function centreKit(): void {
  const blocks = $('#blocks')
  const picked = blocks && $('.kcard[aria-current]', blocks)
  if (blocks && picked && blocks.scrollWidth > blocks.clientWidth) {
    const blk = picked.parentElement!
    blocks.scrollLeft = Math.max(0, blk.offsetLeft - blocks.offsetLeft - (blocks.clientWidth - blk.offsetWidth) / 2)
  }
}

/** Animated samples play their preview while the pointer (or focus) is on the card. */
export function initPreviews(): void {
  const play = (card: HTMLElement | null, on: boolean) => {
    if (!card || !card.dataset.preview) return
    const img = $<HTMLImageElement>('.fit img', card)!
    const want = on ? card.dataset.preview : card.dataset.thumb!
    if (img.getAttribute('src') !== want) img.setAttribute('src', want)
    card.classList.toggle('playing', on)
  }
  const previewCard = (t: EventTarget | null) => (t instanceof Element ? t.closest<HTMLElement>('.card[data-preview]') : null)
  document.addEventListener('mouseover', (e) => {
    const c = previewCard(e.target)
    if (c && !c.contains(e.relatedTarget as Node | null)) play(c, true)
  })
  document.addEventListener('mouseout', (e) => {
    const c = previewCard(e.target)
    if (c && !c.contains(e.relatedTarget as Node | null)) play(c, false)
  })
  document.addEventListener('focusin', (e) => play(previewCard(e.target), true))
  document.addEventListener('focusout', (e) => {
    const c = previewCard(e.target)
    if (c && !c.contains(e.relatedTarget as Node | null)) play(c, false)
  })
}
