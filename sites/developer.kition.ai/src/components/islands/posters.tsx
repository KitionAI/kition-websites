import { useId, type ReactNode } from 'react'
import type { LiveKitId } from '@kition-websites/content/kits/kits-origin'

/**
 * Drawn backdrops of the live kits' editors, in the style of the one.kition.ai illustrations: what the
 * frame shows before the editor loads, and if it cannot. LiveKit lays the open sample's own
 * thumbnail (rendered by the kit, from the kits origin) over the page area; the drawn page shows
 * only if that picture cannot load.
 */
export function KitPoster({ kit }: { kit: LiveKitId }) {
  const id = 'lk' + useId().replace(/[^a-zA-Z0-9]/g, '')
  return (
    <svg className="lk-poster-art" viewBox="0 0 960 540" preserveAspectRatio="xMinYMin slice" aria-hidden="true">
      <rect width="960" height="540" fill="#111118" />
      {DRAW[kit](id)}
    </svg>
  )
}

const ink = '#ededf2'
const body = '#b3b3c3'
const mute = '#767689'
const line = 'rgba(255,255,255,.08)'
const card = '#191922'
const font = 'Inter Tight Variable, Inter, system-ui, sans-serif'

/** A ribbon of tool chips and an app bar, common to every kit. */
const chrome = (tabs: string[], accent: string): ReactNode => (
  <g fontFamily={font}>
    <rect width="960" height="40" fill="#0d0d13" />
    {tabs.map((t, i) => (
      <text key={t} x={20 + i * 74} y="25" fontSize="13" fill={i === 1 ? ink : mute} fontWeight={i === 1 ? 700 : 500}>{t}</text>
    ))}
    <rect x="94" y="36" width="40" height="3" rx="1.5" fill={accent} />
    <rect y="40" width="960" height="40" fill="#14141c" />
    {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => <rect key={i} x={20 + i * 36 + (i > 3 ? 14 : 0)} y="50" width="24" height="20" rx="5" fill={card} />)}
    <line x1="0" y1="80" x2="960" y2="80" stroke={line} />
  </g>
)

const SALES = [
  ['North', 120, 135, 150, 170, 575],
  ['South', 98, 110, 126, 140, 474],
  ['East', 76, 88, 95, 101, 360],
  ['West', 64, 72, 80, 93, 309],
] as const
const QUARTER_COLORS = ['#6b9bff', '#3fd1bf', '#ffbd4c', '#ff7a6b']
/** The sample's colour scale (red, yellow, green) for 64 … 170. */
const scale = (v: number) => {
  const t = (v - 64) / (170 - 64)
  return t < 0.5 ? `rgba(248,105,107,${0.55 - t * 0.6})` : `rgba(99,190,123,${(t - 0.5) * 1.1})`
}

const DRAW: Record<LiveKitId, (id: string) => ReactNode> = {
  sheet: () => {
    const cols = ['Region', 'Q1', 'Q2', 'Q3', 'Q4', 'Total']
    const cw = [110, 64, 64, 64, 64, 96]
    const x0 = 56
    const xs = cw.map((_, i) => x0 + cw.slice(0, i).reduce((a, b) => a + b, 0))
    return (
      <g fontFamily={font}>
        {chrome(['File', 'Home', 'Insert', 'Formulas', 'Data'], '#4fd17b')}
        <rect x="0" y="80" width="960" height="30" fill="#14141c" />
        <text x="20" y="100" fontSize="12" fill={mute} fontFamily="JetBrains Mono, monospace">F2</text>
        <text x="62" y="100" fontSize="12" fill={body} fontFamily="JetBrains Mono, monospace">=SUM(B2:E2)</text>
        <rect x="0" y="110" width="960" height="24" fill="#0f0f16" />
        {['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'].map((c, i) => (
          <text key={c} x={(xs[i] ?? 56 + 462 + (i - 6) * 120) + 8} y="127" fontSize="11" fill={mute}>{c}</text>
        ))}
        {[0, 1, 2, 3, 4, 5].map((r) => (
          <g key={r}>
            <text x="20" y={160 + r * 36} fontSize="11" fill={mute}>{r + 1}</text>
            <line x1="0" y1={170 + r * 36} x2="960" y2={170 + r * 36} stroke={line} />
          </g>
        ))}
        {cols.map((c, i) => <text key={c} x={xs[i] + 8} y="160" fontSize="13" fontWeight="700" fill={ink}>{c}</text>)}
        {SALES.map((row, r) => (
          <g key={row[0]}>
            <text x={xs[0] + 8} y={196 + r * 36} fontSize="13" fill={body}>{row[0]}</text>
            {[1, 2, 3, 4].map((k) => (
              <g key={k}>
                <rect x={xs[k] + 1} y={171 + r * 36} width={cw[k] - 2} height="34" fill={scale(row[k] as number)} />
                <text x={xs[k] + cw[k] - 10} y={196 + r * 36} fontSize="13" fill={ink} textAnchor="end">{row[k]}</text>
              </g>
            ))}
            <rect x={xs[5] + 2} y={177 + r * 36} width={(row[5] / 575) * (cw[5] - 6)} height="22" rx="2" fill="#638ec6" opacity=".55" />
            <text x={xs[5] + cw[5] - 10} y={196 + r * 36} fontSize="13" fill={ink} textAnchor="end">{row[5]}</text>
          </g>
        ))}
        <text x={xs[0] + 8} y="340" fontSize="13" fontWeight="700" fill={ink}>Total</text>
        {[358, 405, 451, 504, 1718].map((v, i) => (
          <text key={v} x={xs[i + 1] + cw[i + 1] - 10} y="340" fontSize="13" fontWeight="700" fill={ink} textAnchor="end">{v}</text>
        ))}
        <rect x={xs[4] + 1} y="279" width={cw[4] - 2} height="34" fill="none" stroke="#4fd17b" strokeWidth="2" />
        <g transform="translate(600 150)">
          <rect width="320" height="220" rx="8" fill={card} stroke={line} />
          <text x="16" y="28" fontSize="13" fontWeight="700" fill={ink}>Sales by quarter</text>
          <line x1="24" y1="190" x2="304" y2="190" stroke="rgba(255,255,255,.18)" />
          {SALES.map((row, r) => (
            <g key={row[0]}>
              {[1, 2, 3, 4].map((k) => {
                const h = ((row[k] as number) / 170) * 130
                return <rect key={k} x={36 + r * 68 + (k - 1) * 13} y={190 - h} width="10" height={h} rx="1.5" fill={QUARTER_COLORS[k - 1]} />
              })}
              <text x={36 + r * 68 + 25} y="208" fontSize="11" fill={mute} textAnchor="middle">{row[0]}</text>
            </g>
          ))}
        </g>
        <rect x="0" y="508" width="960" height="32" fill="#0d0d13" />
        <rect x="20" y="514" width="70" height="20" rx="4" fill={card} />
        <text x="32" y="528" fontSize="12" fill={ink}>Sheet1</text>
      </g>
    )
  },
  slide: () => {
    const thumbs = ['Q3 Business Review', 'Agenda', 'Revenue grew 18%', 'Customers', 'Roadmap', 'Thank you']
    return (
      <g fontFamily={font}>
        {chrome(['File', 'Home', 'Insert', 'Design', 'Slide Show'], '#ff9a55')}
        <rect x="0" y="80" width="190" height="460" fill="#0d0d13" />
        {thumbs.map((t, i) => (
          <g key={t} transform={`translate(28 ${96 + i * 72})`}>
            <text x="-14" y="14" fontSize="10" fill={mute}>{i + 1}</text>
            <rect width="140" height="60" rx="3" fill="#fff" stroke={i === 0 ? '#ff9a55' : line} strokeWidth={i === 0 ? 2 : 1} />
            <rect x={i === 0 || i === 5 ? 70 - Math.min(90, t.length * 4.5) / 2 : 12} y={i === 0 || i === 5 ? 24 : 12} width={Math.min(90, t.length * 4.5)} height="4" rx="2" fill="#2b2b36" />
            {i === 2 ? <><rect x="14" y="26" width="46" height="22" rx="3" fill="#2e6fd8" /><ellipse cx="104" cy="37" rx="16" ry="11" fill="#2e6fd8" /></> : null}
            {i === 4 ? [0, 1, 2].map((k) => <rect key={k} x={12 + k * 40} y="28" width="34" height="14" rx="3" fill="#2e6fd8" />) : null}
            {i === 1 || i === 3 ? [0, 1, 2].map((k) => <rect key={k} x="12" y={22 + k * 7} width={44 - k * 6} height="2.5" rx="1" fill="#9a9aa8" />) : null}
          </g>
        ))}
        <g transform="translate(240 120)">
          <rect width="672" height="378" fill="#fff" />
          <text x="336" y="196" fontSize="44" fill="#111" textAnchor="middle">Q3 Business Review</text>
          <text x="336" y="236" fontSize="18" fill="#222" textAnchor="middle">Acme Robotics · October 2026</text>
        </g>
      </g>
    )
  },
  doc: () => (
    <g fontFamily={font}>
      {chrome(['File', 'Home', 'Insert', 'Layout', 'Review'], '#6b9bff')}
      <rect x="0" y="80" width="960" height="460" fill="#0b0b12" />
      <g transform="translate(250 104)">
        <rect width="460" height="460" rx="3" fill="#f4f4f7" />
        <text x="48" y="64" fontSize="24" fontWeight="800" fill="#1d1d27">Field Notes: Northern Lights</text>
        {[340, 360, 300].map((w, i) => <rect key={i} x="48" y={90 + i * 14} width={w} height="6" rx="3" fill="#a9a9b8" />)}
        <text x="48" y="160" fontSize="15" fontWeight="700" fill="#1d1d27">What to bring</text>
        {['A tripod and a wide lens', 'Spare batteries, kept warm', 'A red flashlight'].map((t, i) => (
          <g key={t}>
            <circle cx="54" cy={182 + i * 22} r="2.5" fill="#1d1d27" />
            <text x="64" y={186 + i * 22} fontSize="12" fill="#3b3b48">{t}</text>
          </g>
        ))}
        <text x="48" y="266" fontSize="15" fontWeight="700" fill="#1d1d27">Colors by height</text>
        <text x="48" y="292" fontSize="12" fill="#3b3b48">Green comes from oxygen near 100 km; red from oxygen</text>
        <text x="48" y="310" fontSize="12" fill="#3b3b48">higher up; blue and violet from nitrogen.</text>
        {[360, 330].map((w, i) => <rect key={i} x="48" y={340 + i * 14} width={w} height="6" rx="3" fill="#a9a9b8" />)}
      </g>
    </g>
  ),
  photo: (id) => (
    <g fontFamily={font}>
      <defs>
        <linearGradient id={`${id}sky`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1d2b64" /><stop offset="1" stopColor="#f8cdda" /></linearGradient>
      </defs>
      {chrome(['File', 'Image', 'Layer', 'Select', 'Filter'], '#a6d64a')}
      <rect x="0" y="80" width="44" height="460" fill="#0d0d13" />
      {[0, 1, 2, 3, 4, 5, 6].map((i) => <rect key={i} x="10" y={96 + i * 36} width="24" height="24" rx="5" fill={i === 2 ? '#2a2a38' : card} />)}
      <rect x="44" y="80" width="676" height="460" fill="#0b0b12" />
      <g transform="translate(112 118)">
        <rect width="540" height="360" fill={`url(#${id}sky)`} />
        <circle cx="459" cy="117" r="56" fill="#ffd166" />
        <text x="45" y="306" fontSize="54" fontWeight="700" fill="#fff">Northern Lights</text>
        <rect x="380" y="54" width="158" height="128" fill="none" stroke="#a6d64a" strokeDasharray="6 4" />
      </g>
      <rect x="720" y="80" width="240" height="460" fill="#14141c" />
      <text x="740" y="110" fontSize="13" fontWeight="700" fill={ink}>Layers</text>
      {[['Northern Lights', 'T'], ['Sun', '◯'], ['Layer 1', ''], ['Background', '']].map(([n, k], i) => (
        <g key={n} transform={`translate(732 ${124 + i * 44})`}>
          <rect width="216" height="38" rx="6" fill={i === 1 ? 'rgba(166,214,74,.16)' : card} />
          <rect x="8" y="7" width="24" height="24" rx="3" fill={i === 3 ? `url(#${id}sky)` : '#2a2a38'} />
          <text x="20" y="24" fontSize="11" fill={ink} textAnchor="middle">{k}</text>
          <text x="42" y="24" fontSize="12" fill={i === 1 ? ink : body}>{n}</text>
        </g>
      ))}
    </g>
  ),
  // A page of placeholder lines: no sample text, the thumbnail of the open sample sits over it.
  note: () => (
    <g fontFamily={font}>
      {chrome(['File', 'Edit', 'Format', 'Insert', 'View'], '#8b7cf0')}
      <rect x="0" y="80" width="960" height="460" fill="#0b0b12" />
      <g transform="translate(250 104)">
        <rect width="460" height="460" rx="3" fill="#f4f4f7" />
        <rect x="48" y="44" width="240" height="14" rx="4" fill="#1d1d27" />
        {[340, 360, 300, 0, 180, 320, 340, 260, 0, 200, 330, 300].map((w, i) => (w ? <rect key={i} x="48" y={84 + i * 22} width={w} height="7" rx="3" fill={w === 180 || w === 200 ? '#5b5b6b' : '#a9a9b8'} /> : null))}
      </g>
    </g>
  ),
}
