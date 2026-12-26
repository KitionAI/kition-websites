// A sample page: the animated preview (on hover, or pinned by its button), the replay of the build
// ("Watch it build", with the Steps following the beats), and the Steps' copy button.
import { $, hasIO, reducedMotion } from './dom'
import { fxControl, fxNow } from './fx'
import { REPLAY_NOTE, loadStage, palette, type Beat, type Stage, type StageState, type Trace } from './stage-loader'

/** The preview button plays the animated preview in place of the picture, as hovering does. */
export function initPreview(): void {
  const view = $('#view')
  const button = $('#playbtn')
  if (!view || !button) return
  const img = $<HTMLImageElement>('img', view)!
  const show = (on: boolean) => {
    const want = on ? view.dataset.preview! : view.dataset.thumb!
    if (img.getAttribute('src') !== want) img.setAttribute('src', want)
    view.classList.toggle('playing', on)
  }
  const pinned = () => button.getAttribute('aria-pressed') === 'true'
  button.addEventListener('click', () => {
    const on = !pinned()
    button.setAttribute('aria-pressed', String(on))
    button.textContent = on ? 'Show the still' : 'Play preview'
    show(on)
  })
  view.addEventListener('mouseenter', () => {
    if (!view.classList.contains('stg-on')) show(true)
  })
  view.addEventListener('mouseleave', () => show(pinned()))
}

/**
 * A sample's replay: "Watch it build" plays it in place of the picture, with the effect tabs and the
 * replay's status under it; the Steps panel follows the beats, and a step seeks to its beat. On a
 * wide screen, a playing replay scrolled away while the Steps are in view goes on in a small
 * picture-in-picture at the corner, so the lines and the document can be watched together;
 * otherwise it pauses off screen (stage.js).
 */
export function initReplay(): void {
  const view = $('#view')
  if (!view || !view.dataset.replay || !document.body.hasAttribute('data-stage')) return
  const img = $<HTMLImageElement>('img', view)!
  const bar = $('#vbar')!
  const dock = $('#vdock')
  const watch = document.createElement('button')
  watch.type = 'button'
  watch.className = 'watchbtn'
  watch.setAttribute('aria-pressed', 'false')
  watch.innerHTML = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5 3l8 5-8 5z"/></svg><span>Watch it build</span>'
  bar.appendChild(watch)
  bar.appendChild(fxControl('view'))
  const pre = $<HTMLPreElement>('.code pre[data-steps]')
  const lines: Array<[number, number]> = pre ? JSON.parse(pre.dataset.steps!) : []
  const col = view.parentElement!
  const wide = window.matchMedia('(min-width: 1100px)')
  const seen = { col: true, steps: false }
  let pip = false
  let pipShut = false
  let pipBar: HTMLElement | null = null
  let band: HTMLElement | null = null
  let stage: Stage | null = null
  let trace: Trace | null = null

  function setPip(on: boolean) {
    if (on === pip) return
    pip = on
    if (on) {
      col.style.minHeight = `${col.offsetHeight}px`
      if (!pipBar) {
        pipBar = document.createElement('div')
        pipBar.className = 'pipbar'
        pipBar.innerHTML = '<button type="button" class="stg-btn" data-p="play" aria-label="Pause the replay"><svg viewBox="0 0 16 16" aria-hidden="true"><path class="i-pause" d="M4.5 3h2.4v10H4.5zM9.1 3h2.4v10H9.1z"/><path class="i-play" d="M5 3l8 5-8 5z"/></svg></button><span class="stg-track"><span class="stg-fill"></span></span><button type="button" class="stg-btn" data-p="close" aria-label="Close the picture-in-picture"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" stroke-width="1.8" fill="none"/></svg></button>'
        pipBar.addEventListener('click', (e) => {
          const b = (e.target as Element).closest<HTMLElement>('button')
          if (!b || !stage) return
          if (b.dataset.p === 'close') {
            pipShut = true
            stage.pause()
            setPip(false)
          } else if (stage.playing()) stage.pause()
          else stage.play(true)
        })
        view!.appendChild(pipBar)
      }
    }
    view!.classList.toggle('pip', on)
    if (!on) col.style.minHeight = ''
    if (stage) stage.relayout()
  }
  function pipCheck() {
    if (seen.col) pipShut = false
    setPip(Boolean(stage && stage.playing() && wide.matches && !pipShut && !seen.col && seen.steps))
  }
  function pipHud(st: StageState) {
    if (pipBar) {
      $('.stg-fill', pipBar)!.style.transform = `scaleX(${(st.at / st.commands).toFixed(4)})`
      const b = $('[data-p="play"]', pipBar)!
      b.classList.toggle('paused', st.paused)
      b.setAttribute('aria-label', st.paused ? 'Play the replay' : 'Pause the replay')
    }
    pipCheck()
  }
  if (hasIO()) {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) seen[e.target === col ? 'col' : 'steps'] = e.isIntersecting
        pipCheck()
      },
      { threshold: 0.05 },
    )
    io.observe(col)
    if (pre) io.observe(pre.closest('.code')!)
    wide.addEventListener?.('change', pipCheck)
  }
  const color = getComputedStyle(view).getPropertyValue('--c').trim() || palette()[0]
  const metrics = () => {
    const cs = getComputedStyle(pre!)
    return { lh: parseFloat(cs.lineHeight) || 21, top: parseFloat(cs.paddingTop) || 16 }
  }
  function highlight(j: number, beat: Beat) {
    if (!pre || !lines.length || !trace) return
    const from = j > 0 ? trace.beats[j - 1].at : 0
    // A long recipe's page lists only its first steps: a beat past them has no lines to mark.
    if (from >= lines.length) {
      if (band) band.hidden = true
      return
    }
    const a = lines[Math.min(from, lines.length - 1)]
    const b = lines[Math.min(beat.at, lines.length) - 1]
    if (!a || !b) return
    if (!band) {
      band = document.createElement('span')
      band.className = 'beatband'
      band.setAttribute('aria-hidden', 'true')
      pre.appendChild(band)
    }
    const { lh, top } = metrics()
    const y = top + a[0] * lh
    const h = (b[1] - a[0] + 1) * lh
    band.style.transform = `translateY(${y}px)`
    band.style.height = `${h}px`
    band.hidden = false
    if (y < pre.scrollTop || y + Math.min(h, pre.clientHeight * 0.6) > pre.scrollTop + pre.clientHeight) pre.scrollTo({ top: Math.max(0, y - 24), behavior: reducedMotion() ? 'auto' : 'smooth' })
  }
  function start() {
    if (stage) return
    view!.classList.add('replaying')
    watch.setAttribute('aria-pressed', 'true')
    watch.lastChild!.textContent = 'Show the result'
    if (pre) pre.classList.add('seekable')
    loadStage()
      .then((KitionStage) => {
        if (!view!.classList.contains('replaying')) return
        stage = KitionStage(view!, img, { skin: fxNow(), colors: palette(), color, hud: dock, loop: true, onBeat: highlight, onHud: pipHud, note: REPLAY_NOTE })
        return stage.load(view!.dataset.replay!).then((s) => {
          trace = s.trace
          if (stage) stage.play(true)
        })
      })
      .catch(() => stop())
  }
  function stop() {
    setPip(false)
    if (stage) {
      stage.destroy()
      stage = null
    }
    view!.classList.remove('replaying')
    watch.setAttribute('aria-pressed', 'false')
    watch.lastChild!.textContent = 'Watch it build'
    if (band) band.hidden = true
    if (pre) pre.classList.remove('seekable')
  }
  watch.addEventListener('click', () => (stage || view.classList.contains('replaying') ? stop() : start()))
  document.addEventListener('fxchange', (e) => {
    const value = (e as CustomEvent<string>).detail
    if (value === 'off') stop()
    else if (stage) {
      stage.setSkin(value)
      stage.play(true)
    } else start()
  })
  if (pre) {
    pre.addEventListener('click', (e) => {
      if (!stage || !trace || String(window.getSelection?.() ?? '').length) return
      const { lh, top } = metrics()
      const line = Math.floor((e.clientY - pre.getBoundingClientRect().top + pre.scrollTop - top) / lh)
      const step = lines.findIndex(([a, b]) => line >= a && line <= b)
      if (step < 0) return
      const beat = trace.beats.findIndex((b) => b.at > step)
      if (beat >= 0) {
        stage.seek(beat)
        stage.play(true)
      }
    })
  }
}

/** The Steps' copy button. */
export function initCopy(): void {
  const button = $('#copy')
  const code = $('.code pre code')
  if (!button || !code) return
  button.addEventListener('click', () => {
    const text = code.textContent ?? ''
    const done = () => {
      button.textContent = 'Copied ✓'
      button.classList.add('ok')
      setTimeout(() => {
        button.textContent = 'Copy'
        button.classList.remove('ok')
      }, 1600)
    }
    const fallback = () => {
      const ta = document.createElement('textarea')
      ta.value = text
      ta.setAttribute('readonly', '')
      ta.style.position = 'fixed'
      ta.style.opacity = '0'
      document.body.appendChild(ta)
      ta.select()
      try {
        document.execCommand('copy')
        done()
      } catch {
        button.textContent = 'Select and copy'
      }
      ta.remove()
    }
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(done, fallback)
    else fallback()
  })
}
