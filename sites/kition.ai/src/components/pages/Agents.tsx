import '@kition-websites/ui/styles/landing.css'
import '../../styles/agents.css'
import { ogImage } from '@kition-websites/seo/og'
import { useLocation } from '@kition-websites/ui/routed/router'
import NotFound from '@kition-websites/ui/routed/NotFound'
import { SITE_URL } from '@kition-websites/ui/routed/i18n'
import { Seo, breadcrumbJsonLd } from '@kition-websites/ui/routed/seo'
import { siteHref } from '@kition-websites/ui/site'
import { CopyCommand } from '@kition-websites/ui/components/sites/CopyCommand'
import { AGENT_LOCALES, AGENT_ORDER, AGENT_UI, agentPage, agentPath, parseAgentPath, type AgentLocale, type AgentPageCopy, type AgentSlug, type Snip } from '@kition-websites/content/pages/agents'
import { KITS } from '@kition-websites/content/kits/kits'
import { basePath, localePath } from '@kition-websites/content/locales/locales'
import { fmt } from '@kition-websites/content/locales/format'
import { useLocaleId } from '@kition-websites/ui/i18n/locale-context'
import { useCopy } from '@kition-websites/ui/i18n/server'

/** Whether the agents' setup pages (not only the hub) are in a locale: English and Simplified Chinese. */
const hasPages = (locale: string): locale is AgentLocale => (AGENT_LOCALES as readonly string[]).includes(locale)

/** A command: one line gets the copy button, more lines a code block. */
function Snippet({ snip, placement }: { snip: Snip; placement: string }) {
  if (!snip.code.includes('\n')) return <CopyCommand command={snip.code} placement={placement} />
  return (
    <div className="code" role="group" aria-label={snip.where}>
      <span className="file">{snip.where}</span>
      <pre>{snip.code}</pre>
    </div>
  )
}

/** The other agents' pages and the kition command, beside a page. */
function AgentNav({ locale, slug, hub }: { locale: string; slug: AgentSlug; hub: { agents: string; names: Record<string, string> } }) {
  const items: AgentSlug[] = ['', ...AGENT_ORDER, 'kition']
  // The setup pages are in English and Simplified Chinese; the hub of another language links the English ones.
  const pages: AgentLocale = hasPages(locale) ? locale : 'en'
  return (
    <nav className="ag-nav" aria-label={hub.agents}>
      {items.map((s) => (
        <a key={s} href={s === '' ? (locale === 'en' ? '/agents' : `/${locale}/agents`) : agentPath(pages, s)} aria-current={s === slug ? 'page' : undefined}>
          {s === '' ? hub.agents : hub.names[s]}
        </a>
      ))}
      {hasPages(locale) ? (
        <a className="ag-lang" href={agentPath(locale === 'en' ? 'zh-CN' : 'en', slug)} hrefLang={locale === 'en' ? 'zh-CN' : 'en'} lang={locale === 'en' ? 'zh-CN' : 'en'}>
          {AGENT_UI[locale].language}
        </a>
      ) : null}
    </nav>
  )
}

function Sections({ page, slug }: { page: AgentPageCopy; slug: AgentSlug }) {
  return (
    <>
      {page.sections.map((s, i) => (
        <section key={s.heading} className="pg-sec wrap" aria-labelledby={`ag-s${i}`}>
          <div className="pg-sec-head"><h2 className="d" id={`ag-s${i}`}>{s.heading}</h2></div>
          <div className="ag-body">
            {s.paras.map((p) => <p key={p}>{p}</p>)}
            {s.list ? <ul className="ag-list">{s.list.map((l) => <li key={l}>{l}</li>)}</ul> : null}
            {s.table ? (
              <figure className="comparison">
                <table>
                  <thead><tr>{s.table.head.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
                  <tbody>
                    {s.table.rows.map((r) => (
                      <tr key={r[0]}><th scope="row"><code>{r[0]}</code></th>{r.slice(1).map((c) => <td key={c}>{c.startsWith('kition') || c.startsWith('~') || c.startsWith('--') ? <code>{c}</code> : c}</td>)}</tr>
                    ))}
                  </tbody>
                </table>
              </figure>
            ) : null}
            {s.snip ? <Snippet snip={s.snip} placement={`agents-${slug || 'hub'}-${i}`} /> : null}
          </div>
        </section>
      ))}
    </>
  )
}

/** kition.ai/agents and its pages, in English and Simplified Chinese (content/pages/agents.ts). */
export default function Agents() {
  const { pathname } = useLocation()
  const locale = useLocaleId()
  const parsed = parseAgentPath(basePath(pathname))
  const h = useCopy('agents-hub')
  if (!parsed) return <NotFound />
  const { slug } = parsed
  const hub = slug === ''
  // The hub is translated (content/locales `agents-hub`); a setup page only in English and Simplified Chinese.
  if (!hub && !hasPages(locale)) return <NotFound />
  const pages: AgentLocale = hasPages(locale) ? locale : 'en'
  const N = KITS.length
  const page: AgentPageCopy = hub
    ? {
        ...agentPage('en', ''),
        title: h.title,
        description: fmt(h.description, { kits: N }),
        eyebrow: h.eyebrow,
        h1: h.h1,
        lede: h.lede,
        sections: h.sections.map((sec) => {
          const x = sec as { heading: string; paras?: string[]; list?: string[] }
          return { heading: x.heading, paras: x.paras ?? [], ...(x.list ? { list: x.list.map((l) => fmt(l, { kits: N })) } : {}) }
        }),
      }
    : agentPage(pages, slug)
  const ui = hub ? { ...AGENT_UI.en, ...h.ui } : AGENT_UI[pages]
  const names = Object.fromEntries(Object.entries(h.cards).map(([s, c]) => [s, c.name]))
  const cjk = /^(zh|ja|ko)/.test(locale)
  const canonical = hub ? pathname : agentPath(pages, slug)

  return (
    <div className="kl">
      <Seo
        displayFont={!cjk}
        ogImage={ogImage('khp')}
        title={page.title}
        description={page.description}
        canonical={canonical}
        // The hub's languages are the translated page's (content/locales/pages.ts); a setup page's, English and Simplified Chinese.
        alternates={hub ? undefined : [
          ...AGENT_LOCALES.map((l) => ({ hrefLang: l, href: SITE_URL + agentPath(l, slug) })),
          { hrefLang: 'x-default', href: SITE_URL + agentPath('en', slug) },
        ]}
        jsonLd={breadcrumbJsonLd([
          { name: 'Kition', url: SITE_URL + '/' },
          { name: ui.agents, url: SITE_URL + (hub ? pathname : agentPath(pages)) },
          ...(hub ? [] : [{ name: page.name, url: SITE_URL + canonical }]),
        ])}
      />
      <div className="wrap ag-top"><AgentNav locale={locale} slug={slug} hub={{ agents: ui.agents, names: hub ? names : Object.fromEntries(Object.keys(names).map((s) => [s, agentPage(pages, s as AgentSlug).name])) }} /></div>
      <header className="pg-hero wrap">
        <p className="label">{page.eyebrow}</p>
        <h1 className="d">{page.h1}</h1>
        <p className="pg-lede">{page.lede}</p>
      </header>

      {hub ? (
        <section className="pg-sec wrap" aria-labelledby="ag-pick">
          <div className="pg-sec-head"><h2 className="d" id="ag-pick">{ui.pick}</h2></div>
          <ul className="kit-facts ag-cards">
            {[...AGENT_ORDER, 'kition' as const].map((s) => {
              const card = h.cards[s]
              return (
                <li key={s} className="kit-fact">
                  <h3><a href={agentPath(pages, s)}>{card.name}</a></h3>
                  <p>{card.card}</p>
                  <CopyCommand command={agentPage('en', s).cardCommand} placement={`agents-hub-${s}`} />
                  <a className="more" href={agentPath(pages, s)}>{ui.more} <span aria-hidden="true">→</span></a>
                </li>
              )
            })}
          </ul>
        </section>
      ) : (
        <section className="pg-sec wrap" aria-labelledby="ag-setup">
          <div className="pg-sec-head"><h2 className="d" id="ag-setup">{ui.setup}</h2></div>
          <ol className="ag-steps">
            {page.steps.map((st, i) => (
              <li key={st.title}>
                <span className="ag-n" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                <div>
                  <h3>{st.title}</h3>
                  <p>{st.text}</p>
                  {st.snip ? <Snippet snip={st.snip} placement={`agents-${slug}-step-${i}`} /> : null}
                </div>
              </li>
            ))}
          </ol>
          {page.alternatives?.length ? (
            <div className="ag-alts">
              <p className="label">{ui.other}</p>
              {page.alternatives.map((a) => (
                <details key={a.label}>
                  <summary>{a.label}</summary>
                  <Snippet snip={a.snip} placement={`agents-${slug}-alt`} />
                </details>
              ))}
            </div>
          ) : null}
        </section>
      )}

      <Sections page={page} slug={slug} />

      <section className="pg-sec wrap" aria-labelledby="ag-dev">
        <div className="kit-facts">
          <div className="kit-fact">
            <h2>{ui.inDesktop}</h2>
            <p>{ui.inDesktopText}</p>
            <a className="more" href={localePath(locale, '/download')}>{ui.inDesktopLink} <span aria-hidden="true">→</span></a>
          </div>
          <div className="kit-fact">
            <h2 id="ag-dev">{ui.forDevelopers}</h2>
            <p>{ui.forDevelopersText}</p>
            <a className="more" href={siteHref('dev', '/')}>developer.kition.ai <span aria-hidden="true">→</span></a>
          </div>
        </div>
      </section>
    </div>
  )
}
