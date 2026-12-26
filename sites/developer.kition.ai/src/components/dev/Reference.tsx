import type { ReactNode } from 'react'
import { Link } from '@kition-websites/ui/routed/router'
import { DocsLayout } from '@kition-websites/ui/components/docs/DocsLayout'
import { Inline } from '@kition-websites/ui/components/Inline'
import { DevDocsSidebar } from './DevDocs'
import { DEV_DOCS_REFERENCE } from '@kition-websites/content/kits/dev-docs'
import { commandHref, commandNamespace, schemaRows, type DevCommand, type JsonSchema } from '@kition-websites/content/kits/dev-commands'
import './dev-reference.css'
import { useDocsText } from './docs-text'
import { highlight } from './highlight'

/** The docs frame of a reference page: the docs sidebar (its "Reference" group active) and a breadcrumb. */
export function ReferenceShell({ active, command, crumbs, toc, children }: { active: string; command?: string; crumbs: { label: string; to?: string }[]; toc?: { id: string; label: string }[]; children: ReactNode }) {
  return (
    <DocsLayout sidebar={<DevDocsSidebar active={active} command={command} reference={DEV_DOCS_REFERENCE} />} toc={toc}>
      <nav aria-label="Breadcrumb" className="text-sm text-white/60">
        {crumbs.map((c, i) => (
          <span key={c.label}>
            {i > 0 && <span className="mx-2 text-white/45">/</span>}
            {c.to ? (
              <Link to={c.to} className="hover:text-primary">{c.label}</Link>
            ) : (
              <span className="text-ink">{c.label}</span>
            )}
          </span>
        ))}
      </nav>
      <article className="mt-6 max-w-prose">{children}</article>
    </DocsLayout>
  )
}

export function ReferenceSection({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="mt-12">
      <h2 id={id} className="flex scroll-mt-24 items-center gap-3 text-h3 text-ink">
        <span aria-hidden="true" className="h-5 w-1 shrink-0 rounded-full bg-primary/70" />
        <span>{title}</span>
      </h2>
      {children}
    </section>
  )
}

export function ReferenceCode({ code, lang }: { code: string; lang: string }) {
  return (
    <div className="dref-code">
      <span className="dref-code-lang">{lang}</span>
      <pre>
        <code className={`language-${lang}`}>{highlight(code, lang)}</code>
      </pre>
    </div>
  )
}

/** A table of an object schema's top-level properties. */
export function SchemaTable({ schema, caption }: { schema: JsonSchema | null; caption: string }) {
  const rows = schemaRows(schema)
  const t = useDocsText()
  if (!rows.length) return null
  return (
    <div className="mt-5 overflow-x-auto rounded-2xl border border-hairline">
      <table className="w-full border-collapse text-left text-sm leading-relaxed">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr>
            {[t('Name', '名称'), t('Type', '类型'), t('Required', '必需'), t('Description', '描述')].map((h) => (
              <th key={h} scope="col" className="border-b border-hairline bg-white/[0.03] p-3 align-bottom font-semibold text-ink">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.name}>
              <td className="whitespace-nowrap border-b border-hairline p-3 align-top"><code className="dref-inline">{r.name}</code></td>
              <td className="border-b border-hairline p-3 align-top"><code className="dref-inline">{r.type}</code></td>
              <td className="border-b border-hairline p-3 align-top text-white/70">{r.required ? t('yes', '是') : t('no', '否')}</td>
              <td className="border-b border-hairline p-3 align-top text-white/70"><Inline text={r.description} codeClassName="dref-inline" /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

/** What the filter of a kit's command list searches: a command's id, title and description. */
export const filterText = (c: Pick<DevCommand, 'id' | 'title' | 'description'>) => `${c.id} ${c.title ?? ''} ${c.description ?? ''}`.toLowerCase()

/**
 * A kit's commands grouped by namespace, with a filter box. The full list is in the prerendered
 * HTML; lib/command-filter.ts narrows it in the browser (a command shows when its id, title or
 * description has every word typed).
 */
/** A kit's command list with its filter; `noun` names what it lists ("commands", "editor commands"). */
export function CommandList({ kit, commands, noun = 'commands', anchor = 'ns-' }: { kit: string; commands: DevCommand[]; noun?: string; anchor?: string }) {
  const byNamespace = new Map<string, DevCommand[]>()
  for (const c of commands) byNamespace.set(commandNamespace(c.id), [...(byNamespace.get(commandNamespace(c.id)) ?? []), c])
  const groups = [...byNamespace]
  const t = useDocsText()
  return (
    <div className="mt-6" data-command-filter={commands.length} data-noun={noun}>
      <label className="block">
        <span className="sr-only">{t(`Filter ${noun}`, `筛选${noun.replace(/^个/, '')}`)}</span>
        <input
          type="search"
          placeholder={t(`Filter ${commands.length} ${noun}: id, title or what it does`, `筛选 ${commands.length} ${noun}：id、标题或功能`)}
          className="dref-filter"
        />
      </label>
      <p className="mt-3 text-xs text-white/45" aria-live="polite">
        {`${commands.length} ${noun}`}
      </p>
      {groups.map(([ns, list]) => (
        <section key={ns} id={`${anchor}${ns}`} aria-label={t(`${ns} commands`, `${ns} 命令`)} className="mt-8 scroll-mt-24">
          <h3 className="font-mono text-[12px] uppercase tracking-[0.06em] text-white/45">{ns}</h3>
          <ul className="mt-3 divide-y divide-white/5 rounded-2xl border border-hairline">
            {list.map((c) => (
              <li key={c.id} data-filter={filterText(c)}>
                <Link to={commandHref(kit, c.id)} className="dref-row group">
                  <code className="dref-inline group-hover:text-primary">{c.id}</code>
                  <span className="text-sm text-white/70">{c.title}</span>
                  {c.mutates && <span className="dref-badge">{t('changes the document', '修改文档')}</span>}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}
