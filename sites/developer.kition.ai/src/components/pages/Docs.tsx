import { Link, useParams } from '@kition-websites/ui/routed/router'
import { SITE_URL } from '@kition-websites/ui/site'
import { ogImage } from '@kition-websites/seo/og'
import { Seo, breadcrumbJsonLd } from '@kition-websites/ui/routed/seo'
import { DOC_GROUPS, devDocGuides, devDocHref, getDevDoc, type DevDocPage } from '@kition-websites/content/kits/dev-docs'
import { DocsLayout } from '@kition-websites/ui/components/docs/DocsLayout'
import { DevDocBody, DevDocNext, DevDocSource, DevDocsSidebar } from '../dev/DevDocs'
import { CopyForAI } from '../dev/CopyForAI'
import { DocSearchTrigger } from '../dev/DocSearch'
import NotFound from '@kition-websites/ui/routed/NotFound'
import { Breadcrumbs } from '@kition-websites/ui/components/Breadcrumbs'
// The Chinese pages at /zh-CN/docs/<slug>, and the older docs versions.
import { DEV_DOCS_ZH_LOCALE, getDevDocZh } from '@kition-websites/content/kits/dev-docs-zh'
import { DOCS_LATEST, docsVersion, getDocOf, isOtherDocsVersion, versionDocHref } from '@kition-websites/content/kits/dev-docs-versions'
import { useDocsText } from '../dev/docs-text'
import { useLocaleId } from '@kition-websites/ui/i18n/locale-context'
import { localePath } from '@kition-websites/content/locales/locales'


const crumbItems = (page?: DevDocPage) => [
  { name: 'Developers', url: SITE_URL + '/' },
  { name: 'Docs', url: SITE_URL + '/docs' },
  ...(page ? [{ name: page.nav, url: SITE_URL + devDocHref(page.slug) }] : []),
]
const crumbs = (page?: DevDocPage) => breadcrumbJsonLd(crumbItems(page))

const toc = (page: DevDocPage) => page.headings.filter((h) => h.depth === 2).map((h) => ({ id: h.id, label: h.text }))

/** The tools row of a docs page: Copy for AI, and search on narrow screens (the sidebar has it on wide ones). */
function DocTools({ page, path }: { page: DevDocPage; path: string }) {
  return (
    <div className="dva-doc-tools">
      <CopyForAI title={page.title} path={path} topic={page.slug} placement="dev-docs-copy-for-ai" />
      <DocSearchTrigger compact className="dva-only-narrow" />
    </div>
  )
}

function DocsHome() {
  const overview = getDevDoc('overview')!
  const guides = devDocGuides().filter((p) => p.slug !== 'overview')
  return (
    <>
      <Seo ogImage={ogImage('dev-docs')} title="Kition SDK docs — embed, script, headless, agents and co-editing" description={overview.description} canonical="/docs" jsonLd={crumbs()} />
      <DocsLayout sidebar={<DevDocsSidebar active="overview" />} toc={toc(overview)}>
        <Breadcrumbs items={crumbItems()} origin={SITE_URL} className="mb-6" />
        <header className="border-b border-hairline pb-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="font-mono text-xs uppercase tracking-[0.06em] text-primary">Docs</p>
            <DocTools page={overview} path="/docs" />
          </div>
          <h1 className="mt-3 text-h2 text-ink md:text-h1">{overview.title}</h1>
          <p className="mt-4 max-w-[62rem] text-lg leading-relaxed text-white/70">{overview.description}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link to="/docs/quick-start" className="btn-primary">Quick start</Link>
            <Link to="/playground" className="btn-secondary">Open playground</Link>
          </div>
          <p className="mt-5 text-sm leading-relaxed text-white/55">
            For agents: the <Link to="/skills" className="font-medium text-primary underline underline-offset-4">agent skills</Link>, the general one and one for each kit.
          </p>
        </header>
        <section aria-labelledby="docs-guides" className="mt-10">
          <h2 id="docs-guides" className="text-h3 text-ink">Guides</h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {guides.map((p) => (
              <Link
                key={p.slug}
                to={devDocHref(p.slug)}
                className="group block rounded-2xl border border-hairline bg-canvas p-5 transition hover:-translate-y-0.5 hover:border-primary hover:shadow-card"
              >
                <h3 className="text-h5 text-ink group-hover:text-primary">{p.nav}</h3>
                <p className="mt-2 text-sm leading-relaxed text-white/70">{p.description}</p>
              </Link>
            ))}
          </div>
        </section>
        <article className="mt-14 max-w-[62rem]">
          <DevDocBody page={overview} />
          <DevDocSource page={overview} />
          <DevDocNext page={overview} />
        </article>
      </DocsLayout>
    </>
  )
}

function DocPage({ page, version = DOCS_LATEST }: { page: DevDocPage & { stale?: boolean }; version?: string }) {
  const t = useDocsText()
  const zh = useLocaleId() === DEV_DOCS_ZH_LOCALE
  const lang = zh ? DEV_DOCS_ZH_LOCALE : 'en'
  const own = versionDocHref(version, page.slug)
  const path = localePath(lang, own)
  const v = docsVersion(version)
  const other = isOtherDocsVersion(version)
  // An older version: its canonical is the latest version's page of the same slug (in this language
  // where it has it, else in English), and it is noindex (follow): search engines index the latest.
  const latestHere = getDevDoc(page.slug) ? (zh && getDevDocZh(page.slug) ? localePath(lang, devDocHref(page.slug)) : devDocHref(page.slug)) : null
  const canonical = other && latestHere ? latestHere : path
  // A page of a docs group: Docs > the group (its root page) > the page; the root itself is Docs > the group.
  const group = page.group ? DOC_GROUPS.find((g) => g.id === page.group) : undefined
  const groupCrumb = group && group.root !== page.slug ? { name: group.en, href: devDocHref(group.root) } : null
  const here = group && group.root === page.slug ? group.en : page.nav
  const crumbsHere = breadcrumbJsonLd([
    { name: 'Developers', url: SITE_URL + '/' },
    { name: t('Docs', '文档'), url: SITE_URL + localePath(lang, versionDocHref(version, 'overview')) },
    ...(groupCrumb ? [{ name: groupCrumb.name, url: SITE_URL + groupCrumb.href }] : []),
    { name: here, url: SITE_URL + path },
  ])
  const latest = docsVersion(DOCS_LATEST)
  return (
    <>
      <Seo
        ogImage={ogImage('dev-docs')}
        title={`${page.title} — ${t('Kition SDK docs', 'Kition SDK 文档')}${other && v ? ` (${v.released ? v.id : t(`${v.id}, unreleased`, `${v.id}，未发布`)})` : ''}`}
        description={page.description}
        canonical={canonical}
        noindex={other ? true : undefined}
        ogType="article"
        jsonLd={crumbsHere}
      />
      <DocsLayout sidebar={<DevDocsSidebar active={page.slug} version={version} />} toc={toc(page)}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <nav aria-label="Breadcrumb" className="font-mono text-xs uppercase tracking-[0.06em] text-white/50">
            <Link to={versionDocHref(version, 'overview')} className="hover:text-primary">{t('Docs', '文档')}</Link>
            {other && v ? <><span className="mx-2 text-white/30">/</span><span>{v.id}</span></> : null}
            {groupCrumb ? <><span className="mx-2 text-white/30">/</span><Link to={groupCrumb.href} className="hover:text-primary">{groupCrumb.name}</Link></> : null}
            <span className="mx-2 text-white/30">/</span>
            <span className="text-white/80">{here}</span>
          </nav>
          <DocTools page={page} path={path} />
        </div>
        <article className="mt-6 max-w-[62rem]">
          <header className="border-b border-hairline pb-8">
            {other && v && latest ? (
              <p className="mb-4 rounded-lg border border-hairline bg-white/[0.03] px-3 py-2 text-sm text-white/60">
                {v.released
                  ? t(`These are the docs of Kition SDK ${v.label}. The latest version is ${latest.label}.`, `这是 Kition SDK ${v.label} 的文档。最新版本是 ${latest.label}。`)
                  : t(`These are the docs of Kition SDK ${v.label}, not released yet. The latest release is ${latest.label}.`, `这是 Kition SDK ${v.id} 的文档，尚未发布。最新发布版本是 ${latest.label}。`)}{' '}
                {latestHere ? <Link to={devDocHref(page.slug)} className="font-medium text-primary underline underline-offset-4">{t('This page in the latest version', '最新版本中的这一页')}</Link> : null}
              </p>
            ) : null}
            {zh && page.stale ? (
              <p className="mb-4 rounded-lg border border-hairline px-3 py-2 text-sm text-white/60">英文原文在这份译文之后已有改动，译文尚未更新；以英文原文为准。</p>
            ) : null}
            <h1 className="text-h2 text-ink md:text-h1">{page.title}</h1>
            <p className="mt-4 text-lg leading-relaxed text-white/70">{page.description}</p>
          </header>
          <div className="mt-10">
            <DevDocBody page={page} version={version} />
          </div>
          <DevDocSource page={page} version={version} />
          <DevDocNext page={page} version={version} />
        </article>
      </DocsLayout>
    </>
  )
}

export default function Docs() {
  const params = useParams()
  const zh = useLocaleId() === DEV_DOCS_ZH_LOCALE
  // /docs/<slug>, /docs/<version> (that version's overview), /docs/<version>/<slug>, and a group's
  // page /docs/<group>/<page…> (the latest version only).
  const grouped = params.group ? `${params.group}/${params.slug}` : undefined
  const version = params.version ?? (!grouped && isOtherDocsVersion(params.slug) ? params.slug! : DOCS_LATEST)
  const slug = grouped ?? (params.version ? params.slug : isOtherDocsVersion(params.slug) ? 'overview' : params.slug)
  if (!slug) return zh ? <ZhOverviewOr404 version={version} /> : <DocsHome />
  if (slug === 'overview' && version === DOCS_LATEST) return <NotFound />
  const page = zh ? getDevDocZh(slug, version) : getDocOf(version, slug)
  if (!page) return <NotFound />
  return <DocPage page={page} version={version} />
}

/** /zh-CN/docs: the Chinese overview where it exists. */
function ZhOverviewOr404({ version }: { version: string }) {
  const page = getDevDocZh('overview', version)
  return page ? <DocPage page={page} version={version} /> : <NotFound />
}
