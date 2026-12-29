import { SITE_ORIGINS } from '../../packages/ui/src/site-ids'
import { PUBLISHED_LINE } from './published-kits'
import { CLI_INSTALL_PS1, CLI_INSTALL_SH, CLI_NODE, CLI_RUNS_ON } from './sdk-release'


export const DEV_ORIGIN = SITE_ORIGINS.dev

/** The machine-readable files on developer.kition.ai (B1 builds them; fixed URLs). */
export const MACHINE_DOCS = [
  { path: '/llms.txt', label: 'llms.txt', text: 'Index of every page, with its Markdown twin' },
  { path: '/llms-full.txt', label: 'llms-full.txt', text: 'The docs, the way-in pages and every agent skill in one file' },
  { path: '/commands.jsonl', label: 'commands.jsonl', text: 'The agent commands of the kits in the command reference, one JSON object per line' },
  { path: '/skill/SKILL.md', label: 'SKILL.md', text: 'The agent skill: how to use the kit tools' },
] as const

export type AgentClientId = 'claude-code' | 'claude-desktop' | 'cursor' | 'codex' | 'any'
export type SnippetLang = 'sh' | 'json' | 'toml' | 'text'

export interface SetupSnippet {
  /** Where the snippet goes: a terminal, or a config file. */
  where: string
  lang: SnippetLang
  code: string
}

/** A form shown folded under the first one, with its label. */
export interface SetupAlternative {
  label: string
  snippet: SetupSnippet
}

export interface AgentClientSetup {
  id: AgentClientId
  /** The tab label. */
  label: string
  /** The form shown first. */
  primary: SetupSnippet
  /** The other forms, each folded under its label. */
  alternatives: SetupAlternative[]
  /** One or two sentences under the snippet. */
  note: string
}

const FOLDER_ABS = '/absolute/path/to/folder'

/** `kition mcp`, through npx: nothing installed (kition-sdk docs/sdk/agent.md, "Connect your agent"). */
const NPX_ARGS = ['-y', '@kition/cli', 'mcp']

function mcpServersJson(command: string, args: string[]): string {
  const list = args.map((a) => JSON.stringify(a)).join(', ')
  return `{
  "mcpServers": {
    "kition": {
      "command": ${JSON.stringify(command)},
      "args": [${list}]
    }
  }
}`
}

function codexToml(command: string, args: string[]): string {
  return `[mcp_servers.kition]
command = ${JSON.stringify(command)}
args = [${args.map((a) => JSON.stringify(a)).join(', ')}]`
}

const TERMINAL_HERE = 'terminal · in your project folder'
const BY_HAND = 'By hand, with kition installed'
const NO_INSTALL = 'Without installing (npx)'

/** Each client's forms: `kition agent add` where the SDK has it (claude, codex, cursor), by hand, and npx. */
function forms(id: AgentClientId): { primary: SetupSnippet; alternatives: SetupAlternative[] } {
  switch (id) {
    case 'claude-code':
      return {
        primary: { where: TERMINAL_HERE, lang: 'sh', code: 'kition agent add claude' },
        alternatives: [
          { label: BY_HAND, snippet: { where: TERMINAL_HERE, lang: 'sh', code: 'claude mcp add kition -- kition mcp --workspace "$PWD"' } },
          { label: NO_INSTALL, snippet: { where: TERMINAL_HERE, lang: 'sh', code: 'claude mcp add kition -- npx -y @kition/cli mcp --workspace "$PWD"' } },
        ],
      }
    case 'claude-desktop':
      return {
        primary: { where: 'claude_desktop_config.json · .mcp.json', lang: 'json', code: mcpServersJson('kition', ['mcp', '--workspace', FOLDER_ABS]) },
        alternatives: [
          { label: NO_INSTALL, snippet: { where: 'claude_desktop_config.json · .mcp.json', lang: 'json', code: mcpServersJson('npx', [...NPX_ARGS, '--workspace', FOLDER_ABS]) } },
        ],
      }
    case 'cursor':
      return {
        primary: { where: TERMINAL_HERE, lang: 'sh', code: 'kition agent add cursor' },
        alternatives: [
          { label: BY_HAND, snippet: { where: '.cursor/mcp.json', lang: 'json', code: mcpServersJson('kition', ['mcp', '--workspace', '${workspaceFolder}']) } },
          { label: NO_INSTALL, snippet: { where: '.cursor/mcp.json', lang: 'json', code: mcpServersJson('npx', [...NPX_ARGS, '--workspace', '${workspaceFolder}']) } },
        ],
      }
    case 'codex':
      return {
        primary: { where: 'terminal', lang: 'sh', code: 'kition agent add codex' },
        alternatives: [
          { label: BY_HAND, snippet: { where: '~/.codex/config.toml', lang: 'toml', code: codexToml('kition', ['mcp', '--workspace', FOLDER_ABS]) } },
          { label: NO_INSTALL, snippet: { where: '~/.codex/config.toml', lang: 'toml', code: codexToml('npx', [...NPX_ARGS, '--workspace', FOLDER_ABS]) } },
        ],
      }
    case 'any':
      return {
        primary: { where: 'any MCP client · stdio', lang: 'text', code: `transport  stdio\ncommand    kition\nargs       mcp --workspace ${FOLDER_ABS}\n# options  --unified · --drafts · --sandbox` },
        alternatives: [
          { label: NO_INSTALL, snippet: { where: 'any MCP client · stdio', lang: 'text', code: `transport  stdio\ncommand    npx\nargs       -y @kition/cli mcp --workspace ${FOLDER_ABS}\n# options  --unified · --drafts · --sandbox` } },
        ],
      }
  }
}

const CLIENTS: { id: AgentClientId; label: string; note: string }[] = [
  { id: 'claude-code', label: 'Claude Code', note: 'Run it in the project folder: it registers kition mcp for that folder (Claude Code’s local scope) and prints what it ran. /mcp shows whether the server started.' },
  { id: 'claude-desktop', label: 'Claude Desktop · .mcp.json', note: 'Any client with an mcpServers file. Use absolute paths: Claude Desktop does not start servers in your project folder. If the client does not find kition on its PATH, give kition’s absolute path as the command.' },
  { id: 'cursor', label: 'Cursor', note: 'Run it in the project folder: it merges the server into the project’s .cursor/mcp.json and leaves the rest of the file as it is. Cursor fills in ${workspaceFolder}, the folder that holds .cursor/.' },
  { id: 'codex', label: 'Codex', note: 'Codex keeps its MCP servers for the user, in ~/.codex/config.toml; kition agent add codex registers kition mcp there. By hand, give the folder’s absolute path.' },
  { id: 'any', label: 'Any MCP client', note: 'A stdio server: register the command and its arguments. --workspace is the only folder it reads or writes.' },
]

/** Every client's setup: `kition agent add` first where it covers the client, then by hand and npx. */
export function agentClients(): AgentClientSetup[] {
  return CLIENTS.map(({ id, label, note }) => ({ id, label, note, ...forms(id) }))
}

/** The quick start (kition-sdk docs/sdk/cli.md, "Installing it" and "Your agent"). */
export const QUICK_START: SetupSnippet = {
  where: TERMINAL_HERE,
  lang: 'sh',
  code: `npm install -g @kition/cli        # Node.js ${CLI_NODE} or later; gives the kition command
kition agent add claude           # or codex, cursor`,
}

export interface ServerSource {
  title: string
  code: string
  note: string
  /** Other ways to get it: npx (nothing installed) and the install script (no Node.js). */
  alternatives: SetupAlternative[]
}

/** Step 1, getting the server: the quick start, with npx and the install script as alternatives. */
export function serverSource(): ServerSource {
  return {
    title: 'npm installs kition',
    code: QUICK_START.code,
    note: `Nothing to compile. kition is one small program: ${CLI_RUNS_ON} Each kit downloads into ~/.kition/kits the first time your agent opens a file of it. Your client starts kition mcp; you do not run it yourself.`,
    alternatives: [
      { label: NO_INSTALL, snippet: { where: TERMINAL_HERE, lang: 'sh', code: 'claude mcp add kition -- npx -y @kition/cli mcp --workspace "$PWD"' } },
      {
        label: 'Without Node.js',
        snippet: {
          where: 'terminal',
          lang: 'sh',
          code: `# macOS and Linux: into ~/.kition/bin/kition
${CLI_INSTALL_SH}
# Windows (PowerShell): into %USERPROFILE%\\.kition\\bin\\kition.exe
${CLI_INSTALL_PS1}
# then
kition agent add claude           # or codex, cursor`,
        },
      },
    ],
  }
}

/** The DeepSeek Harness plugin (kition-sdk plugins/deepseek-harness/kition-kits/README.md, "dsh plugin --profile web add @kition/dsh-kits"). */
export const DSH_PLUGIN = 'dsh plugin --profile <profile> add @kition/dsh-kits'

/** `kition mcp` by hand on one folder, for any MCP client (kition-sdk docs/sdk/agent.md, "By hand"). */
export const MCP_BY_HAND = 'kition mcp --workspace <folder>'

/** The Claude Code plugin (kition-sdk plugins/claude-code/kition-kits/README.md). */
export const CLAUDE_PLUGIN = `# from a kition-sdk checkout
claude plugin marketplace add ./plugins/claude-code
claude plugin install kition-kits@kition`

/** The prompt a person pastes into Claude Code, Cursor or Codex so the agent sets itself up. */
export function agentPrompt(): string {
  return `Set up the Kition SDK kit tools (an MCP server) for this project, then use them for the files they cover.

1. Read ${DEV_ORIGIN}/agents.md (setup for each client) and ${DEV_ORIGIN}/skill/SKILL.md (how to use the tools).
2. Get the kition command with \`npm install -g @kition/cli\` (Node.js ${CLI_NODE} or later). ${CLI_RUNS_ON} Nothing is compiled; each kit downloads into ~/.kition/kits the first time a file of it is opened. Without installing, the server is \`npx -y @kition/cli mcp\`; without Node.js, install kition with \`${CLI_INSTALL_SH}\` (macOS, Linux) or \`${CLI_INSTALL_PS1}\` (Windows PowerShell).
3. Register it as the stdio MCP server "kition" in this client: \`kition agent add claude\` (or codex, cursor) in this project's folder, or by hand the command \`kition mcp --workspace <this project's absolute path>\`. Show me the config change before you make it, and ask before you edit a file outside this project.
4. Check that it starts and lists its tools: kit_inspect, which installs a kit the first time you call it on one of its files, and note_*, sheet_* and so on for the kits already installed (or one kit_* set with --unified).
5. When you edit a file with it: _inspect it first, find real command ids with _commands, change it with _run, then call _check and fix what it reports. With drafts on, finish with _draft_ready and never merge: I review and merge.

${PUBLISHED_LINE} kition installs each one the first time a file of it is opened.
Machine-readable docs: ${DEV_ORIGIN}/llms.txt (index), ${DEV_ORIGIN}/llms-full.txt (the docs, the way-in pages and every agent skill in one file), ${DEV_ORIGIN}/commands.jsonl (the agent commands of the kits in the command reference), ${DEV_ORIGIN}/skill/SKILL.md (agent skill).`
}
