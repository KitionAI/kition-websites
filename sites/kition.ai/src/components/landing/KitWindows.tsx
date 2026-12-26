import HOME from '@kition-websites/content/locales/en/home.json'
import { fmt } from '@kition-websites/content/locales/format'
import { rich } from '@kition-websites/ui/i18n/rich'
import { memo, useCallback, useEffect, useRef, useState, type CSSProperties } from 'react'
import { SITE_LINKS } from '@kition-websites/content/site/site-links'
import { findKit } from '@kition-websites/content/kits/kits'
import { readSignal } from '../../lib/showcase/embed-signal'

/** The kits shown as live windows, in order (owner: motion, photo, pdf and slide first). */
export const KIT_WINDOW_IDS = ['motion', 'photo', 'pdf', 'slide', 'scene', 'sheet'] as const

/**
 * The Showcase is a section of kition.ai at kition.ai/showcase. Its embed pages are framed
 * same-origin, so the frame source is the showcase link's path, not its full URL.
 */
const SHOWCASE_PATH = new URL(SITE_LINKS.showcase).pathname.replace(/\/$/, '')
export const showcaseEmbedSrc = (kit: string) => `${SHOWCASE_PATH}/embed/${kit}`
export const showcaseKitHref = (kit: string) => `${SITE_LINKS.showcase}/${kit}`

/** A window's picture: the first sample its embed plays, as the embed shows it (its WebP). */
export interface KitWindowPoster {
  src: string
  width: number
  height: number
  alt: string
}
export type KitWindowPosters = Partial<Record<string, KitWindowPoster>>

/** At most this many frames load at once; the next one mounts when one of them shows. */
export const FRAME_SLOTS = 2
/** A frame that loaded but never said its stage shows (an older embed) is shown this long after. */
export const LOAD_GRACE_MS = 1500
/** A frame still loading after this long gives its slot to the next window; it shows when it can. */
export const SLOT_TIMEOUT_MS = 12000
/** How near the viewport a window's frame may mount. */
const NEAR = '300px 0px'

/**
 * A window's frame: `none` (the picture alone), `loading` (mounted, hidden, holding a slot),
 * `waiting` (mounted, hidden, its slot given up), `live` (shown over the picture) or `failed`
 * (removed: the picture stays, a link to the kit's samples).
 */
export type FramePhase = 'none' | 'loading' | 'waiting' | 'live' | 'failed'

const WINDOWS = KIT_WINDOW_IDS.map((id) => {
  const kit = findKit(id)
  if (!kit) throw new Error(`KitWindows: unknown kit ${id}`)
  return kit
})

/**
 * Which windows mount their frame now: free slots go to windows whose picture is in (or failed to
 * load), those in the viewport before those only near it, in page order.
 */
export function nextToMount(phases: FramePhase[], near: boolean[], inView: boolean[], pictured: boolean[], slots = FRAME_SLOTS): number[] {
  const free = slots - phases.filter((p) => p === 'loading').length
  if (free <= 0) return []
  const ready = phases.map((p, i) => i).filter((i) => phases[i] === 'none' && near[i] && pictured[i])
  return [...ready.filter((i) => inView[i]), ...ready.filter((i) => !inView[i])].slice(0, free)
}

/** The section's words and each kit's line, in the page's language (an island: its props carry them). */
export interface KitWindowsCopy { windows: typeof HOME.windows; blurbs?: Record<string, string>; showcase?: string }
const KIT_WINDOWS_EN: KitWindowsCopy = { windows: HOME.windows }

interface WindowProps {
  copy: KitWindowsCopy
  id: string
  color: string
  blurb: string
  poster?: KitWindowPoster
  phase: FramePhase
  frameRef: (el: HTMLIFrameElement | null) => void
  onPicture: () => void
  onFrameLoad: (frame: HTMLIFrameElement) => void
}

/**
 * One kit window: a frame in the kit colour around the Showcase replay of that kit. The page has
 * the replay's first picture in it (laid out as the embed lays it out), so the window shows the
 * document before any script runs; the replay's frame fades in over it once its stage shows.
 */
const KitWindow = memo(function KitWindow({ copy, id, color, blurb, poster, phase, frameRef, onPicture, onFrameLoad }: WindowProps) {
  const img = useRef<HTMLImageElement>(null)
  // The picture may have loaded before the page's script ran.
  useEffect(() => {
    if (img.current?.complete) onPicture()
  }, [onPicture])
  const framed = phase === 'loading' || phase === 'waiting' || phase === 'live'
  return (
    <li className="kwin" style={{ '--c': color } as CSSProperties}>
      <div className="kwin-bar">
        <span className="kwin-dot" aria-hidden="true" />
        <h3 className="kwin-name">{id}</h3>
        <span className="kwin-live label" aria-hidden="true">Replay</span>
      </div>
      <div className="kwin-stage" data-frame={phase} translate="no">
        {poster ? (
          <a className="kwin-pic" href={showcaseKitHref(id)} tabIndex={-1}>
            <span className="kwin-pic-box">
              <img
                ref={img}
                src={poster.src}
                width={poster.width}
                height={poster.height}
                alt={poster.alt}
                style={{ '--r': (poster.width / poster.height).toFixed(4) } as CSSProperties}
                loading="lazy"
                decoding="async"
                onLoad={onPicture}
                onError={onPicture}
              />
            </span>
            <span className="kwin-pic-bar" aria-hidden="true" />
          </a>
        ) : (
          <span className="kwin-skel" aria-hidden="true"><i /><i /><i /></span>
        )}
        {framed && (
          <iframe
            ref={frameRef}
            src={showcaseEmbedSrc(id)}
            title={fmt(copy.windows.frame, { kit: id })}
            loading="lazy"
            onLoad={(e) => onFrameLoad(e.currentTarget)}
          />
        )}
      </div>
      <p className="kwin-blurb">{blurb}{copy.blurbs ? '' : '.'}</p>
      <a href={showcaseKitHref(id)} className="kwin-more">{fmt(copy.windows.more, { kit: id })}</a>
    </li>
  )
})

/**
 * Six small windows, each playing a Showcase replay of a kit building a document. Each window has
 * its replay's first picture in the prerendered page. The frames mount only near the viewport,
 * FRAME_SLOTS at a time (the windows in view first, each once its picture is in), and each shows
 * as soon as its embed says its stage shows a picture (lib/showcase/embed-signal.ts), not when every
 * file of the frame has loaded. A frame that never says so is shown LOAD_GRACE_MS after its load
 * event; one that fails is removed, and the window keeps its picture, which links to the kit's
 * samples. The replay in a frame pauses while its window is out of view (stage.js).
 */
export const KitWindows = memo(function KitWindows({ posters = {}, copy = KIT_WINDOWS_EN }: { posters?: KitWindowPosters; copy?: KitWindowsCopy }) {
  const w = copy.windows
  const ref = useRef<HTMLElement>(null)
  const [phases, setPhases] = useState<FramePhase[]>(() => WINDOWS.map(() => 'none'))
  const [near, setNear] = useState<boolean[]>(() => WINDOWS.map(() => false))
  const [inView, setInView] = useState<boolean[]>(() => WINDOWS.map(() => false))
  const [pictured, setPictured] = useState<boolean[]>(() => WINDOWS.map((k) => !posters[k.id]))
  const frames = useRef<Array<HTMLIFrameElement | null>>(WINDOWS.map(() => null))
  const timers = useRef<Array<ReturnType<typeof setTimeout>>>([])

  const setPhase = useCallback((i: number, to: FramePhase, from?: FramePhase[]) => {
    setPhases((ps) => (from && !from.includes(ps[i]) ? ps : ps[i] === to ? ps : ps.map((p, k) => (k === i ? to : p))))
  }, [])
  const later = useCallback((fn: () => void, ms: number) => {
    timers.current.push(setTimeout(fn, ms))
  }, [])

  // Which windows are near the viewport, and which are in it.
  useEffect(() => {
    const items = [...(ref.current?.querySelectorAll<HTMLElement>('.kwin') ?? [])]
    if (typeof IntersectionObserver === 'undefined') {
      setNear(WINDOWS.map(() => true))
      setInView(WINDOWS.map(() => true))
      return
    }
    const watch = (rootMargin: string, set: typeof setNear) => {
      const io = new IntersectionObserver((es) => {
        set((was) => {
          const next = [...was]
          for (const e of es) {
            const i = items.indexOf(e.target as HTMLElement)
            if (i >= 0) next[i] = e.isIntersecting
          }
          return next.every((v, i) => v === was[i]) ? was : next
        })
      }, { rootMargin })
      for (const el of items) io.observe(el)
      return io
    }
    const ios = [watch(NEAR, setNear), watch('0px', setInView)]
    return () => ios.forEach((io) => io.disconnect())
  }, [])

  // A frame's embed says its stage shows: the frame fades in over the picture.
  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (!readSignal(e)) return
      const i = frames.current.findIndex((f) => f?.contentWindow === e.source)
      if (i >= 0) setPhase(i, 'live', ['loading', 'waiting'])
    }
    window.addEventListener('message', onMessage)
    const pending = timers.current
    return () => {
      window.removeEventListener('message', onMessage)
      pending.forEach(clearTimeout)
    }
  }, [setPhase])

  // Free slots go to the next windows.
  useEffect(() => {
    const go = nextToMount(phases, near, inView, pictured)
    if (!go.length) return
    setPhases((ps) => ps.map((p, i) => (go.includes(i) && p === 'none' ? 'loading' : p)))
    for (const i of go) later(() => setPhase(i, 'waiting', ['loading']), SLOT_TIMEOUT_MS)
  }, [phases, near, inView, pictured, later, setPhase])

  const onPicture = useCallback((i: number) => setPictured((was) => (was[i] ? was : was.map((v, k) => v || k === i))), [])
  // The frame loaded: an embed is shown (if it has not said so already, after a grace); anything
  // else in its place (an error page) is removed.
  const onFrameLoad = useCallback((i: number, frame: HTMLIFrameElement) => {
    let doc: Document | null = null
    try {
      doc = frame.contentDocument
    } catch {
      doc = null
    }
    if (doc && doc.URL === 'about:blank') return
    if (!doc || !doc.getElementById('run')) return setPhase(i, 'failed', ['loading', 'waiting'])
    later(() => setPhase(i, 'live', ['loading', 'waiting']), LOAD_GRACE_MS)
  }, [later, setPhase])

  const handlers = useRef(WINDOWS.map((_, i) => ({
    frameRef: (el: HTMLIFrameElement | null) => { frames.current[i] = el },
    onPicture: () => onPicture(i),
    onFrameLoad: (f: HTMLIFrameElement) => onFrameLoad(i, f),
  })))

  return (
    <section id="live" className="pad-y wrap kwins" aria-labelledby="kwins-title" ref={ref}>
      <div className="grid sec-head" data-rv="">
        <div className="label">{w.label}</div>
        <h2 className="d" id="kwins-title">{rich(w.title)}</h2>
        <p className="lede">
          {w.lede}{' '}
          <a href={copy.showcase ?? SITE_LINKS.showcase} className="kwins-all">{w.all}</a>
        </p>
      </div>
      <ul className="kwin-grid" data-rv="">
        {WINDOWS.map((k, i) => (
          <KitWindow key={k.id} copy={copy} id={k.id} color={k.color} blurb={copy.blurbs?.[k.id] ?? k.blurb} poster={posters[k.id]} phase={phases[i]} {...handlers.current[i]} />
        ))}
      </ul>
    </section>
  )
})
