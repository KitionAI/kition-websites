import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { KITS } from '@kition-websites/content/kits/kits'
import { SITE_LINKS } from '@kition-websites/content/site/site-links'
import { pad } from '../../lib/kit-layout'
import { CopyCommand } from '@kition-websites/ui/components/sites/CopyCommand'
import { DownloadCta } from './DownloadCta'
import { KitBlocks } from './KitBlocks'
import { prefersReducedMotion } from './motion'
import { useRollingVerb, type Verbs } from './RollingVerb'
import { fmt } from '@kition-websites/content/locales/format'
import { rich } from '@kition-websites/ui/i18n/rich'
import type { DownloadWords } from '@kition-websites/ui/lib/download'
import ChromeEn from '@kition-websites/content/locales/en/chrome.json'
import HOME_EN from '@kition-websites/content/locales/en/home.json'
import { graphemes } from '../../lib/graphemes'

// Distance between reel words in em: the slot shows 1.02em, and the extra gap keeps a
// neighbour's descenders (g, p, y) out of view.
const REEL_PITCH = 1.52

const N = KITS.length

/** The hero's words in the page's language (an island: its props carry them; docs/i18n.md). */
export interface HeroCopy {
  hero: typeof HOME_EN.hero
  verbs?: Verbs
  dl: DownloadWords
  /** The showcase's address in the page's language. */
  showcase: string
}
export const HERO_EN: HeroCopy = { hero: HOME_EN.hero, dl: ChromeEn.download, showcase: SITE_LINKS.showcase }

/** The agent install line (claim D61): kition-sdk README, "Agents over MCP". */
const AGENT_INSTALL = 'npm i -g @kition/cli && kition agent add claude'

/**
 * The landing hero: a decorative rolling verb, the tagline as the H1, the download, and the kit row.
 * `agentClaim` is claim D60's text (the page reads the claims register; the browser does not).
 */
export function Hero({ agentClaim, copy = HERO_EN }: { agentClaim: string; copy?: HeroCopy }) {
  const h = copy.hero
  const { pos, beat, snapping, shown, id, index, kit, reel: REEL } = useRollingVerb(copy.verbs)
  // "with AI." one character at a time; the characters of the second part are the AI's colour.
  const WITH = [...graphemes(h.withLead), ...graphemes(h.withAi)]
  const aiFrom = graphemes(h.withLead).length
  const colour = { '--c': kit.color } as CSSProperties
  const slotRef = useRef<HTMLSpanElement>(null)
  const reelRef = useRef<HTMLSpanElement>(null)
  // The prerendered page holds only the first verb; the rest of the reel joins once motion is allowed.
  const [rolling, setRolling] = useState(false)
  // Each reel word's width in em (so it follows the fluid font size), for the slot's width transition.
  const [widths, setWidths] = useState<number[] | null>(null)
  useLayoutEffect(() => {
    if (!prefersReducedMotion()) setRolling(true)
  }, [])
  useLayoutEffect(() => {
    if (!rolling) return
    const measure = () => {
      const reel = reelRef.current
      if (!reel) return
      const fs = parseFloat(getComputedStyle(reel).fontSize)
      const ws = [...reel.children].map((s) => s.getBoundingClientRect().width / fs)
      if (fs > 0 && ws.every((w) => w > 0)) setWidths(ws)
    }
    measure()
    // Web fonts change every width; re-measure whenever a font finishes loading.
    const fonts = document.fonts
    void fonts?.ready.then(measure)
    fonts?.addEventListener?.('loadingdone', measure)
    return () => fonts?.removeEventListener?.('loadingdone', measure)
  }, [rolling])
  // Replay the squash on every step. Keying the slot would remount the reel and lose its roll,
  // so this one animation restarts by hand (removing and re-adding the class needs a reflow).
  useEffect(() => {
    const slot = slotRef.current
    if (beat === 0 || !slot) return
    slot.classList.remove('squash')
    void slot.offsetWidth
    slot.classList.add('squash')
  }, [beat])
  return (
    <section className="hero wrap" aria-labelledby="hero-title">
      <p className="headline" aria-hidden="true">
        <span className="row1">
          <span
            ref={slotRef}
            className="slot"
            style={{ ...colour, width: widths ? `calc(${widths[pos].toFixed(4)}em + .14em)` : undefined }}
          >
            <span
              ref={reelRef}
              className="reel"
              style={{ transform: `translateY(${(-pos * REEL_PITCH).toFixed(2)}em)`, transition: snapping ? 'none' : undefined }}
            >
              {(rolling ? REEL : REEL.slice(0, 1)).map((v, j) => {
                if (j !== pos) return <span key={j}>{v.verb}</span>
                // The landing word remounts on each step, which replays its weight hit.
                const live = beat > 0 && !snapping
                return <span key={live ? `${j}-${beat}` : j} className={live ? 'hit' : undefined} data-testid="verb">{shown}</span>
              })}
            </span>
          </span>
          <span className="tick" style={colour} data-testid="tick">
            <i />
            <b>{pad(index + 1)} / {pad(N)}</b>
            <span>{fmt(h.kit, { kit: id })}<span className="tcur" /></span>
          </span>
        </span>
        <span className="with">
          {WITH.map((ch, i) => ch === ' '
            ? <span key={i} className="sp" />
            : <span key={i} className={`ch${i >= aiFrom ? ' ai' : ''}`} style={{ '--i': i } as CSSProperties}>{ch}</span>)}
          <span className="down">↓</span>
        </span>
      </p>

      <div className="grid hero-sub">
        <h1 className="tag" id="hero-title">{h.tag}</h1>
        <p>
          {rich(fmt(h.lede, { kits: N }), { claim: <span data-claim="D60">{agentClaim}</span> })}
        </p>
        <DownloadCta placement="hero" words={copy.dl}>
          <a href={copy.showcase} className="btn btn-ghost btn-sm">{fmt(h.seeKits, { kits: N })}</a>
        </DownloadCta>
        <div className="hero-agent" data-claim="D61">
          <span className="label">{h.agentLabel}</span>
          <CopyCommand
            command={AGENT_INSTALL}
            placement="hero-agent"
            note={h.agentNote}
          />
        </div>
      </div>

      <KitBlocks activeId={id} label={fmt(h.kitsList, { kits: N })} />
      <div className="blocks-cap label" aria-hidden="true">
        <span>↑ {pad(index + 1)} / {pad(N)} · <span className="tool">{id}_run</span> → <span className="ok">ok</span></span>
        <span className="hud">{fmt(h.beat, { kits: N })}</span>
      </div>
    </section>
  )
}
