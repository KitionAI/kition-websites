// The proof band's big numbers (components/dev/StatBand.tsx): each counts up the first time it
// scrolls into view. The page has the final value; a number already on screen when the page
// starts, or under prefers-reduced-motion, keeps it.

/** The leading number of `big` to count up to ("5,626" → 5626, "12/12" → 12), or null. */
export function countTarget(big: string): { n: number; rest: string } | null {
  const m = /^(\d[\d,]*)(.*)$/.exec(big)
  if (!m) return null
  return { n: Number(m[1].replace(/,/g, '')), rest: m[2] }
}

export function wireCountUp(root: ParentNode = document): void {
  if (typeof IntersectionObserver === 'undefined') return
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
  for (const node of root.querySelectorAll<HTMLElement>('[data-count-up]')) {
    const big = node.dataset.countUp ?? ''
    const target = countTarget(big)
    const value = node.querySelector<HTMLElement>('.dv-stat-val')
    if (!target || !value) continue
    const show = (n: number | null) => {
      value.textContent = n === null ? big : `${n.toLocaleString('en-US')}${target.rest}`
    }
    let first = true
    const io = new IntersectionObserver(
      (entries) => {
        const on = entries.some((e) => e.isIntersecting)
        if (first) {
          first = false
          if (on) return io.disconnect()
          show(0)
          return
        }
        if (!on) return
        io.disconnect()
        const t0 = performance.now()
        const tick = (t: number) => {
          const k = Math.min(1, (t - t0) / 1100)
          show(Math.round(target.n * (1 - Math.pow(1 - k, 3))))
          if (k < 1) requestAnimationFrame(tick)
          else show(null)
        }
        requestAnimationFrame(tick)
      },
      { threshold: 0.3 },
    )
    io.observe(node)
  }
}
