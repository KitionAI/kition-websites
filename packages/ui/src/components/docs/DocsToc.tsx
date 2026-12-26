import { Inline } from '../Inline'
// The words in the page's language.
import { useLocaleId } from '../../i18n/locale-context'

interface DocsTocProps {
  items: { id: string; label: string }[]
}

/** The link classes of the heading in view and of the others (lib/docs-layout.ts swaps them). */
export const TOC_ACTIVE = 'border-primary font-medium text-primary'
export const TOC_IDLE = 'border-transparent text-white/55 hover:border-white/30 hover:text-white/80'

/**
 * The page's headings, the one in view marked (aria-current="location"): lib/docs-layout.ts follows
 * the scroll; the static HTML marks none.
 */
export function DocsToc({ items }: DocsTocProps) {
  const active: string = ''
  const here = useLocaleId() === 'zh-CN' ? '本页内容' : 'On this page'
  if (items.length < 2) return null // no TOC for single-heading pages
  return (
    <nav aria-label={here} className="text-sm" data-docs-toc>
      <p className="text-xs font-semibold uppercase tracking-wide text-white/40">
        {here}
      </p>
      <ul className="mt-3 space-y-1 border-l border-hairline">
        {items.map((it) => {
          const isActive = it.id === active
          return (
            <li key={it.id}>
              <a
                href={`#${it.id}`}
                aria-current={isActive ? 'location' : undefined}
                className={`-ml-px block border-l-2 py-1 pl-4 transition ${isActive ? TOC_ACTIVE : TOC_IDLE}`}
              >
                <Inline text={it.label} links={false} />
              </a>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
