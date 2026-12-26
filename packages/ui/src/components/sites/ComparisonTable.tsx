import { fmt } from '@kition-websites/content/locales/format'
import COMPARISON_TABLE_EN from '@kition-websites/content/locales/en/comparison-table.json'
import '../../styles/sites.css'

export type ComparisonCell = 'yes' | 'no' | 'partial' | string

export interface ComparisonRow {
  feature: string
  values: ComparisonCell[]
}

export interface ComparisonSource {
  name: string
  href: string
}

/** The table's own words (the `comparison-table` namespace): the row heading column, the three fact values and the dated footnote. */
export type ComparisonTableCopy = typeof COMPARISON_TABLE_EN
const isTriState = (v: ComparisonCell): v is 'yes' | 'no' | 'partial' => v === 'yes' || v === 'no' || v === 'partial'

/** Rows × columns of fact cells, a caption, and a dated "from public pages" footnote with source links. */
export function ComparisonTable({
  caption,
  columns,
  rows,
  asOf,
  sources,
  className,
  copy = COMPARISON_TABLE_EN,
}: {
  caption: string
  columns: string[]
  rows: ComparisonRow[]
  asOf: string
  sources: ComparisonSource[]
  className?: string
  /** The table's words in the page's language; English by default. */
  copy?: ComparisonTableCopy
}) {
  const cellLabel: Record<string, string> = { yes: copy.yes, no: copy.no, partial: copy.partial }
  return (
    <figure className={['comparison', className].filter(Boolean).join(' ')}>
      <table>
        <caption>{caption}</caption>
        <thead>
          <tr>
            <th scope="col"><span className="sr">{copy.feature}</span></th>
            {columns.map((c) => <th key={c} scope="col">{c}</th>)}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.feature}>
              <th scope="row">{row.feature}</th>
              {row.values.map((v, i) => (
                <td key={columns[i]} data-value={isTriState(v) ? v : undefined}>{Object.hasOwn(cellLabel, v) ? cellLabel[v] : v}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <figcaption className="comparison-note">
        {fmt(copy.asOf, { asOf })}{' '}
        {sources.map((s, i) => (
          <span key={s.href}>
            {i > 0 && ', '}
            <a href={s.href} target="_blank" rel="noopener noreferrer">{s.name}</a>
          </span>
        ))}
      </figcaption>
    </figure>
  )
}
