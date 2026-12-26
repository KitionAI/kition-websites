import { ProductFrame } from '@kition-websites/ui/components/sites/ProductFrame'
import './dev-site.css'

const ink = '#ededf2'
const body = '#b3b3c3'
const mute = '#767689'
const line = 'rgba(255,255,255,.07)'
const font = 'Inter Tight Variable, Inter, system-ui, sans-serif'
const mono = 'JetBrains Mono, ui-monospace, monospace'

const COLS = ['', 'A', 'B', 'C', 'D', 'E']
const ROWS = [
  ['1', 'Region', 'Q1', 'Q2', 'Q3', 'Total'],
  ['2', 'North', '1,240', '1,310', '1,402', '3,952'],
  ['3', 'South', '980', '1,045', '1,190', '3,215'],
  ['4', 'East', '1,105', '1,160', '1,233', '3,498'],
  ['5', 'West', '860', '920', '1,015', '2,795'],
  ['6', 'Total', '4,185', '4,435', '4,840', '13,460'],
]
const X = [0, 44, 184, 300, 416, 532]
const W = [44, 140, 116, 116, 116, 128]

export function CollabArt() {
  return (
    <div className="dv-collab">
      <ProductFrame title="kition-sheet · Sales.xlsx · 2 editing">
        <svg className="dv-collab-art" viewBox="0 0 708 330" role="img" aria-label="Two people editing the same workbook: Ann's cursor is in column C, Ben's in column E.">
          <rect width="708" height="330" fill="#111118" />
          <g fontFamily={font}>
            <rect width="708" height="36" fill="#0d0d13" />
            <text x="16" y="23" fontSize="12" fill={ink} fontWeight="700">Sales.xlsx</text>
            <g transform="translate(608 10)">
              <circle cx="8" cy="8" r="8" fill="#8b7cf0" /><text x="8" y="12" fontSize="9" fontWeight="800" fill="#fff" textAnchor="middle">A</text>
              <circle cx="26" cy="8" r="8" fill="#4fd17b" /><text x="26" y="12" fontSize="9" fontWeight="800" fill="#06240f" textAnchor="middle">B</text>
              <text x="42" y="12" fontSize="10.5" fill={body}>2 here</text>
            </g>
          </g>
          <g transform="translate(24 52)" fontFamily={mono} fontSize="12">
            {COLS.map((c, i) => (
              <g key={`h${i}`}>
                <rect x={X[i]} y="0" width={W[i]} height="26" fill="#16161f" stroke={line} />
                <text x={X[i] + W[i] / 2} y="17" fill={mute} textAnchor="middle">{c}</text>
              </g>
            ))}
            {ROWS.map((r, ri) => (
              <g key={r[0]} transform={`translate(0 ${26 + ri * 38})`}>
                {r.map((v, ci) => (
                  <g key={ci}>
                    <rect x={X[ci]} y="0" width={W[ci]} height="38" fill={ci === 0 ? '#16161f' : 'transparent'} stroke={line} />
                    <text
                      x={ci <= 1 ? X[ci] + (ci === 0 ? W[0] / 2 : 12) : X[ci] + W[ci] - 12}
                      y="24"
                      fill={ci === 0 ? mute : ri === 0 || ri === 5 || ci === 5 ? ink : body}
                      fontWeight={ri === 0 || ri === 5 ? 700 : 400}
                      textAnchor={ci === 0 ? 'middle' : ci === 1 ? 'start' : 'end'}
                      fontFamily={ci === 1 || ri === 0 ? font : mono}
                    >
                      {v}
                    </text>
                  </g>
                ))}
              </g>
            ))}
            {/* Ann: C3 */}
            <g className="dv-cur dv-cur-a">
              <rect x={X[3]} y={26 + 2 * 38} width={W[3]} height="38" fill="rgba(139,124,240,.14)" stroke="#8b7cf0" strokeWidth="2" />
              <rect x={X[3]} y={26 + 2 * 38 - 18} width="38" height="18" rx="3" fill="#8b7cf0" />
              <text x={X[3] + 19} y={26 + 2 * 38 - 5} fontSize="10.5" fontWeight="800" fill="#fff" textAnchor="middle" fontFamily={font}>Ann</text>
            </g>
            {/* Ben: E5 */}
            <g className="dv-cur dv-cur-b">
              <rect x={X[5]} y={26 + 4 * 38} width={W[5]} height="38" fill="rgba(79,209,123,.12)" stroke="#4fd17b" strokeWidth="2" />
              <rect x={X[5] + W[5] - 38} y={26 + 5 * 38} width="38" height="18" rx="3" fill="#4fd17b" />
              <text x={X[5] + W[5] - 19} y={26 + 5 * 38 + 13} fontSize="10.5" fontWeight="800" fill="#06240f" textAnchor="middle" fontFamily={font}>Ben</text>
            </g>
          </g>
        </svg>
      </ProductFrame>
    </div>
  )
}
