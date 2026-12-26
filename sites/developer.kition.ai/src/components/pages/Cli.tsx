import '@kition-websites/ui/styles/landing.css'
import { Link } from '@kition-websites/ui/routed/router'
import { SITE_URL } from '@kition-websites/ui/site'
import { ogImage } from '@kition-websites/seo/og'
import { Seo, breadcrumbJsonLd } from '@kition-websites/ui/routed/seo'
import { CLI_RUNS_ON } from '@kition-websites/content/kits/sdk-release'
import { CLI_DOCKER_LIMIT, CLI_DOCKER_ROWS, CLI_GROUPS, CLI_INSTALL, CLI_OFFLINE, CLI_RUN_WAYS, CLI_SESSION, CLI_STORE } from '@kition-websites/content/kits/cli'
import { Code, DevClose, Flow, Limits, More } from '../dev/DevSite'
import { CopyForAI } from '../dev/CopyForAI'

/** developer.kition.ai/cli: the `kition` command line, which pulls kits and runs them, as Docker does images. */
export default function Cli() {
  return (
    <div className="kl">
      <Seo displayFont ogImage={ogImage('dev-home')}
        title="kition command line — pull and run kits like container images"
        description="kition installs Kition kits from the kit index into a local store and runs them on a workspace folder, as Docker pulls and runs images: kit install, upgrade, add and pack, agent add, mcp, serve, gateway, media and doctor. macOS, Linux and Windows. Free, no key."
        jsonLd={breadcrumbJsonLd([{ name: 'Developers', url: SITE_URL + '/' }, { name: 'Command line', url: SITE_URL + '/cli' }])}
      />
      <header className="pg-hero wrap dv-way-hero">
        <p className="label">Command line · @kition/cli</p>
        <h1 className="d">Pull a kit. Run it on a folder.</h1>
        <p className="pg-lede">
          <code>kition</code> is one small program with no kit inside. It installs kits from the kit index into a local
          store when you ask for them, or when your agent first opens a file of theirs, and runs them on one workspace
          folder: for an agent, for a program in any language, or for a person in a browser. {CLI_RUNS_ON}
        </p>
        <CopyForAI title="The kition command line" path="/cli" topic="cli" placement="dev-cli-copy-for-ai" className="dva-hero-ai" />
        <div className="dv-pair">
          <Code file="terminal" code={CLI_SESSION} />
          <div className="dv-copy">
            {CLI_INSTALL.map((w) => (
              <Code key={w.label} file={w.label} code={w.code} copy />
            ))}
          </div>
        </div>
      </header>

      <section className="pg-sec wrap" aria-labelledby="cli-docker">
        <div className="pg-sec-head"><h2 className="d" id="cli-docker">If you know Docker</h2><span className="label">01</span></div>
        <p className="dv-body" style={{ marginBottom: 18 }}>
          <code>kition</code> plays the same roles for kits that Docker plays for images.
        </p>
        <figure className="comparison">
          <table>
            <caption>Docker’s roles, and what plays each for kits</caption>
            <thead><tr><th scope="col">Docker</th><th scope="col">kition</th><th scope="col">What it is</th></tr></thead>
            <tbody>
              {CLI_DOCKER_ROWS.map((r) => (
                <tr key={r.docker}><th scope="row">{r.docker}</th><td><code>{r.kition}</code></td><td>{r.text}</td></tr>
              ))}
            </tbody>
          </table>
        </figure>
        <p className="dv-small" style={{ marginTop: 12 }}>{CLI_DOCKER_LIMIT}</p>
      </section>

      <section className="pg-sec wrap" aria-labelledby="cli-run">
        <div className="pg-sec-head"><h2 className="d" id="cli-run">Three ways to run the kits</h2><span className="label">02</span></div>
        <p className="dv-body" style={{ marginBottom: 18 }}>
          Each runs the installed kits headless, the same engines as the editors, on one workspace folder. No Kition app
          has to run.
        </p>
        <div className="dva-choose">
          {CLI_RUN_WAYS.map((w) => (
            <div key={w.command} className="dva-choose-col">
              <p className="dva-hud">{w.who}</p>
              <b className="dv-h4"><code>{w.command}</code></b>
              <p className="dv-body">{w.text}</p>
              <Code file="terminal" code={w.code} />
              <More to={w.to}>{w.more}</More>
            </div>
          ))}
        </div>
      </section>

      <section className="pg-sec wrap" aria-labelledby="cli-commands">
        <div className="pg-sec-head"><h2 className="d" id="cli-commands">Every command</h2><span className="label">03</span></div>
        {CLI_GROUPS.map((g) => (
          <figure key={g.name} className="comparison" style={{ marginBottom: 18 }}>
            <table>
              <caption>
                {g.name}
                {g.anchor ? <> · <Link className="dv-more" to={`/docs/cli#${g.anchor}`}>in the guide</Link></> : null}
              </caption>
              <tbody>
                {g.lines.map(([cmd, text]) => (
                  <tr key={cmd}><th scope="row"><code>{cmd}</code></th><td>{text}</td></tr>
                ))}
              </tbody>
            </table>
          </figure>
        ))}
        <p className="dv-small"><code>kition &lt;command&gt; --help</code> prints each command’s own usage; the full guide is <Link className="dv-more" to="/docs/cli">kition CLI</Link>.</p>
      </section>

      <section className="pg-sec wrap" aria-labelledby="cli-store">
        <div className="pg-sec-head"><h2 className="d" id="cli-store">The store, the index and the registries</h2><span className="label">04</span></div>
        <Flow
          label="Where a kit comes from"
          steps={[
            { label: 'The kit index', title: '@kition/kits on npm', text: 'One JSON file: every kit, every version, the Kit Process Protocol each speaks, and its npm package for each platform with its size and integrity.' },
            { label: 'The registries', title: 'npm, then its mirror', text: 'KITION_NPM_REGISTRY, your .npmrc, registry.npmjs.org, then registry.npmmirror.com. Every download is checked against the integrity the index gives, whichever registry served it.', hot: true },
            { label: 'The store', title: '~/.kition/kits', text: 'A version lands with one rename, complete or not at all. The newest installed version is in use unless one is pinned.' },
          ]}
        />
        <div className="dv-cols" style={{ marginTop: 18 }}>
          <Code file="~/.kition (KITION_HOME)" code={CLI_STORE} />
          <div className="dv-copy">
            <b className="dv-h4">No network? Pack and add</b>
            <p className="dv-body">
              <code>kit pack</code> writes the kit in use as an archive; <code>kit add</code> installs it on another machine of
              the same platform, or puts a kit you built yourself into the store.
            </p>
            <Code file="terminal" code={CLI_OFFLINE} />
          </div>
        </div>
      </section>

      <section className="pg-sec wrap" aria-labelledby="cli-limits">
        <div className="pg-sec-head"><h2 className="d" id="cli-limits">Limits and requirements</h2><span className="label">05</span></div>
        <div className="dv-cols">
          <Limits
            items={[
              <>{CLI_RUNS_ON} Linux builds need glibc; on Alpine (musl) <code>install.sh</code> says so and installs nothing.</>,
              <>The installers never ask for administrator rights and never change your shell profile or <code>PATH</code>: they print the line to add, and <code>kition doctor</code> checks it.</>,
              <>A kit runs as a process of your system, not in a container; <code>--sandbox</code> puts every kit process in the operating system’s sandbox (macOS, Linux).</>,
            ]}
          />
          <Limits
            items={[
              <>One gateway per workspace: a second <code>kition gateway</code> for the same folder finds the first and exits. It listens on 127.0.0.1 only, and every request but <code>/health</code> needs its token.</>,
              <><code>kition</code> has no update command of its own: run the installer again, or <code>npm install -g @kition/cli</code>. The kits in the store stay.</>,
              <>Free on any machine, servers included; no licence key.</>,
            ]}
          />
        </div>
        <div style={{ marginTop: 18 }}><More to="/headless">Run the kits from code</More></div>
      </section>

      <DevClose title="Pull your first kit" placement="dev-cli-close" command="npm install -g @kition/cli" />
    </div>
  )
}
