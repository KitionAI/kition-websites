// Search and tag and category filters over the cards the page already has (home and kit pages),
// kept in the address (`?q=`, `?tag=`, `?cat=`) so a filtered list can be shared; the page's
// canonical address stays its own. On the other pages a tag opens the front page filtered by it.
import { $, $$, esc } from './dom'

interface Card extends HTMLElement {
  _hay: string
  _tags: string[]
}

export interface FilterHooks {
  /** After the list changed: the stage steps aside or comes back, the kit row follows. */
  changed(): void
  /** Removes the listeners when aborted (tests). */
  signal?: AbortSignal
}

export function initFilters(page: string, home: string, hooks: FilterHooks): void {
  const ROOT = document.documentElement
  const LISTING = page === 'home' || page === 'kit'
  const q = $<HTMLInputElement>('#q')
  const listen = <K extends keyof HTMLElementEventMap>(target: Document | HTMLElement, type: K, fn: (e: HTMLElementEventMap[K]) => void) =>
    target.addEventListener(type, fn as EventListener, { signal: hooks.signal })

  // "/" focuses the search anywhere.
  listen(document, 'keydown', (e) => {
    if (e.key !== '/' || e.metaKey || e.ctrlKey || e.altKey || !q) return
    const t = e.target as HTMLElement | null
    if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return
    e.preventDefault()
    q.focus()
    q.select()
  })

  if (!LISTING) {
    listen(document, 'click', (e) => {
      const tag = (e.target as Element).closest<HTMLElement>('button[data-tag]')
      if (tag) location.href = `${home}?tag=${encodeURIComponent(tag.dataset.tag!)}`
    })
    return
  }

  const samplesEl = $('#samples')
  const cards = samplesEl ? $$<Card>('.card', samplesEl) : []
  if (!q || !cards.length) return
  for (const c of cards) {
    c._hay = [c.textContent, c.dataset.s, c.dataset.cat].join(' ').replace(/\s+/g, ' ').toLowerCase()
    c._tags = (c.dataset.tags || '').split('|')
  }
  const params = new URLSearchParams(location.search)
  const state = { q: params.get('q') || '', tag: params.get('tag') || '', cat: page === 'kit' ? params.get('cat') || '' : '' }
  const filteredNow = () => Boolean(state.q.trim() || state.tag || state.cat)

  function emptyHtml() {
    const tags: Record<string, number> = {}
    for (const c of cards) for (const t of c._tags) tags[t] = (tags[t] || 0) + 1
    const top = Object.entries(tags).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([t]) => t)
    const what = [state.tag && `tagged “${state.tag}”`, state.q.trim() && `for “${state.q.trim()}”`].filter(Boolean).join(' ')
    return `<div class="empty"><p class="label">0 results ${esc(what)}</p>`
      + '<h2 class="d">Nothing <span class="em">matches.</span></h2>'
      + '<p>Search looks through titles, summaries, categories, tags and features. Try fewer words, or one of these tags.</p>'
      + `<div class="try">${top.map((t) => `<button type="button" class="tag" data-tag="${esc(t)}">${esc(t)}</button>`).join('')}`
      + '<button type="button" class="btn btn-ghost btn-sm" id="clear2">Clear the search</button></div></div>'
  }

  function renderBar() {
    const barIn = $('#bar-in')!
    let query = $('#bar-q')
    if (!query) {
      query = document.createElement('span')
      query.id = 'bar-q'
      barIn.insertBefore(query, $('.search', barIn) || $('.count', barIn))
    }
    const parts: string[] = []
    if (state.tag) parts.push(`Tagged <q>${esc(state.tag)}</q>`)
    if (state.q.trim()) parts.push(`${state.tag ? 'matching' : 'Results for'} <q>${esc(state.q.trim())}</q>`)
    if (parts.length) {
      query.className = 'query'
      query.innerHTML = parts.join(' ')
    } else if (page === 'home') {
      query.className = 'query mute'
      query.innerHTML = 'Every sample in every kit. Pick a kit above, or press <kbd>/</kbd> to search.'
    } else {
      query.className = 'query'
      query.innerHTML = ''
    }
    const clear = $('#clear')
    if (filteredNow() && !clear) barIn.insertAdjacentHTML('beforeend', '<button type="button" class="clear" id="clear">Clear <span aria-hidden="true">&times;</span></button>')
    else if (!filteredNow() && clear) clear.remove()
  }

  function apply() {
    const words = state.q.trim().toLowerCase().split(/\s+/).filter(Boolean)
    let count = 0
    for (const c of cards) {
      const show = (!state.tag || c._tags.includes(state.tag)) && (!state.cat || c.dataset.cat === state.cat) && words.every((w) => c._hay.includes(w))
      c.hidden = !show
      if (show) count++
    }
    for (const sec of $$('.cat-sec', samplesEl!)) sec.hidden = !$('.card:not([hidden])', sec)
    for (const chip of $$<HTMLElement>('.chip[data-cat]')) {
      if ((chip.dataset.cat || '') === state.cat) chip.setAttribute('aria-current', 'true')
      else chip.removeAttribute('aria-current')
    }
    const on = state.cat && $('.chip[aria-current="true"]')
    const chips = $('.chips')
    if (on && chips && chips.scrollWidth > chips.clientWidth) chips.scrollLeft = Math.max(0, on.offsetLeft - chips.offsetLeft - 24)
    const counter = $('#count')!
    counter.textContent = String(count)
    counter.parentElement!.lastChild!.textContent = count === 1 ? ' sample' : ' samples'
    renderBar()
    const empty = $('#empty')!
    empty.hidden = count > 0
    empty.innerHTML = count ? '' : emptyHtml()
    // A filtered list puts the results first: the hero steps aside (the home page's whole hero, a
    // kit page's stage) and stops playing.
    ROOT.classList.toggle('filtered', filteredNow())
    hooks.changed()
    if (q!.value !== state.q) q!.value = state.q
    // Shareable, but the same page: the canonical address stays the page's own.
    const next = new URLSearchParams()
    if (state.q.trim()) next.set('q', state.q.trim())
    if (state.tag) next.set('tag', state.tag)
    if (state.cat) next.set('cat', state.cat)
    const qs = next.toString()
    const url = location.pathname + (qs ? `?${qs}` : '')
    if (url !== location.pathname + location.search) history.replaceState(history.state, '', url)
  }

  // After a filter changes from inside the list, bring the results to the top if the bar has scrolled past.
  function toResults() {
    const bar = $('#bar')!
    const top = bar.getBoundingClientRect().top + scrollY - (parseFloat(getComputedStyle(bar).top) || 0)
    if (scrollY > top) scrollTo({ top, behavior: 'auto' })
  }

  listen(q, 'input', () => {
    state.q = q.value
    apply()
    toResults()
  })
  listen(q.form!, 'submit', (e) => {
    e.preventDefault()
    state.q = q.value
    apply()
    toResults()
  })
  listen(q, 'keydown', (e) => {
    if (e.key !== 'Escape') return
    e.preventDefault()
    if (q.value) {
      state.q = ''
      apply()
    } else q.blur()
  })
  listen(document, 'click', (e) => {
    const target = e.target as Element
    const tag = target.closest<HTMLElement>('button[data-tag]')
    if (tag) {
      state.tag = tag.dataset.tag!
      state.q = ''
      state.cat = ''
      apply()
      toResults()
      return
    }
    const chip = target.closest<HTMLElement>('.chip[data-cat]')
    if (chip) {
      e.preventDefault()
      state.cat = chip.dataset.cat || ''
      apply()
      toResults()
      return
    }
    if (target.closest('#clear, #clear2')) {
      state.q = ''
      state.tag = ''
      state.cat = ''
      apply()
      toResults()
      q.focus({ preventScroll: true })
    }
  })
  if (filteredNow()) apply()
  else renderBar()
}
