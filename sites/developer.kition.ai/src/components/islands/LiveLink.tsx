import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react'
import { ProductFrame } from '@kition-websites/ui/components/sites/ProductFrame'
import { ClaimText } from '@kition-websites/ui/components/sites/ClaimText'
import { trackEvent } from '@kition-websites/ui/lib/analytics'
import { FLAGS } from '@kition-websites/content/claims/flags'
import { EMBED_DEMO_ORIGIN, DemoLinkError, requestDemoLink, type DemoLink, type DemoLinkFailure } from '@kition-websites/content/pages/dev/embed-demo'
import { LIVE_KITS, sampleThumbUrl } from '@kition-websites/content/kits/kits-origin'
import { KitPoster } from './posters'
import '../dev/dev.css'
import { thumbSize } from '../../lib/sample-thumb'

export type LiveLinkStatus = 'poster' | 'loading' | 'ready' | 'error'
type Failure = DemoLinkFailure | 'timeout'

/** How long the framed editor may take to say it is ready (the browser downloads the Note editor, about 7 MB). */
export const READY_TIMEOUT_MS = 90_000

const MESSAGES: Record<Failure, string> = {
  unreachable: 'The demo embed server isn’t reachable right now.',
  busy: 'The demo embed server is busy. Try again in a minute.',
  timeout: 'The framed editor didn’t open in time.',
}

const host = EMBED_DEMO_ORIGIN.replace(/^https?:\/\//, '')

export function LiveLink({
  height = 520,
  autostart = false,
  live = FLAGS.embedDemoLive,
  onStatus,
  onLink,
}: {
  height?: number
  /** Load on mount, or as soon as it turns true ("Open both"). */
  autostart?: boolean
  /** Whether the demo embed server runs for this build (FLAGS.embedDemoLive). */
  live?: boolean
  onStatus?: (status: LiveLinkStatus) => void
  /** The link in the frame, for the code under it. */
  onLink?: (link: DemoLink | null) => void
}) {
  const sample = LIVE_KITS.note.sample
  const [status, setStatus] = useState<LiveLinkStatus>('poster')
  const [failure, setFailure] = useState<Failure | null>(null)
  const [link, setLink] = useState<DemoLink | null>(null)
  const [saved, setSaved] = useState<string | null>(null)
  const frame = useRef<HTMLIFrameElement>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const run = useRef(0)
  const started = useRef(false)

  const clearTimer = () => {
    if (timer.current) clearTimeout(timer.current)
    timer.current = null
  }

  const start = useCallback(async () => {
    if (!live) return
    const attempt = ++run.current
    clearTimer()
    setStatus('loading')
    setFailure(null)
    setSaved(null)
    // A new frame each time: "Reopen" loads the editor page again, from a new link.
    setLink(null)
    trackEvent('live_kit_open', { kit: 'note-by-link' })
    try {
      const issued = await requestDemoLink()
      if (attempt !== run.current) return
      setLink(issued)
      timer.current = setTimeout(() => {
        if (attempt !== run.current) return
        setFailure('timeout')
        setStatus('error')
        setLink(null)
      }, READY_TIMEOUT_MS)
    } catch (error) {
      if (attempt !== run.current) return
      console.error('LiveLink:', error)
      setFailure(error instanceof DemoLinkError ? error.reason : 'unreachable')
      setStatus('error')
      setLink(null)
      trackEvent('live_kit_error', { kit: 'note-by-link' })
    }
  }, [live])

  useEffect(() => {
    const listen = (event: MessageEvent) => {
      if (event.origin !== EMBED_DEMO_ORIGIN || !frame.current || event.source !== frame.current.contentWindow) return
      const data = event.data as { kitionDocument?: number; event?: string; version?: string } | null
      if (data?.kitionDocument !== 1) return
      if (data.event === 'ready') {
        clearTimer()
        setStatus('ready')
        trackEvent('live_kit_ready', { kit: 'note-by-link' })
      } else if (data.event === 'saved' && typeof data.version === 'string') {
        setSaved(data.version)
      }
    }
    window.addEventListener('message', listen)
    return () => window.removeEventListener('message', listen)
  }, [])

  useEffect(() => () => {
    run.current += 1
    clearTimer()
  }, [])
  useEffect(() => onStatus?.(status), [onStatus, status])
  useEffect(() => onLink?.(link), [onLink, link])

  useEffect(() => {
    if (!autostart || started.current || !live) return
    started.current = true
    void start()
  }, [autostart, live, start])

  const framed = (status === 'loading' || status === 'ready') && link
  return (
    <div className="lk lk-link" data-kit="note" data-status={live ? status : 'off'} translate="no">
      <ProductFrame title={live ? `${host} · ${sample.file}` : `by link · ${sample.file}`}>
        <div className="lk-stage" style={{ '--lk-h': `${height}px` } as CSSProperties}>
          {!framed ? (
            <div className="lk-poster">
              <KitPoster kit="note" />
              <img className="lk-poster-thumb" src={sampleThumbUrl(sample)} alt="" {...thumbSize(sample)} loading="lazy" decoding="async" onError={(e) => { e.currentTarget.hidden = true }} />
              <div className="lk-cover">
                {live ? (
                  <>
                    {status === 'error' && failure ? <p className="lk-msg" role="alert">{MESSAGES[failure]}</p> : null}
                    <button type="button" className="btn btn-primary" onClick={() => void start()} disabled={status === 'loading'}>
                      {status === 'error' ? 'Try again' : 'Try it live'}
                    </button>
                    <span className="lk-note">Frames {sample.file} from the demo embed server ({host}). Downloads about {LIVE_KITS.note.sizeMb} MB.</span>
                  </>
                ) : (
                  <span className="lk-note lk-note-off"><ClaimText id="D48" /></span>
                )}
              </div>
            </div>
          ) : null}
          {framed ? (
            <iframe
              ref={frame}
              className="lk-frame"
              src={link.url}
              title={`${sample.file} in the Note editor, embedded by link`}
              allow="clipboard-read; clipboard-write; fullscreen"
              data-testid="livelink-frame"
            />
          ) : null}
          {status === 'loading' ? (
            <div className="lk-loading" role="status">
              <span className="lk-spin" aria-hidden="true" />
              {link ? `Loading the Note editor from ${host} (about ${LIVE_KITS.note.sizeMb} MB to download)…` : 'Asking the demo server for a signed link…'}
            </div>
          ) : null}
        </div>
        {status === 'ready' ? (
          <div className="lk-bar">
            <span>{saved ? `Saved on ${host} as ${saved}.` : 'Edits save to your copy on the demo server (Save in the editor).'}</span>
            <button type="button" className="lk-dl" onClick={() => void start()} title="Ask for a new signed link to your copy and frame it again">Reopen</button>
          </div>
        ) : null}
      </ProductFrame>
    </div>
  )
}
