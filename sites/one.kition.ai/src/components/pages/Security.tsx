import type { CSSProperties, ReactNode } from 'react'
import {
  BriefcaseBusinessIcon,
  CircleDashedIcon,
  ClockIcon,
  CloudOffIcon,
  DatabaseIcon,
  FileTextIcon,
  FolderIcon,
  FolderLockIcon,
  KeyRoundIcon,
  LockIcon,
  ScrollTextIcon,
  ShieldCheckIcon,
  UsersIcon,
  WebhookIcon,
} from '@kition/tessera/icons/react'
import { SITE_URL } from '@kition-websites/ui/site'
import { ogImage } from '@kition-websites/seo/og'
import { breadcrumbJsonLd } from '@kition-websites/seo/jsonld'
import type { SeoProps } from '@kition-websites/seo/seo-props'
import { ClaimText, useClaimText } from '@kition-websites/ui/components/sites/ClaimText'
import { claim, isShown } from '@kition-websites/content/claims/claims'
import { fmt } from '@kition-websites/content/locales/format'
import { localePath } from '@kition-websites/content/locales/locales'
import type { Copy } from '@kition-websites/content/locales/namespaces'
import type { OneShotSlug } from '@kition-websites/content/pages/one/one-shots'
import { copyFor, useCopy } from '@kition-websites/ui/i18n/server'
import { rich } from '@kition-websites/ui/i18n/rich'
import { ClaimList, CloseCta, OneCta } from '../OneSite'
import { OnePage } from '../OnePage'
import { OneShot, SHOT_SIZES } from '../OneShot'
import { SECURITY_CONTACT, securityTxt } from '@kition-websites/seo/security-txt.mjs'

type SecurityCopy = Copy<'one-security'>

interface PermRow { id: keyof SecurityCopy['perm']['rows']; d: number; icon: ReactNode; tone?: 'hot' | 'lock' | 'time' }

const PERM: PermRow[] = [
  { id: 'org', d: 0, icon: <BriefcaseBusinessIcon size={16} /> },
  { id: 'space', d: 1, icon: <UsersIcon size={16} />, tone: 'hot' },
  { id: 'folder', d: 2, icon: <FolderIcon size={16} /> },
  { id: 'file', d: 3, icon: <FileTextIcon size={16} /> },
  { id: 'restricted', d: 2, icon: <FolderLockIcon size={16} />, tone: 'lock' },
  { id: 'expiring', d: 2, icon: <ClockIcon size={16} />, tone: 'time' },
]

function PermissionsDiagram({ t }: { t: SecurityCopy['perm'] }) {
  return (
    <figure className="op-diagram" aria-label={t.diagram}>
      <div className="op-perm">
        {PERM.map((r) => (
          <div key={r.id} className="op-perm-row" data-d={r.d} style={{ '--indent': `${r.d * 28}px` } as CSSProperties}>
            <div className={['op-node', r.tone].filter(Boolean).join(' ')}>
              <span aria-hidden="true">{r.icon}</span>
              {t.rows[r.id].name}
              <em>{t.rows[r.id].note}</em>
            </div>
          </div>
        ))}
      </div>
      <figcaption className="op-perm-legend">
        <span><i style={{ '--c': 'rgba(139,124,240,.6)' } as CSSProperties} />{t.legend.inherited}</span>
        <span><i style={{ '--c': 'rgba(255,189,76,.6)' } as CSSProperties} />{t.legend.restricted}</span>
        <span><i style={{ '--c': 'rgba(123,219,154,.6)' } as CSSProperties} />{t.legend.expiring}</span>
      </figcaption>
    </figure>
  )
}

/** Admin pages shown under the controls, each beside the topic it belongs to (captions: `one-security`'s `topics.shots`). */
const ADMIN_SHOTS: { topic: keyof SecurityCopy['topics']['shots']; slug: OneShotSlug }[] = [
  { topic: 'identity', slug: 'admin-members' },
  { topic: 'audit', slug: 'admin-audit' },
]

/** The controls; `text` (`one-security`'s `topics.items`) states the claim in `textNeeds` when set; the card shows while any of its claims is shown. */
const TOPICS: { id: keyof SecurityCopy['topics']['items']; icon: ReactNode; textNeeds?: string; claims: string[] }[] = [
  { id: 'identity', icon: <KeyRoundIcon size={18} />, claims: ['O11', 'O43', 'O53', 'O44'] },
  { id: 'audit', icon: <ScrollTextIcon size={18} />, claims: ['O9', 'O62', 'O45'] },
  { id: 'backup', icon: <DatabaseIcon size={18} />, claims: ['O10', 'O60'] },
  { id: 'encryption', icon: <LockIcon size={18} />, claims: ['O47', 'O63'] },
  { id: 'licence', icon: <ShieldCheckIcon size={18} />, textNeeds: 'O12', claims: ['O12', 'O13'] },
  { id: 'integrations', icon: <WebhookIcon size={18} />, claims: ['O69', 'O70'] },
  { id: 'telemetry', icon: <CloudOffIcon size={18} />, claims: ['O3', 'O48'] },
]

export function seo(locale = 'en'): SeoProps {
  const t = copyFor('one-security', locale)
  return {
    ogImage: ogImage('one-security'),
    title: t.seo.title,
    description: isShown(claim('O12')) ? t.seo.description : t.seo.descriptionWithoutLicence,
    jsonLd: breadcrumbJsonLd([
      { name: 'Kition One', url: SITE_URL + localePath(locale, '/') },
      { name: t.seo.breadcrumb, url: SITE_URL + localePath(locale, '/security') },
    ]),
  }
}

/** The security page in `locale`. */
export default function OneSecurity({ locale = 'en' }: { locale?: string }) {
  return (
    <OnePage locale={locale}>
      <SecurityBody />
    </OnePage>
  )
}

function SecurityBody() {
  const t = useCopy('one-security')
  const claimText = useClaimText()
  // O66 (the SAML parts One lacks) is shown here as an absence ("not available yet"), which is
  // true whatever FLAGS.showLater says; only O59 goes through the claim switch.
  const notYet = ['O59', 'O66'].filter((id) => id === 'O66' || isShown(claim(id)))
  const topics = TOPICS.filter((topic) => topic.claims.some((id) => isShown(claim(id))))
  const adminShots = ADMIN_SHOTS.filter((a) => topics.some((topic) => topic.id === a.topic))
  // The reporting section stands on O61; packages/seo/src/security-txt.mjs writes the file it shows.
  const showReport = isShown(claim('O61'))
  return (
    <div className="kl">
      <header className="pg-hero wrap op-hero">
        <p className="label">{t.hero.label}</p>
        <h1 className="d op-mod-h1">{t.hero.title}</h1>
        <div className="op-hero-split">
          <p className="pg-lede">{t.hero.lede}</p>
          <OneCta placement="one-security-hero" />
        </div>
      </header>

      <section className="pg-sec wrap" aria-labelledby="sec-data">
        <div className="pg-sec-head"><h2 className="d" id="sec-data">{t.data.title}</h2></div>
        <div className="kit-facts op-cards-3">
          <article className="kit-fact">
            <span className="op-card-ico" aria-hidden="true"><DatabaseIcon size={18} /></span>
            <h3 className="op-h4">{t.data.where.title}</h3>
            <p><ClaimText id="O1" /> {t.data.where.text}</p>
          </article>
          <article className="kit-fact">
            <span className="op-card-ico" aria-hidden="true"><CloudOffIcon size={18} /></span>
            <h3 className="op-h4">{t.data.leaves.title}</h3>
            <p>{t.data.leaves.text} <ClaimText id="O3" />{isShown(claim('O16')) && ` ${t.data.leaves.ai}`}</p>
          </article>
          <article className="kit-fact">
            <span className="op-card-ico" aria-hidden="true"><UsersIcon size={18} /></span>
            <h3 className="op-h4">{t.data.who.title}</h3>
            <p><ClaimText id="O46" /> <ClaimText id="O64" /></p>
          </article>
        </div>
      </section>

      <section className="pg-sec wrap" aria-labelledby="sec-perm">
        <div className="pg-sec-head"><h2 className="d" id="sec-perm">{t.perm.title}</h2></div>
        <div className="op-split even">
          <div className="op-copy">
            <p className="op-body">{t.perm.body}</p>
            <ClaimList ids={['O8', 'O39', 'O38', 'O41']} />
          </div>
          <PermissionsDiagram t={t.perm} />
        </div>
      </section>

      <section className="pg-sec wrap" aria-labelledby="sec-topics">
        <div className="pg-sec-head"><h2 className="d" id="sec-topics">{t.topics.title}</h2></div>
        <div className="kit-facts op-cards-3">
          {topics.map((topic) => (
            <article key={topic.id} className="kit-fact" id={topic.id}>
              <span className="op-card-ico" aria-hidden="true">{topic.icon}</span>
              <h3 className="op-h4">{t.topics.items[topic.id].title}</h3>
              {(!topic.textNeeds || isShown(claim(topic.textNeeds))) && <p>{t.topics.items[topic.id].text}</p>}
              <ClaimList ids={topic.claims} />
            </article>
          ))}
        </div>
        {adminShots.length > 0 && (
          <div className="op-shots-2">
            {adminShots.map((a) => <OneShot key={a.slug} shot={{ slug: a.slug, caption: t.topics.shots[a.topic] }} sizes={SHOT_SIZES.half} />)}
          </div>
        )}
      </section>

      {showReport && (
        <section className="pg-sec wrap" id="report" aria-labelledby="sec-report">
          <div className="pg-sec-head"><h2 className="d" id="sec-report">{t.report.title}</h2></div>
          <div className="op-split even top">
            <p className="op-body">
              <ClaimText id="O61" />{' '}
              {rich(t.report.text, {
                email: <a href={SECURITY_CONTACT}>{SECURITY_CONTACT.replace(/^mailto:/, '')}</a>,
                a1: (children) => <a href="/.well-known/security.txt">{children}</a>,
              })}
            </p>
            <div className="code"><span className="file">/.well-known/security.txt</span><pre><code>{securityTxt('one')}</code></pre></div>
          </div>
        </section>
      )}

      {notYet.length > 0 && (
        <section className="pg-sec wrap" aria-labelledby="sec-notyet">
          <div className="pg-sec-head"><h2 className="d" id="sec-notyet">{t.notYet.title}</h2></div>
          <div className="op-only">
            <h3 className="op-h4">{t.notYet.plainly}</h3>
            <div className="op-copy">
              <ul className="op-notyet">
                {notYet.map((id) => (
                  <li key={id} data-claim={id}><CircleDashedIcon size={16} aria-hidden="true" /><span>{id === 'O66' ? fmt(t.notYet.notAvailable, { claim: claimText(id).replace(/[.。]$/, '') }) : claimText(id)}</span></li>
                ))}
              </ul>
              <p className="op-small">{t.notYet.small}</p>
            </div>
          </div>
        </section>
      )}

      <CloseCta title={t.close.title} text={t.close.text} placement="one-security-close" />
    </div>
  )
}
