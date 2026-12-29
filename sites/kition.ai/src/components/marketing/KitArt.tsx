import type { ReactNode } from 'react'
import { findKit } from '@kition-websites/content/kits/kits'

const INK = '#171920'
const LINE = 'rgba(255,255,255,0.12)'
const DIM = 'rgba(255,255,255,0.28)'

/**
 * A drawn scene of what a kit edits, in the kit's colour. An illustration, never a screenshot.
 * `scene` picks a different drawing in the same kit colour (e.g. the table kit's `workflow`);
 * `seed` varies the table scene so neighbouring tiles do not look identical.
 */
export function KitArt({ kit, label, className = '', scene: sceneId, seed = 0 }: {
  kit: string
  label: string
  className?: string
  scene?: string
  seed?: number
}) {
  const color = findKit(kit)?.color ?? '#5645d4'
  const scene = SCENES[sceneId ?? kit]
  return (
    <svg
      viewBox="0 0 640 400"
      role="img"
      aria-label={label}
      className={`block h-full w-full ${className}`}
      preserveAspectRatio="xMidYMid slice"
    >
      <rect width="640" height="400" fill={INK} />
      <rect width="640" height="400" fill={color} opacity="0.06" />
      {scene ? scene(color, seed) : null}
      <text x="608" y="362" textAnchor="end" fill={color} className="font-mono" fontSize="13" letterSpacing="2">
        {kit.toUpperCase()}
      </text>
    </svg>
  )
}

const panel = (x: number, y: number, w: number, h: number, extra: ReactNode = null) => (
  <g>
    <rect x={x} y={y} width={w} height={h} rx="8" fill="rgba(255,255,255,0.03)" stroke={LINE} />
    {extra}
  </g>
)

const SCENES: Record<string, (c: string, seed: number) => ReactNode> = {
  // A table: a header row, typed columns, one selected row and a status column of pills.
  table: (c, seed) => {
    const cols = [150, 110, 90, 110, 100].slice(0, 4 + (seed % 2))
    const total = cols.reduce((a, b) => a + b, 0)
    const scale = 528 / total
    const xs = cols.reduce<number[]>((acc, w, i) => [...acc, i === 0 ? 56 : acc[i - 1] + cols[i - 1] * scale], [])
    const hot = 1 + (seed % 5)
    return (
      <>
        {panel(40, 32, 560, 320)}
        <rect x="41" y="33" width="558" height="40" rx="7" fill={c} opacity="0.16" />
        {xs.map((x, i) => <rect key={i} x={x} y="48" width={cols[i] * scale * 0.55} height="10" rx="3" fill={c} />)}
        {[0, 1, 2, 3, 4, 5].map((r) => {
          const y = 86 + r * 42
          return (
            <g key={r}>
              {r === hot && <rect x="44" y={y - 8} width="552" height="38" rx="4" fill={c} opacity="0.14" stroke={c} strokeOpacity="0.5" />}
              {xs.map((x, i) =>
                i === xs.length - 1 ? (
                  <rect key={i} x={x} y={y + 2} width="54" height="16" rx="8" fill={c} opacity={0.3 + ((r + seed) % 3) * 0.25} />
                ) : (
                  <rect key={i} x={x} y={y + 6} width={cols[i] * scale * (0.35 + (((r + 1) * (i + 2) + seed) % 5) * 0.1)} height="8" rx="3" fill={DIM} />
                ),
              )}
              <line x1="44" y1={y + 32} x2="596" y2={y + 32} stroke={LINE} />
            </g>
          )
        })}
      </>
    )
  },
  // A workflow: trigger, filter and action nodes joined by connectors, writing into a table.
  workflow: (c) => (
    <>
      {[60, 250, 440].map((x, i) => (
        <g key={x}>
          <rect x={x} y="150" width="140" height="84" rx="10" fill={i === 0 ? c : 'rgba(255,255,255,0.04)'} fillOpacity={i === 0 ? 0.22 : 1} stroke={i === 0 ? c : LINE} strokeWidth="2" />
          <circle cx={x + 24} cy="176" r="8" fill={c} opacity={i === 0 ? 1 : 0.7} />
          <rect x={x + 40} y="171" width="80" height="10" rx="3" fill={DIM} />
          <rect x={x + 18} y="200" width="104" height="8" rx="3" fill={DIM} opacity="0.6" />
          {i < 2 && <path d={`M${x + 140} 192h44`} stroke={c} strokeWidth="3" />}
          {i < 2 && <path d={`M${x + 184} 186l8 6-8 6z`} fill={c} />}
        </g>
      ))}
      {panel(400, 268, 200, 92)}
      {[0, 1, 2].map((r) => (
        <rect key={r} x="414" y={282 + r * 24} width={150 - r * 30} height="8" rx="3" fill={r === 2 ? c : DIM} />
      ))}
      <path d="M510 234v30" stroke={c} strokeWidth="3" strokeDasharray="5 4" />
      {panel(40, 40, 260, 76)}
      <rect x="58" y="60" width="120" height="10" rx="3" fill={c} />
      <rect x="58" y="84" width="200" height="8" rx="3" fill={DIM} />
    </>
  ),
  // A mind map on the board: a central topic with branches and leaf notes.
  board: (c) => (
    <>
      <rect x="250" y="170" width="140" height="56" rx="12" fill={c} />
      <rect x="276" y="192" width="88" height="12" rx="4" fill={INK} opacity="0.7" />
      {[[70, 60], [70, 300], [470, 60], [470, 300], [470, 180]].map(([x, y], i) => (
        <g key={i}>
          <path d={`M${x < 300 ? 250 : 390} 198C${x < 300 ? 200 : 440} 198 ${x < 300 ? 220 : 420} ${y + 22} ${x < 300 ? x + 120 : x} ${y + 22}`} fill="none" stroke={c} strokeOpacity="0.7" strokeWidth="3" />
          <rect x={x} y={y} width="120" height="44" rx="8" fill="rgba(255,255,255,0.05)" stroke={c} strokeOpacity="0.6" strokeWidth="2" />
          <rect x={x + 16} y={y + 18} width={70 - i * 6} height="8" rx="3" fill={DIM} />
        </g>
      ))}
    </>
  ),
  // A flowchart: start, action, decision diamond, revision loop and finish, with elbow connectors.
  flowchart: (c) => (
    <>
      <rect x="40" y="176" width="96" height="44" rx="22" fill={c} />
      <rect x="176" y="172" width="120" height="52" rx="6" fill="rgba(255,255,255,0.05)" stroke={c} strokeWidth="2" />
      <path d="M396 150l58 48-58 48-58-48z" fill={c} fillOpacity="0.2" stroke={c} strokeWidth="2" />
      <rect x="504" y="176" width="96" height="44" rx="22" fill={c} opacity="0.7" />
      <rect x="338" y="300" width="116" height="48" rx="6" fill="rgba(255,255,255,0.05)" stroke={LINE} strokeWidth="2" />
      <path d="M136 198h40M296 198h42M454 198h50" stroke={c} strokeWidth="3" />
      <path d="M396 246v54M338 324H236v-100" fill="none" stroke={c} strokeOpacity="0.6" strokeWidth="3" strokeDasharray="6 5" />
      {[[196, 192, 80], [358, 318, 76]].map(([x, y, w]) => <rect key={x} x={x} y={y} width={w} height="8" rx="3" fill={DIM} />)}
    </>
  ),
  // A composition above a timeline of layers with keyframe diamonds and a playhead.
  motion: (c) => (
    <>
      {panel(40, 32, 560, 168)}
      <rect x="150" y="78" width="210" height="22" rx="4" fill={c} />
      <rect x="150" y="110" width="140" height="12" rx="3" fill={DIM} />
      <circle cx="460" cy="116" r="38" fill="none" stroke={c} strokeWidth="6" opacity="0.8" />
      {panel(40, 216, 560, 136)}
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <rect x="56" y={234 + i * 28} width="80" height="10" rx="3" fill={DIM} />
          <rect x="156" y={232 + i * 28} width={360 - i * 60} height="14" rx="3" fill={c} opacity="0.18" />
          {[0, 1, 2].map((k) => {
            const x = 176 + k * (110 - i * 20) + i * 18
            const y = 239 + i * 28
            return <path key={k} d={`M${x} ${y - 7}l7 7-7 7-7-7z`} fill={c} />
          })}
        </g>
      ))}
      <line x1="330" y1="222" x2="330" y2="346" stroke="#fff" strokeOpacity="0.7" strokeWidth="2" />
    </>
  ),
  // A viewer above a video track with a split clip and an audio track with a waveform.
  film: (c) => (
    <>
      {panel(150, 32, 340, 180)}
      <path d="M300 92v60l52-30z" fill={c} />
      {panel(40, 232, 560, 120)}
      <rect x="56" y="250" width="30" height="34" rx="3" fill={DIM} opacity="0.5" />
      <rect x="96" y="250" width="190" height="34" rx="4" fill={c} opacity="0.85" />
      <rect x="292" y="250" width="150" height="34" rx="4" fill={c} opacity="0.55" />
      <rect x="448" y="250" width="132" height="34" rx="4" fill={c} opacity="0.3" />
      <rect x="56" y="300" width="30" height="34" rx="3" fill={DIM} opacity="0.5" />
      <path
        d={Array.from({ length: 60 }, (_, i) => {
          const x = 100 + i * 8
          const h = 4 + Math.abs(Math.sin(i * 1.7)) * 12
          return `M${x} ${317 - h}v${h * 2}`
        }).join('')}
        stroke={c}
        strokeOpacity="0.6"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <line x1="289" y1="240" x2="289" y2="344" stroke="#fff" strokeOpacity="0.7" strokeWidth="2" />
    </>
  ),
  // A canvas of stacked layers beside a layers panel.
  photo: (c) => (
    <>
      {panel(40, 32, 400, 320)}
      <rect x="90" y="80" width="260" height="190" rx="6" fill={c} opacity="0.15" />
      <rect x="120" y="105" width="260" height="190" rx="6" fill={c} opacity="0.3" />
      <circle cx="250" cy="200" r="58" fill={c} opacity="0.85" />
      <path d="M150 260c40-40 90-50 140-24" fill="none" stroke="#fff" strokeOpacity="0.6" strokeWidth="5" strokeLinecap="round" />
      {panel(460, 32, 140, 320)}
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <rect x="474" y={52 + i * 46} width="112" height="36" rx="5" fill={i === 1 ? c : 'transparent'} opacity={i === 1 ? 0.22 : 1} stroke={LINE} />
          <circle cx="490" cy={70 + i * 46} r="5" fill={i === 3 ? DIM : c} />
          <rect x="504" y={66 + i * 46} width={60 - i * 6} height="8" rx="3" fill={DIM} />
        </g>
      ))}
    </>
  ),
  // One poster in three sizes: a portrait page, a square post and a wide banner.
  design: (c) => (
    <>
      <rect x="48" y="32" width="214" height="320" rx="6" fill={c} opacity="0.16" />
      <circle cx="214" cy="84" r="62" fill={c} opacity="0.85" />
      <rect x="70" y="168" width="150" height="24" rx="4" fill="#fff" opacity="0.9" />
      <rect x="70" y="202" width="112" height="24" rx="4" fill="#fff" opacity="0.9" />
      <rect x="70" y="272" width="170" height="58" rx="5" fill={c} opacity="0.35" />
      <rect x="84" y="286" width="96" height="8" rx="3" fill="#fff" opacity="0.7" />
      <rect x="84" y="304" width="66" height="8" rx="3" fill="#fff" opacity="0.7" />
      <path d="M274 130h30M274 262h30" stroke={DIM} strokeWidth="2" strokeDasharray="5 5" />
      <rect x="316" y="32" width="176" height="176" rx="6" fill={c} opacity="0.16" />
      <circle cx="452" cy="72" r="38" fill={c} opacity="0.85" />
      <rect x="334" y="104" width="104" height="17" rx="3" fill="#fff" opacity="0.9" />
      <rect x="334" y="128" width="78" height="17" rx="3" fill="#fff" opacity="0.9" />
      <rect x="334" y="164" width="116" height="28" rx="4" fill={c} opacity="0.35" />
      <rect x="316" y="226" width="284" height="112" rx="6" fill={c} opacity="0.16" />
      <circle cx="548" cy="278" r="38" fill={c} opacity="0.85" />
      <rect x="334" y="246" width="136" height="17" rx="3" fill="#fff" opacity="0.9" />
      <rect x="334" y="270" width="96" height="17" rx="3" fill="#fff" opacity="0.9" />
      <rect x="334" y="302" width="116" height="20" rx="4" fill={c} opacity="0.35" />
    </>
  ),
  // Three app screens linked into a flow, with the same button on each.
  mockup: (c) => (
    <>
      {[0, 1, 2].map((i) => (
        <g key={i}>
          {panel(56 + i * 188, 36, 152, 312)}
          <rect x={72 + i * 188} y="56" width="70" height="12" rx="4" fill={c} />
          {i === 0 ? <rect x="72" y="84" width="120" height="92" rx="8" fill={c} opacity="0.2" /> : null}
          {i === 1 ? [0, 1, 2].map((r) => (
            <g key={r}>
              <rect x="260" y={84 + r * 44} width="30" height="30" rx="8" fill={c} opacity="0.35" />
              <rect x="298" y={92 + r * 44} width="66" height="7" rx="3" fill={DIM} />
              <rect x="298" y={104 + r * 44} width="42" height="6" rx="3" fill={DIM} />
            </g>
          )) : null}
          {i === 2 ? <circle cx="508" cy="142" r="44" fill="none" stroke={c} strokeWidth="9" strokeDasharray="190 90" strokeLinecap="round" /> : null}
          <rect x={72 + i * 188} y="232" width="96" height="7" rx="3" fill={DIM} />
          <rect x={72 + i * 188} y="248" width="70" height="7" rx="3" fill={DIM} />
          <rect x={72 + i * 188} y="292" width="120" height="34" rx="17" fill={c} />
        </g>
      ))}
      <path d="M192 309C226 309 212 190 244 190M380 309C414 309 400 190 432 190" fill="none" stroke="#fff" strokeOpacity="0.6" strokeWidth="2.5" />
    </>
  ),
  // A song: named sections above rows of clips, with their notes, and the playhead.
  music: (c) => (
    <>
      {panel(40, 32, 560, 320)}
      {[[128, 96], [228, 152], [384, 152], [540, 44]].map(([x, w], i) => (
        <rect key={x} x={x} y="48" width={w} height="22" rx="4" fill={c} opacity={0.2 + (i % 2) * 0.25} />
      ))}
      {[[228, 308], [128, 408], [128, 456], [384, 152]].map(([x, w], r) => (
        <g key={r}>
          <rect x="56" y={96 + r * 62} width="52" height="8" rx="3" fill={DIM} />
          <rect x="56" y={110 + r * 62} width="34" height="6" rx="3" fill={DIM} opacity="0.6" />
          <rect x={x} y={84 + r * 62} width={w} height="48" rx="6" fill={c} fillOpacity="0.2" stroke={c} strokeOpacity="0.6" />
          {Array.from({ length: Math.floor((w - 12) / 26) }, (_, k) => (
            <rect key={k} x={x + 8 + k * 26} y={92 + r * 62 + ((k * (r + 2)) % 5) * 7} width={r === 2 ? 22 : 12} height="5" rx="2" fill={c} />
          ))}
        </g>
      ))}
      <path d="M332 40v304" stroke="#fff" strokeWidth="2" />
      <path d="M325 38h14l-7 9z" fill="#fff" />
    </>
  ),
  // A slide list beside the current slide with a title and placeholders.
  slide: (c) => (
    <>
      {[0, 1, 2, 3].map((i) => (
        <rect
          key={i}
          x="40"
          y={36 + i * 78}
          width="108"
          height="62"
          rx="5"
          fill={i === 1 ? c : 'rgba(255,255,255,0.04)'}
          fillOpacity={i === 1 ? 0.25 : 1}
          stroke={i === 1 ? c : LINE}
          strokeWidth={i === 1 ? 2 : 1}
        />
      ))}
      <rect x="172" y="44" width="428" height="241" rx="6" fill="rgba(255,255,255,0.05)" stroke={LINE} />
      <rect x="200" y="72" width="240" height="24" rx="4" fill={c} />
      <rect x="200" y="122" width="170" height="130" rx="4" fill="none" stroke={DIM} strokeDasharray="6 5" strokeWidth="2" />
      {[0, 1, 2, 3].map((i) => (
        <rect key={i} x="200" y={136 + i * 28} width={i === 3 ? 90 : 140} height="8" rx="3" fill={DIM} />
      ))}
      {[46, 82, 62, 104].map((h, i) => (
        <rect key={i} x={410 + i * 40} y={252 - h} width="26" height={h} rx="3" fill={c} opacity={0.4 + i * 0.15} />
      ))}
    </>
  ),
}
