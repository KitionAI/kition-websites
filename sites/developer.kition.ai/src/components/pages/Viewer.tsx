import '@kition-websites/ui/styles/landing.css'
import type { CSSProperties, ReactNode } from 'react'
import { Link } from '@kition-websites/ui/routed/router'
import { SITE_URL } from '@kition-websites/ui/site'
import { ogImage } from '@kition-websites/seo/og'
import { Seo, breadcrumbJsonLd } from '@kition-websites/ui/routed/seo'
import { EMBED_MODULE_KB, LIVE_KITS, LIVE_KIT_IDS } from '@kition-websites/content/kits/kits-origin'
import { VIEWER_BY_PERMISSION, VIEWER_DISPLAY, VIEWER_MIN } from '@kition-websites/content/kits/dev-snippets'
import { NOT_YET, TIER_LABEL, VIEWER_COMPARE, viewerRows } from '@kition-websites/content/kits/viewer'
import { kitColor } from '@kition-websites/content/kits/kits'
import { ClaimText } from '@kition-websites/ui/components/sites/ClaimText'
import { CopyCommand } from '@kition-websites/ui/components/sites/CopyCommand'
import { Code, DevClose, Limits, More, SecHead, npmNote } from '../dev/DevSite'
import { devDocHref } from '@kition-websites/content/kits/dev-docs'
import { CopyForAI } from '../dev/CopyForAI'
import { ViewerDemo } from '../islands/ViewerDemo'

const exts = (list: string[]) => list.map((e) => `.${e}`).join(' ')

/** Editor and Viewer, one row per difference (VIEWER_COMPARE). */
function CompareTable() {
  return (
    <figure className="comparison dv-ways-table">
      <table>
        <caption className="sr-only">Editor and Kition Viewer: the differences</caption>
        <thead>
          <tr>
            <td />
            <th scope="col">Editor</th>
            <th scope="col">Kition Viewer</th>
          </tr>
        </thead>
        <tbody>
          {VIEWER_COMPARE.map((r) => (
            <tr key={r.row}>
              <th scope="row">{r.row}</th>
              <td data-way="Editor">{r.editor}</td>
              <td data-way="Kition Viewer">{r.viewer}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  )
}

/** The files the viewer opens, from each kit's kit.json (viewer-formats.json), tier by tier. */
function FilesTable() {
  return (
    <figure className="comparison dv-ways-table vw-files">
      <table>
        <caption className="sr-only">The files Kition Viewer opens, by kit</caption>
        <thead>
          <tr>
            <th scope="col">Kit</th>
            <th scope="col">Opens and saves</th>
            <th scope="col">Opens read-only only</th>
            <th scope="col">In the viewer</th>
          </tr>
        </thead>
        <tbody>
          {viewerRows().map((r) => (
            <tr key={r.kit} data-kit={r.kit} data-tier={r.tier}>
              <th scope="row"><span className="vw-kit" style={{ '--c': kitColor(r.kit) } as CSSProperties}><i aria-hidden="true" />{r.name}</span></th>
              <td><code>{exts(r.edit) || '—'}</code></td>
              <td>{r.view.length ? <code>{exts(r.view)}</code> : '—'}</td>
              <td>{TIER_LABEL[r.tier]}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  )
}

/** The viewer demo (an island the page file places in `demo`); rendered in place on its own. */
export default function Viewer({ demo }: { demo?: ReactNode }) {
  const sizes = LIVE_KIT_IDS.map((id) => LIVE_KITS[id].sizeMb).sort((a, b) => a - b)
  return (
    <div className="kl">
      <Seo displayFont ogImage={ogImage('dev-home')}
        title="Kition Viewer — preview docx, xlsx, pptx, PDF and Markdown attachments read-only, and ask your AI about them"
        description="One call opens an attachment read-only in the kit its file name picks, with no toolbar: for OA, CRM and any business system that previews files. Your assistant reads the document through the agent port and cannot change it. Watermark, no download or print, and your permissions decide who edits. Free, no key."
        jsonLd={breadcrumbJsonLd([{ name: 'Developers', url: SITE_URL + '/' }, { name: 'Viewer', url: SITE_URL + '/viewer' }])}
      />
      <header className="pg-hero wrap dv-way-hero">
        <p className="label">Kition Viewer · read-only · @kition/sdk/embed</p>
        <h1 className="d">Preview any attachment, and ask your AI about it</h1>
        <p className="pg-lede">
          OA, CRM and other business systems mostly show attachments: a contract in .docx, a quote in .xlsx, a deck in
          .pptx, a receipt in .pdf. One call opens each in the kit its file name picks, and your assistant can answer
          questions about it. <ClaimText id="D53" />
        </p>
        <p className="dv-small vw-alt">
          Need people to edit? That is the <Link className="dv-more" to="/embed">editor</Link>; the two are the same kit
          package, and your permissions pick one per person.
        </p>
        <CopyForAI title="Kition Viewer: preview attachments read-only" path="/viewer" topic="viewer" placement="dev-viewer-copy-for-ai" className="dva-hero-ai" />
      </header>

      <section className="pg-sec wrap" aria-labelledby="viewer-live">
        <SecHead id="viewer-live" eyebrow="Live" title="Five files, one viewer" />
        <p className="dv-body" style={{ marginBottom: 16 }}>
          Each file opens read-only in the real kit, with no toolbar, from this site’s kits origin. Switch files, try to
          type, then ask the assistant beside it. The files stay in this tab.
        </p>
        {demo ?? <ViewerDemo />}
        <p className="dv-small" style={{ marginTop: 12 }}>
          The demo picks the kit from the file’s extension and mounts it with <code>KitionEmbed.mount</code>, view mode
          and no toolbar: what <code>KitionViewer.mount</code> does for you. PDF is not live on this site yet.
        </p>
      </section>

      <section className="pg-sec wrap" aria-labelledby="viewer-code">
        <SecHead id="viewer-code" eyebrow="Code" title="One call per attachment" more={<More to={devDocHref('viewer')}>The viewer guide</More>} />
        <div className="dv-pair">
          <div className="dv-copy">
            <p className="dv-body">
              <ClaimText id="D55" /> Your storage only reads: <code>read</code> and <code>stamp</code>.
            </p>
            <CopyCommand command="npm i @kition/sdk" placement="dev-viewer-install" note={npmNote()} />
            <Limits
              items={[
                <><code>kits</code> is your list: the packages you host and the extensions each opens. When two kits open the same extension, the first one wins.</>,
                <><code>kitForFile(name, kits)</code> answers the same question without mounting, so your list of attachments can offer a preview only where one works.</>,
                <>The viewer has <code>ready()</code>, <code>check()</code>, <code>agentPort()</code>, <code>setTheme</code>, <code>setLocale</code> and <code>destroy()</code>. It has no <code>save</code>, no draft and no commands.</>,
              ]}
            />
          </div>
          <Code file="viewer.ts · KitionViewer.mount" code={VIEWER_MIN} copy />
        </div>
      </section>

      <section className="pg-sec wrap" aria-labelledby="viewer-compare">
        <SecHead id="viewer-compare" eyebrow="Side by side" title="Editor or viewer" />
        <CompareTable />
        <p className="comparison-note">
          From kition-sdk’s <Link to={devDocHref('embed', 'two-modes')}>embed guide, “Two modes”</Link> (view mode, the
          toolbar setting, the agent port) and its <Link to={devDocHref('viewer')}>viewer guide</Link>.
        </p>
      </section>

      <section className="pg-sec wrap" aria-labelledby="viewer-permissions">
        <SecHead id="viewer-permissions" eyebrow="Who gets which" title="Your permissions decide" />
        <div className="dv-pair">
          <div className="dv-copy">
            <p className="dv-body"><ClaimText id="D59" /></p>
            <Limits
              items={[
                <>Your identity provider answers <code>permissions(fileId)</code> with <code>edit</code>, <code>comment</code> or <code>view</code>, each time the file opens; the stricter of it and the page’s own <code>permissions</code> applies.</>,
                <>How much interface shows is a setting of its own: <code>ui: {'{'} toolbar: 'none' {'}'}</code> for a viewer.</>,
                <>To go from viewing to editing, close it and mount the file again as an editor.</>,
              ]}
            />
          </div>
          <Code file="page.ts · identity.permissions" code={VIEWER_BY_PERMISSION} copy />
        </div>
      </section>

      <section className="pg-sec wrap" aria-labelledby="viewer-display">
        <SecHead id="viewer-display" eyebrow="Download, print, watermark" title="What a viewer may take out" />
        <div className="dv-pair">
          <div className="dv-copy">
            <p className="dv-body"><ClaimText id="D58" /></p>
            <Limits
              items={[
                <><code>download</code>: the kit’s Download.</>,
                <><code>export</code>: Export and Print.</>,
                <><code>share</code>: the kit’s Share.</>,
                <><code>copy</code>: copying, cutting and dragging content out. Allowed unless you set it to <code>false</code>.</>,
                <><code>watermark</code>: text drawn faint and repeated over the document, in previews and prints too.</>,
              ]}
            />
            <p className="dv-small">The kit builds in this page’s demo do not draw the watermark yet, so the demo has no switch for it.</p>
          </div>
          <Code file="viewer.ts · a contract, previewed" code={VIEWER_DISPLAY} copy />
        </div>
      </section>

      <section className="pg-sec wrap" aria-labelledby="viewer-ai">
        <SecHead id="viewer-ai" eyebrow="Your assistant" title="Ask about the file, never change it" more={<More to="/agents">Agents and the kit tools</More>} />
        <div className="dv-split mid">
          <div className="dv-copy">
            <p className="dv-body"><ClaimText id="D54" /></p>
            <p className="dv-body">
              The SDK ships neither the chat nor the model. Your page shows the chat; <code>relayAgentPort</code> carries the
              port’s messages to your server, where your model calls the read tools. The demo’s assistant is a mock that
              runs those same calls in the browser.
            </p>
          </div>
          <ul className="dv-tools" aria-label="What the assistant may call in a viewer">
            <li><code>_inspect</code><span>what the document holds: text, pages, sheets, slides, layers</span></li>
            <li><code>_query</code><span>objects of the document through its object model</span></li>
            <li><code>_check</code><span>what the kit finds wrong with the file</span></li>
            <li><code>_commands</code> · <code>_run</code><span>find and run the commands that only read, such as <code>cell.get</code> in Sheet or <code>text.extract</code> in PDF; a write is refused with <code>read-only</code></span></li>
          </ul>
        </div>
      </section>

      <section className="pg-sec wrap" aria-labelledby="viewer-files">
        <SecHead id="viewer-files" eyebrow="Files" title="What it opens" />
        <p className="dv-body" style={{ marginBottom: 16 }}><ClaimText id="D56" /></p>
        <FilesTable />
        <p className="comparison-note">
          From each kit’s <code>kit.json</code> (<code>formats</code>). Not opened yet: {NOT_YET.join(', ')}.
          For those, offer a download.
        </p>
      </section>

      <section className="pg-sec wrap" aria-labelledby="viewer-loads">
        <SecHead id="viewer-loads" eyebrow="Size" title="How much loads" />
        <div className="dv-cols">
          <Limits
            items={[
              <>In your page, <code>@kition/sdk/embed</code> is about {EMBED_MODULE_KB} KB.</>,
              <>The viewer is the kit’s editor opened read-only, so it loads the same kit package from your CDN: in this site’s demos a download of about {sizes[0]} to {sizes[sizes.length - 1]} MB the first time a kind of file opens, most of it the WebAssembly engine and fonts.</>,
            ]}
          />
          <Limits
            items={[
              <>After that the package comes from the browser’s cache: the hashed files under <code>assets/</code> are cached for a year.</>,
              <>A kit loaded once for viewing is already cached for editing, and the other way round.</>,
            ]}
          />
        </div>
      </section>

      <DevClose title="Preview attachments in your product" placement="dev-viewer-close" text="Install the package, put the kit packages on your CDN, and open each attachment read-only with one call." />
    </div>
  )
}
