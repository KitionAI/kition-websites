import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react'
import { claim } from '@kition-websites/content/claims/claims'
import { findKit } from '@kition-websites/content/kits/kits'
import { REPLAYS, type Replay } from '@kition-websites/content/pages/dev/dev-replay'

/**
 * One line of the replay's terminal. `frame` is the picture on the document side once the line is
 * out (-1: before the first group of commands); `wait` is how long the line stays the newest one.
 */
export interface ReplayLine {
  kind: 'you' | 'call' | 'cmd' | 'close' | 'back' | 'done'
  text: string
  /** The kit command, for `cmd` lines. */
  c?: string
  frame: number
  /** The chapter the line belongs to: 0 inspect, 1..n the command groups, n + 1 check and review. */
  chapter: number
  wait: number
}

/** `a` from the recorder, on one line: its newlines shown as `\n`. */
const oneLine = (a: string) => a.replace(/\n/g, '\\n')

/**
 * The recorded commands as the KHP calls an agent sends them (claim D43): `<kit>_inspect`, one
 * `<kit>_run` in a draft per recorded group of commands (the kit answers with a preview: the
 * recorded picture), then `<kit>_check` and `<kit>_draft_ready`, as kition-sdk
 * examples/agent-mcp/live.mjs does. The answers name what the tool returns, never a number the
 * recording does not have.
 */
export function replayLines(r: Replay): ReplayLine[] {
  const path = JSON.stringify(r.file)
  const tool = (name: string) => `${r.kit}_${name}`
  const out: ReplayLine[] = [
    { kind: 'you', text: r.goal, frame: -1, chapter: 0, wait: 1100 },
    { kind: 'call', text: `${tool('inspect')} { path: ${path} }`, frame: -1, chapter: 0, wait: 520 },
    { kind: 'back', text: 'the document as JSON: a new file', frame: -1, chapter: 0, wait: 650 },
  ]
  r.frames.forEach((f, i) => {
    const chapter = i + 1
    out.push({ kind: 'call', text: `${tool('run')} { path: ${path}, draft: true, steps: [`, frame: i - 1, chapter, wait: 380 })
    // A long group scrolls by quickly, a short one can be read: a group takes about two seconds.
    const gap = Math.round(Math.min(420, Math.max(70, 1700 / f.steps.length)))
    for (const s of f.steps) out.push({ kind: 'cmd', text: s.a ? oneLine(s.a) : '', c: s.c, frame: i - 1, chapter, wait: gap })
    out.push({ kind: 'close', text: '] }', frame: i - 1, chapter, wait: 260 })
    const n = f.steps.length
    out.push({ kind: 'back', text: `${n} ${n === 1 ? 'command' : 'commands'} run in the draft · preview`, frame: i, chapter, wait: 1500 })
  })
  const last = r.frames.length - 1
  const end = r.frames.length + 1
  out.push(
    { kind: 'call', text: `${tool('check')} { path: ${path}, draft: true }`, frame: last, chapter: end, wait: 520 },
    { kind: 'back', text: 'the kit’s diagnostics for the draft', frame: last, chapter: end, wait: 650 },
    { kind: 'call', text: `${tool('draft_ready')} { path: ${path} }`, frame: last, chapter: end, wait: 520 },
    { kind: 'back', text: 'state: ready', frame: last, chapter: end, wait: 420 },
    { kind: 'done', text: 'Draft ready — a person reviews and merges', frame: last, chapter: end, wait: 5200 },
  )
  return out
}

const kitName = (id: string) => id[0].toUpperCase() + id.slice(1)

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false)
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return
    const q = window.matchMedia('(prefers-reduced-motion: reduce)')
    setReduced(q.matches)
    const on = () => setReduced(q.matches)
    q.addEventListener?.('change', on)
    return () => q.removeEventListener?.('change', on)
  }, [])
  return reduced
}

/**
 * The hero's agent replay: a recorded agent session, a terminal of KHP calls on the left and the
 * document the kit rendered on the right, looping. The server renders the finished session (the
 * last picture and every call), so it reads without JavaScript; once the stage is on screen and
 * motion is allowed, it plays from the start. Hovering or focusing the stage pauses it; the
 * chapter buttons scrub. Under prefers-reduced-motion it stays on the finished session.
 */
export function AgentReplay({ replay, onTryLive, liveLabel }: { replay: Replay; onTryLive?: () => void; liveLabel?: string }) {
  const lines = useMemo(() => replayLines(replay), [replay])
  const chapters = replay.frames.length + 2
  const reduced = usePrefersReducedMotion()
  const root = useRef<HTMLDivElement>(null)
  const [pos, setPos] = useState(lines.length)
  const [playing, setPlaying] = useState(false)
  const [userPaused, setUserPaused] = useState(false)
  const [hold, setHold] = useState(false)
  // A press on Play wins over the pause that hovering the stage asks for.
  const [forced, setForced] = useState(false)
  const [visible, setVisible] = useState(false)
  const [hidden, setHidden] = useState(false)
  const started = useRef(false)

  // On screen? Plays only while it is, and only while the tab is shown.
  useEffect(() => {
    const el = root.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver((entries) => setVisible(entries.some((e) => e.isIntersecting)), { threshold: 0.35 })
    io.observe(el)
    const onVisibility = () => setHidden(document.hidden)
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      io.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [])

  // The first time it is on screen, with motion allowed: a moment on the finished session, then from the start.
  useEffect(() => {
    if (started.current || reduced || !visible || hold) return
    const t = window.setTimeout(() => {
      started.current = true
      setPos(1)
      setPlaying(true)
    }, 1400)
    return () => window.clearTimeout(t)
  }, [reduced, visible, hold])

  const running = playing && !userPaused && visible && !hidden && (!hold || forced)
  useEffect(() => {
    if (!running) return
    const wait = lines[Math.min(lines.length, Math.max(1, pos)) - 1].wait
    const t = window.setTimeout(() => setPos((p) => (p >= lines.length ? 1 : p + 1)), wait)
    return () => window.clearTimeout(t)
  }, [running, pos, lines])

  // The next picture, fetched before its turn.
  const shown = lines.slice(0, pos)
  const frame = shown.length ? shown[shown.length - 1].frame : -1
  const chapter = shown.length ? shown[shown.length - 1].chapter : 0
  useEffect(() => {
    if (!started.current) return
    const next = replay.frames[frame + 1]
    if (next) new Image().src = next.img
  }, [frame, replay])

  const jump = useCallback((ch: number) => {
    // The end of a chapter: its picture is out.
    let end = 0
    lines.forEach((l, i) => { if (l.chapter <= ch) end = i + 1 })
    started.current = true
    setPos(end)
  }, [lines])

  const toggle = () => {
    started.current = true
    if (running) {
      setUserPaused(true)
      return
    }
    if (pos >= lines.length) setPos(1)
    setPlaying(true)
    setUserPaused(false)
    setForced(true)
  }

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
    e.preventDefault()
    const next = Math.min(chapters - 1, Math.max(0, chapter + (e.key === 'ArrowRight' ? 1 : -1)))
    jump(next)
    root.current?.querySelector<HTMLButtonElement>(`[data-chapter="${next}"]`)?.focus()
  }

  const pic = replay.frames[Math.max(0, frame)]
  const prev = frame > 0 ? replay.frames[frame - 1] : null
  const done = pos >= lines.length
  const landscape = pic.w > pic.h
  const kit = findKit(replay.kit)
  const paused = !running && started.current && !reduced
  const chapterLabel = (i: number) => (i === 0 ? 'Inspect' : i === chapters - 1 ? 'Check and hand over' : `Step ${i}: ${replay.frames[i - 1].say}`)

  return (
    <div
      ref={root}
      className="dv-replay"
      translate="no"
      data-kit={replay.kit}
      data-done={done || undefined}
      data-playing={running || undefined}
      style={{ '--c': kit?.color ?? 'var(--accent)' } as CSSProperties}
      onPointerEnter={(e) => { if (e.pointerType === 'mouse') setHold(true) }}
      onPointerLeave={() => { setHold(false); setForced(false) }}
      onFocus={() => setHold(true)}
      onBlur={(e) => {
        if (e.currentTarget.contains(e.relatedTarget as Node | null)) return
        setHold(false)
        setForced(false)
      }}
    >
      <div className="dv-replay-body">
        <div className="dv-term" role="log" aria-label={`The KHP calls in the recorded ${kitName(replay.kit)} session`}>
          <div className="dv-term-scroll">
            <ol className="dv-term-lines">
              {shown.map((l, i) => (
                <li key={i} className={`dv-l dv-l-${l.kind}`}>
                  {l.kind === 'call' ? <><span className="dv-l-arrow" aria-hidden="true">→ </span>{l.text}</> : null}
                  {l.kind === 'back' ? <><span className="dv-l-arrow" aria-hidden="true">← </span>{l.text}</> : null}
                  {l.kind === 'cmd' ? <><b>{l.c}</b>{l.text ? <span> {l.text}</span> : null}</> : null}
                  {l.kind === 'close' || l.kind === 'you' ? l.text : null}
                  {l.kind === 'done' ? <><i aria-hidden="true" />{l.text}</> : null}
                </li>
              ))}
              {running && !done ? <li className="dv-l dv-l-caret" aria-hidden="true" /> : null}
            </ol>
          </div>
        </div>
        <figure className={['dv-doc', landscape ? 'is-wide' : 'is-tall', frame < 0 ? 'is-blank' : ''].filter(Boolean).join(' ')}>
          <div className="dv-doc-bar">
            <span className="dv-doc-name">{replay.file}</span>
            <span className={done ? 'dv-doc-state is-ready' : 'dv-doc-state'}>{done ? 'draft · ready for review' : frame < 0 ? 'new file' : 'draft'}</span>
          </div>
          <div className="dv-doc-pic">
            {prev ? <img className="dv-doc-under" src={prev.img} width={prev.w} height={prev.h} alt="" aria-hidden="true" decoding="async" /> : null}
            <img
              key={pic.img}
              className="dv-doc-img"
              src={pic.img}
              width={pic.w}
              height={pic.h}
              alt={`${replay.title}, as the ${kitName(replay.kit)} kit rendered it: ${pic.say}`}
              decoding="async"
              fetchPriority={replay.id === REPLAYS[0].id ? 'high' : undefined}
            />
            {done ? <span className="dv-doc-review"><i aria-hidden="true" />A person reviews</span> : null}
          </div>
          <figcaption className="dv-doc-cap" aria-live="polite">
            {frame < 0 ? 'Before: the file is empty' : `${frame + 1} / ${replay.frames.length} · ${pic.say}`}
          </figcaption>
        </figure>
      </div>
      <div className="dv-replay-ctl" onKeyDown={onKey}>
        <button type="button" className="dv-replay-play" onClick={toggle} aria-label={running ? 'Pause the replay' : 'Play the replay'}>
          {running ? <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 3h3v10H4zM9 3h3v10H9z" /></svg> : <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2.5v11l9-5.5z" /></svg>}
        </button>
        <div className="dv-chapters" role="group" aria-label="Replay steps">
          {Array.from({ length: chapters }, (_, i) => (
            <button
              key={i}
              type="button"
              data-chapter={i}
              className={i < chapter || done ? 'is-past' : i === chapter ? 'is-now' : undefined}
              aria-label={chapterLabel(i)}
              aria-current={i === chapter && !done ? 'step' : undefined}
              title={chapterLabel(i)}
              onClick={() => jump(i)}
            >
              <i />
            </button>
          ))}
        </div>
        <span className="dv-replay-status" aria-hidden="true">{paused ? 'Paused' : 'Recorded session'}</span>
        {onTryLive ? (
          <button type="button" className="dv-replay-live" onClick={onTryLive}>
            {liveLabel ?? 'Try the real editor'} <span aria-hidden="true">→</span>
          </button>
        ) : null}
      </div>
      <p className="dv-replay-src" data-claim="D43">
        {claim('D43').text} <span className="dv-replay-meta">{replay.sample} (commit {replay.commit}) · {replay.commands} commands · @kition/kits {replay.kits}</span>
      </p>
    </div>
  )
}

export { REPLAYS }
