import { act, render, screen, within } from '@testing-library/react'
import type { ReactNode } from 'react'
import { renderToString } from 'react-dom/server'
import { MemoryRouter } from '@kition-websites/ui/routed/router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { KITS, kitPath } from '@kition-websites/content/kits/kits'
import { TOTAL_COMMANDS, claim } from '@kition-websites/content/claims/claims'
import SHEET from '@kition-websites/content/generated/commands/sheet.json'
import { COUNTER_ROWS } from './counter-rows'
import { initDownloads } from '@kition-websites/ui/lib/download'
import { initReveal } from '../../lib/reveal'
import { FLAGS } from '@kition-websites/content/claims/flags'
import { countWord, verbCycle } from '../../lib/kit-layout'
import { Hero } from './Hero'
import { AgentDemo } from './AgentDemo'
import { CompactCta } from './CompactCta'
import { Counter } from './Counter'
import { HeadlessSection } from './HeadlessSection'
import { AgentsSection } from './AgentsSection'
import { LearnedSection } from './LearnedSection'
import { DownloadFinale } from './DownloadFinale'
import { ModesSection } from './ModesSection'
import { USERS_COMMAND, UsersSection } from './UsersSection'
import { WhyAgentsSection } from './WhyAgentsSection'
import { ExploreSection } from './ExploreSection'
import { KhpSection } from './KhpSection'
import { KitFan } from './KitFan'
import { FRAME_SLOTS, KIT_WINDOW_IDS, KitWindows, LOAD_GRACE_MS, SLOT_TIMEOUT_MS, nextToMount } from './KitWindows'
import { PricingTeaser } from './PricingTeaser'
import { SdkSection } from './SdkSection'
import { StickyDownloadBar, stickyBarVisible } from './StickyDownloadBar'
import { Tape } from './Tape'
import { UniverseSection } from './UniverseSection'

/** The visitor's OS as the islands' useDownloadView reads it after mounting (jsdom's user agent names none). */
let platformNow: 'mac' | 'windows' | 'linux' | 'unknown' = 'mac'
vi.mock('@kition-websites/ui/lib/os-detect', async (orig) => ({
  ...(await orig<typeof import('@kition-websites/ui/lib/os-detect')>()),
  detectCurrentPlatform: () => platformNow,
}))

beforeEach(() => { vi.useFakeTimers(); platformNow = 'mac' })
afterEach(() => vi.useRealTimers())

/** Sets FLAGS.githubReleases (Kition Desktop has a published release) for one test; returns the undo. */
const withRelease = (on: boolean) => {
  const flags = FLAGS as { githubReleases: boolean }
  const was = flags.githubReleases
  flags.githubReleases = on
  return () => { flags.githubReleases = was }
}

const renderHero = () => render(<MemoryRouter><div className="kl"><Hero agentClaim={claim('D60').text} /></div></MemoryRouter>)

describe('Hero', () => {
  it('has exactly one H1 with the tagline, readable without JavaScript', () => {
    renderHero()
    const h1 = screen.getAllByRole('heading', { level: 1 })
    expect(h1).toHaveLength(1)
    expect(h1[0]).toHaveTextContent('The open pro suite for AI.')
  })

  it('starts on Write. (the first kit, Note) and the counter names the same kit', () => {
    renderHero()
    act(() => { vi.advanceTimersByTime(400) })
    expect(screen.getByTestId('verb')).toHaveTextContent('Write.')
    expect(screen.getByTestId('tick')).toHaveTextContent('01 / 16')
    expect(screen.getByTestId('tick')).toHaveTextContent('note kit')
  })

  it('rolls to the next kit and keeps verb and counter in sync', () => {
    renderHero()
    act(() => { vi.advanceTimersByTime(2600 + 400) })
    expect(screen.getByTestId('verb')).toHaveTextContent('Organize.')
    expect(screen.getByTestId('tick')).toHaveTextContent('02 / 16')
    expect(screen.getByTestId('tick')).toHaveTextContent('table kit')
  })

  it('shows one card per kit and the download CTA once a release is published', () => {
    const undo = withRelease(true)
    try {
      renderHero()
      const list = screen.getByRole('list', { name: /kition kits/i })
      expect(within(list).getAllByRole('link')).toHaveLength(16)
      expect(screen.getByRole('button', { name: /download for/i })).toBeInTheDocument()
    } finally { undo() }
  })

  it('names the visitor\'s OS once mounted, after prerendering the words every visitor gets', () => {
    const undo = withRelease(true)
    try {
      expect(renderToString(<MemoryRouter><div className="kl"><Hero agentClaim={claim('D60').text} /></div></MemoryRouter>)).toContain('Download for your platform')
      renderHero()
      expect(screen.getByRole('button', { name: 'Download for macOS' })).toBeInTheDocument()
      expect(screen.getByRole('button', { name: /also for windows/i })).toBeInTheDocument()
    } finally { undo() }
  })

  it('sends a phone to the list of installers, with no other platform offered', () => {
    const undo = withRelease(true)
    platformNow = 'unknown'
    try {
      renderHero()
      expect(screen.getByRole('button', { name: 'See all downloads' })).toBeInTheDocument()
      expect(screen.queryByRole('button', { name: /also for/i })).toBeNull()
    } finally { undo() }
  })

  it('promises no download before the first release: Build from source and the release month', () => {
    const undo = withRelease(false)
    const open = vi.spyOn(window, 'open').mockImplementation(() => null)
    try {
      renderHero()
      // The download buttons' clicks are the download script's (initDownloads), run on every page.
      void initDownloads()
      expect(screen.queryByRole('button', { name: /download/i })).toBeNull()
      screen.getByRole('button', { name: /build from source/i }).click()
      expect(open).toHaveBeenCalledWith('https://github.com/KitionAI/kition/blob/main/.github/CONTRIBUTING.md#run-from-source', '_blank', 'noopener,noreferrer')
      expect(screen.getByText(/First release: December 2026/)).toBeInTheDocument()
    } finally { undo(); open.mockRestore() }
  })

  it('prerenders Write. and its counter before any timer runs', () => {
    renderHero()
    expect(screen.getByTestId('verb')).toHaveTextContent('Write.')
    expect(screen.getByTestId('tick')).toHaveTextContent('01 / 16')
  })

  it('stays on Write. with no lit row under reduced motion', () => {
    const original = window.matchMedia
    window.matchMedia = ((query: string) => ({ ...original(query), matches: true })) as typeof window.matchMedia
    try {
      const { container } = renderHero()
      act(() => { vi.advanceTimersByTime(6000) })
      expect(screen.getByTestId('verb')).toHaveTextContent('Write.')
      expect(screen.getByTestId('tick')).toHaveTextContent('01 / 16')
      expect(container.querySelector('.blocks.lit')).toBeNull()
    } finally {
      window.matchMedia = original
    }
  })

  it('leaves no timers behind after unmount', () => {
    const { unmount } = renderHero()
    act(() => { vi.advanceTimersByTime(2600 + 100) })
    unmount()
    expect(vi.getTimerCount()).toBe(0)
  })

  it('prerenders the first verb, its counter and the tagline, and only the first verb of the reel', () => {
    // React separates adjacent text nodes with empty comments; drop them to read the text.
    const html = renderToString(<MemoryRouter><Hero agentClaim={claim('D60').text} /></MemoryRouter>).replace(/<!-- -->/g, '')
    expect(html).toContain('Write.')
    expect(html).toContain('01 / 16')
    expect(html).toContain('The open pro suite for AI.')
    expect(html).not.toContain('Organize.')
  })

  it('wraps from the copy of the first verb back home, then rolls on', () => {
    const { container } = renderHero()
    const steps = verbCycle(KITS).length
    act(() => { vi.advanceTimersByTime(steps * 2600 + 900) })
    expect(screen.getByTestId('verb')).toHaveTextContent('Write.')
    expect(screen.getByTestId('tick')).toHaveTextContent('01 / 16')
    expect((container.querySelector('.reel') as HTMLElement).style.transform).toBe('translateY(0.00em)')
    act(() => { vi.advanceTimersByTime(2600) })
    expect(screen.getByTestId('verb')).toHaveTextContent('Organize.')
    expect(screen.getByTestId('tick')).toHaveTextContent('02 / 16')
  })
})

const N = KITS.length
const inKl = (node: ReactNode) => <MemoryRouter><div className="kl">{node}</div></MemoryRouter>

/** A controllable IntersectionObserver: tests decide when observed elements enter or leave the screen. */
class FakeIO {
  static all: FakeIO[] = []
  targets = new Set<Element>()
  disconnected = false
  constructor(private cb: IntersectionObserverCallback) { FakeIO.all.push(this) }
  observe(el: Element) { this.targets.add(el) }
  unobserve(el: Element) { this.targets.delete(el) }
  disconnect() { this.disconnected = true; this.targets.clear() }
  takeRecords() { return [] }
  static fire(isIntersecting: boolean) {
    for (const io of FakeIO.all) {
      if (io.disconnected || io.targets.size === 0) continue
      const entries = [...io.targets].map((target) => ({ target, isIntersecting }) as IntersectionObserverEntry)
      io.cb(entries, io as unknown as IntersectionObserver)
    }
  }
}

const withReducedMotion = (on: boolean) => {
  const original = window.matchMedia
  window.matchMedia = ((query: string) => ({ ...original(query), matches: on })) as typeof window.matchMedia
  return () => { window.matchMedia = original }
}

describe('below the fold', () => {
  it('deals one fan card per kit under a heading that spells the count', () => {
    render(inKl(<KitFan />))
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent(`${countWord(N)} pro tools.`)
    expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(N)
  })
  it('prerenders the kit grid settled, with every kit linked', () => {
    const html = renderToString(inKl(<KitFan />)).replace(/<!-- -->/g, '')
    expect(html).not.toMatch(/class="[^"]*\b(deal|go)\b/)
    expect(html).toContain(`>${N}</span>`)
    expect(html).toContain('transform:scaleX(1)')
    for (const kit of KITS) expect(html).toContain(`href="${kitPath(kit.id)}"`)
  })
  it('prerenders the download finale full, with both downloads and no scroll hint', () => {
    const undo = withRelease(true)
    const html = renderToString(inKl(<DownloadFinale />)).replace(/<!-- -->/g, '')
    undo()
    expect(html).not.toMatch(/class="[^"]*\b(enter|go)\b/)
    expect(html).toContain('class="dl-panel full"')
    expect(html).not.toMatch(/keep scrolling/i)
    expect(html).not.toMatch(/<div class="dl-after"[^>]*inert/)
    expect(html).toContain('Download for')
  })
  it('ends on the release month and Build from source before the first release', () => {
    const undo = withRelease(false)
    const html = renderToString(inKl(<DownloadFinale />)).replace(/<!-- -->/g, '')
    undo()
    expect(html).not.toContain('Download for')
    expect(html).toContain('Out in')
    expect(html).toContain('Build from source')
    expect(html).toContain('First release: December 2026')
  })
  it('shows the sticky bar only between the hero and the finale', () => {
    expect(stickyBarVisible({ heroGone: false, finaleVisible: false, footerVisible: false })).toBe(false)
    expect(stickyBarVisible({ heroGone: true, finaleVisible: false, footerVisible: false })).toBe(true)
    expect(stickyBarVisible({ heroGone: true, finaleVisible: true, footerVisible: false })).toBe(false)
    expect(stickyBarVisible({ heroGone: true, finaleVisible: false, footerVisible: true })).toBe(false)
  })
  it('links the Universe section to universe.kition.ai, same tab', () => {
    render(<MemoryRouter><UniverseSection /></MemoryRouter>)
    const enter = screen.getByRole('link', { name: /enter the universe/i })
    expect(enter).toHaveAttribute('href', 'https://universe.kition.ai/')
    expect(enter).not.toHaveAttribute('target')
    expect(enter).toHaveAttribute('rel', 'noopener')
    const stage = screen.getByRole('link', { name: 'Explore the Kition Universe' })
    expect(stage).toHaveAttribute('href', 'https://universe.kition.ai/')
    expect(stage).not.toHaveAttribute('target')
  })
  it('shows the @kition/sdk/embed snippet', () => {
    render(<MemoryRouter><SdkSection /></MemoryRouter>)
    const code = screen.getByRole('group', { name: 'Code example' })
    expect(code).toHaveTextContent("import { KitionEmbed } from '@kition/sdk/embed'")
    expect(code).toHaveTextContent('embed.ts')
  })

  it('prerenders every section with its copy and no H1', () => {
    const html = renderToString(inKl(
      <>
        <Tape bands={['stats', 'kits']} />
        <KitFan />
        <CompactCta placement="compact-kits" />
        <UsersSection />
        <AgentDemo />
        <ModesSection />
        <HeadlessSection />
        <AgentsSection />
        <Counter rows={COUNTER_ROWS} />
        <WhyAgentsSection />
        <LearnedSection />
        <SdkSection />
        <KhpSection />
        <DownloadFinale />
        <PricingTeaser />
        <UniverseSection />
        <StickyDownloadBar />
      </>,
    )).replace(/<!-- -->/g, '')
    expect(html).not.toMatch(/<h1[\s>]/)
    expect(html).toContain(countWord(N))
    expect(html).toMatch(/the open protocol for AI to use/i)
    expect(html).toContain('Every kit is an')
    expect(html).toContain('Free desktop app for macOS, Windows and Linux.')
    expect(html).not.toContain('concurrent connections')
    expect(html).toContain('href="/pricing"')
    expect(html).not.toContain('v1.0')
    expect(html).not.toMatch(/\d+ms\b/)
    expect(html).not.toContain('$ kition')
  })

  it('names the other platform on the compact strip', () => {
    const undo = withRelease(true)
    try {
      render(inKl(<CompactCta placement="compact-kits" />))
      expect(screen.getByRole('button', { name: /^download for (windows|macos)$/i })).toBeInTheDocument()
    } finally { undo() }
  })
  it('offers Build from source and the release month on the compact strip before the first release', () => {
    const undo = withRelease(false)
    try {
      render(inKl(<CompactCta placement="compact-kits" />))
      expect(screen.queryByRole('button', { name: /download/i })).toBeNull()
      expect(screen.getByRole('button', { name: /build from source/i })).toBeInTheDocument()
      expect(screen.getByText('First release: December 2026')).toBeInTheDocument()
    } finally { undo() }
  })

  it('leaves no timers behind when each section unmounts (no IntersectionObserver)', () => {
    const sections = [<KitFan key="fan" />, <DownloadFinale key="dl" />, <Tape key="tape" bands={['agent']} pink />]
    for (const section of sections) {
      const { unmount } = render(inKl(section))
      act(() => { vi.advanceTimersByTime(3000) })
      unmount()
      expect(vi.getTimerCount()).toBe(0)
    }
  })

  describe('with an IntersectionObserver', () => {
    beforeEach(() => {
      FakeIO.all = []
      vi.stubGlobal('IntersectionObserver', FakeIO)
      // Everything starts below the fold, so the reveal and the counter rewind both engage.
      vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue({
        top: 2000, bottom: 2400, left: 0, right: 100, width: 100, height: 400, x: 0, y: 2000, toJSON: () => ({}),
      } as DOMRect)
    })
    afterEach(() => {
      vi.unstubAllGlobals()
      vi.restoreAllMocks()
    })

    const scrollDriven = [
      ['KitFan', () => <KitFan />],
      ['DownloadFinale', () => <DownloadFinale />],
      ['AgentDemo', () => <AgentDemo />],
      ['Counter', () => <Counter rows={COUNTER_ROWS} />],
      ['HeadlessSection', () => <HeadlessSection />],
      ['AgentsSection', () => <AgentsSection />],
      ['LearnedSection', () => <LearnedSection />],
      ['KhpSection', () => <KhpSection />],
      ['StickyDownloadBar', () => <><section className="hero" /><StickyDownloadBar /><footer /></>],
      ['UniverseSection', () => <UniverseSection />],
    ] as const
    // These sections' only motion is the shared entrance script (lib/reveal.ts), run on the page.
    const revealOnly = new Set(['HeadlessSection', 'AgentsSection', 'LearnedSection'])
    for (const [name, make] of scrollDriven) {
      it(`${name} runs on screen, then leaves no timers or observers after unmount`, () => {
        const { unmount, container } = render(inKl(make()))
        const stopReveal = revealOnly.has(name) ? initReveal(container) : () => {}
        expect(FakeIO.all.length).toBeGreaterThan(0)
        act(() => { FakeIO.fire(true) })
        act(() => { vi.advanceTimersByTime(4000) })
        stopReveal()
        unmount()
        expect(vi.getTimerCount()).toBe(0)
        expect(FakeIO.all.every((io) => io.disconnected)).toBe(true)
      })
    }

    it('deals the kit cards once when the grid scrolls into view, then leaves the settled grid', () => {
      const { container } = render(inKl(<KitFan />))
      const grid = container.querySelector('.fan-grid')!
      expect(grid).toHaveClass('deal')
      expect(grid).not.toHaveClass('go')
      expect(container.querySelector('.fan-meter .num')).toHaveTextContent('00')
      act(() => { FakeIO.fire(true) })
      expect(grid).toHaveClass('deal', 'go')
      expect(FakeIO.all.every((io) => io.disconnected)).toBe(true)
      act(() => { vi.advanceTimersByTime(2000) })
      expect(grid).not.toHaveClass('deal')
      expect(grid).not.toHaveClass('go')
      expect(container.querySelector('.fan-meter .num')).toHaveTextContent(String(N))
      expect(vi.getTimerCount()).toBe(0)
    })

    it('shows the settled kit grid under reduced motion', () => {
      const restore = withReducedMotion(true)
      try {
        const { container } = render(inKl(<KitFan />))
        expect(container.querySelector('.fan-grid')).not.toHaveClass('deal')
        expect(FakeIO.all).toHaveLength(0)
        expect(container.querySelector('.fan-meter .num')).toHaveTextContent(String(N))
      } finally {
        restore()
      }
    })

    it('grows the download finale once when it scrolls into view, then leaves the full panel', () => {
      const { container } = render(inKl(<DownloadFinale />))
      const sec = container.querySelector('.dl')!
      expect(sec).toHaveClass('enter')
      expect(sec).not.toHaveClass('go')
      expect(container.querySelector('.dl-panel')).not.toHaveClass('full')
      expect(container.querySelector('.dl-after')).toHaveAttribute('inert')
      act(() => { FakeIO.fire(true) })
      expect(sec).toHaveClass('enter', 'go')
      expect(FakeIO.all.every((io) => io.disconnected)).toBe(true)
      act(() => { vi.advanceTimersByTime(1500) })
      expect(sec).not.toHaveClass('enter')
      expect(sec).not.toHaveClass('go')
      expect(container.querySelector('.dl-panel')).toHaveClass('full')
      expect(container.querySelector('.dl-after')).not.toHaveAttribute('inert')
      expect(vi.getTimerCount()).toBe(0)
    })

    it('shows the full download finale under reduced motion', () => {
      const restore = withReducedMotion(true)
      try {
        const { container } = render(inKl(<DownloadFinale />))
        expect(container.querySelector('.dl')).not.toHaveClass('enter')
        expect(FakeIO.all).toHaveLength(0)
        expect(container.querySelector('.dl-panel')).toHaveClass('full')
      } finally {
        restore()
      }
    })

    it('starts the agent run when it scrolls into view, and pauses it off screen', () => {
      const { container } = render(inKl(<AgentDemo />))
      act(() => { FakeIO.fire(true) })
      act(() => { vi.advanceTimersByTime(0) })
      expect(container.querySelectorAll('.cmd.done')).toHaveLength(0)
      expect(container.querySelector('.saved.on')).toBeNull()
      act(() => { FakeIO.fire(false) })
      expect(vi.getTimerCount()).toBe(0)
      act(() => { FakeIO.fire(true) })
      expect(vi.getTimerCount()).toBe(1)
    })

    it('shows the finished agent run and counts under reduced motion', () => {
      const restore = withReducedMotion(true)
      try {
        const { container } = render(inKl(<><AgentDemo /><Counter rows={COUNTER_ROWS} /></>))
        act(() => { FakeIO.fire(true) })
        act(() => { vi.advanceTimersByTime(0) })
        expect(container.querySelectorAll('.cmd.done')).toHaveLength(5)
        expect([...container.querySelectorAll('.cmd .txt')].map((e) => e.textContent))
          .toEqual(['Retouch photo', 'Animate logo', 'Cut and title', 'Verify', 'Export MP4'])
        expect(container.querySelector('.saved.on')).not.toBeNull()
        expect(container.querySelectorAll('.odo.go')).toHaveLength(2)
      } finally {
        restore()
      }
    })

    it('rolls the counters up once they scroll into view', () => {
      const { container } = render(inKl(<Counter rows={COUNTER_ROWS} />))
      expect(container.querySelectorAll('.odo.go')).toHaveLength(0)
      act(() => { FakeIO.fire(true) })
      act(() => { vi.advanceTimersByTime(1000) })
      expect(container.querySelectorAll('.odo.go')).toHaveLength(2)
    })
  })
})

describe('agent sections', () => {
  it('counts two numbers: kits and the one toolset, and no ratio, score or time', () => {
    const html = renderToString(inKl(<Counter rows={COUNTER_ROWS} />)).replace(/<!-- -->/g, '')
    expect(html).toContain('Two numbers.')
    expect(html).toContain('(06) The whole pitch')
    const { container } = render(inKl(<Counter rows={COUNTER_ROWS} />))
    const words = [...container.querySelectorAll('.count-txt h3')].map((h) => h.textContent)
    expect(words).toEqual([
      `${N} kits`,
      '1 toolset',
    ])
    expect(container.querySelectorAll('.odo')).toHaveLength(2)
    expect(container.querySelector('.count-foot')).toBeNull()
    expect(container.textContent).not.toMatch(/\d\s*×|\d+\/\d+|\d\s*ms\b/)
    expect(container.querySelector('a[href*="kitharness.org"]')).toBeNull()
  })

  it('prerenders the reels at their final digits, a comma and the suffixes standing still', () => {
    // A number over a thousand, so the comma is drawn (the page's own two have none).
    const { container } = render(inKl(<Counter rows={[COUNTER_ROWS[0], { n: TOTAL_COMMANDS, c: '#ededf2', word: 'commands', note: '' }]} />))
    const odos = [...container.querySelectorAll('.odo')]
    expect(odos.every((o) => o.classList.contains('go'))).toBe(true)
    expect(odos[1].querySelectorAll('.col')).toHaveLength(String(TOTAL_COMMANDS).length)
  })

  it('shows Headless with the developer site’s script and its link', () => {
    render(inKl(<HeadlessSection />))
    const section = screen.getByRole('region', { name: 'The same editor, with no window.' })
    expect(within(section).getByText('(04) Headless')).toBeInTheDocument()
    expect(section).toHaveTextContent('Each kit has a native executable that opens, edits, renders and saves its files.')
    expect(section).toHaveTextContent('Headless is free, no key.')
    expect(within(section).getByRole('group', { name: 'Headless script example' })).toHaveTextContent("import { openHeadless } from '@kition/sdk/script/node'")
    expect(within(section).getByRole('link', { name: /headless on the developer site/i })).toHaveAttribute('href', 'https://developer.kition.ai/headless')
  })

  it('puts the kits in five agents with the exact commands of /agents', () => {
    render(inKl(<AgentsSection />))
    const section = screen.getByRole('region', { name: 'Put it in the agent you already use.' })
    expect(within(section).getByText('(05) In your agent')).toBeInTheDocument()
    expect(within(section).getAllByRole('heading', { level: 3 }).map((h) => h.textContent))
      .toEqual(['Claude Code', 'Codex', 'Cursor', 'DeepSeek Harness', 'Any MCP client'])
    expect([...section.querySelectorAll('.copy-command code')].map((c) => c.textContent)).toEqual([
      'kition agent add claude',
      'kition agent add codex',
      'kition agent add cursor',
      'dsh plugin --profile <profile> add @kition/dsh-kits',
      'kition mcp --workspace <folder>',
    ])
    expect(within(section).getByRole('link', { name: /agent setup/i })).toHaveAttribute('href', '/agents')
  })

  it('shows one command for a person, an agent and a program, as the Sheet kit’s catalogue has it', () => {
    const command = SHEET.commands.find((x) => x.id === USERS_COMMAND.id)!
    expect(command.title).toBe(USERS_COMMAND.title)
    expect(Object.keys(command.params.properties)).toEqual(expect.arrayContaining(Object.keys(USERS_COMMAND.params)))
    render(inKl(<UsersSection />))
    const section = screen.getByRole('region', { name: 'One kit. Three users.' })
    expect([...section.querySelectorAll('.kit-fact .label')].map((x) => x.textContent)).toEqual(['You', 'Your AI agent', 'Your code'])
    expect([...section.querySelectorAll('.kit-fact > code')].map((x) => x.textContent)).toEqual([
      'Insert Sheet Rows',
      'sheet_run row.insert {rows: "3:5"}',
      "editor.commands.run('row.insert', {rows: '3:5'})",
    ])
  })

  it('says how the agent edits in the app’s own words, and that only a person merges', () => {
    render(inKl(<ModesSection />))
    const section = screen.getByRole('region', { name: 'Your file. Your call.' })
    expect(within(section).getAllByRole('heading', { level: 3 }).map((h) => h.textContent)).toEqual(['Edit directly', 'Draft first', 'Separate undo'])
    expect(section).toHaveTextContent('a draft that only you can merge')
  })

  it('says why agents work well with the kits, from the claims register, with the principles linked', () => {
    render(inKl(<WhyAgentsSection />))
    const section = screen.getByRole('region', { name: 'Why agents work well with Kition.' })
    for (const id of ['D87', 'D88', 'D89', 'D90']) expect(section).toHaveTextContent(claim(id).text)
    expect(within(section).getByRole('link', { name: /Read the principles/ })).toHaveAttribute('href', 'https://developer.kition.ai/docs/agents-why')
  })

  it('names the three layers in order', () => {
    render(inKl(<KhpSection />))
    const section = screen.getByRole('region', { name: 'Three layers. One open protocol.' })
    expect(within(section).getAllByRole('heading', { level: 3 }).map((h) => h.textContent)).toEqual(['KHP', 'KCA', 'KDM'])
    expect(within(section).getByRole('link', { name: /See the three layers/ })).toHaveAttribute('href', '/khp')
  })

  it('states the learned-by-design facts with their links', () => {
    render(inKl(<LearnedSection />))
    const section = screen.getByRole('region', { name: 'Built for models to learn.' })
    expect(within(section).getByText('(07) Built to be learned')).toBeInTheDocument()
    expect(section).toHaveTextContent('edit.undo and edit.redo are in all 16 published kits, edit.copy and edit.paste in 9')
    const hrefs = within(section).getAllByRole('link').map((a) => a.getAttribute('href'))
    expect(hrefs).toEqual(['/blueprint/commands', 'https://developer.kition.ai/docs/kits', 'https://kition.ai/showcase', 'https://developer.kition.ai/skills', 'https://github.com/KitionAI', '/blueprint'])
    expect(section).toHaveTextContent('Skills included')
    expect(section).toHaveTextContent('An editing skill for each of the 16 published kits, in the Claude Code and DeepSeek Harness plugins.')
    expect(within(section).getByRole('link', { name: /Agent skills/ })).toHaveAttribute('href', 'https://developer.kition.ai/skills')
    expect(within(section).getByRole('link', { name: /How commands are named/ })).toHaveAttribute('href', '/blueprint/commands')
    expect(within(section).getByRole('link', { name: /Read the blueprint/ })).toHaveAttribute('href', '/blueprint')
    expect(section.textContent).not.toMatch(/in every kit|will (save|learn)/i)
  })
})

describe('KitWindows', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  const POSTERS = Object.fromEntries(KIT_WINDOW_IDS.map((id, i) => [id, { src: `/showcase/assets/poster.${i}.webp`, width: 640, height: 360 + i, alt: `${id} sample rendered by Kition` }]))
  const frameSrcs = (root: ParentNode) => [...root.querySelectorAll('iframe')].map((f) => f.getAttribute('src'))
  const stageOf = (root: ParentNode, i: number) => root.querySelectorAll<HTMLElement>('.kwin-stage')[i]
  /** What an embed's stage posts to the page that frames it (lib/showcase/embed-signal.ts). */
  const signal = (frame: HTMLIFrameElement, state = 'playing', origin = location.origin) => act(() => {
    window.dispatchEvent(new MessageEvent('message', { data: { type: 'kition:embed', kit: 'x', state }, origin, source: frame.contentWindow }))
  })
  const picturesIn = (root: ParentNode) => act(() => {
    for (const img of root.querySelectorAll('.kwin-pic img')) img.dispatchEvent(new Event('load'))
  })

  it('prerenders six kit windows with their Showcase links and no frames', () => {
    const html = renderToString(inKl(<KitWindows />)).replace(/<!-- -->/g, '')
    expect(html).not.toMatch(/<h1[\s>]/)
    expect(html).not.toContain('<iframe')
    expect(html).toContain('Watch the kits')
    expect(html).toContain('href="https://kition.ai/showcase"')
    expect(KIT_WINDOW_IDS).toEqual(['motion', 'photo', 'pdf', 'slide', 'scene', 'sheet'])
    for (const id of KIT_WINDOW_IDS) {
      expect(html).toContain(`href="https://kition.ai/showcase/${id}"`)
      expect(html).toContain(`See all ${id} samples`)
    }
  })

  it("prerenders each window's picture, sized and described, as a link to the kit's samples", () => {
    const html = renderToString(inKl(<KitWindows posters={POSTERS} />)).replace(/<!-- -->/g, '')
    const doc = new DOMParser().parseFromString(html, 'text/html')
    const windows = [...doc.querySelectorAll('.kwin')]
    expect(windows).toHaveLength(KIT_WINDOW_IDS.length)
    windows.forEach((w, i) => {
      const id = KIT_WINDOW_IDS[i]
      const img = w.querySelector('.kwin-stage a.kwin-pic img')!
      expect(img.getAttribute('src')).toBe(POSTERS[id].src)
      expect([img.getAttribute('width'), img.getAttribute('height')]).toEqual(['640', String(360 + i)])
      expect(img.getAttribute('alt')).toBe(`${id} sample rendered by Kition`)
      expect(img.getAttribute('loading')).toBe('lazy')
      expect(img.closest('a')!.getAttribute('href')).toBe(`https://kition.ai/showcase/${id}`)
      expect(w.querySelector('.kwin-skel')).toBeNull()
      expect(w.querySelector('.kwin-stage')!.getAttribute('data-frame')).toBe('none')
    })
  })

  it('picks the windows to mount: free slots, pictures in, the ones in view first, in page order', () => {
    const none = KIT_WINDOW_IDS.map(() => 'none' as const)
    const all = KIT_WINDOW_IDS.map(() => true)
    const no = KIT_WINDOW_IDS.map(() => false)
    expect(FRAME_SLOTS).toBe(2)
    expect(nextToMount(none, all, all, all)).toEqual([0, 1])
    expect(nextToMount(none, no, no, all)).toEqual([])
    expect(nextToMount(none, all, all, [false, true, true, true, true, true])).toEqual([1, 2])
    expect(nextToMount(none, all, [false, false, false, true, true, false], all)).toEqual([3, 4])
    expect(nextToMount(['loading', 'none', 'none', 'none', 'none', 'none'], all, all, all)).toEqual([1])
    expect(nextToMount(['loading', 'loading', 'none', 'none', 'none', 'none'], all, all, all)).toEqual([])
    expect(nextToMount(['live', 'waiting', 'failed', 'none', 'none', 'none'], all, all, all)).toEqual([3, 4])
  })

  it('mounts the same-origin replay frames near the viewport two at a time, the next as one shows', () => {
    FakeIO.all = []
    vi.stubGlobal('IntersectionObserver', FakeIO)
    const { container, unmount } = render(inKl(<KitWindows posters={POSTERS} />))
    expect(container.querySelectorAll('iframe')).toHaveLength(0)
    act(() => { FakeIO.fire(true) })
    // Near the viewport, but no picture in yet: the pictures come first.
    expect(container.querySelectorAll('iframe')).toHaveLength(0)
    picturesIn(container)
    expect(frameSrcs(container)).toEqual(['/showcase/embed/motion', '/showcase/embed/photo'])
    for (const f of container.querySelectorAll('iframe')) {
      expect(f).toHaveAttribute('loading', 'lazy')
      expect(f.getAttribute('title')).toMatch(/^Live replay: the \w+ kit building a document$/)
    }
    expect(stageOf(container, 0).dataset.frame).toBe('loading')
    // The motion frame's stage shows: it fades in, and the next window mounts its frame.
    signal(container.querySelectorAll('iframe')[0])
    expect(stageOf(container, 0).dataset.frame).toBe('live')
    expect(frameSrcs(container)).toEqual(KIT_WINDOW_IDS.slice(0, 3).map((id) => `/showcase/embed/${id}`))
    // A message from another origin, or from no frame of ours, changes nothing.
    signal(container.querySelectorAll('iframe')[1], 'playing', 'https://example.com')
    act(() => { window.dispatchEvent(new MessageEvent('message', { data: { type: 'kition:embed', kit: 'x', state: 'playing' }, origin: location.origin, source: window })) })
    expect(stageOf(container, 1).dataset.frame).toBe('loading')
    signal(container.querySelectorAll('iframe')[1], 'still')
    signal(container.querySelectorAll('iframe')[2])
    signal(container.querySelectorAll('iframe')[3])
    signal(container.querySelectorAll('iframe')[4])
    expect(frameSrcs(container)).toEqual(KIT_WINDOW_IDS.map((id) => `/showcase/embed/${id}`))
    unmount()
    expect(FakeIO.all.every((io) => io.disconnected)).toBe(true)
  })

  it('mounts no frame for a window that is not near the viewport', () => {
    FakeIO.all = []
    vi.stubGlobal('IntersectionObserver', FakeIO)
    const { container } = render(inKl(<KitWindows posters={POSTERS} />))
    picturesIn(container)
    act(() => { FakeIO.fire(false) })
    expect(container.querySelectorAll('iframe')).toHaveLength(0)
  })

  it('gives a slot on after a while, shows a frame that loaded but never said so, and drops one that failed', () => {
    vi.stubGlobal('IntersectionObserver', undefined)
    const { container } = render(inKl(<KitWindows posters={POSTERS} />))
    picturesIn(container)
    expect(frameSrcs(container)).toHaveLength(FRAME_SLOTS)
    // Neither frame answers: after SLOT_TIMEOUT_MS both give their slots on, still hidden.
    act(() => { vi.advanceTimersByTime(SLOT_TIMEOUT_MS) })
    expect([0, 1].map((i) => stageOf(container, i).dataset.frame)).toEqual(['waiting', 'waiting'])
    expect(frameSrcs(container)).toHaveLength(4)
    // The motion frame loads an embed but never says its stage shows: it is shown after a grace.
    const [motion, photo] = container.querySelectorAll('iframe')
    const loaded = (frame: HTMLIFrameElement, page: string, embed: boolean) => {
      Object.defineProperty(frame, 'contentDocument', { configurable: true, value: { URL: `${location.origin}${page}`, getElementById: (id: string) => (embed && id === 'run' ? {} : null) } })
      act(() => { frame.dispatchEvent(new Event('load')) })
    }
    loaded(motion, '/showcase/embed/motion', true)
    expect(stageOf(container, 0).dataset.frame).toBe('waiting')
    act(() => { vi.advanceTimersByTime(LOAD_GRACE_MS) })
    expect(stageOf(container, 0).dataset.frame).toBe('live')
    // The photo frame loads something that is not an embed (an error page): it goes, the picture stays.
    loaded(photo, '/showcase/embed/photo', false)
    expect(stageOf(container, 1).dataset.frame).toBe('failed')
    expect(stageOf(container, 1).querySelector('iframe')).toBeNull()
    expect(stageOf(container, 1).querySelector('.kwin-pic img')).not.toBeNull()
  })

  it('mounts the frames without an IntersectionObserver, two at a time', () => {
    vi.stubGlobal('IntersectionObserver', undefined)
    const { container } = render(inKl(<KitWindows />))
    expect(frameSrcs(container)).toEqual(['/showcase/embed/motion', '/showcase/embed/photo'])
    expect(container.querySelector('.kwin-skel')).not.toBeNull()
  })
})

describe('ExploreSection', () => {
  const HUB_PATHS = ['/skills', '/use-cases', '/features', '/compare', '/blueprint', '/docs']

  it('links every content hub and no root-level scenario page, with no H1', () => {
    render(inKl(<ExploreSection />))
    const section = screen.getByRole('region', { name: 'Explore Kition.' })
    const hrefs = within(section).getAllByRole('link').map((a) => a.getAttribute('href'))
    expect(hrefs).toEqual(expect.arrayContaining(HUB_PATHS))
    expect(hrefs).toHaveLength(HUB_PATHS.length)
    expect(hrefs.filter((href) => /^\/ai-/.test(href ?? ''))).toEqual([])
    expect(hrefs.slice(0, 2)).toEqual(['/use-cases', '/skills'])
    expect(hrefs.at(-1)).toBe('/docs')
    expect(within(section).getByText('(13) Explore')).toBeInTheDocument()
    expect(within(section).getByRole('heading', { level: 2 })).toHaveTextContent('Explore Kition.')
    expect(within(section).queryAllByRole('heading', { level: 1 })).toHaveLength(0)
  })

  it('prerenders every hub link as a static anchor', () => {
    const html = renderToString(inKl(<ExploreSection />)).replace(/<!-- -->/g, '')
    expect(html).not.toMatch(/<h1[\s>]/)
    expect(html).toContain('Animation, images and design, plus the docs and tables behind them')
    for (const path of HUB_PATHS) expect(html).toContain(`href="${path}"`)
  })
})
