import '@kition-websites/ui/styles/landing.css'
import type { ReactNode } from 'react'
import { Link } from '@kition-websites/ui/routed/router'
import { ArrowRightIcon } from '@kition/tessera/icons/react'
import { SITE_URL } from '@kition-websites/ui/site'
import { ogImage } from '@kition-websites/seo/og'
import { Seo, breadcrumbJsonLd } from '@kition-websites/ui/routed/seo'
import { DOCUMENT_DATA, DRAFT_REVIEW, EMBED_EXAMPLE, NOTE_KIT_HOST, STORAGE, TEMPLATES, mountSnippet } from '@kition-websites/content/kits/dev-snippets'
import { LIVE_KITS } from '@kition-websites/content/kits/kits-origin'
import { EMBED_COMPARE, EMBED_WAYS, type EmbedWay } from '@kition-websites/content/pages/dev/embed-ways'
import { ClaimText } from '@kition-websites/ui/components/sites/ClaimText'
import { CopyCommand } from '@kition-websites/ui/components/sites/CopyCommand'
import { LiveKit } from '../islands/LiveKit'
import { LiveBoth } from '../islands/LiveBoth'
import { ApiList, Code, DevClose, Flow, Limits, More, SecHead, npmNote } from '../dev/DevSite'
import { CopyForAI } from '../dev/CopyForAI'

export const HOSTING_REFERENCE = 'https://github.com/KitionAI/kition-sdk/blob/main/docs/platform/reference/embed.md#3-hosting-kit-packages'

/** What loads from where, for one way: three places, left to right, then the line that no Kition server is among them. */
function WayLoads({ way }: { way: EmbedWay }) {
  return (
    <div className="dv-loads">
      <ol className="dv-loads-row" aria-label={`${way.name}: what loads from where`}>
        {way.loads.map((l) => (
          <li key={l.where} className={l.hot ? 'hot' : undefined}>
            <span className="dv-loads-where">{l.where}</span>
            <b className="dv-loads-what">{l.pkg ? <code>{l.what}</code> : l.what}</b>
            <span className="dv-loads-detail">{l.detail}</span>
          </li>
        ))}
      </ol>
      <ClaimText id={way.loadsClaim} as="p" className="dv-loads-note" />
    </div>
  )
}

/** One way to embed, as a card of the chooser: what it is, the install line, the smallest snippet, when to pick it. */
function WayCard({ way, n }: { way: EmbedWay; n: number }) {
  const go = way.go.to.startsWith('#') ? (
    <a className="btn btn-primary btn-sm" href={way.go.to} data-analytics-placement={`dev-embed-way-${way.id}`}>
      {way.go.label} <span className="arr" aria-hidden="true">↓</span>
    </a>
  ) : (
    <Link className="btn btn-primary btn-sm" to={way.go.to} data-analytics-placement={`dev-embed-way-${way.id}`}>
      {way.go.label} <span className="arr" aria-hidden="true">→</span>
    </Link>
  )
  return (
    <article className="dv-way" id={`way-${way.id}`} data-way={way.id} aria-labelledby={`dv-way-${way.id}`}>
      <div className="dv-way-head">
        <p className="dv-eyebrow"><i aria-hidden="true" />Way {n}</p>
        <h2 className="dv-way-name" id={`dv-way-${way.id}`}>{way.name} <code>{way.pkg}</code></h2>
        <p className="dv-body">{way.what}</p>
      </div>
      <WayLoads way={way} />
      <CopyCommand command={way.install} placement={`dev-embed-way-${way.id}`} note={npmNote()} />
      <Code file={way.snippet.file} code={way.snippet.code} copy />
      <div className="dv-way-when">
        <b className="dv-way-when-h">Choose this when</b>
        <Limits items={way.when} />
      </div>
      <div className="dv-way-foot">
        {go}
        <More to={way.guide.to}>{way.guide.label}</More>
      </div>
    </article>
  )
}

/** The two ways side by side: one row per difference kition-sdk's docs settle (EMBED_COMPARE). */
function CompareTable() {
  const [page, link] = EMBED_WAYS
  return (
    <figure className="comparison dv-ways-table">
      <table>
        <caption className="sr-only">In your page or by link: the differences</caption>
        <thead>
          <tr>
            <td />
            <th scope="col">{page.name} <code>{page.pkg}</code></th>
            <th scope="col">{link.name} <code>{link.pkg}</code></th>
          </tr>
        </thead>
        <tbody>
          {EMBED_COMPARE.map((r) => (
            <tr key={r.row}>
              <th scope="row">{r.row}</th>
              <td data-way={page.name}>{r.page}</td>
              <td data-way={link.name}>{r.link}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  )
}

/** The live editors (islands the page file places in `both` and `doc`); rendered in place on their own. */
export default function Embed({ both, doc }: { both?: ReactNode; doc?: ReactNode }) {
  return (
    <div className="kl">
      <Seo displayFont ogImage={ogImage('dev-home')}
        title="Embed a Kition editor in your app — in your page with @kition/sdk/embed, or by link with @kition/sdk/embed/server"
        description="Two ways to put a real editor in your web app over your own storage and users: mount it in your page with KitionEmbed.mount, the editor and its WebAssembly engine loading from your own CDN, with your agent in the open document; or frame one signed iframe link from the embed server you run. Free, no key."
        jsonLd={breadcrumbJsonLd([{ name: 'Developers', url: SITE_URL + '/' }, { name: 'Embed', url: SITE_URL + '/embed' }])}
      />
      <header className="pg-hero wrap dv-way-hero dv-ways-hero">
        <p className="label">Embed · two ways</p>
        <h1 className="d">Two ways to embed a kit’s editor</h1>
        <p className="pg-lede"><ClaimText id="D45" /></p>
        <p className="dv-small vw-embed-line">Only need to preview? <Link className="dv-more" to="/viewer" data-analytics-placement="dev-embed-viewer">See the viewer</Link>: files read-only, no toolbar, and an assistant that can only read.</p>
        {/* On a phone the cards stack: both ways stay in the first screen as a jump row. */}
        <nav className="dv-ways-jump" aria-label="The two ways to embed">
          {EMBED_WAYS.map((w, i) => (
            <a key={w.id} href={`#way-${w.id}`}><span aria-hidden="true">{i + 1}</span><b>{w.name}</b><code>{w.pkg}</code></a>
          ))}
        </nav>
        <CopyForAI title="Embed: two ways, in your page or by link" path="/embed" topic="embed-ways" placement="dev-embed-copy-for-ai" className="dva-hero-ai" />
        <div className="dv-ways">
          {EMBED_WAYS.map((w, i) => <WayCard key={w.id} way={w} n={i + 1} />)}
        </div>
      </header>

      {both ?? <LiveBoth />}

      <section className="pg-sec wrap" aria-labelledby="embed-compare">
        <SecHead id="embed-compare" eyebrow="Side by side" title="In your page or by link" />
        <CompareTable />
        <p className="comparison-note">
          <ClaimText id="D46" /> From kition-sdk’s <Link to="/docs/embed">embed guide</Link> and <Link to="/docs/url">embed-by-link guide</Link>.
        </p>
      </section>

      <div className="dv-way1" id="in-your-page">
        <section className="pg-sec wrap dv-way1-head" aria-labelledby="embed-page">
          <SecHead id="embed-page" eyebrow="Way 1 · @kition/sdk/embed" title="Embed in your page" />
          <p className="pg-lede">
            One call mounts a kit’s editor on an element. The editor and its WebAssembly engine load from your CDN and run
            sandboxed on that origin; the file is read and saved through your storage, for your users. <ClaimText id="D3" />
          </p>
          <div className="dv-pair">
            <Code file="embed.ts · from docs/sdk/embed.md" code={mountSnippet('doc')} />
            {doc ?? <LiveKit kit="doc" height={420} />}
          </div>
        </section>

        <section className="pg-sec wrap" aria-labelledby="embed-how">
          <div className="pg-sec-head"><h3 className="d" id="embed-how">How it works</h3><span className="label">1.1</span></div>
          <Flow
            label="How embedding in your page works"
            steps={[
              { label: 'Your page', title: 'KitionEmbed.mount', text: <>You pass <code>kit.url</code>, the kit package’s folder on your CDN, with the file’s id and name, your storage and your identity provider.</> },
              { label: 'Your CDN', title: 'The editor and its WebAssembly engine', text: `The browser downloads the kit package from kit.url (a download of about ${LIVE_KITS.note.sizeMb} MB for Note the first time, then from its cache) and runs it in a sandboxed frame of that origin; after the handshake everything travels over a private MessagePort.`, hot: true },
              { label: 'Your storage', title: 'read, stamp, write, create', text: 'Every save goes back through your StorageProvider. A write carries the version it read, so an edit made elsewhere is never written over.' },
            ]}
          />
          <div className="dv-host" id="host-the-kit">
            <div className="dv-copy">
              <b className="dv-h4">Host the kit package</b>
              <ol className="dv-host-steps">
                <li><b>Download it.</b> The first command below gets <a className="dv-more" href="https://www.npmjs.com/package/@kition/note">@kition/note</a> and the fonts it uses from npm and writes two folders, <code>note-ui/</code> and <code>resources/</code>.</li>
                <li><b>Upload both folders side by side</b> to your CDN, object storage or static host. Every kit you host shares <code>resources/</code>. Use a separate origin from your page.</li>
                <li><b>Point <code>kit.url</code> at <code>note-ui/</code>.</b> The browser fetches the editor and the <code>.wasm</code> from there when someone opens a file, and the fonts a document needs from <code>resources/</code> beside it.</li>
              </ol>
              <p className="dv-small">
                <b>Why another origin:</b> the editor runs in a sandboxed frame of that origin, so it cannot reach your page’s cookies,
                storage or session. Kition hosts no kit packages for your product: they are your files, on your CDN.
              </p>
              <b className="dv-h4">Headers on the kit origin</b>
              <Limits
                items={[
                  <><code>.wasm</code> as <code>application/wasm</code>.</>,
                  <>A content security policy whose <code>frame-ancestors</code> names your page, and no <code>X-Frame-Options: DENY</code> or <code>SAMEORIGIN</code>.</>,
                  <>CORS: the frame needs none. If your page reviews agent drafts, let it read <code>model/schema.json</code>.</>,
                  <>Cache: hashed files under <code>assets/</code> and <code>resources/</code> for a year (<code>immutable</code>); the rest for a short time, so a new version reaches people.</>,
                ]}
              />
              <p className="dv-small">The full list, with the exact policy: <a className="dv-more" href={HOSTING_REFERENCE}>embed reference, Hosting kit packages</a>.</p>
            </div>
            <Code file="terminal · Note’s kit package on your CDN" code={NOTE_KIT_HOST} copy />
          </div>
        </section>

        <section className="pg-sec wrap" aria-labelledby="embed-api">
          <div className="pg-sec-head"><h3 className="d" id="embed-api">The calls that matter</h3><span className="label">1.2</span></div>
          <ApiList
            calls={[
              { call: 'KitionEmbed.mount(element, options)', does: 'Mounts the editor: kit, file, storage, identity, and optional permissions, display (download, export, share, copy, watermark), locale, theme, ui, templates, shortcuts and services.', guide: 'embed' },
              { call: 'storage: { read, stamp, write, create }', does: 'Your StorageProvider. Refuse a stale write with EmbedConflictError and answer stamp with the current version.', guide: 'embed' },
              { call: 'storage.documentData: { read, commit }', does: 'Keeps what the file itself cannot hold, beside it: the comment threads, as public JSON, and the state the kit keeps with the file.', guide: 'document-data' },
              { call: 'identity', does: 'Your IdentityProvider: user, users and permissions (edit, comment or view per person and file).', guide: 'embed' },
              { call: 'editor.ready() · editor.save()', does: 'Wait for the document to open; save through your storage on your own button.', guide: 'embed' },
              { call: "editor.on('changed' | 'saved' | 'error', …)", does: 'Follow the document: unsaved changes, saves, and failures with a stable reason.', guide: 'embed' },
              { call: "editor.on('comments' | 'commentChanged', …)", does: 'The document’s comment threads, and each new thread, reply, edit and resolve, for your inbox and notices.', guide: 'comments' },
              { call: 'editor.check()', does: 'What the kit finds wrong with the document: { code, severity, target, message, fix? }, errors first.', guide: 'embed' },
              { call: 'editor.document(kit, { origin })', does: 'The object model of the open document, for scripts in the page.', guide: 'script' },
              { call: 'editor.draft.compare() · merge() · discard()', does: 'Review an agent’s draft in the page; merge and discard run only on the person’s click.', guide: 'embed', anchor: 'drafts' },
            ]}
          />
        </section>

        <section className="pg-sec wrap" aria-labelledby="embed-comments">
          <div className="pg-sec-head"><h3 className="d" id="embed-comments">Comments and document data</h3><span className="label">1.3</span></div>
          <div className="dv-pair">
            <div className="dv-copy">
              <p className="dv-body">
                Every kit but Design and Music has a comments panel, and the threads move with the text, cell or shape they are on. Formats that
                hold comments, such as <code>.docx</code>, <code>.xlsx</code>, <code>.pptx</code> and <code>.pdf</code>, keep them in the file.
              </p>
              <Limits
                items={[
                  <>A <code>.md</code>, <code>.html</code>, <code>.dxf</code> or <code>.svg</code> file has no place for comments: <code>storage.documentData</code> keeps their only copy. Without it they last until the editor closes.</>,
                  <>People who may only comment do not write the file, so their threads need it for every format.</>,
                  <>The comments part is public JSON (<code>kition-comments/1</code>): read it on your server for an inbox, unread counts or search.</>,
                  <>The other part, the state the kit keeps with the file, is opaque: store it whole.</>,
                ]}
              />
              <p className="dv-body"><More to="/docs/comments">People, mentions and notices</More></p>
              <p className="dv-body"><More to="/docs/document-data">Document data</More></p>
            </div>
            <Code file="document-data.ts · docs/sdk/document-data.md (condensed)" code={DOCUMENT_DATA} copy />
          </div>
        </section>

        <section className="pg-sec wrap" aria-labelledby="embed-templates">
          <div className="pg-sec-head"><h3 className="d" id="embed-templates">Your templates in the editor</h3><span className="label">1.4</span></div>
          <div className="dv-pair">
            <div className="dv-copy">
              <p className="dv-body">
                Pass your product’s templates and the editor’s <b>File ▸ New…</b> lists them. A document made from one opens
                as new and unsaved; its first save calls <code>storage.create</code>, so the template itself never changes.
              </p>
              <Limits
                items={[
                  <><code>template</code> opens the editor on a new document made from one template, with no file yet.</>,
                  <><code>save</code> is optional. With it, a person can keep a document as a template.</>,
                  <>Every published kit starts documents from templates. Doc, Sheet and Slide also take Office’s own template files.</>,
                ]}
              />
            </div>
            <Code file="templates.ts · @kition/sdk/embed" code={TEMPLATES} copy />
          </div>
        </section>

        <section className="pg-sec wrap" aria-labelledby="embed-example">
          <div className="pg-sec-head"><h3 className="d" id="embed-example">A complete example</h3><span className="label">1.5</span></div>
          <div className="dv-example-head">
            <p className="dv-body">The SDK’s example page mounts the Note editor over files kept in the browser, with its own toolbar button, a script run through the object model and an agent’s draft review.</p>
            <span className="dv-small">kition-sdk · examples/embed-app/src/main.ts</span>
          </div>
          <Code file="main.ts" code={EMBED_EXAMPLE} />
          <div className="dv-cols" style={{ marginTop: 14 }}>
            <div className="dv-copy">
              <b className="dv-h4">Its storage</b>
              <Code file="storage.ts · examples/embed-app/src/storage.ts (condensed)" code={STORAGE} />
            </div>
            <div className="dv-copy">
              <b className="dv-h4">An agent’s draft, reviewed in the page</b>
              <Code file="docs/sdk/embed.md" code={DRAFT_REVIEW} />
            </div>
          </div>
        </section>

        <section className="pg-sec wrap" aria-labelledby="embed-limits">
          <div className="pg-sec-head"><h3 className="d" id="embed-limits">Limits and requirements</h3><span className="label">1.6</span></div>
          <div className="dv-cols">
            <Limits
              items={[
                <>Host each kit package on <b>an origin of its own</b> (your CDN), never your page’s: the frame’s <code>allow-same-origin</code> is safe only because the origins differ.</>,
                <>Serve <code>.wasm</code> as <code>application/wasm</code>, with a content security policy that allows the kit’s scripts, workers and WebAssembly, and <code>frame-ancestors</code> naming your page.</>,
                <>Your page’s policy lets the kit origin into frames (<code>frame-src</code>).</>,
                <>Mount in the browser: with server-side rendering, render the element on the server and mount on the client.</>,
              ]}
            />
            <div className="dv-copy">
              <Limits
                items={[
                  <>The editor is single-user. Real-time co-editing is part of <Link className="dv-more" to="/collaboration">Kition One</Link>.</>,
                ]}
              />
              <More to="/playground">Try the editors in the playground</More>
            </div>
          </div>
          <Link className="dv-way-switch" to="/url">
            <span className="dv-eyebrow"><i aria-hidden="true" />Way 2 · @kition/sdk/embed/server</span>
            <span><b>Can’t run a module in your page?</b> Embed by link: frame one signed iframe from the embed server you run.</span>
            <ArrowRightIcon size={18} aria-hidden="true" />
          </Link>
        </section>
      </div>

      <DevClose title="Put a real editor in your product" placement="dev-embed-close" text="Install the package, put the kit package on your CDN, mount it on an element. Or run the embed server and frame a signed link." />
    </div>
  )
}
