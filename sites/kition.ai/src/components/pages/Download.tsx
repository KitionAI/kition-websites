import { siteHref } from '@kition-websites/ui/site'
import { Link } from '@kition-websites/ui/routed/router'
import { ogImage } from '@kition-websites/seo/og'
import { useLocale, SITE_URL } from '@kition-websites/ui/routed/i18n'
import { PageHeader } from '../marketing/PageHeader'
import { Section } from '../marketing/Section'
import { DownloadButton } from '../marketing/DownloadButton'
import { Seo, breadcrumbJsonLd, softwareApplicationJsonLd } from '@kition-websites/ui/routed/seo'
import { useCopy } from '@kition-websites/ui/i18n/server'
import { rich } from '@kition-websites/ui/i18n/rich'
import { fmt } from '@kition-websites/content/locales/format'
import { DEFAULT_LOCALE, DESKTOP_UI_LOCALES, intlLocale, localeInfo } from '@kition-websites/content/locales/locales'
import type { Copy } from '@kition-websites/content/locales/namespaces'
import {
  BUILD_FROM_SOURCE,
  DESKTOP_INSTALLERS,
  DESKTOP_RELEASE_DATE,
  DESKTOP_RELEASE_PAGE,
  DESKTOP_VERSION,
  FIRST_RELEASE_MONTH,
  desktopReleased,
} from '@kition-websites/content/site/desktop-release'

/** A release date as the page says it: 5 December 2026 (in English; each language's own form). */
const longDate = (iso: string, locale: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString(locale === DEFAULT_LOCALE ? 'en-GB' : intlLocale(locale), { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })

/**
 * Kition Desktop's interface languages (content/locales/locales.ts `desktopUi`), each in its own
 * name; on a page in a language the app does not have yet, that it is in English (docs/i18n.md).
 */
function AppLanguages({ c, locale }: { c: Copy<'download'>; locale: string }) {
  const names = DESKTOP_UI_LOCALES.map((l) => localeInfo(l).nativeName)
  // Thai's list form puts no separator between items, which runs the languages' own names together.
  const list = locale === 'th-TH'
    ? `${names.slice(0, -1).join(', ')} และ ${names.at(-1)}`
    : new Intl.ListFormat(locale === DEFAULT_LOCALE ? 'en' : locale, { type: 'conjunction' }).format(names)
  const own = localeInfo(locale)
  return (
    <p className="mt-6 text-sm text-white/60" data-app-languages>
      {fmt(c.languages, { languages: list })}
      {own.desktopUi ? null : <> {fmt(c.notYet, { language: own.nativeName })}</>}
    </p>
  )
}

/** Every installer of the release, as plain links: each one click away, with or without the script. */
function Installers({ changelog, c, locale }: { changelog: string; c: Copy<'download'>; locale: string }) {
  return (
    <div id="installers" className="mx-auto max-w-2xl scroll-mt-24">
      <h2 className="text-h3 text-ink">{c.installers.title}</h2>
      <p className="mt-2 text-sm text-white/60">
        {rich(fmt(c.installers.published, { version: DESKTOP_VERSION }), {
          date: <time dateTime={DESKTOP_RELEASE_DATE}>{longDate(DESKTOP_RELEASE_DATE, locale)}</time>,
        })}
      </p>
      <ul className="mt-5 divide-y divide-hairline-soft rounded-xl ring-1 ring-hairline ring-inset">
        {DESKTOP_INSTALLERS.map((i) => (
          <li key={i.id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-3">
            <span className="text-ink">{c.installers.systems[i.id as keyof Copy<'download'>['installers']['systems']]}</span>{' '}
            <a className="link-underline break-all text-sm" href={i.url} data-download-asset={i.id} data-download-placement="installer-list">
              {i.file}
            </a>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-sm text-white/60">
        {rich(c.installers.whichMac, {
          a1: (x) => <a className="link-underline" href={DESKTOP_RELEASE_PAGE} target="_blank" rel="noopener noreferrer">{x}</a>,
          a2: (x) => <Link className="link-underline" to={changelog}>{x}</Link>,
        })}
      </p>
    </div>
  )
}

export default function Download() {
  const { t, path, locale } = useLocale()
  const c = useCopy('download')
  const words = useCopy('chrome').download
  const released = desktopReleased()
  return (
    <>
      <Seo
        ogImage={released ? ogImage('download') : undefined}
        title={released ? c.seo.title : c.seo.titleBefore}
        description={released
          ? fmt(c.seo.description, { version: DESKTOP_VERSION })
          : fmt(c.seo.descriptionBefore, { month: FIRST_RELEASE_MONTH })}
        jsonLd={[
          softwareApplicationJsonLd(),
          breadcrumbJsonLd([
            { name: t.meta.siteName, url: SITE_URL + path('/') },
            { name: t.pageLabels.download, url: SITE_URL + path('/download') },
          ]),
        ]}
      />
      <PageHeader
        tone="navy"
        eyebrow={t.pageLabels.download}
        title={released ? c.header.title : 'Kition Desktop'}
        subtitle={c.header.subtitle}
      />
      <Section tone="canvas" padded="lg">
        <div className="mx-auto max-w-2xl text-center">
          {released ? null : (
            <p className="mb-8 text-white/70">
              {rich(fmt(c.before, { month: FIRST_RELEASE_MONTH }), {
                a1: (x) => <a className="link-underline" href={BUILD_FROM_SOURCE.href} target="_blank" rel="noopener noreferrer">{x}</a>,
              })}
            </p>
          )}
          <DownloadButton words={words} />
          <AppLanguages c={c} locale={locale} />
        </div>
        {released ? <div className="mt-14"><Installers changelog={path('/changelog')} c={c} locale={locale} /></div> : null}
      </Section>
      <Section tone="canvas" padded="md">
        <div className="mx-auto max-w-prose space-y-6">
          <h2 className="text-h3 text-ink">{c.after.title}</h2>
          <ol className="list-decimal space-y-3 pl-5 text-white/60">
            {c.after.steps.map((step) => <li key={step}>{step}</li>)}
          </ol>
          <p className="text-sm text-white/60">{rich(c.after.guide, { a1: (x) => <Link className="link-underline" to={path('/docs/install-kition')}>{x}</Link> })}</p>
          <h2 className="pt-6 text-h3 text-ink">{c.elsewhere.title}</h2>
          <ul className="list-disc space-y-3 pl-5 text-white/60">
            <li>{rich(c.elsewhere.agent, { a1: (x) => <Link className="link-underline" to="/agents">{x}</Link> })}</li>
            <li>{rich(c.elsewhere.sdk, { a1: (x) => <a className="link-underline" href={siteHref('dev', '/')}>{x}</a> })}</li>
          </ul>
        </div>
      </Section>
    </>
  )
}
