import { CLI_INSTALL_PS1, CLI_INSTALL_SH, CLI_NODE, KIT_VERSIONS } from './sdk-release'

/**
 * developer.kition.ai/cli: the `kition` command line, as kition-sdk docs/sdk/cli.md states it at the
 * release tag (content/generated/sdk-docs/cli.md is the full guide, at /docs/cli). Every command and
 * option here is one that guide documents; the page links each group to its section there.
 */

/** Docker's roles and the `kition` that plays each (cli.md's table, in the site's words). */
export const CLI_DOCKER_ROWS = [
  { docker: 'an image', kition: 'a kit', text: 'Its headless engine executable, its kit.json and its editor package.' },
  { docker: 'a registry', kition: 'the kit index', text: 'The npm package @kition/kits lists every kit and version; the kits themselves are npm packages too.' },
  { docker: 'docker pull', kition: 'kition kit install <kit>', text: 'Or nothing at all: kition mcp and the gateway install a kit the first time a file of it is opened.' },
  { docker: 'the local image store', kition: '~/.kition/kits', text: 'The kit store: one folder per installed version, shared by every kition on the machine.' },
  { docker: 'docker run', kition: 'kition mcp · serve · gateway', text: 'The kits in use, running for one workspace folder: for an agent, for a host program, for a browser.' },
  { docker: 'a mounted volume', kition: '--workspace <folder>', text: 'The only folder the kits read and write. Paths outside it, hidden files and links out of it are refused.' },
  { docker: 'the daemon', kition: 'kition gateway', text: 'The one process that holds one workspace’s kits and editors, so an agent’s edit shows live in the editor.' },
  { docker: 'Docker Desktop', kition: 'Kition Desktop', text: 'The app with a window: the kits’ editors and an agent in one place, nothing to type.' },
] as const

/** Where the likeness ends (cli.md, after the table). */
export const CLI_DOCKER_LIMIT =
  'The likeness ends there: a kit runs as a process of your system, not in a container (--sandbox puts it in the operating system’s sandbox), and a gateway serves one workspace, not the whole machine.'

/** The ways to install kition: npm, npx, and the scripts that need no Node.js. */
export const CLI_INSTALL = [
  {
    label: `With Node.js ${CLI_NODE} or later`,
    lang: 'sh',
    code: `npm install -g @kition/cli
kition --version`,
  },
  {
    label: 'Without installing',
    lang: 'sh',
    code: `npx -y @kition/cli kit install note
npx -y @kition/cli mcp --workspace <folder>`,
  },
  { label: 'Without Node.js · macOS and Linux', lang: 'sh', code: CLI_INSTALL_SH },
  { label: 'Without Node.js · Windows', lang: 'powershell', code: CLI_INSTALL_PS1 },
] as const

/**
 * The commands, grouped as `kition --help` groups them; `anchor` is the section of /docs/cli (null:
 * the guide has none, and `kition <command> --help` is the reference).
 */
export const CLI_GROUPS = [
  {
    name: 'Kits',
    anchor: 'commands',
    lines: [
      ['kition kit list [--json]', 'The kits in the index and those installed, with the version in use and the newest.'],
      ['kition kit install <kit>[@<version>]…', 'Install kits; a version given is pinned. --all installs every kit the index has for this machine.'],
      ['kition kit upgrade [<kit>]', 'Move a kit, or every kit that is not pinned, to its newest version, and remove the older ones.'],
      ['kition kit remove <kit>…', 'Remove every version of kits.'],
      ['kition kit info <kit> [--json]', 'A kit’s versions, files, folder, protocol and agent tools.'],
      ['kition kit add <path>', 'Put a kit built or copied here into the store: an archive, a folder or an executable.'],
      ['kition kit export <kit>… --out <folder>', 'Write the kits’ editors and their fonts as folders for your own web server, for a page that embeds them.'],
      ['kition kit pack <kit> [--out <folder>]', 'Write the kit in use as an archive that kit add installs on another machine, with no network.'],
    ],
  },
  {
    name: 'Fonts and other resources',
    anchor: 'the-store',
    lines: [
      ['kition resources list', 'The fonts and other files the installed kits use, and which are on this machine.'],
      ['kition resources fetch <kit>…', 'Download them now, before a machine goes offline; --all takes those of every installed kit.'],
      ['kition resources clean', 'Delete those no installed kit uses.'],
    ],
  },
  {
    name: 'Agents',
    anchor: 'your-agent',
    lines: [
      ['kition agent add <claude|codex|cursor>', 'Register kition as the MCP server named kition in Claude Code, Codex or Cursor.'],
      ['kition agent list', 'Where kition is registered.'],
      ['kition agent remove <agent>', 'Remove the registration.'],
    ],
  },
  {
    name: 'Run',
    anchor: 'the-gateway',
    lines: [
      ['kition mcp [--workspace <folder>]', 'The kits’ MCP server on stdio, for any MCP client.'],
      ['kition serve --workspace <folder>', 'The Kits Service on stdio: JSON lines by path, for a host in any language.'],
      ['kition gateway --workspace <folder>', 'One workspace’s kits and editors on loopback HTTP: an editor page, live agent edits, draft review.'],
    ],
  },
  {
    name: 'Templates',
    anchor: null,
    lines: [
      ['kition template new <kit> <template> <file>', 'Make a new document from a template with an installed kit, a .docx from a .dotx for example. It never replaces a file.'],
    ],
  },
  {
    name: 'Media',
    anchor: 'local-media',
    lines: [
      ['kition media <operation> FILE', 'Work on video, sound and pictures, with a JSON report. Built in, with no kit needed: assemble, encode-frames, samples, composite, wave, dsp, master, mix, black, levels, cut, sheet. With the Motion kit installed: analyze, probe, frame, contact-sheet, audio-report, decode-audio, cuts-on-beat, transcode, remux, trim, concat.'],
    ],
  },
  {
    name: 'Troubleshooting',
    anchor: 'when-something-is-wrong',
    lines: [
      ['kition doctor [--json]', 'Checks the home, the PATH, the index, every installed kit and its editor, the gateways and the agents; each failure ends with the command that fixes it.'],
      ['kition <command> --help', 'That command’s own usage. A mistyped command names the closest one.'],
    ],
  },
] as const

/** A first session: install kition, pull two kits, look at what is there (cli.md's examples). */
export const CLI_SESSION = `$ npm install -g @kition/cli
$ kition kit install note table
…
installed the editor of table ${KIT_VERSIONS.table}
$ kition kit list
KIT     NAME    INSTALLED  EDITOR     LATEST  FILES
…
motion  Motion  -          none       ${KIT_VERSIONS.motion}   .kmotion
note    Note    ${KIT_VERSIONS.note}      installed  ${KIT_VERSIONS.note}   .md .markdown
…
table   Table   ${KIT_VERSIONS.table}      installed  ${KIT_VERSIONS.table}   .ktable
…
$ kition agent add claude        # in your project folder
$ kition doctor`

/** The three ways the kits run, each on one workspace folder. */
export const CLI_RUN_WAYS = [
  {
    command: 'kition mcp',
    who: 'For an agent',
    text: 'A stdio MCP server: each kit’s tools (_inspect, _commands, _run, _check, …), or one set for every kit with --unified. Kits install on first use.',
    code: 'claude mcp add kition -- kition mcp --workspace "$PWD"',
    to: '/agents',
    more: 'Kits for agents',
  },
  {
    command: 'kition serve',
    who: 'For a program, in any language',
    text: 'JSON lines on standard input and output: open a file by path, run commands, check it, save it. Examples in Python, Node and Go.',
    code: `kition kit install note table
kition serve --workspace <folder>`,
    to: '/docs/hosts',
    more: 'Hosts in any language',
  },
  {
    command: 'kition gateway',
    who: 'For a person in a browser',
    text: 'The workspace’s files in their kits’ own editors on 127.0.0.1. A kition mcp for the same folder relays to it, so the agent’s edits appear live and its drafts are reviewed there.',
    code: 'kition gateway --workspace <folder> --open notes.md',
    to: '/docs/cli#the-gateway',
    more: 'The gateway',
  },
] as const

/** Offline: pack a kit on one machine, add it on another (cli.md, "machines without a network"). */
export const CLI_OFFLINE = `# on a machine with a network
kition kit pack note --out ./kits      # kition-note-<version>-<platform>.tar.gz
kition resources fetch note            # its fonts, in ~/.kition/resources: copy that folder too
# on the machine without one (same platform)
kition kit add ./kits/kition-note-<version>-<platform>.tar.gz
# a kit you built yourself
kition kit add ../kition-board/target/release/kition-board`

/** The kit store (cli.md, "The store"). */
export const CLI_STORE = `~/.kition/
  bin/                        kition itself, when an installer put it there
  kits/<kit>/<version>/       an installed kit version: kit.json and kition-<kit>
  kits/<kit>/ui/<version>/    its editor package, for the gateway's page
  kits/<kit>/pinned           optional: the version to use instead of the newest
  cache/                      the kit index as last read
  tmp/                        downloads in progress; never read as kits`

/** kition serve, as a host in any language talks to it (kition-sdk docs/sdk/hosts.md, "Talk to it"). */
export const SERVE_SESSION = `$ kition kit install note
$ kition serve --workspace ~/notes
→ {"jsonrpc":"2.0","id":1,"method":"documents.open","params":{"path":"Plan.md"}}
← {"jsonrpc":"2.0","id":1,"result":{"kitId":"kit.note","documentId":"82aab04c…:1","path":"Plan.md",…}}
→ {"jsonrpc":"2.0","id":2,"method":"command.execute","params":{"kit":"kit.note","documentId":"82aab04c…:1","command":"block.append","params":{"markdown":"- [ ] Ship the plan"},"origin":"system"}}
→ {"jsonrpc":"2.0","id":3,"method":"documents.check","params":{"kit":"kit.note","documentId":"82aab04c…:1"}}
→ {"jsonrpc":"2.0","id":4,"method":"documents.save","params":{"kit":"kit.note","documentId":"82aab04c…:1"}}`

/** The ways to drive a headless kit (kition-sdk docs/sdk/headless.md). */
export const HEADLESS_WAYS = [
  { call: 'kition serve --workspace <folder>', does: 'From any language: JSON lines on standard input and output, files named by path. Complete hosts in Python, Node and Go, each in one file.', to: '/docs/hosts' },
  { call: 'openHeadless(binary, file)', does: 'From Node: @kition/sdk/script/node hands you the document’s object model, commands, save and saveAs.', to: '/docs/script' },
  { call: 'kition mcp', does: 'From an agent: every kit’s tools over MCP, the executables launched for you.', to: '/agents' },
  { call: 'The Kit Process Protocol', does: 'As your own host, for files kept elsewhere than a folder: speak the protocol to each kit and serve its storage requests.', to: '/docs/hosts#hosts-that-serve-files-themselves' },
] as const

/** kition.ai's Headless section: the command line in five lines. */
export const CLI_LANDING = `npm install -g @kition/cli
kition kit install doc sheet slide        # like docker pull
kition serve --workspace ./files          # any language, JSON lines
kition mcp --workspace ./files            # any MCP agent
kition gateway --workspace ./files --open # the editors, in a browser`
