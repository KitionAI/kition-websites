import '@kition-websites/ui/styles/landing.css'
import { Link } from '@kition-websites/ui/routed/router'
import { SITE_URL } from '@kition-websites/ui/site'
import { ogImage } from '@kition-websites/seo/og'
import { Seo, breadcrumbJsonLd } from '@kition-websites/ui/routed/seo'
import { HEADLESS, HEADLESS_EXAMPLE, HEADLESS_OUTPUT, REVIEW_SCRIPT, SAME_SCRIPT } from '@kition-websites/content/kits/dev-snippets'
import { RELEASED_AS } from '@kition-websites/content/kits/next-release.mjs'
import { ClaimText } from '@kition-websites/ui/components/sites/ClaimText'
import { ApiList, ClaimChecks, Code, DevClose, Flow, Limits, More } from '../dev/DevSite'
import { CopyForAI } from '../dev/CopyForAI'
import { HEADLESS_WAYS, SERVE_SESSION } from '@kition-websites/content/kits/cli'

/** Mockup's id in the released kit index, while it has another there (next-release.mjs). */
const indexed = (RELEASED_AS as Record<string, string>).mockup

export default function Headless() {
  const node = SAME_SCRIPT.find((p) => p.label === 'In Node')!
  return (
    <div className="kl">
      <Seo displayFont ogImage={ogImage('dev-home')}
        title="Headless Kition SDK — edit docx, xlsx, pptx, psd and more with no UI"
        description="Run Kition kits headless from any language with kition serve, or from Node: open, edit, check and export documents, spreadsheets, slides, PDF, PSD, SVG, DXF and more from a script. The same engines as the editors. Free, no key."
        jsonLd={breadcrumbJsonLd([{ name: 'Developers', url: SITE_URL + '/' }, { name: 'Headless', url: SITE_URL + '/headless' }])}
      />
      <header className="pg-hero wrap dv-way-hero">
        <p className="label">Headless · kition serve · @kition/sdk/script</p>
        <h1 className="d">Edit pro files with no UI</h1>
        <p className="pg-lede">
          The same engines as the editors, in a script or on a server: open a file, edit it through typed objects, check
          it, save it. <ClaimText id="D6" />
        </p>
        <CopyForAI title="Headless: edit files with no UI" path="/headless" topic="headless" placement="dev-headless-copy-for-ai" className="dva-hero-ai" />
        <div className="dv-pair">
          <Code file="script.ts · from docs/sdk/script.md" code={HEADLESS} />
          <Code file="output · examples/sdk-scripts/run-headless.mjs" code={HEADLESS_OUTPUT} />
        </div>
      </header>

      <section className="pg-sec wrap" aria-labelledby="headless-ways">
        <div className="pg-sec-head"><h2 className="d" id="headless-ways">From any language</h2><span className="label">01</span></div>
        <div className="dv-split mid">
          <div className="dv-copy">
            <p className="dv-body">
              Every kit has a native executable, <code>kition-&lt;kit&gt;</code>, for macOS, Linux and Windows; the
              published kits’ are on npm. <code>kition kit install</code> puts it in the kit store, and <code>kition serve</code> runs the
              installed kits for one workspace folder: your program writes one JSON request per line and reads one answer per line.
            </p>
            <ul className="dv-body">
              {HEADLESS_WAYS.map((w) => (
                <li key={w.call}><Link className="dv-more" to={w.to}><code>{w.call}</code></Link>: {w.does}</li>
              ))}
            </ul>
            <More to="/cli">The kition command line</More>
          </div>
          <Code file="terminal · docs/sdk/hosts.md" code={SERVE_SESSION} />
        </div>
      </section>

      <section className="pg-sec wrap" aria-labelledby="headless-how">
        <div className="pg-sec-head"><h2 className="d" id="headless-how">How it works</h2><span className="label">02</span></div>
        <Flow
          label="How headless kits work"
          steps={[
            { label: 'Your script', title: 'openHeadless(binary, file)', text: 'From @kition/sdk/script/node. It runs the kit through the Kits Service and hands you the document’s object model.' },
            { label: 'The kit', title: 'kition-<kit>, with no window', text: 'Each kit has a native executable that opens, edits, renders and saves its files. It speaks the Kit Process Protocol over a private socket, with a fresh token per launch, and reaches files only through its host.', hot: true },
            { label: 'Your files', title: 'One workspace folder', text: 'The kit writes a file only when asked to save. Or load the kit’s WebAssembly engine in Node itself, with openKitPackage.' },
          ]}
        />
      </section>

      <section className="pg-sec wrap" aria-labelledby="headless-api">
        <div className="pg-sec-head"><h2 className="d" id="headless-api">The calls that matter</h2><span className="label">03</span></div>
        <ApiList
          calls={[
            { call: 'openHeadless(binary, file, options)', does: 'Starts the Kits Service with the kit’s executable and opens the file; a file that does not exist yet is created for its extension.', guide: 'headless' },
            { call: 'openKitPackage(dir)', does: 'Loads a kit package’s WebAssembly engine in Node: open(name, bytes), create(name).', guide: 'script' },
            { call: 'file.model({ origin })', does: 'The document as typed objects, with the origin its changes carry.', guide: 'script' },
            { call: 'doc.describe()', does: 'The object model and every command the kit offers.', guide: 'script' },
            { call: 'doc.run(async (context) => …)', does: 'Load, edit and context.sync(): one batched change per sync; context.commands.run for any command of the kit.', guide: 'script' },
            { call: 'file.save() · saveAs()', does: 'Writes the file; nothing is written until you ask.', guide: 'headless' },
            { call: 'file.shutdown()', does: 'Stops the kit process.', guide: 'headless' },
            { call: "import '@kition/sdk/script/kits/<kit>'", does: 'Typings per kit, generated from its schema: one subpath for each published kit (@kition/sdk/script/kits/note, …/sheet, …).', guide: 'script' },
          ]}
        />
      </section>

      <section className="pg-sec wrap" aria-labelledby="headless-example">
        <div className="pg-sec-head"><h2 className="d" id="headless-example">A complete example</h2><span className="label">04</span></div>
        <div className="dv-example-head">
          <p className="dv-body">One script, <code>quarterlyReview</code>, adds a review section with a task to a note, puts “Q3” before its heading and checks the task off. The SDK runs it headless on the Note kit, saves, and reads the file back in a new kit process.</p>
          <span className="dv-small">kition-sdk · examples/sdk-scripts</span>
        </div>
        <div className="dv-cols">
          <Code file="review.mjs" code={REVIEW_SCRIPT} />
          <Code file="run-headless.mjs" code={HEADLESS_EXAMPLE} />
        </div>
        <div className="dv-split mid" style={{ marginTop: 14 }}>
          <div className="dv-copy">
            <b className="dv-h4">The same script in Node, with no executable</b>
            <p className="dv-body"><ClaimText id="D8" /> In a page it runs through <code>editor.document()</code>; here through the kit’s WebAssembly engine.</p>
          </div>
          <Code file={node.lang} code={node.code} />
        </div>
      </section>

      <section className="pg-sec wrap" aria-labelledby="headless-limits">
        <div className="pg-sec-head"><h2 className="d" id="headless-limits">Limits and requirements</h2><span className="label">05</span></div>
        <div className="dv-cols">
          <Limits
            items={[
              <><ClaimText id="D35" /> A published kit’s executable is <code>@kition/&lt;kit&gt;-&lt;platform&gt;</code>, and <code>kition kit install &lt;kit&gt;</code> (<code>npm install -g @kition/cli</code>) puts it in the kit store{indexed ? <> (Mockup with <code>kition kit install {indexed}</code>, its name in the kit index)</> : null}; you can also build it from the kit’s repository (<code>cargo build --release -p kition-&lt;kit&gt;</code>). With the command line on your <code>PATH</code>, pass <code>{'{'} executable: 'kition' {'}'}</code> to <code>openHeadless</code>; without it, the call looks for the SDK bundle’s <code>kition-kits</code> (<code>KITION_KITS</code>, or on the <code>PATH</code>).</>,
              <>Files are confined to the workspace: nothing outside it, nothing hidden, no link out of it.</>,
              <>A kit writes a file only when asked to save, and a save commits only while the file is the version the kit read (<code>file_conflict</code> otherwise); a read-only open refuses writes.</>,
              <>Failures carry a stable reason (<code>KitProtocolError.reason</code>, the object model’s <code>BatchError</code>).</>,
            ]}
          />
          <div className="dv-copy">
            <ClaimChecks ids={['D6', 'D8']} />
            <p className="dv-body">Give an agent the same kits over MCP: <Link className="dv-more" to="/agents">Kits for agents</Link>.</p>
            <More to="/playground">See the editors these engines power</More>
          </div>
        </div>
      </section>

      <DevClose title="Script the files your product handles" placement="dev-headless-close" command="npm i @kition/sdk" />
    </div>
  )
}
