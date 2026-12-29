import '@kition-websites/ui/styles/landing.css'
import type { CSSProperties, ReactNode } from 'react'
import { Link } from '@kition-websites/ui/routed/router'
import { ArrowRightIcon } from '@kition/tessera/icons/react'
import { SITE_URL, siteHref } from '@kition-websites/ui/site'
import { ogImage } from '@kition-websites/seo/og'
import { Seo, breadcrumbJsonLd, faqPageJsonLd, websiteJsonLd } from '@kition-websites/ui/routed/seo'
import { KITS, kitName } from '@kition-websites/content/kits/kits'
import { mainSiteKitHref } from '@kition-websites/ui/lib/main-site'
import { LIVE_KITS, LIVE_KIT_IDS } from '@kition-websites/content/kits/kits-origin'
import { COMMAND_API, REVIEW_SCRIPT, SAME_SCRIPT, SCRIPT_API } from '@kition-websites/content/kits/dev-snippets'
import { VIEWER_FORMATS } from '@kition-websites/content/kits/viewer'
import { agentSteps } from '@kition-websites/content/pages/dev/dev-home'
import { NOTE_PACKAGE, isPublishedKit } from '@kition-websites/content/kits/published-kits'
import { ClaimText } from '@kition-websites/ui/components/sites/ClaimText'
import { Faq, type FaqItem } from '@kition-websites/ui/components/sites/Faq'
import { CollabArt } from '../dev/CollabArt'
import { DevHero } from '../dev/Hero'
import { StatBand, type StatTile } from '../dev/StatBand'
import { Steps } from '../dev/Steps'
import { ClaimChecks, Code, DevPriceCards, More, SecHead } from '../dev/DevSite'
import { claim } from '@kition-websites/content/claims/claims'
import { NewsletterForm } from '@kition-websites/ui/islands/NewsletterForm'
import { Paths } from '../islands/Paths'

const WORKS_WITH = {
  web: ['React', 'Vue', 'Svelte', 'Plain JS', 'Node', 'Next.js'],
  agents: ['Claude', 'Cursor', 'Any MCP client'],
}

const KHP_TOOLS = [
  ['_inspect', 'the document as JSON, with a rendered preview on request'],
  ['_commands', 'search the commands the kit offers agents'],
  ['_run', 'run command steps in order, then save'],
  ['_check', 'what the kit finds wrong with the file'],
  ['_query', 'read objects of the document by id'],
  ['_draft_ready', 'hand the draft to a person for review'],
] as const

/** The proof band: every tile a registered claim with its evidence. */
const PROOF: StatTile[] = [
  { claim: 'D36', big: '16', label: 'Kits', more: <a className="dv-more" href="#dev-editors">See the kits</a> },
  { claim: 'D9', big: 'MCP', label: 'Agent tools', more: <a className="dv-more" href="/docs/kits">Browse commands</a> },
  { claim: 'D39', big: 'Free', label: 'Licence key' },
  { claim: 'D40', big: 'Apache-2.0', label: 'Open source', more: <a className="dv-more" href="https://github.com/KitionAI/kition-sdk">github.com/KitionAI/kition-sdk</a> },
]

function homeFaq(): FaqItem[] {
  const sizes = LIVE_KIT_IDS.map((id) => LIVE_KITS[id].sizeMb).sort((a, b) => a - b)
  return [
    {
      q: 'Can I embed the editor without a module in my page?',
      a: `Yes. ${claim('D45').text} By link, your server signs a link for one person and one file, your page frames it, and the embed server you run reads and saves the file through signed callbacks to your storage. ${claim('D46').text}`,
    },
    {
      q: 'What is the licence?',
      a: `${claim('D16').text} ${claim('D40').text} ${claim('D35').text} ${claim('D12').text}`,
    },
    {
      q: 'Which packages are on npm?',
      a: 'One package, @kition/sdk: each library is a subpath of it (@kition/sdk/embed, @kition/sdk/embed/server, @kition/sdk/script, @kition/sdk/sync, @kition/sdk/kdm). Every kit is on npm too: its editor as @kition/<kit>, a static folder you host, and its headless executable as @kition/<kit>-<platform>; the kit index is @kition/kits. The command line @kition/cli is on npm too (npm install -g @kition/cli gives the kition command, which runs the agents’ MCP server and downloads kits on first use); without npm, each SDK release on GitHub has kition for macOS, Linux and Windows, with an install script and SHA-256 sums.',
    },
    {
      q: 'Where are the kits hosted?',
      a: `On your CDN. ${claim('D49').text} Kition does not host kit packages for your product. For Note, run npx @kition/cli kit export ${NOTE_PACKAGE.spec} --out kition and upload the two folders it writes, the editor and its fonts, side by side to your CDN. This site’s demos load theirs from kits.kition.ai, which only this site may frame.`,
    },
    {
      q: 'How do AI agents use it?',
      a: `${claim('D9').text} Your agent connects to kition mcp (npm install -g @kition/cli, then kition agent add claude), a stdio server on a workspace folder, and inspects, edits and checks files there with the same engine as the editor. With drafts on, its edits go to a draft that a person compares and merges.`,
    },
    {
      q: 'How big is it?',
      a: `${claim('D52').text} The browser downloads a kit package from your CDN only when a person opens a file of that kind; in this site’s live demos the browser downloads about ${sizes[0]} to ${sizes[sizes.length - 1]} MB for a kit and its sample the first time. The replay at the top of this page loads none of that.`,
    },
    {
      q: 'Which browsers does it support?',
      a: 'Current desktop browsers. The editors run WebAssembly in a worker inside an iframe, so the page and the kit origin must allow scripts, workers and WebAssembly; the embed reference lists the exact headers.',
    },
    {
      q: 'Does it work offline?',
      a: 'Single-user editing needs no Kition service at all: the editor reads and saves through your storage. The SDK’s editors are single-user; co-editing is part of Kition One.',
    },
    {
      q: 'How is the editor sandboxed?',
      a: 'Each kit runs in a sandboxed iframe from the kit origin. The handshake is pinned to that origin, and after it everything travels over a private MessagePort. Your sign-in and your storage stay in your page; the kit sees only its own document.',
    },
    {
      q: 'Does it work with server-side rendering?',
      a: 'Yes. KitionEmbed.mount is a browser DOM call: render the element on the server, then mount the editor into it on the client (in a useEffect, onMounted or the framework’s equivalent). Scripts and headless kits run in Node.',
    },
    {
      q: 'How are versions handled?',
      a: '@kition/sdk, @kition/cli and @kition/dsh-kits share one release version. Each kit has its own: host the version you tested, or pin it for the command line with kition kit install note@<version>. The protocols have versions of their own.',
    },
  ]
}

/**
 * A kit's state in the grid: the kits whose editor runs live on this site, and those that are not
 * published yet (D35). No kit carries a maturity label: Kition Desktop and the kits give none.
 */
type KitState = 'live' | 'ready' | 'soon'
const kitState = (id: string): KitState => (id in LIVE_KITS ? 'live' : isPublishedKit(id) ? 'ready' : 'soon')

function kitStatus(id: string) {
  const state = kitState(id)
  if (state === 'live') return <span className="dv-kit-live">Live here</span>
  return state === 'soon' ? <span className="dv-kit-soon">Soon</span> : null
}

/** The formats a kit opens and saves (its manifest's `edit` formats). */
const savedFormats = (id: string) => VIEWER_FORMATS.find((row) => row.kit === id)?.edit ?? []

/** The kits in the fixed kit order (KITS). */
function KitCounts() {
  return (
    <div className="dv-kits">
      {KITS.map((k) => (
        <a key={k.id} className="dv-kit" data-state={kitState(k.id)} href={mainSiteKitHref(k.id)} style={{ '--c': k.color } as CSSProperties}>
          <div className="dv-kit-head">
            <span className="dv-kit-name">{kitName(k.id)}</span>
            {kitStatus(k.id)}
          </div>
          <span className="dv-kit-blurb">{k.blurb}</span>
          <div className="dv-kit-fmt" aria-label="Opens and saves">{savedFormats(k.id).map((f) => <span key={f}>.{f}</span>)}</div>
        </a>
      ))}
    </div>
  )
}

/** The newsletter form's line on this page. */
export const NEWSLETTER_TEXT = 'One email when a new kit comes out, then the occasional big release. No spam.'

/**
 * The parts of the page that run in the browser, each placed by the page file (pages/index.astro)
 * in its slot; rendered on its own (tests, the head), the page renders them in place.
 */
export interface HomeIslands {
  stage?: ReactNode
  paths?: ReactNode
  newsletter?: ReactNode
}

export default function DevHome(islands: HomeIslands) {
  const faq = homeFaq()

  return (
    <div className="kl dv-home">
      <Seo displayFont ogImage={ogImage('dev-home')}
        title="Kition SDK — real editors in your app, the same files for your AI agents"
        description="Embed a kit’s editor in your page with npm i @kition/sdk or by a signed iframe link, script the same files in Node or headless, and let Claude, Cursor or any MCP client edit them with the same engine. Open source (Apache-2.0), free, no key. The kits are on GitHub and on npm."
        jsonLd={[websiteJsonLd(), breadcrumbJsonLd([{ name: 'Developers', url: SITE_URL + '/' }]), faqPageJsonLd(faq)]}
      />

      <DevHero stage={islands.stage} />

      {/* Proof band */}
      <section className="wrap dv-proof-sec" aria-labelledby="dev-proof">
        <h2 className="sr" id="dev-proof">Kition SDK in numbers</h2>
        <StatBand tiles={PROOF} label="Kition SDK in numbers" />
        <div className="dv-works" data-claim="D3">
          <span className="dv-eyebrow">Works with</span>
          {WORKS_WITH.web.map((n) => <span key={n} className="dv-mark">{n}</span>)}
          <span className="dv-works-sep" aria-hidden="true" />
          {WORKS_WITH.agents.map((n) => <span key={n} className="dv-mark">{n}</span>)}
        </div>
      </section>

      <section className="wrap vw-home" aria-label="Kition Viewer">
        <Link className="dv-way-switch" to="/viewer" data-analytics-placement="dev-home-viewer">
          <span className="dv-eyebrow"><i aria-hidden="true" />Kition Viewer · read-only</span>
          <span><b>Only need to preview attachments?</b> One call opens a .docx, .xlsx, .pptx, .pdf or .md file read-only, with no toolbar, in the kit its name picks; your AI can answer questions about it but cannot change it.</span>
          <ArrowRightIcon size={18} aria-hidden="true" />
        </Link>
      </section>

      {/* 01 The two programmable interfaces */}
      <section className="pg-sec wrap" aria-labelledby="dev-interfaces">
        <SecHead id="dev-interfaces" n="01" eyebrow="Two interfaces" title="Commands and objects" more={<More to="/docs">Read the overview</More>} />
        <p className="dv-body dv-path-lede">
          Every kit can be programmed in two ways. Both run on the engine behind the editor, so a person, an agent and
          your server change the same file in the same way.
        </p>
        <div className="dv-cards two">
          <div className="dv-card">
            <h3 className="dv-h3">Command API</h3>
            <p className="dv-body">
              Named commands, each with its parameters described in a schema. An agent calls them over MCP; a program in any
              language sends them as JSON lines.
            </p>
            <Code file="over MCP · kition mcp" code={COMMAND_API} />
            <div className="dv-card-foot">
              <More to="/docs/kits">Every command</More>
              <More to="/docs/hosts">From any language</More>
            </div>
          </div>
          <div className="dv-card">
            <h3 className="dv-h3">Script API</h3>
            <p className="dv-body">
              The document as typed objects, for TypeScript. The same script runs on an editor in your page, in Node, and on
              a server.
            </p>
            <Code file="@kition/sdk/script" code={SCRIPT_API} />
            <div className="dv-card-foot">
              <More to="/docs/script">Read the script guide</More>
            </div>
          </div>
        </div>
      </section>

      {/* 02 The ways in */}
      <section className="pg-sec wrap" aria-labelledby="dev-paths">
        <SecHead id="dev-paths" n="02" eyebrow="Ways in" title="Pick a way in" more={<More to="/docs">All docs</More>} />
        {islands.paths ?? <Paths />}
      </section>

      {/* 03 Built for agents */}
      <section className="pg-sec wrap" aria-labelledby="dev-agents">
        <SecHead id="dev-agents" n="03" eyebrow="Built for agents" title="Agents edit the same files" more={<More to="/agents">Kits for agents</More>} />
        <div className="dv-split">
          <div className="dv-copy">
            <p className="dv-body">
              Your agent reads the document itself, not a screenshot. Each call is checked before it runs, and the kit checks
              the result. Let it edit directly, or in a draft that only a person can merge.
            </p>
            <p className="dv-body">
              It works in every way in above: beside a person in an open editor, on a folder over MCP, or on your server.
            </p>
            <More to="/docs/agents-why">Why agents work well with kits</More>
          </div>
          <ul className="dv-tools" aria-label="KHP tools">
            {KHP_TOOLS.map(([t, d]) => <li key={t}><code>{t}</code><span>{d}</span></li>)}
          </ul>
        </div>
        <div style={{ marginTop: 28 }}>
          <Steps steps={agentSteps()} placement="dev-home-path-agent" />
        </div>
      </section>

      {/* 04 Real editors */}
      <section className="pg-sec wrap" aria-labelledby="dev-editors">
        <SecHead id="dev-editors" n="04" eyebrow="Kits" title="Real editors, not viewers" />
        <div className="dv-split mid" style={{ marginBottom: 24 }}>
          <p className="dv-body">
            Each kit is a professional editor and the engine behind it, for one kind of file. Put it in your product with
            one <code>KitionEmbed.mount</code> or one signed iframe link, on your storage and your users. <ClaimText id="D7" />
          </p>
          <div className="dv-copy">
            <ul className="dv-kit-legend" aria-label="Kit status">
              <li data-state="live"><i aria-hidden="true" />Live on this site</li>
            </ul>
            <p className="dv-small">Under each kit: the formats it opens and saves. Its page lists what else it reads and exports.</p>
          </div>
        </div>
        <KitCounts />
        <ClaimText id="D35" as="p" className="dv-small dv-kits-note" />
      </section>

      {/* 05 What comes with the editors */}
      <section className="pg-sec wrap" aria-labelledby="dev-with">
        <SecHead id="dev-with" n="05" eyebrow="In every editor" title="Comments, document data and templates" />
        <div className="dv-cards">
          <div className="dv-card">
            <h3 className="dv-h3">Comments</h3>
            <p className="dv-body">
              Threads sit on the text, cell or shape they are about and move with it. You supply the people, the mentions and
              the notices; your page hears every new comment.
            </p>
            <div className="dv-card-foot"><More to="/docs/comments">Comments</More></div>
          </div>
          <div className="dv-card">
            <h3 className="dv-h3">Document data</h3>
            <p className="dv-body">
              What the file itself cannot hold, such as the comments on a <code>.md</code> file, is kept beside it in your
              storage. The file holds only what its format says.
            </p>
            <div className="dv-card-foot"><More to="/docs/document-data">Document data</More></div>
          </div>
          <div className="dv-card">
            <h3 className="dv-h3">Templates</h3>
            <p className="dv-body">
              The editor’s <b>File ▸ New…</b> lists your product’s own templates. A document made from one is new and
              unsaved; the template never changes.
            </p>
            <div className="dv-card-foot"><More to="/embed#embed-templates">Templates</More></div>
          </div>
        </div>
      </section>

      {/* 06 Same engine */}
      <section className="pg-sec wrap" aria-labelledby="dev-engine">
        <SecHead id="dev-engine" n="06" eyebrow="Script" title="Same engine everywhere" more={<More to="/headless">Scripts and headless kits</More>} />
        <div className="dv-split mid">
          <div className="dv-copy">
            <p className="dv-body">
              One engine per kit, in the browser, in Node, on a server and behind MCP: the same open, edit, check and export.
              Write a script against the object model once. <ClaimText id="D8" />
            </p>
          </div>
          <Code file="review.mjs · the shared script" code={REVIEW_SCRIPT} />
        </div>
        <div className="dv-panes">
          {SAME_SCRIPT.map((p) => (
            <div key={p.label} className="dv-pane">
              <div className="dv-pane-h"><b>{p.label}</b></div>
              <Code file={p.lang} code={p.code} />
            </div>
          ))}
        </div>
      </section>

      {/* 07 Collaboration */}
      <section className="pg-sec wrap" aria-labelledby="dev-collab">
        <SecHead id="dev-collab" n="07" eyebrow="Collaboration" title="Edit the same file together" more={<More to="/collaboration">Co-editing and the SDK</More>} />
        <div className="dv-split rev mid">
          <CollabArt />
          <div className="dv-copy">
            <p className="dv-body">The SDK's editors are single-user. In Kition One, the people of a space edit the same file together, with presence and comments.</p>
            <ClaimChecks ids={['D12']} />
          </div>
        </div>
      </section>

      {/* 08 Built with */}
      <section className="pg-sec wrap" aria-labelledby="dev-built">
        <SecHead id="dev-built" n="08" eyebrow="Built with" title="Built with the Kition SDK" />
        <div className="dv-built">
          <div className="dv-copy">
            <h3 className="dv-h3">Kition One</h3>
            <p className="dv-body">
              <ClaimText id="D14" /> A team workspace on your own servers: every editor in it is a kit from this SDK, with
              accounts, spaces, permissions and backups on top.
            </p>
            <a className="dv-more" href={siteHref('one')}>See Kition One</a>
            <p className="dv-small">Building on the Kition SDK? <a className="dv-more" href={siteHref('ai', '/contact')}>Tell us</a> and we’ll list it here.</p>
          </div>
          <div className="dv-built-art" role="img" aria-label="Kition One is the Kition SDK plus real-time co-editing plus accounts, spaces and permissions.">
            <div className="dv-layer top"><b>Kition One</b><span>the team workspace</span></div>
            <div className="dv-layer">
              <b>Kition SDK</b>
              <div className="dv-layer-kits">{KITS.map((k) => <i key={k.id} style={{ '--c': k.color } as CSSProperties} />)}</div>
            </div>
            <div className="dv-layer"><b>Co-editing</b><span>real-time rooms, presence, sync</span></div>
          </div>
        </div>
      </section>

      {/* 09 Pricing */}
      <section className="pg-sec wrap" aria-labelledby="dev-pricing">
        <SecHead id="dev-pricing" n="09" eyebrow="Pricing" title="Kits are free" more={<More to="/pricing">Full pricing</More>} />
        <DevPriceCards />
      </section>

      {/* 10 FAQ */}
      <section className="pg-sec wrap dv-close-sec" aria-labelledby="dev-faq">
        <SecHead id="dev-faq" n="10" eyebrow="FAQ" title="Questions" />
        <Faq items={faq} />
      </section>

      <section className="pg-sec wrap nl-section" aria-label="Newsletter">
        {islands.newsletter ?? <NewsletterForm placement="dev-home" anchor text={NEWSLETTER_TEXT} />}
      </section>
    </div>
  )
}
