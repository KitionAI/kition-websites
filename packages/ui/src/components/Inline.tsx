import { Fragment, type ReactNode } from 'react'
import { Link } from '../routed/router'

const linkClass = 'text-primary underline underline-offset-4 hover:opacity-80'
const codeClass = 'rounded bg-white/10 px-1.5 py-0.5 font-mono text-[0.92em] text-white/90'

/**
 * The inline Markdown that page copy is written in: `code` (`` code `` when the code holds a
 * backtick), **bold** and [label](href) where href is a URL, a site path or an #anchor (so a
 * syntax example such as `[text](markdown)` stays text). Internal hrefs render as router links.
 * Every field an author writes inline Markdown in (docs paragraphs, steps, bullets, notes, table
 * cells; the Blueprint's text; command descriptions) renders through this one parser.
 */
export function Inline({ text, links = true, codeClassName = codeClass }: { text: string; links?: boolean; codeClassName?: string }) {
  const parts: ReactNode[] = []
  const pattern = /`` (.+?) ``|`([^`]+)`|\*\*([^*]+)\*\*|\[([^\]]+)\]\(((?:https?:\/\/|\/|#|mailto:)[^)\s]*)\)/g
  let last = 0
  let match: RegExpExecArray | null
  while ((match = pattern.exec(text))) {
    if (match.index > last) parts.push(text.slice(last, match.index))
    const key = match.index
    const code = match[1] ?? match[2]
    if (code !== undefined) {
      parts.push(<code key={key} className={codeClassName}>{code}</code>)
    } else if (match[3] !== undefined) {
      parts.push(<strong key={key} className="font-semibold text-ink"><Inline text={match[3]} links={links} codeClassName={codeClassName} /></strong>)
    } else {
      const [label, href] = [match[4], match[5]]
      const children = <Inline text={label} links={links} codeClassName={codeClassName} />
      // Inside a card that is itself a link, a link keeps its label only (no nested <a>).
      parts.push(!links ? <Fragment key={key}>{children}</Fragment> : href.startsWith('/')
        ? <Link key={key} to={href} className={linkClass}>{children}</Link>
        : <a key={key} href={href} className={linkClass}>{children}</a>)
    }
    last = pattern.lastIndex
  }
  if (last < text.length) parts.push(text.slice(last))
  return <>{parts.map((p, i) => <Fragment key={i}>{p}</Fragment>)}</>
}

/** The same text without its Markdown, for a meta description or JSON-LD. */
export function inlineText(text: string): string {
  return text.replace(/`` (.+?) ``|`([^`]+)`|\*\*([^*]+)\*\*|\[([^\]]+)\]\(((?:https?:\/\/|\/|#|mailto:)[^)\s]*)\)/g, (_m, wide, code, bold, label) => wide ?? code ?? (bold !== undefined ? inlineText(bold) : inlineText(label)))
}
