import { useCallback, useState } from 'react'
import { ClaimText } from '@kition-websites/ui/components/sites/ClaimText'
import { FLAGS } from '@kition-websites/content/claims/flags'
import { EMBED_DEMO_ORIGIN, elideToken, type DemoLink } from '@kition-websites/content/pages/dev/embed-demo'
import { KITS_ORIGIN, LIVE_KITS } from '@kition-websites/content/kits/kits-origin'
import { URL_TOKEN, liveIframeSnippet, liveMountSnippet, liveSignSnippet } from '@kition-websites/content/kits/dev-snippets'
import { Code, SecHead } from '../dev/DevSite'
import { LiveKit, type LiveKitStatus } from './LiveKit'
import { LiveLink, type LiveLinkStatus } from './LiveLink'

/** Both frames are this tall, so the two integrations line up. */
export const LIVE_BOTH_HEIGHT = 520

const embedHost = EMBED_DEMO_ORIGIN.replace(/^https?:\/\//, '')
const kitsHost = KITS_ORIGIN.replace(/^https?:\/\//, '')
/** With the demo off, the code names the docs' example host, not a server that does not run. */
const EXAMPLE_ORIGIN = 'https://docs.example.com'

/** The iframe line under the by-link frame: the link it holds, token elided, or its shape before one is asked for. */
export function iframeCode(link: DemoLink | null, origin = EMBED_DEMO_ORIGIN): string {
  if (!link) return liveIframeSnippet(`${origin}/v1/open?token=ko1.…`)
  const { shown, tokenLength } = elideToken(link.url)
  return liveIframeSnippet(shown, `the link in the frame now: a ${tokenLength}-character token, valid 2 minutes`)
}

export function LiveBoth({ live = FLAGS.embedDemoLive }: { live?: boolean }) {
  const sample = LIVE_KITS.note.sample
  const [both, setBoth] = useState(false)
  const [left, setLeft] = useState<LiveKitStatus>('poster')
  const [right, setRight] = useState<LiveLinkStatus>('poster')
  const [link, setLink] = useState<DemoLink | null>(null)
  const onLeft = useCallback((s: LiveKitStatus) => setLeft(s), [])
  const onRight = useCallback((s: LiveLinkStatus) => setRight(s), [])
  const onLink = useCallback((l: DemoLink | null) => setLink(l), [])
  const idle = (s: string) => s === 'poster' || s === 'error'
  const canOpenBoth = live && (idle(left) || idle(right))

  return (
    <section className="pg-sec wrap dv-both" id="see-both" aria-labelledby="embed-both">
      <SecHead
        id="embed-both"
        eyebrow="See both, live"
        title="The same note, embedded both ways"
        more={canOpenBoth && !both ? (
          <button type="button" className="btn btn-primary btn-sm" onClick={() => setBoth(true)} data-analytics-placement="dev-embed-open-both">
            Open both
          </button>
        ) : null}
      />
      <p className="dv-body dv-both-lede">
        {live
          ? `Left, this page mounts the Note editor itself; right, it frames one signed link from a demo embed server. Each side downloads about ${LIVE_KITS.note.sizeMb} MB when you open it.`
          : `Left, this page mounts the Note editor itself; right, the by-link setup that frames the same note: the iframe and the server call that signs its link.`}
      </p>
      <div className="dv-both-grid">
        <article className="dv-both-side" data-way="page" aria-label="Live, way 1: mounted in this page">
          <p className="dv-eyebrow"><i aria-hidden="true" />Way 1 · In your page <code>@kition/sdk/embed</code></p>
          <LiveKit kit="note" sample={sample} height={LIVE_BOTH_HEIGHT} autostart={both} onStatus={onLeft} />
          <p className="dv-both-cap">
            This page imports <code>@kition/sdk/embed</code> and mounts the editor on an element; the note’s bytes stay in this tab. The editor
            and its WebAssembly engine come from {kitsHost}, this site’s static kits origin: in your product, your own CDN.
          </p>
          <Code file="this page · the mount call (LiveKit.tsx)" code={liveMountSnippet(KITS_ORIGIN, sample.file)} />
        </article>
        <article className="dv-both-side" data-way="link" aria-label="Live, way 2: framed by link">
          <p className="dv-eyebrow"><i aria-hidden="true" />Way 2 · By link <code>@kition/sdk/embed/server</code></p>
          <LiveLink height={LIVE_BOTH_HEIGHT} autostart={both} live={live} onStatus={onRight} onLink={onLink} />
          {live ? (
            <p className="dv-both-cap">
              This page holds one <code>&lt;iframe&gt;</code> and no editor code; the editor page and its saves run on {embedHost}. <ClaimText id="D47" />
            </p>
          ) : (
            <p className="dv-both-cap">By link, your page holds one <code>&lt;iframe&gt;</code> and no editor code; the editor page and its saves run on the embed server you run.</p>
          )}
          <Code file={live ? 'this page · one iframe' : 'your page · one iframe'} code={live ? iframeCode(link) : iframeCode(null, EXAMPLE_ORIGIN)} />
          {live ? (
            <Code file="demo server · signs the link (deploy/embed-demo/server.mjs)" code={liveSignSnippet(EMBED_DEMO_ORIGIN)} />
          ) : (
            <Code file="your server · from docs/sdk/url.md" code={URL_TOKEN} />
          )}
        </article>
      </div>
    </section>
  )
}
