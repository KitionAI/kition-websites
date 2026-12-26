// The stage of the home page, of a kit's pages and of an embed, and the home page's headline. The
// home page's stage takes turns with the kits (the headline, the commands strip and the kit row
// follow along); a kit page's stage (and its embed) takes turns with the kit's best replays, the
// commands strip following along. Either way the stage shows one sample at a time: with the effect
// on, its replay (stage.js); with it off, its finished picture, the kits rolling by every few seconds.
import { $, $$, esc, fmt, hasIO, pad, plural, reducedMotion, setText } from './dom'
import { fxControl, fxNow } from './fx'
import { signalParent } from './embed-signal'
import { REPLAY_NOTE, loadStage, palette, type Beat, type Stage, type StageOptions, type StageState, type Trace } from './stage-loader'

interface HeroSample {
  title: string
  path: string
  /** The stage's picture: the sample's thumbnail as WebP. */
  poster: string
  thumbSize: [number, number]
  alt: string
  document: string
  commands: number
  ms: number
  replay: string | null
  /** The replay's trace.json, when the page carries it (an embed's first sample). */
  trace?: Trace
  calls: Array<[string, string]>
}
interface HeroKit {
  id: string
  color: string
  word?: string
  count?: number
  hero: HeroSample
  index: number
}
interface HeroData {
  prefix: string
  kits?: HeroKit[]
  kit?: string
  color?: string
  reel?: HeroSample[]
}

export interface Hero {
  /** Plays or stills the stage again (after the list was filtered or cleared). */
  recheck(): void
  /** Lights the kit the stage is showing in the kit row (home page). */
  syncKitRow(): void
}

const NONE: Hero = { recheck: () => {}, syncKitRow: () => {} }
const GLYPHS = 'ABCDEFGHJKLMNPRSTUVWXYZ0123456789#%&/<>*+='

const callsHtml = (calls: Array<[string, string]>) =>
  calls.map(([cmd, hint]) => `<li class="call"><b></b><code>${esc(cmd)}${hint ? `<i>(${esc(hint)})</i>` : ''}</code></li>`).join('')

/** A beat's commands as chips: each command once, with how many times it ran. */
export function beatChips(beat: Beat): string {
  const counts = new Map<string, number>()
  for (const c of beat.commands) counts.set(c, (counts.get(c) || 0) + 1)
  const list = [...counts]
  const shown = list.slice(0, 4).map(([c, n], i) => `<li class="call on" style="--k:${i}"><b></b><code>${esc(c)}</code>${n > 1 ? `<em>&times;${n}</em>` : ''}</li>`)
  if (list.length > 4) shown.push(`<li class="call on more-c" style="--k:4"><code>+${list.length - 4} more</code></li>`)
  return shown.join('')
}

export function initHero(page: string): Hero {
  const ROOT = document.documentElement
  const REDUCED = reducedMotion()
  const heroEl = $('#hero') || $('#run')
  const dataEl = $('#hero-data')
  if (!heroEl || !dataEl) return NONE
  const DATA = JSON.parse(dataEl.textContent || '{}') as HeroData
  const IS_HOME = page === 'home'
  const IS_EMBED = page === 'embed'
  const KITS: HeroKit[] = (DATA.kits || (DATA.reel || []).map((h) => ({ id: DATA.kit!, color: DATA.color!, hero: h, index: 0 }))).map((k, index) => ({ ...k, index }))
  const N = KITS.length
  if (!N) return NONE
  const hero = {
    index: 0,
    timer: 0 as ReturnType<typeof setTimeout> | 0,
    onScreen: true,
    widths: null as number[] | null,
    scrambleTimer: 0 as ReturnType<typeof setInterval> | 0,
    stage: null as Stage | null,
    opts: null as StageOptions | null,
    mode: '',
  }
  const heroKit = (i: number) => KITS[i % N]
  const replayKits = () => KITS.filter((k) => k.hero.replay)
  const heroActive = () => hero.onScreen && !document.hidden && !ROOT.classList.contains('filtered')

  // The kit row lights the kit the stage is showing, and its caption follows along.
  function syncKitRow() {
    const blocks = $('#blocks')
    if (!blocks || !IS_HOME) return
    const showing = !ROOT.classList.contains('filtered') ? heroKit(hero.index) : null
    for (const a of $$<HTMLElement>('.kcard', blocks)) a.classList.toggle('on', Boolean(showing) && a.dataset.kit === showing!.id)
    const cap = $('#sync')
    if (cap) cap.innerHTML = showing ? `&uarr; ${pad(showing.index + 1)} / ${pad(N)} &middot; ${esc(showing.id)}.run(showcase.yaml) &rarr; <span class="ok">ok</span>` : ''
  }

  // Shows kit `i` in the slot's tick, the kit row and the stage: its sample, its first commands.
  function heroShow(i: number) {
    const kit = heroKit(i)
    const h = kit.hero
    $('#run')!.style.setProperty('--c', kit.color)
    if (IS_HOME) {
      $('#slot')!.style.setProperty('--c', kit.color)
      $('#tick')!.style.setProperty('--c', kit.color)
      $('#tick-n')!.textContent = `${pad(kit.index + 1)} / ${pad(N)}`
      $('#tick-kit')!.textContent = `${kit.id} kit`
      $('#tick-count')!.innerHTML = `${esc(plural(kit.count ?? 0, 'sample'))}<span class="tcur"></span>`
      $('#run-label')!.innerHTML = `build &middot; <b>${esc(kit.id)}</b> kit`
    }
    // The commands strip (home and kit pages; one line in an embed): the sample's first commands.
    const strip = $('#strip')
    if (strip) strip.style.setProperty('--c', kit.color)
    const calls = $('#calls')
    if (calls && h.calls) {
      calls.innerHTML = callsHtml(h.calls)
      const rest = h.commands - h.calls.length
      setText('#strip-n', rest > 0 ? `+ ${plural(rest, 'more step')} · ${fmt(h.ms)} ms` : `${fmt(h.ms)} ms`)
    }
    setText('#hs-n', `${pad(kit.index + 1)} / ${pad(N)}`)
    setText('#emb-n', N > 1 ? `${pad(kit.index + 1)} / ${pad(N)}` : plural(h.commands, 'step'))
    const fill = $('#emb-fill')
    if (fill) fill.style.transform = 'scaleX(0)'
    setText('#run-saved', `saved → ${h.document} ✓`)
    setText('#run-stat', `${plural(h.commands, 'step')} · ${fmt(h.ms)} ms`)
    // In an embed the whole frame is one link to the kit page; it stays.
    for (const a of [$<HTMLAnchorElement>('#shot'), $<HTMLAnchorElement>('#shot-link')]) if (a && a.tagName === 'A') a.href = h.path
    const shot = $('#shot')!
    if (shot.tagName === 'A') shot.setAttribute('aria-label', `Open ${h.title}`)
    setText('#shot-title', h.title)
    const img = $<HTMLImageElement>('#shot-img')!
    const [w, hh] = h.thumbSize
    img.width = w
    img.height = hh
    img.alt = h.alt
    img.style.setProperty('--r', (w / hh).toFixed(4))
    if (img.getAttribute('src') !== h.poster) img.src = h.poster
    syncKitRow()
  }

  function preload(i: number) {
    const img = new Image()
    img.decoding = 'async'
    img.src = heroKit(i).hero.poster
  }
  function prefetchReplay(kit: HeroKit | undefined) {
    if (!kit || !kit.hero.replay || !window.fetch) return
    fetch(`${kit.hero.replay}trace.json`).catch(() => {})
    for (const n of ['00', '01']) {
      const im = new Image()
      im.src = `${kit.hero.replay}frames/${n}.webp`
    }
  }

  // Effect off: the headline rolls through the kits every few seconds and the stage shows each
  // kit's finished sample, still.
  function stillTick() {
    clearTimeout(hero.timer || undefined)
    hero.timer = 0
    if (hero.mode !== 'still' || REDUCED || !heroActive()) return
    hero.timer = setTimeout(() => {
      hero.timer = 0
      if (hero.mode !== 'still' || !heroActive()) return
      const next = (hero.index + 1) % N
      roll(next)
      heroShow(next)
      preload((next + 1) % N)
      stillTick()
    }, 4200)
  }

  // Effect on: the stage plays each kit's sample being built, then the headline rolls to the next
  // kit that has a replay.
  function nextReplayKit(from: number) {
    for (let k = 1; k <= N; k++) {
      const kit = heroKit(from + k)
      if (kit.hero.replay) return kit.index
    }
    return -1
  }
  // Each beat the strip shows the commands the actors are carrying out.
  function heroBeat(j: number, beat: Beat, trace: Trace) {
    const calls = $('#calls')
    if (!calls) return
    calls.innerHTML = beatChips(beat)
    setText('#strip-n', `beat ${pad(j + 1)} / ${pad(trace.beats.length)} · ${fmt(beat.at)} / ${plural(trace.commands, 'step')}`)
  }
  // The embed's compact status: commands run so far, and a progress line.
  function embedHud(st: StageState) {
    setText('#emb-n', `${fmt(st.at)} / ${fmt(st.commands)}`)
    const fill = $('#emb-fill')
    if (fill) fill.style.transform = `scaleX(${(st.at / st.commands).toFixed(4)})`
  }
  function heroEnd() {
    const n = nextReplayKit(hero.index)
    if (n < 0 || n === hero.index || !heroActive()) return true // play this one again
    roll(n)
    heroShow(n)
    heroStage(n)
    return false
  }
  function heroStage(i: number) {
    const kit = heroKit(i)
    loadStage()
      .then((KitionStage) => {
        if (hero.mode !== 'stage' || hero.index !== kit.index) return
        if (!hero.stage) {
          hero.opts = { skin: fxNow(), colors: palette(), hud: $('#hs-hud'), cap: $('#hs-cap'), loop: false, onBeat: heroBeat, onEnd: heroEnd, note: REPLAY_NOTE }
          // An embed is small and one of several on a page: no controls, fewer cursors, 1.5x pixels at most.
          if (IS_EMBED) Object.assign(hero.opts, { onHud: embedHud, actors: 5, dpr: 1.5 })
          hero.stage = KitionStage($('#shot')!, $<HTMLImageElement>('#shot-img')!, hero.opts)
        }
        hero.opts!.color = kit.color
        return hero.stage.load(kit.hero.replay!, kit.hero.trace).then(() => {
          if (hero.mode !== 'stage' || hero.index !== kit.index) return
          hero.stage!.play()
          if (IS_EMBED) signalParent(kit.id, 'playing')
          // Only now the next replay: until this one plays, it would compete for the connection.
          prefetchReplay(heroKit(nextReplayKit(hero.index)))
        })
      })
      .catch(() => heroMode('still'))
  }
  function heroMode(mode: string): void {
    if (hero.mode === mode) return
    hero.mode = mode
    clearTimeout(hero.timer || undefined)
    hero.timer = 0
    if (mode === 'still') {
      if (hero.stage) {
        hero.stage.destroy()
        hero.stage = null
      }
      heroShow(hero.index)
      if (!REDUCED && N > 1) preload((hero.index + 1) % N)
      stillTick()
      if (IS_EMBED) {
        const img = $<HTMLImageElement>('#shot-img')!
        const still = () => signalParent(heroKit(hero.index).id, 'still')
        if (img.complete) still()
        else {
          img.addEventListener('load', still, { once: true })
          img.addEventListener('error', still, { once: true })
        }
      }
      return
    }
    if (!heroKit(hero.index).hero.replay) {
      const n = nextReplayKit(hero.index)
      if (n < 0) return heroMode('still')
      roll(n)
      heroShow(n)
    }
    heroStage(hero.index)
  }

  function scramble(span: Element, text: string) {
    clearInterval(hero.scrambleTimer || undefined)
    let n = 0
    const steps = 10
    const mix = (fixed: number) => [...text].map((ch, i) => (i < fixed || ch === '.' ? ch : GLYPHS[Math.floor(Math.random() * GLYPHS.length)])).join('')
    span.textContent = mix(0)
    hero.scrambleTimer = setInterval(() => {
      n++
      if (n >= steps) {
        clearInterval(hero.scrambleTimer || undefined)
        span.textContent = text
        return
      }
      span.textContent = mix(Math.floor((text.length * n) / steps))
    }, 30)
  }

  // Rolls the slot to kit `i`; the reel ends on a copy of the first word, then snaps home.
  function roll(i: number) {
    const reel = $('#reel')
    const slot = $('#slot')
    hero.index = i
    if (!reel || !slot) return
    if (REDUCED || reel.children.length < 2) {
      reel.firstElementChild!.textContent = heroKit(i).word ?? ''
      return
    }
    const pos = i === 0 ? N : i
    reel.style.transition = ''
    reel.style.transform = `translateY(${(-pos * 1.52).toFixed(2)}em)`
    if (hero.widths) slot.style.width = `calc(${hero.widths[pos].toFixed(4)}em + .14em)`
    const span = reel.children[pos] as HTMLElement
    span.classList.remove('hit')
    void span.offsetWidth
    span.classList.add('hit')
    scramble(span, heroKit(i).word ?? '')
    slot.classList.remove('squash')
    void slot.offsetWidth
    slot.classList.add('squash')
    if (pos === N) {
      setTimeout(() => {
        reel.style.transition = 'none'
        reel.style.transform = 'translateY(0)'
        if (hero.widths) {
          slot.style.transition = 'none'
          slot.style.width = `calc(${hero.widths[0].toFixed(4)}em + .14em)`
        }
        void reel.offsetWidth
        slot.style.transition = ''
      }, 820)
    }
  }

  function measureReel() {
    const reel = $('#reel')!
    const fs = parseFloat(getComputedStyle(reel).fontSize)
    const ws = [...reel.children].map((s) => s.getBoundingClientRect().width / fs)
    if (fs > 0 && ws.length > 1 && ws.every((w) => w > 0)) {
      hero.widths = ws
      const pos = hero.index === 0 && reel.style.transform.includes(String(-N * 1.52)) ? N : hero.index
      $('#slot')!.style.width = `calc(${ws[pos].toFixed(4)}em + .14em)`
    }
  }

  // The page carries the first kit's word; the reel gets the rest, and the first again to end on.
  const reel = $('#reel')
  if (!REDUCED && reel) reel.insertAdjacentHTML('beforeend', [...KITS.slice(1), KITS[0]].map((k) => `<span>${esc(k.word)}</span>`).join(''))
  syncKitRow()
  const canStage = replayKits().length > 0 && document.body.hasAttribute('data-stage')
  // The effect tabs sit over the stage (not in an embed, which follows the site's setting).
  if (canStage && $('#hs-top')) $('#hs-top')!.appendChild(fxControl('run-panel'))
  if (!REDUCED && reel) {
    measureReel()
    if (document.fonts) {
      void document.fonts.ready.then(measureReel)
      document.fonts.addEventListener?.('loadingdone', measureReel)
    }
    window.addEventListener('resize', measureReel)
  }
  const want = () => (canStage && fxNow() !== 'off' && !ROOT.classList.contains('filtered') ? 'stage' : 'still')
  if (hasIO()) {
    new IntersectionObserver(
      (entries) => {
        hero.onScreen = entries[0].isIntersecting
        if (hero.mode === 'still') stillTick()
      },
      { threshold: 0.15 },
    ).observe(heroEl)
  }
  document.addEventListener('visibilitychange', () => {
    if (hero.mode === 'still') stillTick()
  })
  document.addEventListener('fxchange', (e) => {
    const value = (e as CustomEvent<string>).detail
    if (value === 'off') return heroMode('still')
    if (hero.mode === 'stage' && hero.stage) {
      hero.stage.setSkin(value)
      hero.stage.play(true)
    } else heroMode(want())
  })
  heroMode(want())
  return { recheck: () => heroMode(want()), syncKitRow }
}
