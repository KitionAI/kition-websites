import { Link } from '@kition-websites/ui/routed/router'
import { useLocale } from '@kition-websites/ui/routed/i18n'
import { DOC_GROUPS, docPagesByGroup, kitSectionLabel } from '@kition-websites/content/docs/guides'
import { BLOG } from '@kition-websites/content/pages/blog'
import { BLOG_PATH } from '../../lib/blog'

interface DocsSidebarProps {
  activePath?: string // e.g. 'editor/markdown-basics'; undefined on docs home
}

export function DocsSidebar({ activePath }: DocsSidebarProps) {
  const { path } = useLocale()

  return (
    <nav aria-label="Docs navigation" className="text-sm">
      <Link
        to={path('/docs')}
        className={`block rounded-lg px-3 py-2 font-semibold transition ${
          !activePath ? 'bg-white/10 text-ink' : 'text-white/70 hover:bg-white/5 hover:text-ink'
        }`}
      >
        Docs home
      </Link>

      <ul className="mt-4 space-y-6">
        {DOC_GROUPS.map((g, i) => {
          const pages = docPagesByGroup(g.slug)
          if (pages.length === 0) return null
          // The kits' guides sit under Kition Desktop's create-menu groups (Office, Design, Media, Engineering).
          const section = g.section && DOC_GROUPS[i - 1]?.section !== g.section ? kitSectionLabel(g.section) : null
          return (
            <li key={g.slug}>
              {section ? (
                <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wide text-white/75">{section}</p>
              ) : null}
              <p className={`px-3 text-xs font-semibold uppercase tracking-wide text-white/40${g.section ? ' pl-5' : ''}`}>
                {g.label}
              </p>
              <ul className="mt-2 space-y-0.5">
                {pages.map((p) => {
                  const isActive = activePath === p.path
                  return (
                    <li key={p.path}>
                      <Link
                        to={path(`/docs/${p.path}`)}
                        className={`block rounded-md px-3 py-1.5 text-[13px] leading-snug transition ${
                          isActive
                            ? 'bg-white/10 font-medium text-ink'
                            : 'text-white/60 hover:bg-white/5 hover:text-ink'
                        }`}
                      >
                        {p.title}
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </li>
          )
        })}
        <li>
          <p className="px-3 text-xs font-semibold uppercase tracking-wide text-white/40">
            Blog
          </p>
          <ul className="mt-2 space-y-0.5">
            <li>
              <Link
                to={BLOG_PATH}
                className="block rounded-md px-3 py-1.5 text-[13px] leading-snug text-white/60 transition hover:bg-white/5 hover:text-ink"
              >
                {BLOG.name}
              </Link>
            </li>
          </ul>
        </li>
        <li>
          <p className="px-3 text-xs font-semibold uppercase tracking-wide text-white/40">
            Blueprint
          </p>
          <ul className="mt-2 space-y-0.5">
            <li>
              <Link
                to={path('/blueprint')}
                className="block rounded-md px-3 py-1.5 text-[13px] leading-snug text-white/60 transition hover:bg-white/5 hover:text-ink"
              >
                How Kition is designed
              </Link>
            </li>
          </ul>
        </li>
      </ul>
    </nav>
  )
}
