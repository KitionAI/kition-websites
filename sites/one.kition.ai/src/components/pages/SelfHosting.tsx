import type { CSSProperties, ReactNode } from 'react'
import {
  ActivityIcon,
  BoxesIcon,
  BotIcon,
  DatabaseIcon,
  LayersIcon,
  LifeBuoyIcon,
  MonitorIcon,
  PackageIcon,
  RefreshCwIcon,
  UsersIcon,
} from '@kition/tessera/icons/react'
import { SITE_URL } from '@kition-websites/ui/site'
import { ogImage } from '@kition-websites/seo/og'
import { breadcrumbJsonLd } from '@kition-websites/seo/jsonld'
import type { SeoProps } from '@kition-websites/seo/seo-props'
import { FLAGS } from '@kition-websites/content/claims/flags'
import { claim, isShown } from '@kition-websites/content/claims/claims'
import { ClaimText } from '@kition-websites/ui/components/sites/ClaimText'
import type { CodeTab } from '@kition-websites/ui/islands/CodeTabs'
import { fmt } from '@kition-websites/content/locales/format'
import { localePath } from '@kition-websites/content/locales/locales'
import type { Copy } from '@kition-websites/content/locales/namespaces'
import { copyFor, useCopy } from '@kition-websites/ui/i18n/server'
import { rich } from '@kition-websites/ui/i18n/rich'
import { ClaimList, CloseCta, OneCta } from '../OneSite'
import { OnePage } from '../OnePage'
import { OneShot, SHOT_SIZES } from '../OneShot'

const COMPOSE = `# In the folder with compose.yaml, mysql-init/ and env.example
cp env.example .env

# Fill in four settings
#   KITION_ONE_URL=https://one.example.com
#   KITION_ONE_KITS_URL=https://kits.one.example.com
#   KITION_ONE_SECRET_KEY=   (openssl rand -hex 32)
#   MYSQL_PASSWORD=          (openssl rand -hex 16)
nano .env

# Start MySQL, the migration, then One
docker compose up -d

# The setup token for the first owner
docker compose logs one | grep 'setup token'

# Open https://one.example.com/setup`

type SelfHostingCopy = Copy<'one-self-hosting'>

/** The CPU architectures: x86_64 stands on O51 (only the ARM64 image is built and tested today). */
const arches = (t: SelfHostingCopy) => (isShown(claim('O51')) ? t.requirements.archesBoth : 'ARM64')

const SCRIPT = `# A menu: install, upgrade, backup, restore, logs
sh install.sh

# Checks Docker Compose, writes ~/kition-one/.env with
# generated secrets, starts One and prints the setup token
sh install.sh install --url https://one.example.com \\
  --kits-url https://kits.one.example.com

# Backs up, moves to the new image, rolls back on failure
sh install.sh upgrade --image <new image>

sh install.sh backup
sh install.sh restore <backup>`

/** The requirements table's rows, in order (`one-self-hosting`'s `requirements.rows`). */
const REQUIREMENTS = ['server', 'cpu', 'memory', 'disk', 'database', 'storage', 'network'] as const

/** Starting points by team size; the words (`sizing.databases`) follow the same order. */
const SIZING: { people: number; cpu: string; ram: string; disk: string }[] = [
  { people: 20, cpu: '4 vCPU', ram: '8 GB', disk: '200 GB' },
  { people: 50, cpu: '8 vCPU', ram: '16 GB', disk: '500 GB' },
  { people: 200, cpu: '16 vCPU', ram: '32 GB', disk: '2 TB' },
]

function Node({ icon, name, note, c, className }: { icon: ReactNode; name: string; note: string; c?: string; className?: string }) {
  return (
    <div className={['op-node', className].filter(Boolean).join(' ')} style={c ? ({ '--c': c } as CSSProperties) : undefined}>
      <span aria-hidden="true">{icon}</span>
      {name}
      <em>{note}</em>
    </div>
  )
}

function Architecture({ t }: { t: SelfHostingCopy['architecture'] }) {
  const n = t.nodes
  return (
    <figure className="op-diagram op-arch" aria-label={t.diagram}>
      <div className="op-arch-tier">
        <span className="label">{t.tiers.people}</span>
        <div className="op-arch-boxes" style={{ '--n': 2 } as CSSProperties}>
          <Node icon={<MonitorIcon size={16} />} {...n.browser} />
          <Node icon={<UsersIcon size={16} />} {...n.idp} c="#4ccbf0" />
        </div>
      </div>
      <div className="op-arch-arrow" aria-hidden="true">↓ HTTPS ↓</div>
      <div className="op-arch-tier">
        <span className="label">{t.tiers.server}</span>
        <div className="op-arch-host">
          <div className="op-arch-boxes" style={{ '--n': 2 } as CSSProperties}>
            <Node icon={<LayersIcon size={16} />} {...n.app} className="hot" />
            <Node icon={<BoxesIcon size={16} />} {...n.kits} c="#ff9a55" />
          </div>
        </div>
      </div>
      <div className="op-arch-arrow" aria-hidden="true">↓</div>
      <div className="op-arch-tier">
        <span className="label">{t.tiers.data}</span>
        <div className="op-arch-boxes" style={{ '--n': 3 } as CSSProperties}>
          <Node icon={<DatabaseIcon size={16} />} {...n.mysql} c="#8fb4ff" />
          <Node icon={<PackageIcon size={16} />} {...n.storage} c="#ffd04d" />
          <Node icon={<BotIcon size={16} />} {...n.model} c="#d27cf0" />
        </div>
      </div>
    </figure>
  )
}

export function seo(locale = 'en'): SeoProps {
  const t = copyFor('one-self-hosting', locale)
  // The install script stands on O52 (a one-line install script).
  const showScript = isShown(claim('O52'))
  return {
    ogImage: ogImage('one-security'),
    title: t.seo.title,
    description: showScript ? t.seo.description : t.seo.descriptionWithoutScript,
    jsonLd: breadcrumbJsonLd([
      { name: 'Kition One', url: SITE_URL + localePath(locale, '/') },
      { name: t.seo.breadcrumb, url: SITE_URL + localePath(locale, '/self-hosting') },
    ]),
  }
}

/**
 * Whether the page shows the install commands: only once Kition One is published. Until then nobody
 * outside has the image, compose.yaml or env.example, so the commands could not be run.
 */
export const showInstall: boolean = FLAGS.onePublic

/** The install tabs in `locale`: Docker Compose, and the install script while O52 is shown. */
export function installTabs(locale = 'en'): CodeTab[] {
  const t = copyFor('one-self-hosting', locale).install.tabs
  const showScript = isShown(claim('O52'))
  return [
    { label: t.compose, lang: 'shell', code: COMPOSE },
    ...(showScript ? [{ label: t.script, lang: 'shell', code: SCRIPT }] : []),
  ]
}

/** The self-hosting page in `locale`; `codeTabs` shows installTabs() (an island, placed by the page while `showInstall`). */
export default function OneSelfHosting({ locale = 'en', codeTabs }: { locale?: string; codeTabs?: ReactNode }) {
  return (
    <OnePage locale={locale}>
      <SelfHostingBody codeTabs={codeTabs} />
    </OnePage>
  )
}

function SelfHostingBody({ codeTabs }: { codeTabs?: ReactNode }) {
  const t = useCopy('one-self-hosting')
  // The install script stands on O52 (a one-line install script).
  const showScript = isShown(claim('O52'))
  const ops = [
    { icon: <DatabaseIcon size={18} />, key: 'backups', id: 'O10' },
    { icon: <RefreshCwIcon size={18} />, key: 'upgrade', id: 'O49' },
    { icon: <ActivityIcon size={18} />, key: 'health', id: 'O50' },
    { icon: <LifeBuoyIcon size={18} />, key: 'support', id: 'O48' },
  ] as const
  const steps = t.install.steps
  return (
    <div className="kl">
      <header className="pg-hero wrap op-hero">
        <p className="label">{t.hero.label}</p>
        <h1 className="d op-mod-h1">{t.hero.title}</h1>
        <div className="op-hero-split">
          <p className="pg-lede">
            {t.hero.lede} <ClaimText id="O18" />
          </p>
          <OneCta placement="one-selfhost-hero" />
        </div>
      </header>

      <section className="pg-sec wrap" aria-labelledby="sh-req">
        <div className="pg-sec-head"><h2 className="d" id="sh-req">{t.requirements.title}</h2></div>
        <div className="op-split even top">
          <div className="op-copy">
            <p className="op-body">{t.requirements.body}</p>
            <ClaimList ids={['O51', 'O47', 'O71']} />
          </div>
          <figure className="comparison op-table">
            <table>
              <caption className="sr">{t.requirements.caption}</caption>
              <tbody>
                {REQUIREMENTS.map((id) => {
                  const row = t.requirements.rows[id]
                  return <tr key={id}><th scope="row">{row.name}</th><td>{fmt(row.value, id === 'cpu' ? { arches: arches(t) } : {})}</td></tr>
                })}
              </tbody>
            </table>
          </figure>
        </div>
      </section>

      <section className="pg-sec wrap" aria-labelledby="sh-install">
        <div className="pg-sec-head"><h2 className="d" id="sh-install">{t.install.title}</h2></div>
        <div className={showInstall ? 'op-split even top' : undefined}>
          <div className="op-copy">
            <ol className="op-steps">
              <li><div><b>{steps.hostnames.title}</b><span>{steps.hostnames.text}</span></div></li>
              <li><div><b>{steps.run.title}</b><span>{showScript ? steps.run.text : steps.run.textWithoutScript}</span></div></li>
              <li><div><b>{rich(steps.setup.title)}</b><span>{steps.setup.text}</span></div></li>
            </ol>
            {!FLAGS.onePublic && <p className="op-small">{showScript ? t.install.notPublished : t.install.notPublishedWithoutScript}</p>}
          </div>
          {codeTabs}
        </div>
      </section>

      <section className="pg-sec wrap" aria-labelledby="sh-arch">
        <div className="pg-sec-head"><h2 className="d" id="sh-arch">{t.architecture.title}</h2></div>
        <div className="op-stackcol">
          <div className="op-copy op-copy-row">
            <p className="op-body">{t.architecture.body}</p>
            <ClaimList ids={['O14', 'O3', 'O16']} />
          </div>
          <Architecture t={t.architecture} />
        </div>
      </section>

      <section className="pg-sec wrap" aria-labelledby="sh-ops">
        <div className="pg-sec-head"><h2 className="d" id="sh-ops">{t.operations.title}</h2></div>
        <div className="kit-facts op-cards-4">
          {ops.filter((o) => isShown(claim(o.id))).map((o) => (
            <article key={o.key} className="kit-fact">
              <span className="op-card-ico" aria-hidden="true">{o.icon}</span>
              <h3 className="op-h4">{t.operations.items[o.key].title}</h3>
              <p data-claim={o.id}>{t.operations.items[o.key].text}</p>
            </article>
          ))}
        </div>
        {isShown(claim('O10')) && (
          <div className="op-shot-wide">
            <OneShot shot={{ slug: 'admin-backups', caption: t.operations.backupsShot }} sizes={SHOT_SIZES.wide} />
          </div>
        )}
      </section>

      <section className="pg-sec wrap" aria-labelledby="sh-size">
        <div className="pg-sec-head"><h2 className="d" id="sh-size">{t.sizing.title}</h2></div>
        <figure className="comparison op-table op-sizing">
          <table>
            <caption>{t.sizing.caption}</caption>
            <thead>
              <tr><th scope="col">{t.sizing.columns.team}</th><th scope="col">{t.sizing.columns.cpu}</th><th scope="col">{t.sizing.columns.memory}</th><th scope="col">{t.sizing.columns.disk}</th><th scope="col">{t.sizing.columns.database}</th></tr>
            </thead>
            <tbody>
              {SIZING.map((s, i) => (
                <tr key={s.people}><th scope="row">{fmt(t.sizing.people, { people: s.people })}</th><td>{s.cpu}</td><td>{s.ram}</td><td>{s.disk}</td><td>{t.sizing.databases[i]}</td></tr>
              ))}
            </tbody>
          </table>
          <figcaption className="comparison-note">{t.sizing.note}</figcaption>
        </figure>
      </section>

      <CloseCta title={t.close.title} text={t.close.text} placement="one-selfhost-close" />
    </div>
  )
}
