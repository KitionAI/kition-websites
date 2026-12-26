import { Link } from '@kition-websites/ui/routed/router'
import type { DocSection } from '@kition-websites/content/docs/guides/types'
import { Inline } from '@kition-websites/ui/components/Inline'

/** Semantic blocks shared by pre-rendered guides and feature pages; steps, captions and cells render their inline Markdown. */
export function ContentBlocks({ section }: { section: DocSection }) {
  return <>
    {section.steps && <ol className="mt-5 list-decimal space-y-3 pl-6 text-base leading-relaxed text-body">
      {section.steps.map((step, i) => <li key={i}><Inline text={step} /></li>)}
    </ol>}
    {section.table && <div className="mt-6 overflow-x-auto">
      <table className="w-full border-collapse text-left text-sm leading-relaxed">
        <caption className="mb-3 text-left font-medium text-ink"><Inline text={section.table.caption} /></caption>
        <thead><tr>{section.table.headers.map((header) => <th key={header} scope="col" className="border-b border-hairline p-3 font-semibold text-ink"><Inline text={header} /></th>)}</tr></thead>
        <tbody>{section.table.rows.map((row, i) => <tr key={i}>{row.map((cell, j) => j === 0
          ? <th key={j} scope="row" className="border-b border-hairline p-3 font-medium text-ink"><Inline text={cell} /></th>
          : <td key={j} className="border-b border-hairline p-3 text-body"><Inline text={cell} /></td>)}</tr>)}</tbody>
      </table>
    </div>}
    {section.links && <ul className="mt-5 space-y-2 text-sm">
      {section.links.map(({ label, href }) => <li key={href}>{href.startsWith('/')
        ? <Link to={href} className="text-primary underline underline-offset-4">{label}</Link>
        : <a href={href} className="text-primary underline underline-offset-4">{label}</a>}</li>)}
    </ul>}
  </>
}
