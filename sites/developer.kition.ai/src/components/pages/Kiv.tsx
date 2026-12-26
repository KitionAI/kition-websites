import '@kition-websites/ui/styles/landing.css'
import { Link } from '@kition-websites/ui/routed/router'
import { SITE_URL } from '@kition-websites/ui/site'
import { ogImage } from '@kition-websites/seo/og'
import { Seo, breadcrumbJsonLd } from '@kition-websites/ui/routed/seo'
import { claim, isShown } from '@kition-websites/content/claims/claims'
import { ClaimText } from '@kition-websites/ui/components/sites/ClaimText'
import { ApiList, ClaimChecks, Code, Flow, Limits, More } from '../dev/DevSite'
import { CopyForAI } from '../dev/CopyForAI'


/** A session from the kiv README ("Use"), slide files only. */
const SESSION = `$ kiv init --kit slide=/path/to/kition-slide
$ kiv save -m "base"

$ kiv ws add ../ch-03 -b ch-03     # a worktree per agent
$ cd ../ch-03
$ kiv read slides.pptx               # the slide file as text (or --json)
$ kiv run slides.pptx text.set --slide 3 \\
    --params '{"id":267,"text":"Revenue grew 21%"}'
$ kiv render slides.pptx --slide 3 --out p3.png
$ kiv save -m "Update the revenue slide" --agent writer-3 --task ch-03

$ cd ../main
$ kiv land ch-01 ch-02 ch-03       # exit 1 if any branch conflicted`

/** What `git diff` shows for a slide file, and what `kiv diff` shows (kiv README). */
const BINARY = `$ git diff slides.pptx            # without kiv
Binary files a/slides.pptx and b/slides.pptx differ

$ kiv diff                         # with kiv
### slides.pptx (modified)
~ slide 5 "Roadmap"
    ~ [275] Rectangle 2: fill "#2E6FD8" → "#2E8B57"`

const LAND = `$ kiv land a b c
== a
merged a
### slides.kslide
~ slide 1 "Q3 Business Review: Record Quarter"
    ~ [261] Title 1: text "Q3 Business Review" → "Q3 Business Review: Record Quarter"
== b
merged b
### slides.kslide
~ slide 5 "Roadmap"
    ~ [275] Rectangle 2: fill "#2E6FD8" → "#2E8B57"
== c
c conflicts: backed out, not merged
  conflict slides.kslide slide 1 [261] Title 1 text: base "Q3 Business Review",
  ours "Q3 Business Review: Record Quarter", theirs "Q3 Review (Draft)" (the file keeps ours)

landed 2, backed out 1: c
$ echo $?
1`

const AGENTS = `# agent a, in ../a
kiv run slides.kslide text.set --slide 1 \\
  --params '{"id":261,"text":"Q3 Business Review: Record Quarter"}'
kiv save -m "Retitle the cover" --agent a --task cover

# agent b, in ../b
kiv run slides.kslide shape.fill --slide 5 \\
  --params '{"color":"#2E8B57","ids":[275]}'
kiv save -m "Highlight the Q4 milestone" --agent b --task roadmap

# agent c, in ../c
kiv run slides.kslide text.set --slide 1 \\
  --params '{"id":261,"text":"Q3 Review (Draft)"}'
kiv save -m "Mark the slide file as a draft" --agent c`

export default function Kiv() {
  return (
    <div className="kl">
      <Seo displayFont ogImage={ogImage('dev-home')}
        title="kiv — Git for kit files: diff, merge and branch slide files"
        description="Not released yet. kiv is Git for kit files: object-level diffs of .pptx and .kslide slides, three-way merges through the kit, and a merge queue for AI agents in parallel worktrees. v0 supports slide files."
        jsonLd={breadcrumbJsonLd([{ name: 'Developers', url: SITE_URL + '/' }, { name: 'kiv', url: SITE_URL + '/kiv' }])}
      />
      <header className="pg-hero wrap dv-way-hero">
        <p className="label">kiv · command line · not released yet</p>
        <h1 className="d">Git for kit files</h1>
        <p className="pg-lede">
          <ClaimText id="D29" /> Git keeps the history and runs the worktrees; kiv adds what Git cannot do for a slide file. <ClaimText id="D30" />
        </p>
        <p className="dv-body"><b>Not released yet.</b> There is nothing to download today; this page shows what v0 does.</p>
        <CopyForAI title="kiv, Git for kit files" path="/kiv" topic="kiv" placement="dev-kiv-copy-for-ai" className="dva-hero-ai" />
        <div className="dv-pair">
          <Code file="terminal" code={SESSION} />
          <Code file="what each tool sees" code={BINARY} />
        </div>
      </header>

      <section className="pg-sec wrap" aria-labelledby="kiv-how">
        <div className="pg-sec-head"><h2 className="d" id="kiv-how">How it works</h2><span className="label">01</span></div>
        <Flow
          label="How kiv works"
          steps={[
            { label: 'Git', title: 'History and worktrees', text: 'kiv init makes or prepares a Git repository: slide files go through kiv’s merge driver and textconv, so plain git diff and git merge work too.' },
            { label: 'kiv', title: 'Diff, merge, land', text: <><ClaimText id="D31" /> kiv itself never parses the file.</>, hot: true },
            { label: 'You', title: 'Land the branches', text: 'One worktree per agent. kiv land merges them back one by one and backs out the ones that conflict, with the base, ours and theirs values.' },
          ]}
        />
      </section>

      <section className="pg-sec wrap" aria-labelledby="kiv-commands">
        <div className="pg-sec-head"><h2 className="d" id="kiv-commands">The commands</h2><span className="label">02</span></div>
        <ApiList
          calls={[
            { call: 'kiv init [--kit slide=<path>]', does: 'Make or prepare a Git repository: *.pptx and *.kslide go through kiv.' },
            { call: 'kiv status', does: 'git status, plus an object-level summary of each changed slide file.' },
            { call: 'kiv diff [from] [to] [--png <dir>]', does: 'Object-level diff, HEAD to the working tree by default; --png renders the changed slides before and after. Other files diff as in Git.' },
            { call: 'kiv save -m … [--agent] [--task]', does: 'Open each changed slide file with the kit to check it (exit 2 and nothing committed if one fails), then commit with Kiv-Agent and Kiv-Task trailers.' },
            { call: 'kiv log [-n]', does: 'History with the agent and task of each commit.' },
            { call: 'kiv ws add · list · rm', does: 'git worktree, one per agent.' },
            { call: 'kiv merge <branch>', does: 'Three-way merge through the kit. On a conflict the merge stays in progress: fix it, then kiv save.' },
            { call: 'kiv land <branch…>', does: 'A merge queue: merge each branch in turn, back out the ones that conflict, report them.' },
            { call: 'kiv conflicts', does: 'The conflicts of the last merge in this worktree: file, slide, shape, field, and the three values.' },
            { call: 'kiv read · render · run · new', does: 'For agents: read a slide file as text or JSON, render a slide to PNG, run a kit command and save, make an empty slide file.' },
            { call: 'kiv doctor', does: 'Check Git, the repository and kition-slide; say how to install what is missing.' },
          ]}
        />
        <p className="dv-small" style={{ marginTop: 14 }}><ClaimText id="D32" /></p>
      </section>

      <section className="pg-sec wrap" aria-labelledby="kiv-example">
        <div className="pg-sec-head"><h2 className="d" id="kiv-example">A complete example</h2><span className="label">03</span></div>
        <div className="dv-example-head">
          <p className="dv-body">
            Three agents edit the same six-slide deck in three worktrees. Agent a retitles the cover, b recolours a roadmap
            box, c retitles the cover too. <code>kiv land</code> lands a and b and backs out c, which conflicts with a on
            the cover title.
          </p>
          <span className="dv-small">Output of a run on 2026-11-04</span>
        </div>
        <div className="dv-cols">
          <Code file="the three agents" code={AGENTS} />
          <Code file="output · kiv land" code={LAND} />
        </div>
      </section>

      <section className="pg-sec wrap" aria-labelledby="kiv-limits">
        <div className="pg-sec-head"><h2 className="d" id="kiv-limits">Limits and requirements</h2><span className="label">04</span></div>
        <div className="dv-cols">
          <Limits
            items={[
              <>Slide files only (<code>.pptx</code>, <code>.kslide</code>): the slide kit is the only one with a driver.</>,
              <>macOS and Linux. Windows is not supported yet.</>,
              <>kiv needs the slide kit’s headless executable, <code>kition-slide</code>. Without it Git keeps working: <code>git diff</code> shows a one-line stand-in per slide file, and <code>kiv save</code> exits 4.</>,
              <>Slides have no persistent id yet, so kiv pairs slides by content. Two identical slides may pair up wrongly.</>,
              <>Merges replay text, position and size, and solid fills. Added or deleted shapes and slide properties are reported, not merged.</>,
              <>When a merge has to rewrite a <code>.pptx</code>, the kit’s export drops embedded fonts, chart data and vendor tags; keep <code>.kslide</code> in the repository and export pptx when needed.</>,
              <>The diff sees what the kit inspects (kind, name, text, box, fill, rotation, layout, notes, background, transition), not fonts, paragraphs, tables or chart data.</>,
            ]}
          />
          <div className="dv-copy">
            <ClaimChecks ids={['D29', 'D30', 'D31', 'D32']} />
            {isShown(claim('D33')) || isShown(claim('D34')) ? (
              <>
                <b className="dv-h4">Coming</b>
                <ClaimChecks ids={['D33', 'D34']} />
              </>
            ) : null}
            <p className="dv-body">Give an agent the same kits over MCP instead: <Link className="dv-more" to="/agents">Kits for agents</Link>.</p>
            <More to="/headless">The headless executables kiv drives</More>
          </div>
        </div>
      </section>
    </div>
  )
}
