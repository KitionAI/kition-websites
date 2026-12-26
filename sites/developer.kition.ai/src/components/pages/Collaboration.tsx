import '@kition-websites/ui/styles/landing.css'
import { SITE_URL, siteHref } from '@kition-websites/ui/site'
import { ogImage } from '@kition-websites/seo/og'
import { Seo, breadcrumbJsonLd } from '@kition-websites/ui/routed/seo'
import { ClaimText } from '@kition-websites/ui/components/sites/ClaimText'
import { DevClose, SecHead, Limits, More } from '../dev/DevSite'

export default function Collaboration() {
  return (
    <div className="kl">
      <Seo displayFont ogImage={ogImage('dev-home')}
        title="Co-editing and the Kition SDK — part of Kition One"
        description="The Kition SDK's editors are single-user and free. Real-time co-editing is part of Kition One; the sync protocol kition-sync/1 stays open."
        jsonLd={breadcrumbJsonLd([{ name: 'Developers', url: SITE_URL + '/' }, { name: 'Collaboration', url: SITE_URL + '/collaboration' }])}
      />
      <header className="pg-hero wrap dv-way-hero">
        <p className="dv-eyebrow"><i aria-hidden="true" />Collaboration · Kition One</p>
        <h1 className="d">Edit the same file together</h1>
        <p className="pg-lede">
          The kits are single-user and free in every way in. <ClaimText id="D12" /> In Kition One several people edit the
          same file at once, in every one of the sixteen kinds, and people who can only view it see each change as it
          happens.
        </p>
        <p className="dv-body"><a className="dv-more" href="https://one.kition.ai">Kition One</a></p>
      </header>

      <section className="pg-sec wrap" aria-labelledby="collab-sdk">
        <SecHead id="collab-sdk" n="01" eyebrow="SDK" title="What the SDK gives you" />
        <div className="dv-cols">
          <Limits
            items={[
              <>An embedded editor, a link-embedded editor and a script each work on one file for one person; two tabs of one file conflict on save rather than overwrite each other.</>,
              <>The sync protocol <code>kition-sync/1</code> is open, with its client and types in <code>@kition/sdk/sync</code>, for a host that builds co-editing itself.</>,
            ]}
          />
        </div>
        <div style={{ marginTop: 18 }}><More to="/docs/collab">The co-editing guide</More></div>
      </section>

      <DevClose title="Start with a single-user editor" placement="dev-collab-close" text={<>Or <a className="dv-more" href={siteHref('ai', '/contact')}>talk to us</a> about Kition One.</>} />
    </div>
  )
}
