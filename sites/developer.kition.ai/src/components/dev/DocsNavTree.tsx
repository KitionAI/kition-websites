// The docs sidebar as a tree (owner 2026-12-17: first, second and third level menus, above all for
// the API). Level 1: a section (Get started, Design, Embed, ...), a <details> that opens by itself
// when it holds the current page. Level 2: a guide, or a kit of the command reference. Level 3: the
// current guide's sections (its `##` headings), or the current kit's command groups (namespaces,
// `/docs/kits/<kit>#ns-<namespace>` or `#editor-ns-<namespace>`), with the current command's group marked. No script: the tree
// is links and <details>, rendered at build time.
import { Link } from '@kition-websites/ui/routed/router'
import { useLocaleId } from '@kition-websites/ui/i18n/locale-context'
import { REFERENCE_HREF, PUBLISHED_COMMAND_KITS, commandNamespace, kitReferenceHref } from '@kition-websites/content/kits/dev-commands'
import { kitCommands, kitEditorCommands } from '@kition-websites/content/kits/dev-commands-data'
import { DOC_GROUPS, type DevDocPage } from '@kition-websites/content/kits/dev-docs'
import { DEV_DOCS_ZH_LOCALE, getDevDocZh } from '@kition-websites/content/kits/dev-docs-zh'
import { docsOf, versionDocHref } from '@kition-websites/content/kits/dev-docs-versions'

/** The sections of the guides, in reading order; a guide no section names goes to the last one. */
export const DOCS_SECTIONS: { id: string; en: string; zh: string; slugs: string[] }[] = [
  { id: 'start', en: 'Get started', zh: '入门', slugs: ['overview', 'quick-start', 'architecture'] },
  { id: 'design', en: 'Design', zh: '设计', slugs: ['agents-why', 'khp', 'kca', 'kdm'] },
  { id: 'embed', en: 'Embed (you call)', zh: '嵌入（你调用）', slugs: ['embed', 'url', 'viewer', 'comments', 'document-data', 'script'] },
  { id: 'run', en: 'Headless and agents', zh: '无头与 agent', slugs: ['headless', 'cli', 'hosts', 'agent'] },
  { id: 'more', en: 'More', zh: '更多', slugs: ['collab', 'distribution'] },
]

/** The guides of a version, grouped by DOCS_SECTIONS (empty sections left out); the groups' pages are docsGroups'. */
export function docsSections(pages: DevDocPage[]): { id: string; en: string; zh: string; pages: DevDocPage[] }[] {
  const named = new Set(DOCS_SECTIONS.flatMap((s) => s.slugs))
  const rest = pages.filter((p) => !named.has(p.slug) && !p.group)
  return DOCS_SECTIONS.map((s, i) => ({
    ...s,
    pages: [...s.slugs.map((slug) => pages.find((p) => p.slug === slug)).filter((p): p is DevDocPage => Boolean(p)), ...(i === DOCS_SECTIONS.length - 1 ? rest : [])],
  })).filter((s) => s.pages.length)
}

/** The names of a group's subfolders in the sidebar (another subfolder shows its folder name). */
export const DOC_SUBFOLDERS: Record<string, { en: string; zh: string }> = {
  sets: { en: 'Capability sets', zh: '能力集' },
  reference: { en: 'Protocols and APIs', zh: '协议与 API' },
  kits: { en: 'Kits and hosts', zh: 'Kit 与宿主' },
}

/**
 * The docs groups after the guides (DOC_GROUPS: Architecture, Standards, Platform reference), each
 * with its pages directly in its folder (its root first) and its subfolders (`platform/sets/…`) as
 * subgroups, in reading order. A group the version lacks is left out (the older versions have none).
 */
export function docsGroups(pages: DevDocPage[]): { id: string; en: string; zh: string; pages: DevDocPage[]; folders: { id: string; en: string; zh: string; pages: DevDocPage[] }[] }[] {
  return DOC_GROUPS.map((g) => {
    const mine = pages.filter((p) => p.group === g.id)
    const folderOf = (p: DevDocPage) => (p.slug.split('/').length > 2 ? p.slug.split('/')[1] : null)
    const folders: { id: string; en: string; zh: string; pages: DevDocPage[] }[] = []
    for (const p of mine) {
      const id = folderOf(p)
      if (!id) continue
      let f = folders.find((x) => x.id === id)
      if (!f) folders.push((f = { id, en: DOC_SUBFOLDERS[id]?.en ?? id, zh: DOC_SUBFOLDERS[id]?.zh ?? id, pages: [] }))
      f.pages.push(p)
    }
    return { id: g.id, en: g.en, zh: g.zh, pages: mine.filter((p) => !folderOf(p)), folders }
  }).filter((g) => g.pages.length || g.folders.length)
}

/**
 * A kit's command groups (namespaces) in the order its page lists them (the agent commands' groups,
 * then the groups only editor commands have), each with its count (agent and editor commands) and
 * its anchor on the kit's page: in the agent list (`ns-<ns>`) when it is there, else in the editor
 * list (`editor-ns-<ns>`; Reference.tsx CommandList `anchor`).
 */
export function kitNamespaces(kit: string): { ns: string; count: number; anchor: string }[] {
  const out = new Map<string, { ns: string; count: number; anchor: string }>()
  for (const [list, prefix] of [[kitCommands(kit), 'ns-'], [kitEditorCommands(kit), 'editor-ns-']] as const) {
    for (const c of list) {
      const ns = commandNamespace(c.id)
      const g = out.get(ns) ?? { ns, count: 0, anchor: `${prefix}${ns}` }
      g.count += 1
      out.set(ns, g)
    }
  }
  return [...out.values()]
}

const item = (current: boolean, depth: 1 | 2 | 3) =>
  [
    'block rounded-md transition',
    depth === 3 ? 'py-1 pl-3 pr-2 text-[12.5px] leading-snug' : 'px-3 py-1.5 text-[13px] leading-snug',
    current ? 'dva-side-current bg-white/10 font-medium text-ink' : depth === 3 ? 'text-white/50 hover:bg-white/5 hover:text-ink' : 'text-white/65 hover:bg-white/5 hover:text-ink',
  ].join(' ')

function Section({ label, open, children, nested = false }: { label: string; open: boolean; children: React.ReactNode; nested?: boolean }) {
  return (
    <details className={nested ? 'dva-tree-section dva-tree-folder group/folder mt-1 ml-2' : 'dva-tree-section group mt-3 first:mt-0'} open={open}>
      <summary className="dva-tree-summary flex cursor-pointer list-none items-center justify-between rounded-md px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.06em] text-white/45 hover:text-white/70">
        <span>{label}</span>
        <span aria-hidden="true" className={`dva-tree-chevron text-white/35 transition ${nested ? 'group-open/folder:rotate-90' : 'group-open:rotate-90'}`}>›</span>
      </summary>
      <ul className="mt-1 space-y-0.5">{children}</ul>
    </details>
  )
}

/**
 * The guides and the command reference as a tree. `active`: the current guide's slug, a kit (`note`),
 * `kits` (the reference's index) or another page's key; `command`: the current command's id.
 */
export function DocsNavTree({ active, command, version }: { active: string; command?: string; version: string }) {
  const zh = useLocaleId() === DEV_DOCS_ZH_LOCALE
  const t = (en: string, zhText: string) => (zh ? zhText : en)
  const pages = docsOf(version)
  const sections = docsSections(pages)
  const groups = docsGroups(pages)
  const inReference = active === 'kits' || PUBLISHED_COMMAND_KITS.some((k) => k.kit === active)
  const inGroup = pages.some((p) => p.slug === active && p.group)
  // A docs page and, when it is the current one, its sections. A group's pages are in English (in
  // the Chinese docs too: the Link goes to the English page, as for any page with no translation).
  const page = (p: DevDocPage) => {
    const here = p.slug === active
    const z = zh ? getDevDocZh(p.slug, version) : undefined
    const headings = (z?.headings ?? p.headings).filter((h) => h.depth === 2)
    return (
      <li key={p.slug}>
        <Link to={versionDocHref(version, p.slug)} aria-current={here ? 'page' : undefined} className={item(here, 2)}>
          {z?.nav || p.nav}
        </Link>
        {here && headings.length > 1 ? (
          <ul className="dva-tree-l3 ml-3 mt-0.5 space-y-0.5 border-l border-white/10 pl-1">
            {headings.map((h) => (
              <li key={h.id}>
                <a href={`#${h.id}`} className={item(false, 3)}>{h.text}</a>
              </li>
            ))}
          </ul>
        ) : null}
      </li>
    )
  }
  return (
    <div className="dva-tree">
      {sections.map((s) => (
        <Section key={s.id} label={zh ? s.zh : s.en} open={s.pages.some((p) => p.slug === active) || (!inReference && !inGroup && s.id === 'start')}>
          {s.pages.map(page)}
        </Section>
      ))}
      {groups.map((g) => (
        <Section key={g.id} label={zh ? g.zh : g.en} open={g.pages.some((p) => p.slug === active) || g.folders.some((f) => f.pages.some((p) => p.slug === active))}>
          {g.pages.map(page)}
          {g.folders.map((f) => (
            <li key={f.id}>
              <Section nested label={zh ? f.zh : f.en} open={f.pages.some((p) => p.slug === active)}>
                {f.pages.map(page)}
              </Section>
            </li>
          ))}
        </Section>
      ))}
      <Section label={t('Kit command reference (API)', 'Kit 命令参考（API）')} open={inReference}>
        <li>
          <Link to={REFERENCE_HREF} aria-current={active === 'kits' ? 'page' : undefined} className={item(active === 'kits', 2)}>
            {t('All kits', '全部 kit')}
          </Link>
        </li>
        {PUBLISHED_COMMAND_KITS.map((k) => {
          const here = k.kit === active
          const currentNs = here && command ? commandNamespace(command) : undefined
          return (
            <li key={k.kit}>
              <Link to={kitReferenceHref(k.kit)} aria-current={here && !command ? 'page' : undefined} className={item(here && !command, 2)}>
                {`${k.name} kit`}
              </Link>
              {here ? (
                <ul className="dva-tree-l3 ml-3 mt-0.5 space-y-0.5 border-l border-white/10 pl-1">
                  {kitNamespaces(k.kit).map(({ ns, count, anchor }) => (
                    <li key={ns}>
                      <Link
                        to={`${kitReferenceHref(k.kit)}#${anchor}`}
                        aria-current={ns === currentNs ? 'location' : undefined}
                        className={`${item(ns === currentNs, 3)} flex items-baseline justify-between gap-2 font-mono`}
                      >
                        <span className="truncate">{ns}</span>
                        <span className="shrink-0 text-[11px] text-white/35">{count}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : null}
            </li>
          )
        })}
      </Section>
    </div>
  )
}
