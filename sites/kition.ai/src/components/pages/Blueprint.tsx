import { Link, useLoaderData, useLocation } from '@kition-websites/ui/routed/router'
import { ogImage } from '@kition-websites/seo/og'
import { SITE_URL } from '@kition-websites/ui/routed/i18n'
import { DocsLayout } from '@kition-websites/ui/components/docs/DocsLayout'
import { Inline } from '@kition-websites/ui/components/Inline'
import { ClosingCta } from '../marketing/ClosingCta'
import { Seo, articleJsonLd, breadcrumbJsonLd } from '@kition-websites/ui/routed/seo'
import {
  BLUEPRINT_LOCALES,
  BLUEPRINT_PAGES,
  BLUEPRINT_SITE_COPY,
  BLUEPRINT_UPDATED,
  SHARED_COMMAND_IDS,
  blueprintPath,
  isBlueprintSlug,
  resolveSection,
  type BlueprintLocale,
  type BlueprintSlug,
  type ResolvedSection,
} from '@kition-websites/content/blueprint/blueprint'
import { commandFacts } from '@kition-websites/content/kits/dev-commands-data'
import NotFound from '@kition-websites/ui/routed/NotFound'

/**
 * Runs when the page is prerendered (and is left out of the browser's bundle): the figures the
 * Commands chapter states, counted in the command snapshot, so no count is typed in the copy.
 */
export function loader() {
  return { facts: commandFacts(SHARED_COMMAND_IDS) }
}

const linkClass = 'text-primary underline underline-offset-4 hover:opacity-80'

const headingId = (index: number) => `section-${index}`

function Section({ section, index }: { section: ResolvedSection; index: number }) {
  return (
    <section id={headingId(index)} className={index > 0 ? 'mt-14 scroll-mt-24' : 'scroll-mt-24'}>
      {section.heading && (
        <h2 className="flex items-center gap-3 text-h3 text-ink">
          <span aria-hidden="true" className="h-5 w-1 shrink-0 rounded-full bg-primary/70" />
          {section.heading}
        </h2>
      )}
      {section.paragraphs?.map((p, i) => (
        <p key={i} className="mt-4 text-base leading-relaxed text-white/70"><Inline text={p} /></p>
      ))}
      {section.code && (
        <div className="mt-5 overflow-hidden rounded-2xl border border-hairline bg-navy">
          {section.code.lang && (
            <div className="border-b border-white/10 px-4 py-2.5 font-mono text-xs uppercase tracking-wide text-white/40">{section.code.lang}</div>
          )}
          <pre className="overflow-x-auto p-6 text-sm leading-relaxed text-white"><code>{section.code.body}</code></pre>
        </div>
      )}
      {section.table && section.table.rows.length > 0 && (
        <div className="mt-6 overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm leading-relaxed">
            <caption className="mb-3 text-left font-medium text-ink">{section.table.caption}</caption>
            <thead>
              <tr>{section.table.headers.map((h) => <th key={h} scope="col" className="border-b border-hairline p-3 font-semibold text-ink">{h}</th>)}</tr>
            </thead>
            <tbody>
              {section.table.rows.map((row, i) => (
                <tr key={i}>
                  {row.map((cell, j) => j === 0
                    ? <th key={j} scope="row" className="border-b border-hairline p-3 align-top font-medium text-ink"><Inline text={cell} /></th>
                    : <td key={j} className="border-b border-hairline p-3 align-top text-body"><Inline text={cell} /></td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {section.steps && section.steps.length > 0 && (
        <ol className="mt-5 list-decimal space-y-3 pl-6 text-base leading-relaxed text-white/70">
          {section.steps.map((s, i) => <li key={i}><Inline text={s} /></li>)}
        </ol>
      )}
      {section.bullets && section.bullets.length > 0 && (
        <ul className="mt-5 space-y-3">
          {section.bullets.map((b, i) => (
            <li key={i} className="flex gap-3 text-base leading-relaxed text-white/70">
              <span aria-hidden="true" className="mt-2 inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
              <span><Inline text={b} /></span>
            </li>
          ))}
        </ul>
      )}
      {section.links && (
        <ul className="mt-5 space-y-2 text-sm">
          {section.links.map(({ label, href }) => (
            <li key={href}>
              {href.startsWith('/') ? <Link to={href} className={linkClass}>{label}</Link> : <a href={href} className={linkClass}>{label}</a>}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

function Sidebar({ locale, slug }: { locale: BlueprintLocale; slug: BlueprintSlug }) {
  const copy = BLUEPRINT_SITE_COPY[locale]
  return (
    <div className="text-sm">
      <nav aria-label={copy.label}>
        <p className="px-3 text-xs font-semibold uppercase tracking-wide text-white/40">{copy.label}</p>
        <ul className="mt-2 space-y-0.5">
          {BLUEPRINT_PAGES.map((page) => {
            const active = page.slug === slug
            return (
              <li key={page.slug}>
                <Link
                  to={blueprintPath(locale, page.slug)}
                  aria-current={active ? 'page' : undefined}
                  className={`block rounded-md px-3 py-1.5 text-[13px] leading-snug transition ${
                    active ? 'bg-white/10 font-medium text-ink' : 'text-white/60 hover:bg-white/5 hover:text-ink'
                  }`}
                >
                  {page.copy[locale].nav}
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>
      <nav aria-label={copy.languageLabel} className="mt-6">
        <p className="px-3 text-xs font-semibold uppercase tracking-wide text-white/40">{copy.languageLabel}</p>
        <ul className="mt-2 space-y-0.5">
          {BLUEPRINT_LOCALES.map((l) => (
            <li key={l}>
              <Link
                to={blueprintPath(l, slug)}
                hrefLang={BLUEPRINT_SITE_COPY[l].htmlLang}
                lang={BLUEPRINT_SITE_COPY[l].htmlLang}
                aria-current={l === locale ? 'page' : undefined}
                className={`block rounded-md px-3 py-1.5 text-[13px] leading-snug transition ${
                  l === locale ? 'bg-white/10 font-medium text-ink' : 'text-white/60 hover:bg-white/5 hover:text-ink'
                }`}
              >
                {BLUEPRINT_SITE_COPY[l].nativeName}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  )
}

/** Locale and slug from the URL: /blueprint[/<slug>] or /zh-CN/blueprint[/<slug>]. */
export function parseBlueprintPath(pathname: string): { locale: BlueprintLocale; slug: BlueprintSlug } | null {
  const match = pathname.replace(/\/+$/, '').match(/^(?:\/(zh-CN))?\/blueprint(?:\/([^/]+))?$/)
  if (!match) return null
  const slug = match[2] ?? ''
  if (!isBlueprintSlug(slug)) return null
  return { locale: match[1] === 'zh-CN' ? 'zh-CN' : 'en', slug }
}

export default function Blueprint() {
  const { pathname } = useLocation()
  const { facts } = useLoaderData<typeof loader>()
  const parsed = parseBlueprintPath(pathname)
  if (!parsed) return <NotFound />
  const { locale, slug } = parsed
  const site = BLUEPRINT_SITE_COPY[locale]
  const index = BLUEPRINT_PAGES.findIndex((p) => p.slug === slug)
  const copy = BLUEPRINT_PAGES[index].copy[locale]
  const next = BLUEPRINT_PAGES[index + 1]
  const canonical = blueprintPath(locale, slug)
  const sections = copy.body.map((section) => resolveSection(section, facts))
  const toc = sections.flatMap((s, i) => (s?.heading ? [{ id: headingId(i), label: s.heading }] : []))
  const zh = locale === 'zh-CN'

  return (
    <>
      <Seo
        ogImage={ogImage('blueprint')}
        title={`${copy.title} — ${zh ? 'Kition 蓝图' : 'Kition blueprint'}`}
        description={copy.summary}
        canonical={canonical}
        ogType="article"
        ogLocale={site.ogLocale}
        alternates={[
          ...BLUEPRINT_LOCALES.map((l) => ({ hrefLang: l, href: SITE_URL + blueprintPath(l, slug) })),
          { hrefLang: 'x-default', href: SITE_URL + blueprintPath('en', slug) },
        ]}
        jsonLd={[
          articleJsonLd({ title: copy.title, description: copy.summary, url: SITE_URL + canonical, datePublished: BLUEPRINT_UPDATED, dateModified: BLUEPRINT_UPDATED }),
          breadcrumbJsonLd([
            { name: 'Kition', url: SITE_URL + '/' },
            { name: site.label, url: SITE_URL + blueprintPath(locale) },
            ...(slug ? [{ name: copy.title, url: SITE_URL + canonical }] : []),
          ]),
        ]}
      />

      <DocsLayout toc={toc} sidebar={<Sidebar locale={locale} slug={slug} />}>
        <div lang={site.htmlLang}>
          <nav aria-label="Breadcrumb" className="text-sm text-white/60">
            <Link to="/" className="hover:text-primary">Kition</Link>
            <span className="mx-2 text-white/45">/</span>
            {slug ? (
              <>
                <Link to={blueprintPath(locale)} className="hover:text-primary">{site.label}</Link>
                <span className="mx-2 text-white/45">/</span>
                <span className="text-ink">{copy.nav}</span>
              </>
            ) : (
              <span className="text-ink">{site.label}</span>
            )}
          </nav>

          <article className="mt-6 max-w-prose">
            <header>
              <p className="inline-flex items-center gap-2 text-sm font-medium text-primary">
                <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-primary" />
                {site.label}
              </p>
              <h1 className="mt-3 text-h1 text-ink">{copy.title}</h1>
              <p className="mt-4 text-lg leading-relaxed text-white/70">{copy.summary}</p>
              <p className="mt-4 text-xs uppercase tracking-wide text-white/40">
                {site.updated} <time dateTime={BLUEPRINT_UPDATED}>{BLUEPRINT_UPDATED}</time>
              </p>
              <div className="mt-6 h-px w-full bg-gradient-to-r from-primary/40 via-hairline to-transparent" />
            </header>

            <div className="mt-10">
              {sections.map((s, i) => (s ? <Section key={i} section={s} index={i} /> : null))}
            </div>

            <p className="mt-14 text-sm leading-relaxed text-white/60"><Inline text={site.closing} /></p>

            {next && (
              <nav aria-label={site.next} className="mt-10 border-t border-hairline pt-8">
                <Link
                  to={blueprintPath(locale, next.slug)}
                  className="group block rounded-2xl border border-hairline bg-canvas p-5 transition hover:-translate-y-0.5 hover:border-primary hover:shadow-card"
                >
                  <span className="text-xs uppercase tracking-wide text-white/45">{site.next}</span>
                  <span className="mt-1 block text-h5 text-ink group-hover:text-primary">{next.copy[locale].title} →</span>
                  <span className="mt-2 block text-sm leading-relaxed text-white/70">{next.copy[locale].summary}</span>
                </Link>
              </nav>
            )}
          </article>
        </div>
      </DocsLayout>

      {!zh && <ClosingCta />}
    </>
  )
}
