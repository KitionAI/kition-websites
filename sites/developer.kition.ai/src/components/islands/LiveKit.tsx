import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react'
import { ProductFrame } from '@kition-websites/ui/components/sites/ProductFrame'
import { trackEvent } from '@kition-websites/ui/lib/analytics'
import { LIVE_KITS, embedUrl, kitPackageUrl, sampleThumbUrl, sampleUrl, type KitSample, type LiveKitId } from '@kition-websites/content/kits/kits-origin'
import { loadEmbed, type EmbedEditorHandle, type EmbedModule, type EmbedStorage } from './embed-loader'
import { KitPoster } from './posters'
import '../dev/dev.css'
import { thumbSize } from '../../lib/sample-thumb'

export type LiveKitStatus = 'poster' | 'loading' | 'ready' | 'error'
type Status = LiveKitStatus

/** The sample in memory: read answers it, write keeps the latest bytes for "Download". */
export class MemoryFile {
  bytes: Uint8Array
  version = 1

  constructor(
    readonly id: string,
    readonly name: string,
    bytes: Uint8Array,
  ) {
    this.bytes = bytes
  }

  storage(embed: Pick<EmbedModule, 'EmbedConflictError'>, onCreate: (name: string, bytes: Uint8Array) => void): EmbedStorage {
    const current = () => `v${this.version}`
    return {
      read: async (fileId) => {
        if (fileId !== this.id) throw new Error(`no file ${fileId}`)
        return { bytes: this.bytes.slice(), version: current() }
      },
      stamp: async (fileId) => (fileId === this.id ? current() : null),
      write: async (fileId, bytes, { expectedVersion }) => {
        if (fileId !== this.id) throw new Error(`no file ${fileId}`)
        if (expectedVersion !== null && expectedVersion !== current()) throw new embed.EmbedConflictError(fileId, current())
        this.bytes = bytes.slice()
        this.version += 1
        return { version: current() }
      },
      // An export or a saved copy: nowhere to keep it here, so the visitor gets it as a download.
      create: async (name, bytes) => {
        onCreate(name, bytes)
        return { fileId: `export-${crypto.randomUUID()}`, name, version: 'v1' }
      },
    }
  }

  /** A viewer's storage: read and stamp answer, and a write or a new file is refused (a viewer writes nothing). */
  viewStorage(): EmbedStorage {
    const full = this.storage({ EmbedConflictError: Error }, () => {})
    const refuse = async () => {
      throw new Error('read-only: this file is open in a viewer')
    }
    return { read: full.read, stamp: full.stamp, write: refuse, create: refuse }
  }
}

/** Whether `bytes` (a zip) names `entry`: zip entry names are stored as plain text. */
const zipHas = (bytes: Uint8Array, entry: string) => {
  const needle = new TextEncoder().encode(entry)
  outer: for (let i = 0; i <= bytes.length - needle.length; i++) {
    for (let j = 0; j < needle.length; j++) if (bytes[i + j] !== needle[j]) continue outer
    return true
  }
  return false
}

/**
 * The name to download the bytes as. The Slide editor saves its native `.kslide` even for a
 * `.pptx` (kition-sdk kit-editor saves without the file name), so name what it wrote truthfully.
 */
export function downloadName(kit: LiveKitId, name: string, bytes: Uint8Array) {
  if (kit === 'slide' && /\.pptx$/i.test(name) && !zipHas(bytes, 'ppt/presentation.xml')) return name.replace(/\.pptx$/i, '.kslide')
  return name
}

function download(name: string, bytes: Uint8Array, type: string) {
  const url = URL.createObjectURL(new Blob([bytes as BlobPart], { type }))
  const a = document.createElement('a')
  a.href = url
  a.download = name
  document.body.append(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function LiveKit({
  kit,
  sample = LIVE_KITS[kit].sample,
  height = 560,
  autoload = false,
  autostart = false,
  file: own,
  onStatus,
  coverAt = 'center',
  mode = 'edit',
  onEditor,
}: {
  kit: LiveKitId
  /** A kition-showcase sample under /samples/ on the kits origin; the kit's default sample by default. */
  sample?: KitSample
  height?: number
  /** Load when the frame scrolls into view instead of waiting for the click. */
  autoload?: boolean
  /** Load on mount: for a frame the visitor has just asked for (a kit switch, an opened file). */
  autostart?: boolean
  /** The visitor's own file, opened in place of the sample; never leaves the browser. */
  file?: { name: string; bytes: Uint8Array }
  onStatus?: (status: LiveKitStatus) => void
  /** Where "Try it live" sits on the poster: a tall frame keeps it near the top, clear of the cookie banner. */
  coverAt?: 'center' | 'top'
  /**
   * `view`: Kition Viewer (developer.kition.ai/viewer): the kit opens the file read-only
   * (`permissions: { mode: 'view' }`) with no ribbon tabs (`ui: { toolbar: 'none' }`), and the
   * storage refuses every write.
   */
  mode?: 'edit' | 'view'
  /** The mounted editor once the document is open (for its agent port), and null when it closes. */
  onEditor?: (editor: EmbedEditorHandle | null) => void
}) {
  const viewing = mode === 'view'
  // Kept in a ref: a new callback each render must not close the open editor.
  const editorListener = useRef(onEditor)
  editorListener.current = onEditor
  const name = own?.name ?? sample.file
  const pkg = LIVE_KITS[kit]
  const [status, setStatus] = useState<Status>('poster')
  const host = useRef<HTMLDivElement>(null)
  const frame = useRef<HTMLDivElement>(null)
  const editor = useRef<EmbedEditorHandle | null>(null)
  const file = useRef<MemoryFile | null>(null)
  const dirty = useRef(false)
  const run = useRef(0)
  const started = useRef(false)

  const close = useCallback(() => {
    run.current += 1
    started.current = false
    editor.current?.destroy()
    editor.current = null
    editorListener.current?.(null)
  }, [])

  const start = useCallback(async () => {
    if (status === 'loading' || status === 'ready' || !host.current) return
    const attempt = ++run.current
    setStatus('loading')
    trackEvent('live_kit_open', { kit })
    try {
      const [embed, bytes] = await Promise.all([
        loadEmbed(embedUrl()),
        own
          ? own.bytes.slice()
          : fetch(sampleUrl(sample)).then(async (response) => {
              if (!response.ok) throw new Error(`sample ${sample.kit}/${sample.slug}: HTTP ${response.status}`)
              return new Uint8Array(await response.arrayBuffer())
            }),
      ])
      if (attempt !== run.current || !host.current) return
      const memory = new MemoryFile(own ? `own-${kit}` : `sample-${kit}`, name, bytes)
      file.current = memory
      const mounted = await embed.KitionEmbed.mount(host.current, {
        kit: { id: pkg.id, url: kitPackageUrl(kit) },
        file: { id: memory.id, name: memory.name },
        storage: viewing ? memory.viewStorage() : memory.storage(embed, (name, created) => download(name, created, 'application/octet-stream')),
        ...(viewing ? { permissions: { mode: 'view' as const }, ui: { toolbar: 'none' as const } } : {}),
        locale: 'en-US',
        theme: { colorScheme: 'dark' },
        timeoutMs: 90_000,
      })
      if (attempt !== run.current) return mounted.destroy()
      editor.current = mounted
      dirty.current = false
      mounted.on('changed', (change) => {
        dirty.current = Boolean((change as { dirty?: boolean }).dirty)
      })
      await mounted.ready()
      if (attempt !== run.current) return
      setStatus('ready')
      editorListener.current?.(mounted)
      trackEvent('live_kit_ready', { kit })
    } catch (error) {
      if (attempt !== run.current) return
      console.error(`LiveKit ${kit}:`, error)
      editor.current?.destroy()
      editor.current = null
      editorListener.current?.(null)
      setStatus('error')
      trackEvent('live_kit_error', { kit })
    }
  }, [kit, name, own, pkg.id, sample, status, viewing])

  const save = useCallback(async () => {
    const memory = file.current
    if (!memory) return
    // The visitor's unsaved edits go through the storage first, so Download has them; an
    // untouched sample downloads as it was opened.
    if (dirty.current) await editor.current?.save().catch(() => undefined)
    const name = downloadName(kit, memory.name, memory.bytes)
    download(name, memory.bytes, name === memory.name ? pkg.mime : 'application/octet-stream')
    trackEvent('live_kit_download', { kit })
  }, [kit, pkg.mime])

  useEffect(() => close, [close])

  useEffect(() => onStatus?.(status), [onStatus, status])

  useEffect(() => {
    if (!autostart || started.current) return
    started.current = true
    void start()
  }, [autostart, start])

  useEffect(() => {
    if (!autoload || status !== 'poster' || !frame.current || typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        observer.disconnect()
        void start()
      }
    }, { rootMargin: '200px' })
    observer.observe(frame.current)
    return () => observer.disconnect()
  }, [autoload, start, status])

  const live = status === 'loading' || status === 'ready'
  return (
    <div ref={frame} className="lk" data-kit={kit} data-status={status} data-mode={mode} translate="no">
      <ProductFrame title={`kition-${kit} · ${name}`}>
        <div className="lk-stage" style={{ '--lk-h': `${height}px` } as CSSProperties}>
          {!live ? (
            <div className="lk-poster">
              <KitPoster kit={kit} />
              {own ? null : <img className="lk-poster-thumb" src={sampleThumbUrl(sample)} alt="" {...thumbSize(sample)} loading="lazy" decoding="async" onError={(e) => { e.currentTarget.hidden = true }} />}
              <div className={`lk-cover lk-cover-${coverAt}`}>
                {status === 'error' ? (
                  <p className="lk-msg" role="alert">
                    Couldn't load the live {viewing ? 'viewer' : 'editor'}. <a href="/playground">Open the playground</a>
                  </p>
                ) : null}
                <button type="button" className="btn btn-primary" onClick={() => void start()}>
                  {status === 'error' ? 'Try again' : 'Try it live'}
                </button>
                <span className="lk-note">
                  {viewing ? <>Opens {name} read-only in the real {pkg.name} kit.</> : <>Opens {name} in the real {pkg.name} editor.</>} Downloads about {pkg.sizeMb} MB.
                </span>
              </div>
            </div>
          ) : null}
          <div ref={host} className="lk-host" hidden={!live} data-testid="livekit-host" />
          {status === 'loading' ? (
            <div className="lk-loading" role="status">
              <span className="lk-spin" aria-hidden="true" />
              Loading the {pkg.name} {viewing ? 'viewer' : 'editor'} (about {pkg.sizeMb} MB to download)…
            </div>
          ) : null}
        </div>
        {status === 'ready' && viewing ? (
          <div className="lk-bar" data-mode="view">
            <span>Opened read-only: nothing you do here changes the file.</span>
          </div>
        ) : null}
        {status === 'ready' && !viewing ? (
          <div className="lk-bar">
            <span>Edits stay in this tab.</span>
            <button type="button" className="lk-dl" onClick={() => void save()}>Download</button>
          </div>
        ) : null}
      </ProductFrame>
    </div>
  )
}
