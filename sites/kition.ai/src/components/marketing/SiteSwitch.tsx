import { SITE, siteHref, type SiteId } from '@kition-websites/ui/site'
import { useHref } from '@kition-websites/ui/i18n/locale-context'
import { useCopy } from '@kition-websites/ui/i18n/server'

/** The switch on top of each site's /pricing: one pricing logic per page (官网与产品矩阵 §3). */
export function SiteSwitch({ path = '/pricing' }: { path?: string }) {
  const c = useCopy('chrome').pricingFor
  const here = useHref()
  const ITEMS: Array<{ site: SiteId; label: string }> = [
    { site: 'ai', label: c.personal },
    { site: 'one', label: c.teams },
    { site: 'dev', label: c.developers },
  ]
  return (
    <nav aria-label={c.label} className="mx-auto mt-8 flex w-fit gap-1 rounded-full border border-hairline bg-surface-soft p-1">
      {ITEMS.map(({ site, label }) =>
        site === SITE ? (
          <span key={site} aria-current="page" className="rounded-full bg-primary px-4 py-1.5 text-sm font-medium text-white">{label}</span>
        ) : (
          <a key={site} href={here(siteHref(site, path))} className="rounded-full px-4 py-1.5 text-sm text-white/70 hover:text-ink">{label}</a>
        ),
      )}
    </nav>
  )
}
