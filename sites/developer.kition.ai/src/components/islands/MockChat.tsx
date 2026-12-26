import { useEffect, useRef, useState } from 'react'
import { trackEvent } from '@kition-websites/ui/lib/analytics'
import { ClaimText } from '@kition-websites/ui/components/sites/ClaimText'
import type { LiveKitId } from '@kition-websites/content/kits/kits-origin'
import type { EmbedAgentPort } from './embed-loader'
import { answer, presets, type MockAnswer, type PresetId } from './mock-ai'

interface Turn {
  id: number
  question: string
  preset: PresetId
  reply: MockAnswer | null
  failed?: string
}

/**
 * The Mock AI panel beside the /viewer demo (W3): preset questions only, no free text. Each answer
 * comes from real calls on the open viewer's agent port (mock-ai.ts); the calls are listed under it.
 * The badge and the sentence that says it is a mock (claim D57) sit in the panel's head, above the
 * conversation, so they show without scrolling the panel.
 */
export function MockChat({ kit, file, port }: { kit: LiveKitId; file: string; port: EmbedAgentPort | null }) {
  const [turns, setTurns] = useState<Turn[]>([])
  const [busy, setBusy] = useState(false)
  const next = useRef(1)
  const log = useRef<HTMLOListElement>(null)

  // A new file, or the viewer closed: start a new conversation.
  useEffect(() => {
    setTurns([])
    setBusy(false)
  }, [kit, file, port])

  useEffect(() => {
    const el = log.current
    if (el) el.scrollTop = el.scrollHeight
  }, [turns])

  const ask = async (preset: PresetId, question: string) => {
    if (!port || busy) return
    const id = next.current++
    setBusy(true)
    setTurns((t) => [...t, { id, question, preset, reply: null }])
    trackEvent('viewer_mock_ask', { kit, preset })
    try {
      const reply = await answer(port, kit, file, preset)
      setTurns((t) => t.map((turn) => (turn.id === id ? { ...turn, reply } : turn)))
    } catch (error) {
      const failed = error instanceof Error ? error.message : String(error)
      setTurns((t) => t.map((turn) => (turn.id === id ? { ...turn, failed } : turn)))
    } finally {
      setBusy(false)
    }
  }

  return (
    <aside className="mc" aria-labelledby="mc-title" data-ready={port ? 'yes' : 'no'} translate="no">
      <header className="mc-head">
        <div className="mc-title-row">
          <h3 className="mc-title" id="mc-title">Ask about this file</h3>
          <span className="mc-badge">Mock AI</span>
        </div>
        <ClaimText id="D57" as="p" className="mc-note" />
      </header>
      <ol className="mc-log" ref={log} aria-live="polite" aria-label="Conversation">
        {turns.length === 0 ? (
          <li className="mc-empty">{port ? 'Pick a question below. The answer is read from the file open on the left.' : 'Open the file on the left, then pick a question.'}</li>
        ) : null}
        {turns.map((t) => (
          <li key={t.id} className="mc-turn">
            <p className="mc-q">{t.question}</p>
            {t.reply ? (
              <div className="mc-a" data-refused={t.reply.calls.some((c) => c.error?.code === 'read-only') ? 'yes' : undefined}>
                <p className="mc-text">{t.reply.text}</p>
                <details className="mc-calls">
                  <summary>{t.reply.calls.length === 1 ? '1 agent port call' : `${t.reply.calls.length} agent port calls`}</summary>
                  <ol>
                    {t.reply.calls.map((c, i) => (
                      <li key={i} data-error={c.error?.code}>
                        <code>{c.tool}</code> {c.error ? <b className="mc-err">{c.error.code}</b> : null}
                        <span>{c.summary}</span>
                      </li>
                    ))}
                  </ol>
                </details>
              </div>
            ) : t.failed ? (
              <p className="mc-a mc-failed" role="alert">The mock could not read the file: {t.failed}</p>
            ) : (
              <p className="mc-a mc-wait" role="status">Reading the file…</p>
            )}
          </li>
        ))}
      </ol>
      <div className="mc-presets" role="group" aria-label="Questions">
        {presets(kit).map((p) => (
          <button key={p.id} type="button" className="mc-preset" data-preset={p.id} disabled={!port || busy} onClick={() => void ask(p.id, p.question)}>
            {p.question}
          </button>
        ))}
      </div>
    </aside>
  )
}
