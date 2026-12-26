import { useCallback, useState, type CSSProperties, type KeyboardEvent } from 'react'
import { findKit } from '@kition-websites/content/kits/kits'
import { LIVE_KITS, type LiveKitId } from '@kition-websites/content/kits/kits-origin'
import { REPLAYS } from '@kition-websites/content/pages/dev/dev-replay'
import { AgentReplay } from './AgentReplay'
import { LiveKit } from './LiveKit'

/** The live editors behind "Try the real editor", in their tab order. */
const LIVE_ORDER: LiveKitId[] = ['note', 'sheet', 'slide', 'doc', 'photo']

const kitLabel = (id: string) => id[0].toUpperCase() + id.slice(1)

/** Arrow keys move between the tabs of a tablist (roving tabindex). */
function useRoving<T extends string>(ids: T[], current: T, pick: (id: T) => void, prefix: string) {
  return (e: KeyboardEvent<HTMLDivElement>) => {
    const i = ids.indexOf(current)
    const next = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? ids.length - 1 : null
    if (next === null) return
    e.preventDefault()
    const id = ids[(next + ids.length) % ids.length]
    pick(id)
    document.getElementById(`${prefix}-${id}`)?.focus()
  }
}

/**
 * The stage beside the copy: a recorded agent session per kit (Note first, then Sheet and Slide),
 * and one click to the real editor (`LiveKit`, loaded only then). Every kit is published (D35).
 */
export function HeroStage() {
  const [tab, setTab] = useState(REPLAYS[0].id)
  const [live, setLive] = useState<LiveKitId | null>(null)
  const replay = REPLAYS.find((r) => r.id === tab) ?? REPLAYS[0]
  const ids = REPLAYS.map((r) => r.id)
  const onTabKey = useRoving(ids, tab, setTab, 'dv-replay-tab')
  const onLiveKey = useRoving(LIVE_ORDER, live ?? 'sheet', (id) => setLive(id), 'dv-live-tab')
  const startKit: LiveKitId = replay.kit in LIVE_KITS ? (replay.kit as LiveKitId) : 'sheet'
  const tryLive = useCallback(() => setLive(startKit), [startKit])

  return (
    <div className="dv-stage" data-mode={live ? 'live' : 'replay'} translate="no">
      <div className="dv-stage-head">
        {live ? (
          <>
            <div className="dv-kit-tabs" role="tablist" aria-label="Live kit" onKeyDown={onLiveKey}>
              {LIVE_ORDER.map((id) => (
                <button
                  key={id}
                  id={`dv-live-tab-${id}`}
                  type="button"
                  role="tab"
                  aria-selected={id === live}
                  aria-controls="dv-stage-panel"
                  tabIndex={id === live ? 0 : -1}
                  onClick={() => setLive(id)}
                  style={{ '--c': findKit(id)?.color } as CSSProperties}
                >
                  <i aria-hidden="true" />{LIVE_KITS[id].name}
                </button>
              ))}
            </div>
            <button type="button" className="dv-stage-back" onClick={() => setLive(null)}>
              <span aria-hidden="true">←</span> Back to the replay
            </button>
          </>
        ) : (
          <>
            <div className="dv-kit-tabs" role="tablist" aria-label="Agent replay" onKeyDown={onTabKey}>
              {REPLAYS.map((r) => (
                <button
                  key={r.id}
                  id={`dv-replay-tab-${r.id}`}
                  type="button"
                  role="tab"
                  aria-selected={r.id === tab}
                  aria-controls="dv-stage-panel"
                  tabIndex={r.id === tab ? 0 : -1}
                  onClick={() => setTab(r.id)}
                  style={{ '--c': findKit(r.kit)?.color } as CSSProperties}
                >
                  <i aria-hidden="true" />{kitLabel(r.kit)}
                </button>
              ))}
            </div>
            <span className="dv-stage-hud" aria-hidden="true"><i />Agent replay · MCP</span>
          </>
        )}
      </div>
      <div id="dv-stage-panel" role="tabpanel" aria-labelledby={live ? `dv-live-tab-${live}` : `dv-replay-tab-${tab}`}>
        {live ? (
          <LiveKit key={live} kit={live} height={500} autostart />
        ) : (
          <AgentReplay
            key={replay.id}
            replay={replay}
            onTryLive={tryLive}
            liveLabel={`Try the real ${LIVE_KITS[startKit].name} editor`}
          />
        )}
      </div>
    </div>
  )
}
