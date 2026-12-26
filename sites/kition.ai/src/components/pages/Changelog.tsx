import { useLocale, SITE_URL } from '@kition-websites/ui/routed/i18n'
import { getChangelog, releaseUrl } from '@kition-websites/content/pages/changelog'
import { PageHeader } from '../marketing/PageHeader'
import { Section } from '../marketing/Section'
import { Seo, breadcrumbJsonLd } from '@kition-websites/ui/routed/seo'
import { BUILD_FROM_SOURCE, FIRST_RELEASE_MONTH } from '@kition-websites/content/site/desktop-release'

export default function Changelog() {
  const { t, path } = useLocale()
  const entries = getChangelog()

  return (
    <>
      <Seo
        title="Kition Desktop changelog"
        description={entries.length
          ? 'Kition Desktop release notes: new features, improvements and fixes in each published release.'
          : `Kition Desktop release notes. The first public release comes in ${FIRST_RELEASE_MONTH}.`}
        jsonLd={breadcrumbJsonLd([
          { name: t.meta.siteName, url: SITE_URL + path('/') },
          { name: t.pageLabels.changelog, url: SITE_URL + path('/changelog') },
        ])}
      />

      <PageHeader
        eyebrow={t.pageLabels.changelog}
        title="Changelog"
        subtitle="Kition Desktop release notes, one entry per published release."
      />

      <Section tone="canvas" padded="lg">
        <div className="mx-auto max-w-prose space-y-12">
          {entries.length === 0 && (
            <p className="text-white/70" data-testid="changelog-empty">
              No release yet: the first public release of Kition Desktop comes in {FIRST_RELEASE_MONTH}, and its notes will
              be here. Kition Desktop is open source, so you can{' '}
              <a className="text-primary underline" href={BUILD_FROM_SOURCE.href} target="_blank" rel="noopener noreferrer">build it from source</a> today.
            </p>
          )}
          {entries.map((entry) => (
            <article key={entry.version} className="border-l-4 border-primary pl-6">
              <div className="flex flex-wrap items-baseline gap-3">
                <h2 className="text-h3 text-ink">v{entry.version}</h2>
                <time dateTime={entry.date} className="text-sm text-white/45">{entry.date}</time>
              </div>
              <ul className="mt-4 space-y-2 text-white/70">
                {entry.highlights.map((h, i) => (
                  <li key={i} className="flex gap-2">
                    <span className="mt-2 inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
              {entry.notes && (
                <p className="mt-4 rounded-lg bg-surface-soft p-4 text-sm italic text-white/70">{entry.notes}</p>
              )}
              {releaseUrl(entry) && (
                <a className="mt-3 inline-block text-sm text-primary underline" href={releaseUrl(entry)}>Release and source for v{entry.version}</a>
              )}
            </article>
          ))}
        </div>
      </Section>
    </>
  )
}
