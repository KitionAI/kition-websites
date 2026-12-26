import { useCallback, useEffect, useState, type ChangeEvent, type CSSProperties } from 'react'
import { Link } from '@kition-websites/ui/routed/router'
import { KITS, findKit } from '@kition-websites/content/kits/kits'
import { mainSiteKitHref } from '@kition-websites/ui/lib/main-site'
import { LIVE_KITS, LIVE_KIT_IDS, kitSamples, readPlaygroundLink, sampleThumbUrl, samplesIndexUrl, type KitSample, type LiveKitId, type SamplesIndex } from '@kition-websites/content/kits/kits-origin'
import { playgroundScript, playgroundSnippet } from '@kition-websites/content/kits/dev-snippets'
import { QUICK_START } from '@kition-websites/content/kits/agent-setup'
import { handOffPrompt } from '@kition-websites/content/pages/dev/dev-home'
import { CodeTabs } from '@kition-websites/ui/islands/CodeTabs'
import { ClaimText } from '@kition-websites/ui/components/sites/ClaimText'
import { LiveKit, type LiveKitStatus } from './LiveKit'
import { Code, More } from '../dev/DevSite'
import { thumbSize } from '../../lib/sample-thumb'

/** The largest file a visitor may open here; it stays in the browser's memory. */
export const MAX_FILE_MB = 20

/**
 * The kition-showcase samples on the kits origin (`/samples/index.json`), fetched once per page.
 * Until it answers (or if it cannot), each kit offers its default sample, snapshotted in LIVE_KITS.
 */
function useSamplesIndex() {
  const [index, setIndex] = useState<SamplesIndex | null>(null)
  useEffect(() => {
    let live = true
    // Asked for at once; a failed or odd answer just keeps the snapshot.
    new Promise<Response>((resolve) => resolve(fetch(samplesIndexUrl())))
      .then((response) => (response.ok ? (response.json() as Promise<SamplesIndex>) : null))
      .then((data) => {
        if (live && data && Array.isArray(data.samples)) setIndex(data)
      })
      .catch(() => undefined)
    return () => {
      live = false
    }
  }, [])
  return index
}

const sizeLabel = (bytes: number) => (bytes >= 1048576 ? `${(bytes / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`)

/** What a live kit opens as a document (not its export-only formats). */
const formatsOf = (id: LiveKitId) => {
  return findKit(id)?.opens ?? []
}

/** The live kit that opens a file name, by extension. */
export function kitForFile(name: string): LiveKitId | null {
  const ext = name.split('.').pop()?.toLowerCase() ?? ''
  return LIVE_KIT_IDS.find((id) => formatsOf(id).includes(ext)) ?? null
}

const kitName = (id: string) => id[0].toUpperCase() + id.slice(1)

type Own = { name: string; bytes: Uint8Array }

/**
 * The playground below the page's heading: the kit tabs, the samples and your own file, the live
 * editor, and the code and the agent prompt for what is open. The page file places it.
 */
export function PlaygroundApp() {
  const [kit, setKit] = useState<LiveKitId>('sheet')
  const [sample, setSample] = useState<KitSample>(LIVE_KITS.sheet.sample)
  const index = useSamplesIndex()
  const samples = kitSamples(index, kit)
  const [own, setOwn] = useState<Own | null>(null)
  const [message, setMessage] = useState('')
  const [live, setLive] = useState(false)
  const [run, setRun] = useState(0)
  const onStatus = useCallback((s: LiveKitStatus) => {
    if (s === 'loading' || s === 'ready') setLive(true)
  }, [])
  // A link from Kition Showcase (`?kit=sheet&sample=<slug>`) opens that sample and starts its editor.
  const [linked, setLinked] = useState(false)
  const [wanted, setWanted] = useState<string | null>(null)
  useEffect(() => {
    const link = readPlaygroundLink(window.location.search)
    if (!link) return
    setKit(link.kit)
    setSample(LIVE_KITS[link.kit].sample)
    setWanted(link.slug)
    setLinked(true)
    document.getElementById('playground')?.scrollIntoView({ block: 'start' })
  }, [])
  useEffect(() => {
    if (!wanted || !index) return
    const found = kitSamples(index, kit).find((s) => s.slug === wanted)
    if (found) setSample(found)
    setWanted(null)
  }, [wanted, index, kit])

  const pickKit = (id: LiveKitId) => {
    setKit(id)
    setSample(LIVE_KITS[id].sample)
    setOwn(null)
    setMessage('')
  }

  const openFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    const target = kitForFile(file.name)
    if (!target) {
      setMessage(`${file.name} is not a file these ${LIVE_KIT_IDS.length} kits open. Try ${LIVE_KIT_IDS.flatMap(formatsOf).map((f) => `.${f}`).join(', ')}.`)
      return
    }
    if (file.size > MAX_FILE_MB * 1024 * 1024) {
      setMessage(`${file.name} is larger than ${MAX_FILE_MB} MB, the limit here. The SDK itself has no such limit.`)
      return
    }
    setMessage('')
    setKit(target)
    setOwn({ name: file.name, bytes: new Uint8Array(await file.arrayBuffer()) })
    setRun((n) => n + 1)
  }

  const name = own?.name ?? sample.file
  const others = KITS.filter((k) => !(k.id in LIVE_KITS))

  return (
    <>
      <section className="wrap" aria-label="Playground" id="playground">
        <div className="dv-play" translate="no">
          <div className="dv-play-main">
            <div className="dv-play-tools">
              <div className="dv-kit-tabs" role="radiogroup" aria-label="Kit">
                {LIVE_KIT_IDS.map((id) => (
                  <button
                    key={id}
                    type="button"
                    role="radio"
                    aria-checked={id === kit}
                    onClick={() => pickKit(id)}
                    style={{ '--c': findKit(id)?.color } as CSSProperties}
                  >
                    <i aria-hidden="true" />{LIVE_KITS[id].name}
                  </button>
                ))}
              </div>
              <span className="dv-file">
                Open your own file
                <input
                  type="file"
                  aria-label="Open your own file"
                  accept={LIVE_KIT_IDS.flatMap(formatsOf).map((f) => `.${f}`).join(',')}
                  onChange={(e) => void openFile(e)}
                />
              </span>
              <span className="dv-small">Up to {MAX_FILE_MB} MB · stays in your browser</span>
            </div>
            <ClaimText id="D35" as="p" className="dv-small" />
            <div className="dv-samples-head">
              <span className="dv-label" id="dv-samples-label">Sample{own ? null : <> · {sample.title}</>}</span>
              <ClaimText id="D44" className="dv-small" />
            </div>
            <div className="dv-samples" role="radiogroup" aria-labelledby="dv-samples-label">
              {own ? (
                <button type="button" role="radio" aria-checked="true" className="dv-sample is-own">
                  <span className="dv-sample-own" aria-hidden="true">{own.name.split('.').pop()?.toUpperCase()}</span>
                  <span className="dv-sample-t">{own.name} (your file)</span>
                </button>
              ) : null}
              {samples.map((s) => (
                <button
                  key={s.slug}
                  type="button"
                  role="radio"
                  aria-checked={!own && s.slug === sample.slug}
                  className="dv-sample"
                  title={`${s.title} · ${s.file} · ${sizeLabel(s.bytes)}`}
                  onClick={() => { setSample(s); setOwn(null) }}
                >
                  <img src={sampleThumbUrl(s)} alt="" {...thumbSize(s)} loading="lazy" decoding="async" />
                  <span className="dv-sample-t">{s.title}</span>
                </button>
              ))}
            </div>
            {message ? <p className="dv-play-msg" role="alert">{message}</p> : null}
            <LiveKit
              key={`${kit}:${own ? own.name : sample.slug}:${run}`}
              kit={kit}
              sample={sample}
              file={own ?? undefined}
              height={720}
              autostart={live || Boolean(own) || (linked && !wanted)}
              onStatus={onStatus}
              coverAt="top"
            />
            <div>
              <p className="dv-small" style={{ marginBottom: 8 }}>The other {others.length} kits are in Kition Desktop:</p>
              <div className="dv-others">
                {others.map((k) => (
                  <a key={k.id} href={mainSiteKitHref(k.id)} style={{ '--c': k.color } as CSSProperties}><i aria-hidden="true" />{kitName(k.id)}</a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="wrap dv-exits" aria-label="Take it further">
        <article className="dv-exit feat" aria-labelledby="dv-play-code">
          <p className="dv-eyebrow"><i aria-hidden="true" />Exit 01 · Your product</p>
          <h2 className="dv-h3" id="dv-play-code">Copy the code for this</h2>
          <p className="dv-small">What this playground does, for the {LIVE_KITS[kit].name} kit and {name}: the editor in your page, or the same engine in a script.</p>
          <CodeTabs
            tabs={[
              { label: 'Embed', lang: 'embed.ts · @kition/sdk/embed', code: playgroundSnippet(kit, name) },
              { label: 'Script', lang: 'script.mjs · @kition/sdk/script', code: playgroundScript(kit, name) },
            ]}
          />
          <More to="/embed">How embedding works</More>
          <p className="dv-small">Only previewing files? <Link className="dv-more" to="/viewer">Kition Viewer</Link> opens them read-only, with no toolbar.</p>
        </article>
        <article className="dv-exit dv-handoff" aria-labelledby="dv-play-agent">
          <p className="dv-eyebrow"><i aria-hidden="true" />Exit 02 · Your agent</p>
          <h2 className="dv-h3" id="dv-play-agent">Hand this file to an agent</h2>
          <p className="dv-small">
            Connect the kit tools over MCP, then give your agent the file and this prompt. Its edits wait in a draft for you to review.
          </p>
          <Code file={QUICK_START.where} code={QUICK_START.code} copy />
          <Code file={`prompt · ${name}`} code={handOffPrompt(kit, name)} copy />
          <More to="/agents">Connect your agent</More>
        </article>
      </section>
    </>
  )
}
