import { Children, isValidElement, type ReactNode } from 'react'
import { Link } from '@kition-websites/ui/routed/router'
import ReactMarkdown, { type Components } from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { commandHref } from '@kition-websites/content/kits/dev-commands'
import { siteKit } from '@kition-websites/content/kits/next-release.mjs'
import { CodeBlock } from './DevDocs'

/**
 * A synced agent skill's Markdown on developer.kition.ai (/skills/<name>). The text is kition-sdk's,
 * unchanged; only how it renders is the site's: the front matter and the generator's comment are
 * not shown, headings get the anchors the skill's own `#links` use, and a link to a kit command
 * (`/kits/<kit>/commands/<id>/`, written for the kits' documentation) points at the command's page
 * in the reference when the reference has it. A site-relative link the site has no page for stays
 * text, so the page never links to a missing page.
 */

/** The text after the front matter and the leading generator comment. */
export function skillBody(markdown: string): string {
  return markdown.replace(/^---\n[\s\S]*?\n---\n/, '').replace(/^\s*<!--[\s\S]*?-->\s*/, '').trimStart()
}

/**
 * The body with every `|` inside a code span of a table row escaped (`\\|`): GFM ends a table cell at
 * a `|` even inside code, so a row such as `` | `shape: linear|radial` | `` would break into cells
 * and show its backticks. Escaped, the code shows the `|` and the row keeps its cells. Lines
 * outside tables and fenced code are left as they are.
 */
export function tableCodePipes(markdown: string): string {
  let fenced = false
  return markdown
    .split('\n')
    .map((line) => {
      if (/^\s*(```|~~~)/.test(line)) fenced = !fenced
      if (fenced || !/^\s*\|/.test(line)) return line
      return line.replace(/(`+)([\s\S]*?[^`])\1(?!`)/g, (_span, ticks: string, code: string) => `${ticks}${code.replace(/(?<!\\)\|/g, '\\|')}${ticks}`)
    })
    .join('\n')
}

/** A heading's anchor, as GitHub makes it (the skills' own `#links` use these). */
export function headingSlug(text: string): string {
  return text
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s_-]/gu, '')
    .replace(/\s/g, '-')
}

/** The text of a heading line: its inline Markdown removed. */
const headingText = (line: string) =>
  line
    .replace(/^#+\s+/, '')
    .replace(/`([^`]*)`/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .trim()

export interface SkillHeading {
  depth: number
  text: string
  id: string
}

/** Every heading outside code fences, with unique anchors (`-1`, `-2` for repeats, as GitHub does). */
export function skillHeadings(body: string): SkillHeading[] {
  const seen = new Map<string, number>()
  const out: SkillHeading[] = []
  let fence: string | null = null
  for (const line of body.split('\n')) {
    const f = /^\s*(```|~~~)/.exec(line)
    if (f) {
      fence = fence === null ? f[1] : fence === f[1] ? null : fence
      continue
    }
    if (fence) continue
    const m = /^(#{1,6})\s+\S/.exec(line)
    if (!m) continue
    const text = headingText(line)
    const base = headingSlug(text)
    const n = seen.get(base) ?? 0
    seen.set(base, n + 1)
    out.push({ depth: m[1].length, text, id: n ? `${base}-${n}` : base })
  }
  return out
}

/** Where a link in a skill goes on this site: a router path, an anchor, a URL, or nothing (text). */
export function skillLinkTarget(href: string, commandPages: ReadonlySet<string>): { kind: 'route' | 'anchor' | 'url'; href: string } | null {
  if (href.startsWith('#')) return { kind: 'anchor', href }
  if (/^https?:\/\//.test(href)) return { kind: 'url', href }
  const command = /^\/kits\/([a-z]+)\/commands\/([^/?#]+)\/?$/.exec(href)
  if (command) {
    const page = commandHref(siteKit(command[1]) ?? command[1], decodeURIComponent(command[2]))
    return commandPages.has(page) ? { kind: 'route', href: page } : null
  }
  return null
}

function textOf(node: ReactNode): string {
  return Children.toArray(node)
    .map((child) => {
      if (typeof child === 'string' || typeof child === 'number') return String(child)
      if (isValidElement<{ children?: ReactNode }>(child)) return textOf(child.props.children)
      return ''
    })
    .join('')
}

const linkClass = 'font-medium text-primary underline underline-offset-4'

function components(headings: SkillHeading[], commandPages: ReadonlySet<string>): Components {
  // Headings render in document order, so each takes the next anchor of its text.
  const queue = new Map<string, string[]>()
  for (const h of headings) queue.set(h.text, [...(queue.get(h.text) ?? []), h.id])
  const idOf = (children: ReactNode) => {
    const list = queue.get(textOf(children).trim())
    return list?.length ? list.shift() : undefined
  }
  const heading = (level: 2 | 3 | 4) =>
    function Heading({ children }: { children?: ReactNode }) {
      const id = idOf(children)
      if (level === 2)
        return (
          <h2 id={id} className="mt-14 flex scroll-mt-24 items-center gap-3 text-h3 text-ink first:mt-0">
            <span aria-hidden="true" className="h-5 w-1 shrink-0 rounded-full bg-primary/70" />
            <span>{children}</span>
          </h2>
        )
      if (level === 3) return <h3 id={id} className="mt-10 scroll-mt-24 text-h4 text-ink">{children}</h3>
      return <h4 id={id} className="mt-8 scroll-mt-24 text-h5 text-ink">{children}</h4>
    }
  return {
    // The page has its own h1 (the skill's name): the skill's headings go one level down.
    h1: heading(2),
    h2: heading(2),
    h3: heading(3),
    h4: heading(4),
    h5: heading(4),
    h6: heading(4),
    p: ({ children }) => <p className="mt-4 text-base leading-relaxed text-white/70">{children}</p>,
    ul: ({ children }) => <ul className="mt-4 list-disc space-y-2 pl-6 text-base leading-relaxed text-white/70 marker:text-primary">{children}</ul>,
    ol: ({ children }) => <ol className="mt-4 list-decimal space-y-2 pl-6 text-base leading-relaxed text-white/70 marker:text-white/45">{children}</ol>,
    li: ({ children }) => <li className="pl-1 [&>p]:mt-0">{children}</li>,
    strong: ({ children }) => <strong className="font-semibold text-ink">{children}</strong>,
    a: ({ href = '', children }) => {
      const target = skillLinkTarget(href, commandPages)
      if (!target) return <>{children}</>
      if (target.kind === 'route') return <Link to={target.href} className={linkClass}>{children}</Link>
      if (target.kind === 'anchor') return <a href={target.href} className={linkClass}>{children}</a>
      return <a href={target.href} className={linkClass} target="_blank" rel="noreferrer">{children}</a>
    },
    code: ({ children, className }) => (
      <code className={['rounded bg-white/10 px-1.5 py-0.5 font-mono text-[0.9em] text-white/90 [overflow-wrap:anywhere]', className].filter(Boolean).join(' ')}>{children}</code>
    ),
    pre: ({ children }) => <CodeBlock>{children}</CodeBlock>,
    table: ({ children }) => (
      <div className="mt-6 overflow-x-auto rounded-2xl border border-hairline">
        <table className="w-full border-collapse text-left text-sm leading-relaxed">{children}</table>
      </div>
    ),
    th: ({ children }) => <th scope="col" className="border-b border-hairline bg-white/[0.03] p-3 align-bottom font-semibold text-ink">{children}</th>,
    td: ({ children }) => <td className="border-b border-hairline p-3 align-top text-white/70">{children}</td>,
    blockquote: ({ children }) => <blockquote className="mt-4 border-l-2 border-primary/60 pl-4">{children}</blockquote>,
  }
}

/** A skill's body as the page shows it. `commandPages` are the reference pages that exist. */
export function SkillMarkdown({ markdown, commandPages }: { markdown: string; commandPages: readonly string[] }) {
  const body = tableCodePipes(skillBody(markdown))
  return (
    <div className="dev-doc">
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={components(skillHeadings(body), new Set(commandPages))}>
        {body}
      </ReactMarkdown>
    </div>
  )
}
