import type { ReactNode } from 'react'
import type { DocFigure as DocFigureModel } from '@kition-websites/content/docs/guides'
import { mediaSize } from '../../lib/media-size'
import { AgentCommandLine, AgentInDesktop, AgentTwoKitSets, AgentTwoWays, KitTwoForms } from './agent-access-diagrams'

// Inline diagrams, keyed by DocFigure.diagram. Theme-aware: they inherit the
// dark docs surface via Tailwind fill-/stroke-/text- utilities, so no separate
// light/dark asset is needed. Real screenshots can be added later via `src`.
const DIAGRAMS: Record<string, () => ReactNode> = {
  'three-primitives': ThreePrimitives,
  'ui-regions': UiRegions,
  'vault-anatomy': VaultAnatomy,
  'editor-live-preview': EditorLivePreview,
  'table-anatomy': TableAnatomy,
  'agent-loop': AgentLoop,
  'provider-arch': ProviderArch,
  'desktop-arch': DesktopArch,
  'kit-two-forms': KitTwoForms,
  'agent-two-ways': AgentTwoWays,
  'agent-in-desktop': AgentInDesktop,
  'agent-command-line': AgentCommandLine,
  'agent-two-kit-sets': AgentTwoKitSets,
}

export function DocFigure({ figure }: { figure: DocFigureModel }) {
  const Diagram = figure.diagram ? DIAGRAMS[figure.diagram] : undefined
  const alt = figure.alt

  return (
    <figure className="mt-6">
      <div className="overflow-hidden rounded-2xl border border-hairline bg-white/[0.02] p-4 sm:p-6">
        {Diagram ? (
          // One picture with a text alternative; the Markdown copy keeps the caption.
          <div role="img" aria-label={alt} data-md-skip="">
            <Diagram />
          </div>
        ) : figure.src ? (
          <img src={figure.src} alt={alt} {...mediaSize(figure.src)} loading="lazy" className="mx-auto block w-full rounded-lg" />
        ) : null}
      </div>
      {figure.caption && (
        <figcaption className="mt-3 text-center text-sm text-white/50">{figure.caption}</figcaption>
      )}
    </figure>
  )
}

function Card({
  x,
  y,
  w,
  h,
  label,
  accent,
}: {
  x: number
  y: number
  w: number
  h: number
  label: string
  accent?: boolean
}) {
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx={12}
        className={accent ? 'fill-primary/15 stroke-primary/50' : 'fill-white/[0.04] stroke-white/15'}
      />
      <text
        x={x + w / 2}
        y={y + h / 2}
        textAnchor="middle"
        dominantBaseline="central"
        className="fill-white/85 text-[15px] font-medium"
      >
        {label}
      </text>
    </g>
  )
}

function ThreePrimitives() {
  return (
    <svg viewBox="0 0 640 250" className="mx-auto block w-full max-w-2xl" role="img">
      <Card x={30} y={20} w={170} h={80} label="Markdown docs" />
      <Card x={235} y={20} w={170} h={80} label="Structured tables" />
      <Card x={440} y={20} w={170} h={80} label="AI agent" accent />
      {[115, 320, 525].map((cx) => (
        <line key={cx} x1={cx} y1={100} x2={320} y2={160} className="stroke-white/20" strokeWidth={1.5} />
      ))}
      <rect x={30} y={160} width={580} height={64} rx={12} className="fill-white/[0.06] stroke-white/15" />
      <text x={320} y={192} textAnchor="middle" className="fill-white/85 text-[15px] font-semibold">
        One Vault
      </text>
      <text x={320} y={212} textAnchor="middle" className="fill-white/45 text-[12px]">
        documents, tables, and Agent share one project context
      </text>
    </svg>
  )
}

function UiRegions() {
  return (
    <svg viewBox="0 0 640 360" className="mx-auto block w-full max-w-2xl" role="img">
      <rect x={20} y={20} width={600} height={320} rx={14} className="fill-white/[0.02] stroke-white/15" />
      {/* top bar */}
      <rect x={20} y={20} width={600} height={44} rx={14} className="fill-white/[0.05]" />
      <rect x={20} y={50} width={600} height={14} className="fill-white/[0.05]" />
      <text x={44} y={47} className="fill-white/70 text-[13px]">
        Tabs · Command palette · Vault switcher
      </text>
      {/* left sidebar */}
      <rect x={20} y={64} width={150} height={252} className="fill-white/[0.04]" />
      <text x={95} y={196} textAnchor="middle" className="fill-white/70 text-[13px]">
        Sidebar
      </text>
      {/* center editor */}
      <text x={355} y={190} textAnchor="middle" className="fill-white/85 text-[15px] font-medium">
        Editor
      </text>
      <text x={355} y={212} textAnchor="middle" className="fill-white/45 text-[12px]">
        Markdown · Table · Whiteboard
      </text>
      {/* right agent panel */}
      <rect x={470} y={64} width={150} height={252} className="fill-primary/10" />
      <text x={545} y={196} textAnchor="middle" className="fill-primary text-[13px] font-medium">
        Agent
      </text>
      {/* bottom status bar */}
      <rect x={20} y={316} width={600} height={24} className="fill-white/[0.05]" />
      <text x={44} y={332} className="fill-white/50 text-[12px]">
        Runtime · Word count · Git branch · Provider
      </text>
    </svg>
  )
}

function Row({ y, name, tag }: { y: number; name: string; tag: string }) {
  return (
    <g>
      <text x={60} y={y} className="fill-white/80 font-mono text-[13px]">
        {name}
      </text>
      <rect x={470} y={y - 14} width={110} height={20} rx={6} className="fill-white/[0.06] stroke-white/15" />
      <text x={525} y={y} textAnchor="middle" className="fill-white/55 font-mono text-[11px]">
        {tag}
      </text>
    </g>
  )
}

function VaultAnatomy() {
  return (
    <svg viewBox="0 0 640 260" className="mx-auto block w-full max-w-2xl" role="img">
      <rect x={20} y={20} width={600} height={220} rx={14} className="fill-white/[0.02] stroke-white/15" />
      <text x={40} y={54} className="fill-primary font-mono text-[15px] font-semibold">
        my-vault/
      </text>
      <line x1={40} y1={66} x2={600} y2={66} className="stroke-white/10" />
      <Row y={100} name="Notes/ · Projects/" tag="plain .md" />
      <Row y={140} name="Tables/" tag=".ktable" />
      <Row y={180} name=".kition/" tag="metadata" />
      <text x={60} y={214} className="fill-white/45 font-mono text-[12px]">
        config.json · index/ · secrets/ (never commit)
      </text>
    </svg>
  )
}

function EditorLivePreview() {
  return (
    <svg viewBox="0 0 640 220" className="mx-auto block w-full max-w-2xl" role="img">
      {/* source pane */}
      <rect x={20} y={20} width={270} height={180} rx={12} className="fill-white/[0.03] stroke-white/15" />
      <text x={38} y={46} className="fill-white/40 text-[12px] uppercase tracking-wide">
        Plain .md
      </text>
      <text x={38} y={82} className="fill-white/70 font-mono text-[13px]"># Meeting notes</text>
      <text x={38} y={110} className="fill-white/70 font-mono text-[13px]">See [[Roadmap]]</text>
      <text x={38} y={138} className="fill-white/70 font-mono text-[13px]">- [ ] follow up</text>
      <text x={38} y={166} className="fill-white/70 font-mono text-[13px]">`kition sync`</text>
      {/* arrow */}
      <g className="stroke-primary" strokeWidth={1.8}>
        <line x1={300} y1={110} x2={340} y2={110} />
        <path d="M334 104 L342 110 L334 116" fill="none" />
      </g>
      {/* rendered pane */}
      <rect x={350} y={20} width={270} height={180} rx={12} className="fill-primary/[0.06] stroke-primary/40" />
      <text x={368} y={46} className="fill-white/40 text-[12px] uppercase tracking-wide">
        Live preview
      </text>
      <text x={368} y={82} className="fill-white/90 text-[16px] font-semibold">Meeting notes</text>
      <text x={368} y={110} className="fill-white/70 text-[13px]">
        See <tspan className="fill-primary">Roadmap</tspan>
      </text>
      <text x={368} y={138} className="fill-white/70 text-[13px]">☐ follow up</text>
      <rect x={368} y={152} width={84} height={20} rx={6} className="fill-white/10" />
      <text x={378} y={166} className="fill-white/80 font-mono text-[11px]">kition sync</text>
    </svg>
  )
}

function TableAnatomy() {
  const cols = ['Title', 'Status', 'Owner', 'AI summary']
  const rows = 3
  const x0 = 40
  const y0 = 70
  const cw = 138
  const rh = 34
  return (
    <svg viewBox="0 0 640 250" className="mx-auto block w-full max-w-2xl" role="img">
      {/* view tabs */}
      <rect x={40} y={22} width={70} height={26} rx={8} className="fill-primary/15 stroke-primary/45" />
      <text x={75} y={39} textAnchor="middle" className="fill-primary text-[12px] font-medium">Grid</text>
      <rect x={118} y={22} width={78} height={26} rx={8} className="fill-white/[0.04] stroke-white/15" />
      <text x={157} y={39} textAnchor="middle" className="fill-white/55 text-[12px]">Board</text>
      <text x={560} y={40} textAnchor="end" className="fill-white/40 text-[12px]">Views</text>
      {/* header row */}
      <rect x={x0} y={y0 - rh} width={cw * cols.length} height={rh} className="fill-white/[0.06]" />
      {cols.map((c, i) => (
        <text key={c} x={x0 + cw * i + 12} y={y0 - 11} className="fill-white/75 text-[12px] font-medium">
          {c}
        </text>
      ))}
      {/* body cells */}
      {Array.from({ length: rows }).map((_, r) =>
        cols.map((_, c) => (
          <rect
            key={`${r}-${c}`}
            x={x0 + cw * c}
            y={y0 + rh * r}
            width={cw}
            height={rh}
            className={c === 3 ? 'fill-primary/[0.06] stroke-white/10' : 'fill-transparent stroke-white/10'}
          />
        )),
      )}
      {/* outer border */}
      <rect x={x0} y={y0 - rh} width={cw * cols.length} height={rh * (rows + 1)} className="fill-transparent stroke-white/20" />
      {/* labels */}
      <text x={x0 + cw * 4 + 16} y={y0 - 11} className="fill-white/45 text-[11px]">← Fields</text>
      <text x={x0 + cw * 4 + 16} y={y0 + rh + 4} className="fill-white/45 text-[11px]">← Records</text>
      <text x={x0 + cw * 3 + 20} y={y0 + rh * rows + 24} className="fill-primary text-[11px]">AI field auto-fills</text>
    </svg>
  )
}

function AgentLoop() {
  const nodes = [
    { x: 120, label: 'Prompt' },
    { x: 300, label: 'Plan' },
    { x: 480, label: 'Result', accent: true },
  ]
  return (
    <svg viewBox="0 0 640 250" className="mx-auto block w-full max-w-2xl" role="img">
      {nodes.map((n, i) => (
        <g key={n.label}>
          <rect x={n.x - 55} y={40} width={110} height={48} rx={12}
            className={n.accent ? 'fill-primary/15 stroke-primary/50' : 'fill-white/[0.04] stroke-white/15'} />
          <text x={n.x} y={64} textAnchor="middle" dominantBaseline="central" className="fill-white/85 text-[14px] font-medium">
            {n.label}
          </text>
          {i < nodes.length - 1 && (
            <g className="stroke-white/25" strokeWidth={1.6}>
              <line x1={n.x + 55} y1={64} x2={nodes[i + 1].x - 61} y2={64} />
              <path d={`M${nodes[i + 1].x - 67} 58 L${nodes[i + 1].x - 59} 64 L${nodes[i + 1].x - 67} 70`} fill="none" />
            </g>
          )}
        </g>
      ))}
      {/* tools bar */}
      <rect x={120} y={140} width={400} height={56} rx={12} className="fill-white/[0.03] stroke-white/15" />
      <text x={320} y={132} textAnchor="middle" className="fill-white/45 text-[12px]">Tool calls</text>
      {['Files', 'Shell', 'Web', 'Tables', 'Artifacts'].map((tl, i) => (
        <g key={tl}>
          <rect x={140 + i * 76} y={154} width={64} height={28} rx={8} className="fill-white/[0.06] stroke-white/15" />
          <text x={172 + i * 76} y={168} textAnchor="middle" dominantBaseline="central" className="fill-white/70 text-[11px]">{tl}</text>
        </g>
      ))}
      {/* loop arrow: Plan down to tools and back up to Result */}
      <g className="stroke-primary/60" strokeWidth={1.6} fill="none">
        <path d="M300 88 L300 154" />
        <path d="M294 148 L300 156 L306 148" />
        <path d="M480 154 L480 88" />
        <path d="M474 96 L480 88 L486 96" />
      </g>
    </svg>
  )
}

function ProviderArch() {
  return (
    <svg viewBox="0 0 640 220" className="mx-auto block w-full max-w-2xl" role="img">
      <Card x={30} y={70} w={150} h={70} label="Kition" />
      <Card x={245} y={70} w={150} h={70} label="Provider" />
      <Card x={460} y={70} w={150} h={70} label="Model" accent />
      {/* connectors */}
      <g className="stroke-white/25" strokeWidth={1.6}>
        <line x1={180} y1={105} x2={239} y2={105} />
        <path d="M233 99 L241 105 L233 111" fill="none" />
        <line x1={395} y1={105} x2={454} y2={105} />
        <path d="M448 99 L456 105 L448 111" fill="none" />
      </g>
      <text x={210} y={98} textAnchor="middle" className="fill-white/45 text-[11px]">baseURL</text>
      <text x={210} y={124} textAnchor="middle" className="fill-white/45 text-[11px]">+ wire</text>
      {/* local application-data secret */}
      <rect x={245} y={162} width={150} height={34} rx={10} className="fill-white/[0.04] stroke-white/15" />
      <text x={320} y={183} textAnchor="middle" dominantBaseline="central" className="fill-white/60 text-[12px]">
        🔑 plaintext app-data secret
      </text>
      <line x1={320} y1={140} x2={320} y2={162} className="stroke-white/15" strokeDasharray="3 3" />
    </svg>
  )
}

function DesktopArch() {
  return (
    <svg viewBox="0 0 640 250" className="mx-auto block w-full max-w-2xl" role="img">
      <Card x={40} y={30} w={230} h={80} label="Tauri shell (UI)" />
      <Card x={370} y={30} w={230} h={80} label="Rust runtime" accent />
      {/* loopback link */}
      <g className="stroke-white/25" strokeWidth={1.6}>
        <line x1={270} y1={70} x2={364} y2={70} />
        <path d="M358 64 L366 70 L358 76" fill="none" />
        <path d="M276 64 L268 70 L276 76" fill="none" />
      </g>
      <text x={318} y={58} textAnchor="middle" className="fill-white/45 text-[11px]">127.0.0.1</text>
      {/* in-process runtime responsibilities */}
      {['Agent', 'Tables DB', 'File index'].map((s, i) => (
        <g key={s}>
          <rect x={378 + i * 76} y={122} width={68} height={26} rx={8} className="fill-white/[0.06] stroke-white/15" />
          <text x={412 + i * 76} y={135} textAnchor="middle" dominantBaseline="central" className="fill-white/70 text-[11px]">{s}</text>
        </g>
      ))}
      {/* active vault */}
      <rect x={40} y={180} width={560} height={44} rx={12} className="fill-white/[0.05] stroke-white/15" />
      <text x={320} y={202} textAnchor="middle" dominantBaseline="central" className="fill-white/70 text-[13px] font-medium">
        Active vault — project files and metadata
      </text>
      <line x1={485} y1={148} x2={485} y2={180} className="stroke-white/15" />
      <line x1={155} y1={110} x2={155} y2={180} className="stroke-white/15" />
    </svg>
  )
}
