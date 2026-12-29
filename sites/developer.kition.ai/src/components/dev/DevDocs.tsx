import { Children, isValidElement, type ReactNode } from 'react'
import { Link } from '@kition-websites/ui/routed/router'
import ReactMarkdown, { type Components } from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { ArrowLeftIcon, ArrowRightIcon, ArrowUpRightIcon } from '@kition/tessera/icons/react'
import { DEV_DOCS, DEV_DOCS_REFERENCE, devDocHref, nextDevDoc, type DevDocLink, type DevDocPage } from '@kition-websites/content/kits/dev-docs'
import { MACHINE_DOCS } from '@kition-websites/content/kits/agent-setup'
// The Chinese pages at /zh-CN/docs/<slug> (content/kits/dev-docs-zh.ts).
import { DEV_DOCS_ZH_LOCALE, getDevDocZh } from '@kition-websites/content/kits/dev-docs-zh'
import { NAMES, RELEASED_AS, RETIRED } from '@kition-websites/content/kits/next-release.mjs'
import { useLocaleId } from '@kition-websites/ui/i18n/locale-context'
import { useDocsText } from './docs-text'
import { highlight } from './highlight'
import { DocsNavTree } from './DocsNavTree'
import { DOCS_LATEST, DOCS_VERSIONS, docSource, docsOf, getDocOf, isOtherDocsVersion, versionDocHref } from '@kition-websites/content/kits/dev-docs-versions'
import { CopyButton } from './CopyForAI'
import { DocSearchTrigger } from './DocSearch'
import './dev-ai.css'

// The latest version's pages, the groups' (architecture/…, platform/sets/…) included.
const SOURCES = import.meta.glob('../../../../../content/generated/sdk-docs/**/*.md', { query: '?raw', import: 'default', eager: true }) as Record<string, string>

// The older docs versions (/docs/<version>/<slug>) and the Chinese pages of each version.
const SOURCES_V = import.meta.glob('../../../../../content/generated/sdk-docs-versions/*/*.md', { query: '?raw', import: 'default', eager: true }) as Record<string, string>
const SOURCES_ZH = import.meta.glob('../../../../../content/generated/sdk-docs-zh/*/*.md', { query: '?raw', import: 'default', eager: true }) as Record<string, string>

export function devDocMarkdown(slug: string, locale = 'en', version = DOCS_LATEST): string {
  const zh = locale === DEV_DOCS_ZH_LOCALE ? SOURCES_ZH[`../../../../../content/generated/sdk-docs-zh/${version}/${slug}.md`] : undefined
  const en = isOtherDocsVersion(version) ? SOURCES_V[`../../../../../content/generated/sdk-docs-versions/${version}/${slug}.md`] : SOURCES[`../../../../../content/generated/sdk-docs/${slug}.md`]
  const raw = zh ?? en ?? ''
  return raw.replace(/^<!--[\s\S]*?-->\s*/, '')
}

/** Plain text of rendered children (heading ids are looked up by the heading's text). */
function textOf(node: ReactNode): string {
  return Children.toArray(node)
    .map((child) => {
      if (typeof child === 'string' || typeof child === 'number') return String(child)
      if (isValidElement<{ children?: ReactNode }>(child)) return textOf(child.props.children)
      return ''
    })
    .join('')
}

const sideLink = (current: boolean) =>
  `block rounded-md px-3 py-1.5 text-[13px] leading-snug transition ${current ? 'dva-side-current bg-white/10 font-medium text-ink' : 'text-white/60 hover:bg-white/5 hover:text-ink'}`

const sideHead = 'mt-6 px-3 font-mono text-[11px] uppercase tracking-[0.06em] text-white/40'

/**
 * developer.kition.ai's docs navigation (replaces kition.ai's DocsSidebar inside DocsLayout): search
 * (its trigger; lib/doc-search.ts opens the palette), the guides, the kit command reference
 * (DEV_DOCS_REFERENCE), the machine-readable files and the try-it links.
 */
/**
 * The docs version picker. It lists the versions the docs exist in; each links the
 * same page in that version where it has it, else that version's overview (a page in the page's
 * language where one exists: the Link localizes). No script: a <details> list.
 */
export function DocsVersionPicker({ version, slug }: { version: string; slug?: string }) {
  const t = useDocsText()
  const current = DOCS_VERSIONS.find((v) => v.id === version)
  const label = (v: (typeof DOCS_VERSIONS)[number]) => (v.released ? v.label : t(v.label, v.label.replace('(unreleased)', '（未发布）')))
  return (
    <details className="dva-version mb-4 rounded-lg border border-hairline px-3 py-2 text-[13px]">
      <summary className="cursor-pointer text-white/70">
        {t('Version', '版本')} <span className="font-medium text-ink">{current ? label(current) : version}</span>
        {current?.latest ? <span className="ml-1 text-white/40">{t('(latest)', '（最新）')}</span> : null}
      </summary>
      <ul className="mt-2 space-y-0.5">
        {DOCS_VERSIONS.map((v) => (
          <li key={v.id}>
            <Link
              to={versionDocHref(v.id, slug && getDocOf(v.id, slug) ? slug : 'overview')}
              aria-current={v.id === version ? 'page' : undefined}
              className={sideLink(v.id === version)}
            >
              {label(v)}
              {v.latest ? ` ${t('(latest)', '（最新）')}` : ''}
            </Link>
          </li>
        ))}
      </ul>
    </details>
  )
}

export function DevDocsSidebar({ active, command, version = DOCS_LATEST }: { active: DevDocPage['slug'] | string; reference?: DevDocLink[]; command?: string; version?: string }) {
  const zh = useLocaleId() === DEV_DOCS_ZH_LOCALE
  const t = useDocsText()
  const pages = docsOf(version)
  return (
    <nav aria-label="Docs navigation" className="text-sm">
      <DocSearchTrigger className="dva-side-search" />
      <DocsVersionPicker version={version} slug={pages.some((p) => p.slug === active) ? active : undefined} />
      <DocsNavTree active={active} command={command} version={version} />
      <p className={sideHead}>{t('Skills', '技能')}</p>
      <ul className="mt-2 space-y-0.5">
        <li>
          <Link to="/skills" aria-current={active === 'skills' ? 'page' : undefined} className={sideLink(active === 'skills')}>
            {t('Agent skills', 'Agent 技能')}
          </Link>
        </li>
      </ul>
      <p className={sideHead}>{t('For AI agents', '给 AI agent')}</p>
      <ul className="mt-2 space-y-0.5">
        {MACHINE_DOCS.map((f) => (
          <li key={f.path}>
            <a href={f.path} title={f.text} className={`${sideLink(false)} font-mono text-[12px]`}>{f.label}</a>
          </li>
        ))}
      </ul>
      <p className={sideHead}>{t('Try it', '试用')}</p>
      <ul className="mt-2 space-y-0.5">
        {[
          { to: '/agents', label: t('Connect an agent', '连接 agent') },
          { to: '/playground', label: 'Playground' },
          { to: '/pricing', label: t('Pricing', '价格') },
        ].map((l) => (
          <li key={l.to}>
            <Link to={l.to} className={sideLink(false)}>
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}

/** A fenced code block with its language and a copy button; its code coloured at build time (highlight.tsx). */
export function CodeBlock({ children }: { children?: ReactNode }) {
  const code = Children.toArray(children).find(isValidElement) as { props?: { className?: string; children?: ReactNode } } | undefined
  const lang = /language-([\w-]+)/.exec(code?.props?.className ?? '')?.[1]
  const text = textOf(code?.props?.children).replace(/\n$/, '')
  return (
    <div className="dva-codeblock">
      <div className="dva-codeblock-bar">
        <span className="dva-codeblock-lang" aria-hidden="true">{lang ?? 'text'}</span>
        <CopyButton placement="dev-docs-code" contentId="docs-code" />
      </div>
      <pre>{code ? <code className={code.props?.className}>{highlight(text, lang)}</code> : children}</pre>
    </div>
  )
}

function components(page: DevDocPage): Components {
  const ids = new Map(page.headings.map((h) => [h.text, h.id]))
  const heading = (Tag: 'h2' | 'h3' | 'h4') =>
    function Heading({ children }: { children?: ReactNode }) {
      const id = ids.get(textOf(children).trim())
      return Tag === 'h2' ? (
        <h2 id={id} className="mt-14 flex scroll-mt-24 items-center gap-3 text-h3 text-ink first:mt-0">
          <span aria-hidden="true" className="h-5 w-1 shrink-0 rounded-full bg-primary/70" />
          <span>{children}</span>
        </h2>
      ) : Tag === 'h3' ? (
        <h3 id={id} className="mt-10 scroll-mt-24 text-h4 text-ink">{children}</h3>
      ) : (
        <h4 id={id} className="mt-8 scroll-mt-24 text-h5 text-ink">{children}</h4>
      )
    }
  return {
    h1: heading('h2'),
    h2: heading('h2'),
    h3: heading('h3'),
    // A page links its `####` headings too (the sync records them with ids).
    h4: heading('h4'),
    p: ({ children }) => <p className="mt-4 text-base leading-relaxed text-white/70">{children}</p>,
    ul: ({ children }) => <ul className="mt-4 list-disc space-y-2 pl-6 text-base leading-relaxed text-white/70 marker:text-primary">{children}</ul>,
    ol: ({ children }) => <ol className="mt-4 list-decimal space-y-2 pl-6 text-base leading-relaxed text-white/70 marker:text-white/45">{children}</ol>,
    li: ({ children }) => <li className="pl-1 [&>p]:mt-0">{children}</li>,
    strong: ({ children }) => <strong className="font-semibold text-ink">{children}</strong>,
    a: ({ href = '', children }) =>
      href.startsWith('/') ? (
        <Link to={href} className="font-medium text-primary underline underline-offset-4">{children}</Link>
      ) : href.startsWith('#') ? (
        <a href={href} className="font-medium text-primary underline underline-offset-4">{children}</a>
      ) : (
        <a href={href} className="font-medium text-primary underline underline-offset-4" target="_blank" rel="noreferrer">{children}</a>
      ),
    code: ({ children, className }) => (
      <code className={['rounded bg-white/10 px-1.5 py-0.5 font-mono text-[0.9em] text-white/90 [overflow-wrap:anywhere]', className].filter(Boolean).join(' ')}>{children}</code>
    ),
    pre: ({ children }) => <CodeBlock>{children}</CodeBlock>,
    // A synced figure (an SVG under /docs/images/), with the size the sync recorded.
    img: ({ src = '', alt = '' }) => {
      const size = page.images?.find((i) => i.src === src)
      return (
        <span className="mt-6 block overflow-hidden rounded-2xl border border-hairline">
          <img src={String(src)} alt={alt} width={size?.width} height={size?.height} loading="lazy" decoding="async" className="block h-auto w-full" />
        </span>
      )
    },
    table: ({ children }) => (
      <div className="mt-6 overflow-x-auto rounded-2xl border border-hairline">
        <table className="w-full border-collapse text-left text-sm leading-relaxed">{children}</table>
      </div>
    ),
    th: ({ children }) => <th scope="col" className="border-b border-hairline bg-white/[0.03] p-3 align-bottom font-semibold text-ink">{children}</th>,
    td: ({ children }) => <td className="border-b border-hairline p-3 align-top text-white/70">{children}</td>,
  }
}

const title = (id: string) => id[0].toUpperCase() + id.slice(1)
const RENAMED = Object.entries(RELEASED_AS).map(([kit, id]) => ({ id, was: title(id), now: NAMES[kit as keyof typeof NAMES] }))
/** A kit under a name of the released SDK that the sites do not use: `Vector`, `kit.vector`, `kit.design`. */
const OLD_KIT = RETIRED.length ? new RegExp(`\\b(?:${RETIRED.map(title).join('|')})\\b|\\bkit\\.(?:${[...RETIRED, ...RENAMED.map((r) => r.id)].join('|')})\\b`) : null

/**
 * Under a guide's introduction when it names kits as the released SDK does and the sites do not
 * (content/kits/next-release.mjs): a guide describes the release, so its text stays, and this line says
 * which kits it means. Nothing once the release has the sites' list.
 */
export function OldKitNames({ markdown, version }: { markdown: string; version: string }) {
  const t = useDocsText()
  if (!OLD_KIT?.test(markdown)) return null
  const renamed = RENAMED.map((r) => t(`The kit it calls ${r.was} is ${r.now} on this site`, `其中的 ${r.was} 在本站叫 ${r.now}`)).join(t('; ', '；'))
  const retired = RETIRED.map(title).join(t(' and ', ' 和 '))
  return (
    <p className="mb-8 rounded-lg border border-hairline bg-white/[0.03] px-3 py-2 text-sm leading-relaxed text-white/60" data-old-kit-names="">
      {t(`This guide describes Kition SDK ${version}. ${renamed}; ${retired} are earlier kits.`, `本页描述 Kition SDK ${version}。${renamed}；${retired} 是较早的 kit。`)}
    </p>
  )
}

/** A docs page's Markdown body. */
export function DevDocBody({ page, version = DOCS_LATEST }: { page: DevDocPage; version?: string }) {
  const markdown = devDocMarkdown(page.slug, useLocaleId(), version)
  return (
    <div className="dev-doc">
      {page.group ? null : <OldKitNames markdown={markdown} version={version} />}
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={components(page)}>
        {markdown}
      </ReactMarkdown>
    </div>
  )
}

/** "From kition-sdk …" (or kition-base) and a link to that file on GitHub, under each synced page. */
export function DevDocSource({ page, version = DOCS_LATEST }: { page: DevDocPage; version?: string }) {
  const url = docSource(page, version)?.url
  if (!page.source) return null
  if (page.source.startsWith('content/docs-zh/')) {
    const name = page.source.slice('content/docs-zh/'.length)
    return (
      <div className="mt-12 border-t border-hairline pt-5 text-xs leading-relaxed text-white/45">
        中文译文，译自 {name === 'quick-start.md' ? '英文的快速开始页' : `kition-sdk docs/sdk/${name}`}；两者不一致时以<a href={devDocHref(page.slug)} hrefLang="en" className="underline underline-offset-4 hover:text-primary">英文原文</a>为准。
      </div>
    )
  }
  return (
    <div className="mt-12 flex flex-wrap items-center justify-between gap-3 border-t border-hairline pt-5 text-xs leading-relaxed text-white/45">
      <span>From {page.source}{page.group ? '.' : ', where the snippets are tested.'}</span>
      {url ? (
        <a href={url} className="dva-source" target="_blank" rel="noreferrer">
          Source on GitHub <ArrowUpRightIcon size={13} aria-hidden="true" />
        </a>
      ) : null}
    </div>
  )
}

/** The page before this one in reading order. */
export function prevDevDoc(slug: string): DevDocPage | undefined {
  const i = DEV_DOCS.findIndex((p) => p.slug === slug)
  return i > 0 ? DEV_DOCS[i - 1] : undefined
}

function PagerCard({ to, label, title, text, dir }: { to: string; label: string; title: string; text?: string; dir: 'prev' | 'next' }) {
  return (
    <Link to={to} rel={dir} className={`dva-pager-card group ${dir}`}>
      {dir === 'prev' ? <ArrowLeftIcon size={18} aria-hidden="true" className="shrink-0" /> : null}
      <span className="min-w-0">
        <span className="dva-pager-label">{label}</span>
        <span className="dva-pager-title">{title}</span>
        {text ? <span className="dva-pager-text">{text}</span> : null}
      </span>
      {dir === 'next' ? <ArrowRightIcon size={18} aria-hidden="true" className="shrink-0" /> : null}
    </Link>
  )
}

export function DevDocNext({ page, version = DOCS_LATEST }: { page: DevDocPage; version?: string }) {
  const t = useDocsText()
  const zh = useLocaleId() === DEV_DOCS_ZH_LOCALE
  const name = (p: DevDocPage, key: 'nav' | 'title') => (zh && getDevDocZh(p.slug, version)?.[key]) || p[key]
  const pages = docsOf(version)
  const i = pages.findIndex((p) => p.slug === page.slug)
  const prev = i > 0 ? pages[i - 1] : undefined
  const next = i >= 0 ? pages[i + 1] : undefined
  return (
    <nav aria-label="Previous and next page" className="dva-pager">
      {prev ? <PagerCard dir="prev" to={versionDocHref(version, prev.slug)} label={t('Previous', '上一页')} title={name(prev, 'nav')} /> : <span aria-hidden="true" />}
      {next ? (
        <PagerCard dir="next" to={versionDocHref(version, next.slug)} label={t('Next', '下一页')} title={name(next, 'title')} text={(zh && getDevDocZh(next.slug, version)?.description) || next.description} />
      ) : (
        <PagerCard dir="next" to="/playground" label={t('Next', '下一页')} title={t('Try the editors in the playground', '在 Playground 里试用编辑器')} />
      )}
    </nav>
  )
}
