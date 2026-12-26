import { useCallback, useMemo, useRef, useState, type CSSProperties } from 'react'
import { KITS_ORIGIN, LIVE_KITS } from '@kition-websites/content/kits/kits-origin'
import { liveViewerSnippet } from '@kition-websites/content/kits/dev-snippets'
import { VIEWER_FILES, liveKitFor, type ViewerFile } from '@kition-websites/content/kits/viewer'
import { kitColor } from '@kition-websites/content/kits/kits'
import { Code } from '../dev/DevSite'
import { LiveKit, type LiveKitStatus } from './LiveKit'
import { MockChat } from './MockChat'
import type { EmbedAgentPort, EmbedEditorHandle } from './embed-loader'

const fileOf = (f: ViewerFile) => LIVE_KITS[f.kit].sample.file

export function ViewerDemo() {
  const [file, setFile] = useState<ViewerFile>(VIEWER_FILES[0])
  const [live, setLive] = useState(false)
  const [port, setPort] = useState<EmbedAgentPort | null>(null)
  const name = fileOf(file)
  const kit = liveKitFor(name) ?? file.kit

  const opened = useRef<EmbedAgentPort | null>(null)
  // The open viewer's agent port, for the chat; closed with the viewer. No draft: a viewer has none.
  const onEditor = useCallback((editor: EmbedEditorHandle | null) => {
    opened.current?.close()
    opened.current = editor ? editor.agentPort({ label: 'Mock AI', draft: false }) : null
    setPort(opened.current)
  }, [])
  const onStatus = useCallback((status: LiveKitStatus) => {
    if (status === 'loading') setLive(true)
  }, [])

  const code = useMemo(() => liveViewerSnippet(KITS_ORIGIN, kit, name), [kit, name])

  return (
    <div className="vw-demo" translate="no">
      <div className="vw-tools">
        <div className="dv-kit-tabs" role="radiogroup" aria-label="File">
          {VIEWER_FILES.map((f) => (
            <button
              key={f.kit}
              type="button"
              role="radio"
              aria-checked={f.kit === file.kit}
              onClick={() => setFile(f)}
              style={{ '--c': kitColor(f.kit) } as CSSProperties}
            >
              <i aria-hidden="true" />
              {f.label} <small className="vw-ext">.{fileOf(f).split('.').pop()}</small>
            </button>
          ))}
        </div>
      </div>
      <div className="vw-stage">
        <LiveKit
          key={kit}
          kit={kit}
          mode="view"
          height={600}
          autostart={live}
          onStatus={onStatus}
          onEditor={onEditor}
          coverAt="top"
        />
        <MockChat kit={kit} file={name} port={port} />
      </div>
      <details className="vw-code">
        <summary>The code this demo runs</summary>
        <Code file={`viewer.ts · ${name}`} code={code} copy />
      </details>
    </div>
  )
}
