import { useLocale, SITE_URL } from '@kition-websites/ui/routed/i18n'
import { getSimplePage } from '@kition-websites/content/pages/simple-pages'
import '@kition-websites/ui/styles/landing.css'
import { visualLength } from '@kition-websites/content/locales/format'
import '../../styles/pages.css'
import { Inline } from '@kition-websites/ui/components/Inline'
import { ClosingCta } from './ClosingCta'
import { Seo, breadcrumbJsonLd } from '@kition-websites/ui/routed/seo'
import NotFound from '@kition-websites/ui/routed/NotFound'
import { copyFor } from '@kition-websites/ui/i18n/server'

type Page = NonNullable<ReturnType<typeof getSimplePage>>
const withCopy = (p: Page, c: ReturnType<typeof copyFor<'why-kition'>>): Page => ({
  ...p,
  eyebrow: c.eyebrow,
  title: c.title,
  subtitle: c.subtitle,
  sections: p.sections.map((s, i) => {
    const t = c.sections[i] as { title: string; body: string; links?: string[] }
    return { ...s, title: t.title, body: t.body, links: s.links?.map((l, j) => ({ ...l, label: t.links?.[j] ?? l.label })) }
  }),
})

interface SimplePageProps {
  slug: string
  pageLabel: keyof ReturnType<typeof useLocale>['t']['pageLabels']
  canonicalPath: string
  showClosingCta?: boolean
}

export function SimplePage({ slug, pageLabel, canonicalPath, showClosingCta = true }: SimplePageProps) {
  const { t, path, locale } = useLocale()
  const english = getSimplePage(slug)
  if (!english) return <NotFound />
  // /why-kition is translated (docs/i18n.md): its words in the page's language, the links as they are.
  const data = slug === 'why-kition' && locale !== 'en' ? withCopy(english, copyFor('why-kition', locale)) : english

  return (
    <>
      <Seo
        title={data.title}
        description={data.subtitle}
        jsonLd={breadcrumbJsonLd([
          { name: t.meta.siteName, url: SITE_URL + path('/') },
          { name: t.pageLabels[pageLabel], url: SITE_URL + path(canonicalPath) },
        ])}
      />

      <div className="kl kl-flush">
        <header className="pg-hero wrap">
          <p className="label">{data.eyebrow}</p>
          <h1 className={visualLength(data.title) > 32 ? 'd pg-h1-long' : 'd'}>{data.title}</h1>
          <p className="pg-lede">{data.subtitle}</p>
        </header>
        <section className="pg-sec wrap" aria-label={data.eyebrow}>
          <div className="sp-rows">
            {data.sections.map((s) => (
              <div key={s.title} className="sp-row">
                <h2>{s.title}</h2>
                <div>
                  <p><Inline text={s.body} /></p>
                  {s.links && (
                    <p className="sp-links">
                      {s.links.map((l) => (
                        <a key={l.href} href={path(l.href)} className="more">{l.label} <span aria-hidden="true">→</span></a>
                      ))}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {showClosingCta && <ClosingCta />}
    </>
  )
}
