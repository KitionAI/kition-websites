import '@kition-websites/ui/styles/landing.css'
import type { ReactNode } from 'react'
import { Link, Navigate } from '@kition-websites/ui/routed/router'
import { claim, isShown } from '@kition-websites/content/claims/claims'
import { CtaPair } from '@kition-websites/ui/components/sites/CtaPair'
import { ClaimText } from '@kition-websites/ui/components/sites/ClaimText'
import { Code, Flow, Limits } from '../dev/DevSite'
import { docPath } from '@kition-websites/content/kits/dev-docs'
import { SITE_URL } from '@kition-websites/ui/site'
import { ogImage } from '@kition-websites/seo/og'
import { Seo, breadcrumbJsonLd } from '@kition-websites/ui/routed/seo'
import { URL_IFRAME, URL_SERVER, URL_TOKEN } from '@kition-websites/content/kits/dev-snippets'
import { npmNote } from '../dev/DevSite'
import { CopyForAI } from '../dev/CopyForAI'
import { LiveLink } from '../islands/LiveLink'
import { FLAGS } from '@kition-websites/content/claims/flags'
import { ArrowRightIcon } from '@kition/tessera/icons/react'

/** The live link (an island the page file places in `live`); rendered in place on its own. */
export default function Url({ live }: { live?: ReactNode }) {
  // Embedding by link is D5: while it is hidden the page is not built, and old links land on the /embed hub.
  if (!isShown(claim('D5'))) return <Navigate to="/embed" replace />
  return (
    <div className="kl">
      <Seo displayFont ogImage={ogImage('dev-home')}
        title="Embed by link — a Kition editor in one signed iframe, with @kition/sdk/embed/server"
        description="The second way to embed a Kition editor: run the embed server (@kition/sdk/embed/server) and frame one signed link, with no module in your page. The file is read and saved through signed callbacks to your own storage. Single-user, free, no key."
        jsonLd={breadcrumbJsonLd([{ name: 'Developers', url: SITE_URL + '/' }, { name: 'Embed', url: SITE_URL + '/embed' }, { name: 'By link', url: SITE_URL + '/url' }])}
      />
      <header className="pg-hero wrap">
        <p className="label"><Link className="url-crumb" to="/embed">Embed</Link> · By link · @kition/sdk/embed/server</p>
        <h1 className="d">Embed by link: one iframe</h1>
        <p className="pg-lede">
          <ClaimText id="D5" /> Your server signs a link for one person and one file; the embed server shows the kit’s
          editor and reads and saves the file through signed callbacks to your storage. It keeps no document. Single-user
          embedding by link is free and needs no key.
        </p>
        <CopyForAI title="Embed by link: one iframe" path="/url" topic="url" placement="dev-url-copy-for-ai" className="dva-hero-ai" />
        <div className="url-live">
          {live ?? <LiveLink height={480} />}
          {FLAGS.embedDemoLive ? <p className="dv-small" style={{ marginTop: 10 }}><ClaimText id="D47" /> <Link className="url-link" to="/embed#see-both">See it next to the in-page editor</Link></p> : null}
        </div>
        <Code file="your page · from docs/sdk/url.md" code={URL_IFRAME} copy />
        <Link className="dv-way-switch" to="/embed#in-your-page">
          <span className="dv-eyebrow"><i aria-hidden="true" />Way 1 · @kition/sdk/embed</span>
          <span><b>Prefer to mount it in your page?</b> <ClaimText id="D46" /></span>
          <ArrowRightIcon size={18} aria-hidden="true" />
        </Link>
      </header>

      <section className="pg-sec wrap" aria-labelledby="url-how">
        <div className="pg-sec-head"><h2 className="d" id="url-how">How it works</h2><span className="label">01</span></div>
        <Flow
          label="How embedding by link works"
          steps={[
            { label: 'Your server', title: 'Mint the link', text: 'Sign an open token for the person and the file with your Ed25519 key, with edit, comment or view from your own permissions.' },
            { label: 'Embed server', title: 'Show the editor', text: 'It checks the token, serves the kit’s editor page, and lets only your origins frame it.', hot: true },
            { label: 'Your callbacks', title: 'HEAD, GET, PUT /files/{file}', text: 'Every request is HMAC-signed. A save carries the version it read (If-Match), so a stale tab never writes over a newer file. GET and PUT /files/{file}/data keep the comments.' },
          ]}
        />
      </section>

      <section className="pg-sec wrap" aria-labelledby="url-run">
        <div className="pg-sec-head"><h2 className="d" id="url-run">Run it</h2><span className="label">02</span></div>
        <div style={{ display: 'grid', gap: 14 }}>
          <Code file="embed-server.mjs · from packages/embed-server/README.md" code={URL_SERVER} />
          <Code file="your server · from docs/sdk/url.md" code={URL_TOKEN} />
        </div>
        <p className="dv-small" style={{ marginTop: 14 }}>
          Your server answers <code>HEAD</code>, <code>GET</code> and <code>PUT /files/&#123;file&#125;</code> under <code>callbackUrl</code> and checks
          each request with <code>verifyCallback</code> from <code>@kition/sdk/embed/server/callbacks</code>.{' '}
          {docPath('url') ? <Link className="url-link" to={docPath('url')!}>The embed-by-link guide</Link> : null}
        </p>
      </section>

      <section className="pg-sec wrap url-note" aria-labelledby="url-note">
        <div className="pg-sec-head"><h2 className="d" id="url-note">What to know</h2><span className="label">03</span></div>
        <Limits
          items={[
            <>Single-user: one editor per link. Real-time co-editing is part of <Link className="url-link" to="/collaboration">Kition One</Link>.</>,
            <>You run the embed server; there is no hosted one. It is <code>@kition/sdk/embed/server</code> in the Kition SDK, open source (Apache-2.0), with a runnable example (<code>examples/url-embed</code>) and a <code>kition-embed-server</code> command. {npmNote() ?? <>Install it with <code>npm i @kition/sdk</code>.</>}</>,
            <>Comments in <code>.docx</code>, <code>.xlsx</code>, <code>.pptx</code> and <code>.pdf</code> files are saved in the file. For <code>.md</code>, <code>.html</code>, <code>.dxf</code> and <code>.svg</code>, and for people who may only comment, answer <code>GET</code> and <code>PUT /files/&#123;file&#125;/data</code>: without those two callbacks the comments last only the session. {docPath('document-data') ? <Link className="url-link" to={docPath('document-data')!}>Document data</Link> : null}</>,
            <>For a person who only previews the file, sign the link with no <code>edit</code> and no <code>comment</code> and add <code>&amp;toolbar=none</code>: the document shows without the kit’s ribbon tabs.</>,
            <>It opens files your storage already has: no new files, no exports to new files, and no templates.</>,
            <>It serves the kit packages you give it. <ClaimText id="D35" /></>,
          ]}
        />
        <CtaPair className="url-cta" placement="url-note" primary={{ label: 'Embed in your page', to: '/embed#in-your-page' }} secondary={{ label: 'Open playground', to: '/playground' }} />
      </section>
    </div>
  )
}
