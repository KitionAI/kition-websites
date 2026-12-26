import { useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react'
import { ArrowRightIcon } from '@kition/tessera/icons/react'
import { claim, isShown } from '@kition-websites/content/claims/claims'
import { fmt } from '@kition-websites/content/locales/format'
import { showcase as SHOWCASE_EN } from '@kition-websites/content/locales/en/one-home.json'
import { ONE_SHOTS } from '@kition-websites/content/pages/one/one-shots'
import { oneModulePath, oneModulesText, shownOneModules, type OneModulesText } from '@kition-websites/content/pages/one/one-modules'
import { ClaimCopy } from '@kition-websites/ui/components/sites/ClaimText'
import { useHref } from '@kition-websites/ui/i18n/locale-context'
import { kitColor } from '@kition-websites/content/kits/kits'
import { OneShot, SHOT_SIZES, ShotAltCopy } from '../OneShot'
import { ClaimList } from '../OneSite'
import { MODULE_PICK_EVENT, pendingPick } from './module-pick'
import { latinNames } from '@kition-websites/ui/i18n/latin-names'

/** The showcase's words in the page's language (its props; docs/i18n.md). */
export interface ModuleShowcaseCopy {
  /** The tab list's label, each tab's eyebrow (`{name}`) and its link. */
  text: typeof SHOWCASE_EN
  groups: OneModulesText['groups']
  modules: OneModulesText['modules']
  /** The shown pages' highlights, by claim id; without them, the register's English. */
  claims?: Record<string, string>
  /** The shown pages' screenshots' alt text, by alt key; without them, the English. */
  shotAlts?: Record<string, string>
  /** The page's address for each link to a page (`href` of useHref), by slug: the page in this language where it exists. */
  hrefs?: Record<string, string>
}

const pick = (from: Record<string, string>, keys: string[]) => Object.fromEntries(keys.map((k) => [k, from[k]]))

/**
 * The showcase's props for a page, from its copy (`one-home`, `one-modules`, `claims-one`, and the
 * `site` namespace's screenshot alt text) and its links (`href`, the page's useHref).
 */
export function moduleShowcaseCopy(
  home: { showcase: ModuleShowcaseCopy['text'] },
  modules: OneModulesText,
  claims: Record<string, string>,
  shotAlts: Record<string, string>,
  href: (path: string) => string,
): ModuleShowcaseCopy {
  const shown = shownOneModules()
  return {
    text: home.showcase,
    groups: modules.groups,
    modules: modules.modules,
    claims: pick(claims, shown.flatMap((m) => m.highlights).filter((id, i, all) => all.indexOf(id) === i && isShown(claim(id)))),
    shotAlts: pick(shotAlts, [...new Set(shown.map((m) => ONE_SHOTS[m.shot.slug].light.desktop.alt))]),
    hrefs: Object.fromEntries(shown.map((m) => [m.slug, href(oneModulePath(m.slug))])),
  }
}

const ENGLISH: ModuleShowcaseCopy = { text: SHOWCASE_EN, ...oneModulesText() }

/**
 * Home section 4: one tab per page (apps, then kinds of file; shownOneModules keeps that order), each
 * a screenshot, three claims and a link to its page. A chip of the page strip picks a tab
 * (module-pick.ts); `active` and `onChange` control it from outside instead.
 */
export function ModuleShowcase({ active: controlled, onChange, copy = ENGLISH }: { active?: number; onChange?: (index: number) => void; copy?: ModuleShowcaseCopy }) {
  const t = copy.text
  const href = useHref()
  const [own, setOwn] = useState(0)
  const active = controlled ?? own
  const setActive = (index: number) => {
    setOwn(index)
    onChange?.(index)
  }
  useEffect(() => {
    const pending = pendingPick()
    if (pending !== undefined) setOwn(pending)
    const onPick = (event: Event) => setOwn((event as CustomEvent<number>).detail)
    window.addEventListener(MODULE_PICK_EVENT, onPick)
    return () => window.removeEventListener(MODULE_PICK_EVENT, onPick)
  }, [])
  const baseId = useId()
  const tabs = useRef<Array<HTMLButtonElement | null>>([])
  const modules = shownOneModules()
  const n = modules.length
  const select = (i: number, focus: boolean) => {
    const next = (i + n) % n
    setActive(next)
    if (focus) tabs.current[next]?.focus()
  }
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); select(active + 1, true) }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); select(active - 1, true) }
    else if (e.key === 'Home') { e.preventDefault(); select(0, true) }
    else if (e.key === 'End') { e.preventDefault(); select(n - 1, true) }
  }

  const tree = (
    <div className="op-show">
      <div className="op-tabs" role="tablist" aria-label={t.label} onKeyDown={onKeyDown}>
        {modules.map((m, i) => [
          i > 0 && m.group !== modules[i - 1].group ? <span key={`${m.group}-sep`} className="op-tabs-sep" aria-hidden="true">{copy.groups[m.group]}</span> : null,
          <button
            key={m.slug}
            ref={(el) => { tabs.current[i] = el }}
            id={`${baseId}-tab-${i}`}
            type="button"
            role="tab"
            aria-selected={i === active}
            aria-controls={`${baseId}-panel-${i}`}
            tabIndex={i === active ? 0 : -1}
            className={i === active ? 'on' : undefined}
            style={{ '--c': kitColor(m.colorKit) } as CSSProperties}
            onClick={() => select(i, false)}
          >
            {copy.modules[m.slug].name}
          </button>,
        ])}
      </div>
      {modules.map((m, i) => (
        <div
          key={m.slug}
          id={`${baseId}-panel-${i}`}
          role="tabpanel"
          aria-labelledby={`${baseId}-tab-${i}`}
          className="op-show-panel"
          hidden={i !== active}
        >
          <div className="op-show-copy">
            <p className="label" style={{ color: kitColor(m.colorKit) }}>{latinNames(fmt(m.group === 'kind' ? t.kind : t.app, { name: copy.modules[m.slug].name }))}</p>
            <h3 className="op-h3">{copy.modules[m.slug].line}</h3>
            <p className="op-body">{copy.modules[m.slug].lede}</p>
            <ClaimList ids={m.highlights} />
            <a className="op-more" href={copy.hrefs?.[m.slug] ?? href(oneModulePath(m.slug))}>
              {fmt(t.more, { name: copy.modules[m.slug].name })} <ArrowRightIcon size={16} aria-hidden="true" />
            </a>
          </div>
          <div className="op-show-art">{i === active && <OneShot shot={{ slug: m.shot.slug, caption: copy.modules[m.slug].caption }} sizes={SHOT_SIZES.split} />}</div>
        </div>
      ))}
    </div>
  )
  const withAlts = copy.shotAlts ? <ShotAltCopy alts={copy.shotAlts}>{tree}</ShotAltCopy> : tree
  return copy.claims ? <ClaimCopy claims={copy.claims}>{withAlts}</ClaimCopy> : withAlts
}

export default ModuleShowcase
