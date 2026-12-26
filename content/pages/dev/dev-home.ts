import { HEADLESS, NOTE_KIT_HOST, URL_IFRAME, URL_TOKEN, VIEWER_MIN, mountSnippet } from '../../kits/dev-snippets'
import { agentClients } from '../../kits/agent-setup'
import { SERVE_SESSION } from '../../kits/cli'
import { CLI_NODE } from '../../kits/sdk-release'
import { LIVE_KITS, type LiveKitId } from '../../kits/kits-origin'

/**
 * Content for the developer.kition.ai home's ways in, its agent steps and the playground's agent exit. The
 * code comes from kition-sdk's docs (named per snippet) through dev-snippets.ts and
 * agent-setup.ts; only what those files do not have is written here, with its source.
 */

export interface PathStep {
  title: string
  text: string
  /** A one-line command, shown with a copy button. */
  command?: string
  /** A longer snippet, with the file it belongs to. */
  code?: { file: string; text: string }
}

/**
 * One way in: where the kit runs, and the first steps. The five are kition-sdk docs/sdk/README.md's
 * "Ways in"; an agent is a kind of user that works in them, not a way in (`AGENT_STEPS`).
 */
export interface DevPath {
  id: 'embed' | 'viewer' | 'url' | 'server' | 'cli'
  label: string
  /** The package or the command, under the label. */
  tag: string
  lede: string
  steps: PathStep[]
  guide: { to: string; label: string }
  more?: { to: string; label: string }
}

/** The first thing to ask an agent once the server is connected (the tools of kition-sdk docs/sdk/agent.md). */
export const FIRST_AGENT_TASK = `In the workspace, open Notes.md with the Kition note kit.
note_inspect it, find the commands you need with note_commands,
add a "Review" section with a task under it using note_run (draft: true),
call note_check and fix what it reports, then note_draft_ready.
Do not merge: I review the draft.`

export function devPaths(): DevPath[] {
  return [
    {
      // docs/sdk/quick-start, docs/sdk/embed.md
      id: 'embed',
      label: 'Embed',
      tag: '@kition/sdk/embed',
      lede: 'Mount a kit’s editor on an element of your page. Files stay in your storage and people come from your identity system; your agent can work in the document someone has open.',
      steps: [
        { title: 'Install', text: 'One package for the page, no dependencies.', command: 'npm i @kition/sdk' },
        {
          title: 'Host the kit package on your CDN',
          text: 'Static files: the editor, its WebAssembly engine and the fonts it uses. Put them on your CDN, on an origin that is not your page’s, so the sandboxed editor cannot reach your page’s cookies or storage; the browser downloads them from there when someone opens a file.',
          code: { file: 'terminal · @kition/note', text: NOTE_KIT_HOST },
        },
        { title: 'Mount', text: 'Point kit.url at that folder. One call on an element; reads and writes go through your storage.', code: { file: 'embed.ts · docs/sdk/embed.md', text: mountSnippet('note') } },
      ],
      guide: { to: '/docs/quick-start', label: 'Read the quick start' },
      more: { to: '/embed', label: 'In your page or by link, side by side' },
    },
    {
      // docs/sdk/viewer.md
      id: 'viewer',
      label: 'Viewer',
      tag: 'KitionViewer · read-only',
      lede: 'Preview attachments in your page: .docx, .xlsx, .pptx, .pdf, .md and more. The file’s name picks the kit, and it opens read-only with no toolbar. Your assistant can read the document and cannot change it.',
      steps: [
        { title: 'Install', text: 'The viewer is in the same package as the editor.', command: 'npm i @kition/sdk' },
        { title: 'Host the kits you need', text: 'One folder per kind of file, and the fonts they share, on your CDN. They are the same packages the editor uses, so a kit you host serves both.', command: 'npx -y @kition/cli kit export doc sheet pdf --out kition' },
        { title: 'Open the file', text: 'A file no listed kit opens fails with unsupported-file, so you can offer a download.', code: { file: 'viewer.ts · KitionViewer.mount', text: VIEWER_MIN } },
      ],
      guide: { to: '/docs/viewer', label: 'Read the viewer guide' },
      more: { to: '/viewer', label: 'Try it on five files' },
    },
    {
      // claim D5; docs/sdk/url.md, packages/embed-server/README.md
      id: 'url',
      label: 'By link',
      tag: '@kition/sdk/embed/server',
      lede: 'For a page that cannot run a module. Your page holds one iframe; the embed server you run shows the editor and reads and saves the file through signed callbacks to your server.',
      steps: [
        { title: 'Run the embed server', text: 'On your server, with Node 20.6 or later; or with no code, npx -p @kition/sdk kition-embed-server and a config file.', command: 'npm i @kition/sdk' },
        { title: 'Sign a link', text: 'For one person and one file, with edit, comment or view from your own permissions.', code: { file: 'your server · docs/sdk/url.md', text: URL_TOKEN } },
        { title: 'Frame it', text: 'Answer the signed HEAD, GET and PUT callbacks; the editor saves through them.', code: { file: 'your page · docs/sdk/url.md', text: URL_IFRAME } },
      ],
      guide: { to: '/docs/url', label: 'Read the guide' },
      more: { to: '/url', label: 'Embed by link' },
    },
    {
      // docs/sdk/headless.md, hosts.md, script.md
      id: 'server',
      label: 'Server',
      tag: 'kition serve · script/node',
      lede: 'No page at all: open, edit, check and save files on your servers, from any language as JSON lines or from Node with the Script API.',
      steps: [
        { title: 'Install', text: `The command line, with Node.js ${CLI_NODE} or later, and the kits your files need.`, command: 'npm i -g @kition/cli && kition kit install note' },
        { title: 'From any language', text: 'One JSON request per line in, one answer per line out.', code: { file: 'terminal · docs/sdk/hosts.md', text: SERVE_SESSION } },
        { title: 'Or from Node', text: 'The document as typed objects, with npm i @kition/sdk.', code: { file: 'script.ts · docs/sdk/script.md', text: HEADLESS } },
      ],
      guide: { to: '/docs/headless', label: 'Read the headless guide' },
      more: { to: '/headless', label: 'Headless kits' },
    },
    {
      // docs/sdk/cli.md
      id: 'cli',
      label: 'Command line',
      tag: 'kition',
      lede: 'A small program that installs kits on demand and runs them on a workspace folder: for an agent, for a host application, or as editors in a browser.',
      steps: [
        { title: 'Install kition', text: `Node.js ${CLI_NODE} or later; or the install script, with no Node.js.`, command: 'npm install -g @kition/cli' },
        { title: 'Get kits', text: 'From the kit index on npm into ~/.kition/kits, checked against its integrity. An agent’s first use of a kit installs it too.', command: 'kition kit install note table' },
        { title: 'Open the editors on a folder', text: 'In your browser, on your own machine. An agent connected to the same folder edits there live.', command: 'kition gateway --workspace . --open' },
      ],
      guide: { to: '/docs/cli', label: 'Read the command line guide' },
      more: { to: '/cli', label: 'Every command' },
    },
  ]
}

/** Connecting an agent, in three steps (kition-sdk docs/sdk/agent.md, "Connect your agent"). */
export function agentSteps(): PathStep[] {
  const claude = agentClients()[0]
  return [
    { title: 'Install kition', text: `Node.js ${CLI_NODE} or later; nothing to compile. Kits download the first time your agent opens a file of theirs.`, command: 'npm install -g @kition/cli' },
    { title: `Add it to ${claude.label}`, text: 'In your project folder; or codex, cursor. Other clients, npx and the install script are on the agents page.', command: claude.primary.code },
    { title: 'Ask your agent', text: 'Inspect, run commands in a draft, check, hand over.', code: { file: 'prompt', text: FIRST_AGENT_TASK } },
  ]
}

/** What an agent would do first with the playground's open file, per live kit. */
const KIT_TASK: Record<LiveKitId, string> = {
  sheet: 'Read the data, add a summary row with formulas and a chart of it',
  slide: 'Add a closing slide that sums up the deck in three points',
  doc: 'Add a one-paragraph summary at the top and fix the heading levels',
  photo: 'Add a title layer and export a 1080 × 1080 PNG',
  note: 'Tick off the finished tasks and add a one-line summary at the top',
}

/**
 * The playground's "Hand this file to an agent" prompt for the open kit and file: the KHP tools of
 * kition-sdk docs/sdk/agent.md (`<kit>_inspect`, `_commands`, `_run`, `_check`, `_draft_ready`).
 */
export function handOffPrompt(kit: LiveKitId, name: string): string {
  return `Open ${name} in the workspace with the Kition ${LIVE_KITS[kit].name} kit (tools ${kit}_*).
${KIT_TASK[kit]}.
Inspect it first with ${kit}_inspect, find real command ids with ${kit}_commands,
make the change with ${kit}_run (draft: true), call ${kit}_check and fix what it reports,
then ${kit}_draft_ready. Do not merge: I review the draft.`
}

