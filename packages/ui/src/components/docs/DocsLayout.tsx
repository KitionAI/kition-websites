import type { ReactNode } from 'react'
import { ChevronDownIcon as ChevronDown } from '@kition/tessera/icons/react'
import { Container } from '../Container'
import { DocsToc } from './DocsToc'
// The words in the page's language.
import { useLocaleId } from '../../i18n/locale-context'

interface DocsLayoutProps {
  children: ReactNode
  toc?: { id: string; label: string }[]
  /** The site's docs navigation (kition.ai's DocsSidebar, developer.kition.ai's DevDocsSidebar). */
  sidebar: ReactNode
}

/**
 * The docs' three columns: the sidebar (a "Browse docs" disclosure on narrow screens), the page and
 * its table of contents. The disclosure and the contents' current heading are a few lines of browser
 * script (lib/docs-layout.ts, placed by the page file with chrome/DocsScript.astro).
 */
export function DocsLayout({ children, toc, sidebar }: DocsLayoutProps) {
  const navOpen = false
  const browse = useLocaleId() === 'zh-CN' ? '浏览文档' : 'Browse docs'

  return (
    <section className="bg-canvas py-12 md:py-16">
      <Container className="container-docs">
        <div className="grid gap-10 lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-12 xl:grid-cols-[240px_minmax(0,1fr)_200px]">
          <aside className="lg:sticky lg:top-24 lg:self-start lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto lg:pr-2">
            <button
              type="button"
              aria-expanded={navOpen}
              data-docs-nav-toggle
              className="flex w-full cursor-pointer items-center justify-between rounded-lg border border-hairline bg-canvas px-3 py-2.5 text-sm font-semibold text-ink lg:hidden"
            >
              {browse}
              <ChevronDown className={`h-4 w-4 text-white/60 transition ${navOpen ? 'rotate-180' : ''}`} data-docs-nav-chevron />
            </button>
            <div className={`mt-4 lg:mt-0 lg:block ${navOpen ? 'block' : 'hidden'}`} data-docs-nav>
              {sidebar}
            </div>
          </aside>
          <div className="min-w-0">{children}</div>
          {toc && toc.length >= 2 && (
            <aside className="hidden xl:block xl:sticky xl:top-24 xl:self-start">
              <DocsToc items={toc} />
            </aside>
          )}
        </div>
      </Container>
    </section>
  )
}
