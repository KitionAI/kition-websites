import { afterEach, describe, expect, it, vi } from 'vitest'
import { initFilters } from './filters'
import { beatChips } from './hero'

const card = (title: string, cat: string, tags: string[]) =>
  `<article class="card" data-cat="${cat}" data-tags="${tags.join('|')}" data-s="Doc doc.styles"><div class="card-body"><h3>${title}</h3><div class="tags">${tags.map((t) => `<button type="button" class="tag" data-tag="${t}">${t}</button>`).join('')}</div></div></article>`

function kitPage() {
  document.body.innerHTML = `<div class="bar" id="bar"><div class="wrap bar-in" id="bar-in"><nav class="chips"><a class="chip" href="#samples" data-cat="" aria-current="true">All</a><a class="chip" href="#c-letters" data-cat="Letters">Letters</a></nav>
    <form class="search"><input id="q" name="q" type="search"></form><span class="count label"><b id="count">3</b> samples</span></div></div>
    <div id="samples"><section class="cat-sec" data-cat="Letters">${card('Cover letter', 'Letters', ['cv', 'work'])}${card('Thank-you note', 'Letters', ['home'])}</section>
    <section class="cat-sec" data-cat="Reports">${card('Annual report', 'Reports', ['work', 'charts'])}</section><div id="empty" hidden></div></div>`
}
const visible = () => [...document.querySelectorAll<HTMLElement>('.card')].filter((c) => !c.hidden).map((c) => c.querySelector('h3')!.textContent)

let listening = new AbortController()
afterEach(() => {
  listening.abort()
  listening = new AbortController()
  document.body.innerHTML = ''
  document.documentElement.className = ''
  history.replaceState(null, '', '/')
})

describe('the search and filters', () => {
  it('filter the cards as one types, count them, and keep the search in the address', () => {
    kitPage()
    const changed = vi.fn()
    initFilters('kit', '/showcase', { changed, signal: listening.signal })
    const q = document.querySelector<HTMLInputElement>('#q')!
    q.value = 'report'
    q.dispatchEvent(new Event('input'))
    expect(visible()).toEqual(['Annual report'])
    expect(document.querySelector('#count')!.textContent).toBe('1')
    expect(document.querySelector('#count')!.parentElement!.lastChild!.textContent).toBe(' sample')
    expect(document.querySelector<HTMLElement>('[data-cat="Letters"].cat-sec')!.hidden).toBe(true)
    expect(location.search).toBe('?q=report')
    expect(document.documentElement.classList.contains('filtered')).toBe(true)
    expect(changed).toHaveBeenCalled()
  })

  it('filter by a tag and a category, and clear', () => {
    kitPage()
    initFilters('kit', '/showcase', { changed: () => {}, signal: listening.signal })
    document.querySelector<HTMLElement>('button[data-tag="work"]')!.click()
    expect(visible()).toEqual(['Cover letter', 'Annual report'])
    expect(document.querySelector('#bar-q')!.innerHTML).toBe('Tagged <q>work</q>')
    // A category narrows the tagged list.
    document.querySelector<HTMLElement>('.chip[data-cat="Letters"]')!.click()
    expect(visible()).toEqual(['Cover letter'])
    expect(location.search).toBe('?tag=work&cat=Letters')
    document.querySelector<HTMLElement>('#clear')!.click()
    expect(visible()).toHaveLength(3)
    expect(location.search).toBe('')
    expect(document.documentElement.classList.contains('filtered')).toBe(false)
  })

  it('show what to try when nothing matches', () => {
    kitPage()
    initFilters('kit', '/showcase', { changed: () => {}, signal: listening.signal })
    const q = document.querySelector<HTMLInputElement>('#q')!
    q.value = 'zebra'
    q.dispatchEvent(new Event('input'))
    expect(visible()).toEqual([])
    const empty = document.querySelector<HTMLElement>('#empty')!
    expect(empty.hidden).toBe(false)
    expect(empty.textContent).toContain('0 results for “zebra”')
    expect([...empty.querySelectorAll('button[data-tag]')].map((b) => b.textContent)).toEqual(['work', 'cv', 'home', 'charts'])
  })

  it('open a shared search filtered', () => {
    history.replaceState(null, '', '/showcase/doc?tag=home')
    kitPage()
    initFilters('kit', '/showcase', { changed: () => {}, signal: listening.signal })
    expect(visible()).toEqual(['Thank-you note'])
  })

  it('on a sample page, send a tag to the front page filtered by it', () => {
    document.body.innerHTML = '<button type="button" data-tag="cv">cv</button>'
    const assign = vi.fn()
    const original = window.location
    Object.defineProperty(window, 'location', { configurable: true, value: { ...original, set href(v: string) { assign(v) } } })
    try {
      initFilters('sample', '/showcase', { changed: () => {}, signal: listening.signal })
      document.querySelector<HTMLElement>('button')!.click()
      expect(assign).toHaveBeenCalledWith('/showcase?tag=cv')
    } finally {
      Object.defineProperty(window, 'location', { configurable: true, value: original })
    }
  })
})

describe('the replay strip', () => {
  it("shows a beat's commands once each, with how many times they ran, at most four", () => {
    const html = beatChips({ at: 9, commands: ['a.x', 'a.x', 'b.y', 'c.z', 'd.w', 'e.v'] })
    const doc = new DOMParser().parseFromString(`<ol>${html}</ol>`, 'text/html')
    expect([...doc.querySelectorAll('li')].map((li) => li.textContent)).toEqual(['a.x×2', 'b.y', 'c.z', 'd.w', '+1 more'])
  })
})
