import type { CSSProperties } from 'react'
import { oneModulesText, shownOneModules, type OneModulesText } from '@kition-websites/content/pages/one/one-modules'
import { strip as STRIP_EN } from '@kition-websites/content/locales/en/one-home.json'
import { kitColor } from '@kition-websites/content/kits/kits'
import { pickModule } from './module-pick'

/** The strip's words in the page's language (its props; docs/i18n.md). */
export interface ModuleStripCopy {
  label: string
  groups: OneModulesText['groups']
  /** Each page's name, by slug. */
  names: Record<string, string>
}

/** The strip's props for a page, from its copy (`one-home`, `one-modules`); English by default. */
export const moduleStripCopy = (home: { strip: { label: string } }, modules: OneModulesText): ModuleStripCopy => ({
  label: home.strip.label,
  groups: modules.groups,
  names: Object.fromEntries(Object.entries(modules.modules).map(([slug, m]) => [slug, m.name])),
})

const ENGLISH = moduleStripCopy({ strip: STRIP_EN }, oneModulesText())

/**
 * The page chips (home section 2), apps first, then kinds of file: clicking one selects its showcase
 * tab and scrolls to it.
 */
export function ModuleStrip({ onPick = pickModule, copy: t = ENGLISH }: { onPick?: (index: number) => void; copy?: ModuleStripCopy }) {
  const modules = shownOneModules()
  return (
    <nav className="op-strip" aria-label={t.label}>
      {(['app', 'kind'] as const).map((group) => (
        <div key={group} className="op-strip-g">
          <span className="label op-small">{t.groups[group]}</span>
          {modules.map((m, i) => m.group !== group ? null : (
            <a
              key={m.slug}
              href={`#showcase-${m.slug}`}
              className="op-chip"
              style={{ '--c': kitColor(m.colorKit) } as CSSProperties}
              onClick={(e) => {
                e.preventDefault()
                onPick(i)
                document.getElementById('showcase')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
              }}
            >
              <i aria-hidden="true" />
              {t.names[m.slug]}
            </a>
          ))}
        </div>
      ))}
    </nav>
  )
}

export default ModuleStrip
