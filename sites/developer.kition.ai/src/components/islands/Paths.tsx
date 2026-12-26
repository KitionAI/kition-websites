import { useState, type KeyboardEvent } from 'react'
import { Link } from '@kition-websites/ui/routed/router'
import { devPaths, type DevPath } from '@kition-websites/content/pages/dev/dev-home'
import { More } from '../dev/DevSite'
import { Steps } from '../dev/Steps'

/** One way in: what it is, its first steps, and where to read on. */
function PathPanel({ path }: { path: DevPath }) {
  return (
    <div className="dv-path">
      <p className="dv-body dv-path-lede">{path.lede}</p>
      <Steps steps={path.steps} placement={`dev-home-path-${path.id}`} />
      <div className="dv-path-foot">
        <More to={path.guide.to}>{path.guide.label}</More>
        {path.more ? <Link className="dv-path-alt" to={path.more.to}>{path.more.label}</Link> : null}
      </div>
    </div>
  )
}

/**
 * "Pick a way in": the five ways in as tabs. Every panel is rendered, the others hidden, so the
 * page's HTML and its Markdown twin carry them all.
 */
export function Paths() {
  const paths = devPaths()
  const [active, setActive] = useState<DevPath['id']>('embed')
  const ids = paths.map((p) => p.id)
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const i = ids.indexOf(active)
    const next = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? ids.length - 1 : null
    if (next === null) return
    e.preventDefault()
    const id = ids[(next + ids.length) % ids.length]
    setActive(id)
    document.getElementById(`dv-path-tab-${id}`)?.focus()
  }
  return (
    <>
      <div className="dv-path-tabs" role="tablist" aria-label="Pick a way in" onKeyDown={onKey}>
        {paths.map((p, i) => (
          <button
            key={p.id}
            id={`dv-path-tab-${p.id}`}
            type="button"
            role="tab"
            aria-selected={p.id === active}
            aria-controls={`dv-path-panel-${p.id}`}
            tabIndex={p.id === active ? 0 : -1}
            onClick={() => setActive(p.id)}
          >
            <span className="dv-path-n" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
            <span className="dv-path-label">{p.label}</span>
            <span className="dv-path-tag">{p.tag}</span>
          </button>
        ))}
      </div>
      {paths.map((p) => (
        <div key={p.id} id={`dv-path-panel-${p.id}`} role="tabpanel" aria-labelledby={`dv-path-tab-${p.id}`} hidden={p.id !== active}>
          <PathPanel path={p} />
        </div>
      ))}
    </>
  )
}
