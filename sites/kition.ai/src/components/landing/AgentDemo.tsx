import HOME from '@kition-websites/content/locales/en/home.json'
import { rich } from '@kition-websites/ui/i18n/rich'
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { findKit } from '@kition-websites/content/kits/kits'
import { pad } from '../../lib/kit-layout'
import { canAnimate } from './motion'
import { latinNames } from '@kition-websites/ui/i18n/latin-names'

const colour = (id: string) => findKit(id)?.color ?? '#8b7cf0'
const VERIFY = '#8b7cf0'
const SAVE = '#ededf2'

const PROMPT_EN = HOME.agent.prompt
/**
 * The calls an agent sends (kition-sdk docs/sdk/agent.md): `<kit>_run` with steps, each a command id
 * from the kit's catalogue (content/generated/commands/<kit>.json), then `film_check` and `film_export`
 * (film exports mp4 through file.export, kition-film kit.json). Shown short: the tool, then the
 * command ids of its steps or the file it writes. packages/checks/src/shown-commands.test.mjs reads
 * them here and fails on one the released kits do not have.
 */
const STEPS: { kit: string; c: string; chip: string; call: ReactNode }[] = [
  { kit: 'photo', c: colour('photo'), chip: 'photo', call: <>photo_run <i>layer.removeBackground, filter.apply</i></> },
  { kit: 'motion', c: colour('motion'), chip: 'motion', call: <>motion_run <i>file.import, prop.set</i></> },
  { kit: 'film', c: colour('film'), chip: 'film', call: <>film_run <i>timeline.razor, graphics.add</i></> },
  { kit: 'verify', c: VERIFY, chip: 'khp', call: <>film_check</> },
  { kit: 'export', c: SAVE, chip: 'local', call: <>film_export <i>launch.mp4</i></> },
]

type Demo = { chars: number; active: number; done: number; saved: boolean }

/** The finished run: what the prerendered page and reduced motion show. */
const finished = (prompt: string): Demo => ({ chars: [...prompt].length, active: -1, done: STEPS.length, saved: true })
const START: Demo = { chars: 0, active: -1, done: 0, saved: false }

/** The run as a list of (wait, then change) steps that loops. */
function script(prompt: string): [number, (d: Demo) => Demo][] {
  const s: [number, (d: Demo) => Demo][] = [[0, () => START]]
  for (let c = 1; c <= [...prompt].length; c++) s.push([20 + Math.random() * 28, (d) => ({ ...d, chars: c })])
  s.push([450, (d) => ({ ...d, active: 0 })])
  STEPS.forEach((_, i) => {
    s.push([950, (d) => ({ ...d, active: -1, done: i + 1 })])
    s.push([240, (d) => (i + 1 < STEPS.length ? { ...d, active: i + 1 } : { ...d, saved: true })])
  })
  s.push([3600, (d) => d])
  return s
}

/** The agent section: a prompt types itself, then the agent strikes through each kit step. */
/** The section's words in the page's language (an island: its props carry them). */
export type AgentDemoCopy = typeof HOME.agent

export function AgentDemo({ copy = HOME.agent }: { copy?: AgentDemoCopy }) {
  const a = copy
  const PROMPT = a.prompt
  const secRef = useRef<HTMLElement>(null)
  const [demo, setDemo] = useState<Demo>(() => finished(PROMPT))

  useEffect(() => {
    const sec = secRef.current
    if (!sec || !canAnimate()) return
    let timer: ReturnType<typeof setTimeout> | undefined
    const steps = script(PROMPT)
    let at = 0
    let visible = false
    // Runs only while the section is on screen and the tab is shown; pausing keeps its place.
    const pause = () => { clearTimeout(timer); timer = undefined }
    const next = () => {
      if (timer || !visible || document.hidden) return
      const [wait, change] = steps[at]
      timer = setTimeout(() => {
        timer = undefined
        setDemo(change)
        at = (at + 1) % steps.length
        next()
      }, wait)
    }
    const io = new IntersectionObserver((es) => {
      visible = !!es[0]?.isIntersecting
      if (visible) next()
      else pause()
    }, { threshold: 0.25 })
    const onVisibility = () => (document.hidden ? pause() : next())
    io.observe(sec)
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      io.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
      pause()
    }
  }, [])

  return (
    <section id="agent" className="pad-y wrap" aria-labelledby="agent-title" ref={secRef}>
      <div className="grid sec-head" data-rv="">
        <div className="label">{latinNames(a.label)}</div>
        <h2 className="d" id="agent-title">{rich(a.title)}</h2>
        <p className="lede">{a.lede}</p>
      </div>
      <div className="grid agent">
        <div className="chat" data-rv="" role="group" aria-label={a.chat}>
          <div className="chat-bar"><i /><i /><i /><span className="label">{a.bar}</span></div>
          <div className="chat-body">
            <div className="msg">
              <div className="who label">{a.you}</div>
              <div className="bubble you"><span>{[...PROMPT].slice(0, demo.chars).join('')}</span><span className="caret" /></div>
            </div>
            <div className="msg">
              <div className="who label">{a.agent}</div>
              <div className="calls">
                {STEPS.map((s, i) => {
                  const done = i < demo.done
                  const on = done || i === demo.active
                  return (
                    <div key={s.kit} className={`call${on ? ' on' : ''}${done ? ' done' : ''}`} style={{ '--c': s.c } as CSSProperties}>
                      <b /><code>{s.call}</code><em>{done ? '→ ok' : '…'}</em>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        </div>
        <div className="cmds">
          <ol aria-label={a.steps}>
            {STEPS.map((s, i) => (
              <li
                key={s.kit}
                className={`cmd${i < demo.done ? ' done' : ''}${i === demo.active ? ' active' : ''}`}
                style={{ '--c': s.c } as CSSProperties}
              >
                <span className="no">{pad(i + 1)}</span>
                <span className="txt">{a.stepNames[i]}</span>
                <span className="kl-chip">{s.chip}</span>
              </li>
            ))}
          </ol>
          <div className={`saved${demo.saved ? ' on' : ''}`}>
            <span className="stamp">{a.done}</span>
            <span className="label">{a.output}<br />launch.mp4</span>
          </div>
          <p className="agents-list label">{a.worksWith}</p>
        </div>
      </div>
    </section>
  )
}
