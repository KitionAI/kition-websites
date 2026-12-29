import '@kition-websites/ui/styles/landing.css'
import { Link } from '@kition-websites/ui/routed/router'
import { SITE_URL, siteHref } from '@kition-websites/ui/site'
import { ogImage } from '@kition-websites/seo/og'
import { Seo, breadcrumbJsonLd } from '@kition-websites/ui/routed/seo'
import { KITS } from '@kition-websites/content/kits/kits'
import { kitsAtLevel } from '@kition-websites/content/kits/viewer'
import { docPath } from '@kition-websites/content/kits/dev-docs'
import { CLAUDE_PLUGIN, DSH_PLUGIN } from '@kition-websites/content/kits/agent-setup'
import { KIT_SKILL_COUNT } from '@kition-websites/content/kits/agent-skills'
import { AGENT_EXAMPLE, CHECK_LOOP, DRAFTS_CLI, DRAFTS_NODE, TOOL_COUNT, TOOLS_PER_KIT, TOOLS_UNIFIED } from '@kition-websites/content/kits/dev-snippets'
import { ClaimText } from '@kition-websites/ui/components/sites/ClaimText'
import { ApiList, Code, DevClose, Flow, Limits, More } from '../dev/DevSite'
import { AgentPrompt, AgentSetup, AiAgentsStrip, TermBlock } from '../dev/AgentSetup'
import { CopyForAI } from '../dev/CopyForAI'

/** The kits at a KHP level, in words: their names, or how many when they are most of the kits. */
const kitsAt = (level: string) => {
  const names = kitsAtLevel(level)
  if (names.length === KITS.length) return `All ${KITS.length} kits`
  // Every tier includes the one before, so an empty Basic row means every kit is above it.
  if (!names.length) return level === 'basic' ? 'None: every kit is at a higher tier' : 'None yet'
  return names.length > KITS.length / 2 ? `The other ${names.length} kits` : names.join(', ')
}

const TIERS = [
  { name: 'Basic', level: 'basic', text: '_inspect, _commands, _run and _check; a schema for every agent-facing command; stable errors; atomic runs; the draft tools when the kit declares drafts.', kits: kitsAt('basic') },
  { name: 'Agent-ready', level: 'agent-ready', text: 'Basic, plus works without its editor, full schema coverage, no network, a real check with its catalogue, a real preview, create and export, determinism.', kits: kitsAt('agent-ready') },
  { name: 'Agent-ready complete', level: 'agent-ready-complete', text: 'Agent-ready, plus a kit guide for agents, edits that address only what they change by id, name or path, and running under a sandbox.', kits: kitsAt('agent-ready-complete') },
]

const agentGuideHref = docPath('agent', 'connect-your-agent') ?? '/docs/agent'

export default function Agents() {
  return (
    <div className="kl">
      <Seo displayFont ogImage={ogImage('dev-home')}
        title="Kition SDK for AI agents — MCP tools for Claude Code, Cursor, Codex and any MCP client"
        description="One stdio MCP server, kition mcp (npm install -g @kition/cli), lets Claude Code, Claude Desktop, Cursor, Codex or any MCP client inspect files, run real commands, check its own output and work in drafts a person merges. Free, no key."
        jsonLd={breadcrumbJsonLd([{ name: 'Developers', url: SITE_URL + '/' }, { name: 'Agents', url: SITE_URL + '/agents' }])}
      />
      <header className="pg-hero wrap dva-agents-hero">
        <div className="dva-agents-copy">
          <div className="dva-agents-top">
            <p className="label">Agents · kition mcp</p>
            <CopyForAI title="Kition SDK for AI agents" path="/agents" topic="agents" placement="dev-agents-copy-for-ai" />
          </div>
          <h1 className="d">Real tools for your agents</h1>
          <p className="pg-lede">
            <ClaimText id="D9" /> Register one stdio server with your client and your agent inspects files, runs the
            kit’s own commands, checks its output and leaves drafts for a person to merge.
          </p>
          <ul className="dva-facts">
            <li><b>1</b><span>server for every kit</span></li>
            <li><b>{TOOL_COUNT}</b><span>tools per kit, or {TOOL_COUNT} in all with <code>--unified</code></span></li>
            <li><b>0</b><span>keys: free on any machine</span></li>
          </ul>
          <p className="dv-small"><ClaimText id="D35" /> <ClaimText id="D3" /></p>
          <AiAgentsStrip path="/agents" />
          <p className="dv-small">
            Just adding Kition to Claude Code, Codex, Cursor or DeepSeek Harness? The step-by-step guides are on{' '}
            <a className="dv-more" href={siteHref('ai', '/agents')}>kition.ai/agents</a>. This page is the reference for building on the tools.
          </p>
        </div>
        <AgentSetup />
      </header>

      <section className="pg-sec wrap" aria-labelledby="agents-handoff">
        <div className="pg-sec-head"><h2 className="d" id="agents-handoff">Or let your agent do it</h2><span className="label">01</span></div>
        <div className="dva-handoff">
          <div className="dv-copy">
            <b className="dv-h4">Paste this into your agent</b>
            <p className="dv-body">
              One prompt for Claude Code, Cursor or Codex: it says where the server comes from, how to register it on
              this project, the loop to follow, and where the machine-readable docs are.
            </p>
            <AgentPrompt />
          </div>
          <div className="dv-copy">
            <b className="dv-h4">Claude Code plugin and agent skill</b>
            <p className="dv-body">
              The plugin starts the same server on your project folder with one tool set for all kits, adds{' '}
              <Link className="dv-more" to="/skills">an editing skill for each of the {KIT_SKILL_COUNT} published kits</Link>, and gives you draft review commands: <code>/kition-kits:drafts-list</code>,{' '}
              <code>drafts-compare</code>, <code>drafts-merge</code>, <code>drafts-discard</code>. Only you start a
              merge or a discard.
            </p>
            <p className="dv-body">
              DeepSeek Harness has its own plugin on npm, <code>@kition/dsh-kits</code>: <code>{DSH_PLUGIN}</code>.
              It brings its own <code>kition</code>, opens the kits’ editors in DeepSeek Harness’s sidebar, shows the
              agent’s edits live and gives an editing skill per kit and draft review: <a className="dv-more" href={siteHref('ai', '/agents/deepseek-harness')}>DeepSeek Harness</a>.
            </p>
            <p className="dv-body">
              Want to watch the edits happen? <code>kition gateway --workspace &lt;folder&gt;</code> opens a workspace file in its
              kit’s editor page; a <code>kition mcp</code> for the same folder relays to it, so your agent’s edits appear live
              in the editor, and you review its drafts there.
            </p>
            <TermBlock snippet={{ where: 'terminal · kition-sdk checkout', lang: 'sh', code: CLAUDE_PLUGIN }} placement="dev-agents-plugin" contentId="agent-plugin" />
            <p className="dv-small">
              Any other coding agent: give it <a className="dv-more" href="/skill/SKILL.md">the agent skill, SKILL.md</a>.
              It tells the agent how to use the tools; the full setup is in the <Link className="dv-more" to={agentGuideHref}>agent guide</Link>.
              Every skill, readable and as a file: <Link className="dv-more" to="/skills">agent skills</Link>.
            </p>
          </div>
        </div>
      </section>

      <section className="pg-sec wrap" aria-labelledby="agents-how">
        <div className="pg-sec-head"><h2 className="d" id="agents-how">How it works</h2><span className="label">02</span></div>
        <Flow
          label="How kits work for agents"
          steps={[
            { label: 'Your agent', title: 'Any MCP client', text: 'Claude Code, Cursor, Codex or your own agent starts kition mcp as a stdio server on one workspace folder.' },
            { label: 'kition mcp', title: 'One workspace, every kit', text: 'It launches each kit’s headless executable and offers its tools, downloading a kit into ~/.kition/kits the first time the agent opens a file of it. No Kition app runs; paths outside the workspace are refused.', hot: true },
            { label: 'A person', title: 'Reviews the draft', text: 'With drafts on, the file stays as it is until a person compares the draft and merges it. The agent never merges.' },
          ]}
        />
      </section>

      <section className="pg-sec wrap" aria-labelledby="agents-tools">
        <div className="pg-sec-head"><h2 className="d" id="agents-tools">The tools</h2><span className="label">03</span></div>
        <ApiList
          calls={[
            { call: '<prefix>_inspect', does: 'The document as JSON; preview: true adds a rendered preview.', guide: 'agent' },
            { call: '<prefix>_commands', does: 'Search the commands the kit offers agents, by keywords. Use the ids it returns, never guessed ones.', guide: 'agent' },
            { call: '<prefix>_run', does: 'Run command steps in order, then save: { path, steps: [{ command, params }] }.', guide: 'agent' },
            { call: '<prefix>_query', does: 'Read objects of the document by id, or by following fields from the root.', guide: 'agent' },
            { call: '<prefix>_check', does: 'What the kit finds wrong with the file: { diagnostics: [{ code, severity, target, message, fix? }] }.', guide: 'agent' },
            { call: '<prefix>_create · <prefix>_export', does: 'A new file, empty or from a template in the workspace; or the file in another format.', guide: 'agent' },
            { call: '<prefix>_draft_ready · <prefix>_draft_reopen', does: 'Ask for review of the agent’s draft, or reopen it. Merge and discard are not tools.', guide: 'agent', anchor: 'drafts' },
          ]}
        />
        <p className="dv-small" style={{ marginTop: 14 }}>
          Failed calls answer <code>isError</code> with <code>structuredContent.error.code</code> (<code>not-found</code>, <code>read-only</code>, <code>unknown-command</code>, <code>invalid-params</code>, <code>conflict</code>, …).
          {' '}<code>kition mcp --schemas</code> prints every tool’s argument and result JSON Schema.
        </p>

        <div className="dva-choose">
          <div className="dva-choose-col">
            <p className="dva-hud">Default · per kit</p>
            <b className="dv-h4"><code>note_*</code>, <code>sheet_*</code>, …</b>
            <p className="dv-body">Each kit adds its own set of tools, named by its prefix, so the tool name says which kit it is for. Choose it with one or two kits installed.</p>
            <Code file="tools/list" code={TOOLS_PER_KIT} />
          </div>
          <div className="dva-choose-col">
            <p className="dva-hud">--unified · one set</p>
            <b className="dv-h4"><code>kit_*</code>, routed by extension</b>
            <p className="dv-body">One set of tools for every kit; each call goes to the kit for its file’s extension. Choose it with several kits, or when your client limits tools or tool-definition tokens. The Claude Code plugin uses it.</p>
            <Code file="tools/list" code={TOOLS_UNIFIED} />
          </div>
        </div>

        <div className="dva-handoff even" style={{ marginTop: 'clamp(28px, 3.6vw, 52px)' }}>
          <div className="dv-copy">
            <b className="dv-h4">The loop: inspect, run, check</b>
            <p className="dv-body">
              Tell your agent to call <code>_check</code> after every edit and fix what it reports, errors first, matching
              on <code>code</code> rather than the message. The kit checks its own file, so the agent sees what it broke
              before a person does.
            </p>
            <Code file="SKILL.md · the loop" code={CHECK_LOOP} />
          </div>
          <div className="dv-copy" id="drafts">
            <b className="dv-h4">Drafts: a person merges</b>
            <p className="dv-body">
              Start the server with <code>--drafts</code> (or pass <code>draft: true</code>) and the agent’s edits go to a
              draft in the file’s document data, <code>.kition/data/&lt;fileId&gt;/drafts/</code>; the file stays as it is. The agent hands it over with{' '}
              <code>_draft_ready</code>. You compare and merge, on the command line or from your server.
            </p>
            <Code file="the person’s side · terminal" code={DRAFTS_CLI} />
          </div>
        </div>
      </section>

      <section className="pg-sec wrap" aria-labelledby="agents-tiers">
        <div className="pg-sec-head"><h2 className="d" id="agents-tiers">KHP tiers</h2><span className="label">04</span></div>
        <p className="dv-body" style={{ marginBottom: 18 }}>
          Kit Harness Protocol (KHP) is the open standard behind the tools. A kit conforms at a tier, and <code>khp check</code> tests it; each tier includes the one before.
        </p>
        <figure className="comparison" data-claim="D9">
          <table>
            <caption>KHP tiers, and the kits at each today ({KITS.length} kits)</caption>
            <thead><tr><th scope="col">Tier</th><th scope="col">A kit at this tier has</th><th scope="col">Kits today</th></tr></thead>
            <tbody>
              {TIERS.map((t) => (
                <tr key={t.level}><th scope="row">{t.name}<br /><code className="dv-small">{t.level}</code></th><td>{t.text}</td><td>{t.kits}</td></tr>
              ))}
            </tbody>
          </table>
        </figure>
        <p className="dv-small" style={{ marginTop: 12 }}>Read the standard at <a className="dv-more" href="https://kitharness.org">kitharness.org</a>.</p>
      </section>

      <section className="pg-sec wrap" aria-labelledby="agents-example">
        <div className="pg-sec-head"><h2 className="d" id="agents-example">A complete example</h2><span className="label">05</span></div>
        <div className="dv-example-head">
          <p className="dv-body">An agent adds a section with a task to a note in a workspace folder over MCP, then asks the kit to check the file.</p>
          <span className="dv-small">kition-sdk · examples/agent-mcp/run.mjs</span>
        </div>
        <Code file="run.mjs" code={AGENT_EXAMPLE} />
        <div className="dv-split mid" style={{ marginTop: 14 }}>
          <div className="dv-copy">
            <b className="dv-h4">The person merges, from your server</b>
            <p className="dv-body">Your page’s server lists the drafts, compares one with previews, and merges it when the person approves. In an open editor, the same review happens in the page: <Link className="dv-more" to="/embed">Embed</Link>.</p>
            <p className="dv-body">For agents that work in Git worktrees we are building <Link className="dv-more" to="/kiv">kiv, Git for kit files</Link>. It diffs and merges slide files; it is not released yet.</p>
          </div>
          <Code file="docs/sdk/agent.md" code={DRAFTS_NODE} />
        </div>
      </section>

      <section className="pg-sec wrap" aria-labelledby="agents-limits">
        <div className="pg-sec-head"><h2 className="d" id="agents-limits">Limits and requirements</h2><span className="label">06</span></div>
        <div className="dv-cols">
          <Limits
            items={[
              <><code>kition mcp</code> runs the kits installed in <code>~/.kition/kits</code> and installs a kit the kit index lists the first time the agent opens a file of it (<code>--no-install</code> turns that off). <code>--kits-dir</code>, <code>--kit &lt;path&gt;</code> or <code>KITION_KIT_&lt;KIT&gt;_BINARY</code> name other kits; <code>--list-kits</code> says what it found.</>,
              <><code>--workspace</code> is the only folder it reads or writes; every tool names its file by <code>path</code> relative to it, and paths outside it are refused.</>,
              <><code>--sandbox</code> runs every kit process in the operating system’s sandbox (macOS, Linux); off by default.</>,
            ]}
          />
          <Limits
            items={[
              <>Without <code>--unified</code>, each installed kit adds its own tools, prefixed with the kit’s name (<code>note</code>, <code>sheet</code>, <code>slide</code>, <code>doc</code>, …). For a file of a kit not installed yet, the agent calls <code>kit_inspect</code>: it installs the kit, and the kit’s own tools follow.</>,
              <>In an open editor, <code>editor.agentPort()</code> serves the same tools on the live document, relayed by your page and server. In a <Link className="dv-more" to="/viewer">viewer</Link> the port only reads: every write is refused with <code>read-only</code>.</>,
              <>The Claude Code plugin’s launcher is a POSIX shell script (macOS and Linux); on Windows, register the server yourself.</>,
            ]}
          />
        </div>
        <div style={{ marginTop: 18 }}><More to="/headless">Run the kits from code instead</More> <More to="/cli">Every kition command</More></div>
      </section>

      <DevClose title="Give your agent real tools" placement="dev-agents-close" command="npm install -g @kition/cli" />
    </div>
  )
}
