import { CLI_INSTALL_PS1, CLI_INSTALL_SH, CLI_NODE, DSH_KITS_VERSION, KIT_VERSIONS } from '../kits/sdk-release'
import { DSH_PLUGIN } from '../kits/agent-setup'
import { CHECK_LOOP, DRAFTS_CLI, TOOLS_PER_KIT, TOOLS_UNIFIED } from '../kits/dev-snippets'
import { KITS } from '../kits/kits'

/**
 * kition.ai/agents: the kits in the agent a person already uses (owner 2026-12-09: the people who
 * add Kition to Claude Code, Codex, Cursor or DeepSeek Harness are agent users, not developers, so
 * these pages are on kition.ai; developer.kition.ai keeps embedding, scripts and the reference).
 * English and Simplified Chinese. Every command, option and behaviour is one kition-sdk's
 * docs/sdk/cli.md, docs/sdk/agent.md or the plugins' READMEs state at the release tag.
 */

export const AGENT_LOCALES = ['en', 'zh-CN'] as const
export type AgentLocale = (typeof AGENT_LOCALES)[number]

export const AGENT_SLUGS = ['', 'claude-code', 'codex', 'cursor', 'deepseek-harness', 'mcp', 'kition'] as const
export type AgentSlug = (typeof AGENT_SLUGS)[number]

/** The page's address: /agents, /agents/<slug>, and the same under /zh-CN. */
export function agentPath(locale: AgentLocale, slug: AgentSlug = ''): string {
  return `${locale === 'en' ? '' : `/${locale}`}/agents${slug ? `/${slug}` : ''}`
}

/** The locale and page of an address, or null when it is no agents page. */
export function parseAgentPath(pathname: string): { locale: AgentLocale; slug: AgentSlug } | null {
  const m = /^(?:\/(zh-CN))?\/agents(?:\/([a-z-]+))?\/?$/.exec(pathname)
  if (!m) return null
  const slug = (m[2] ?? '') as AgentSlug
  if (!AGENT_SLUGS.includes(slug)) return null
  return { locale: m[1] === 'zh-CN' ? 'zh-CN' : 'en', slug }
}

const N = KITS.length

/** One code block: where it goes and the code. */
export interface Snip {
  where: string
  code: string
}

/** A titled step with an optional command or code block. */
export interface Step {
  title: string
  text: string
  snip?: Snip
}

export interface AgentPageCopy {
  /** The nav and card name. */
  name: string
  /** One line on the hub's card. */
  card: string
  /** The command on the hub's card. */
  cardCommand: string
  title: string
  description: string
  eyebrow: string
  h1: string
  lede: string
  /** "Set it up": numbered steps. */
  steps: Step[]
  /** Other ways, each folded under its label. */
  alternatives?: { label: string; snip: Snip }[]
  /** Free sections: a heading and paragraphs, with an optional code block or table. */
  sections: { heading: string; paras: string[]; snip?: Snip; table?: { head: string[]; rows: string[][] }; list?: string[] }[]
}

const FOLDER = '/absolute/path/to/folder'
const INSTALL_NPM = `npm install -g @kition/cli`

/** Things to ask an agent once the kits are in (the same in every agent). */
const TRY_EN = [
  'Open Q3-report.docx and add a one-paragraph summary at the top, then check the file.',
  'In budget.xlsx, add a totals row with formulas and a column chart of it.',
  'Make a five-slide deck from notes.md as deck.pptx, as a draft I can review.',
  'Resize poster.psd to 1080 × 1080 and export it as a PNG.',
]
const TRY_ZH = [
  '打开 Q3-report.docx，在开头加一段摘要，然后检查一下文件。',
  '在 budget.xlsx 里加一行带公式的合计，再根据它画一张柱状图。',
  '把 notes.md 做成五页的 deck.pptx，改成草稿，我来审。',
  '把 poster.psd 改成 1080 × 1080，导出成 PNG。',
]

function common(locale: AgentLocale) {
  const zh = locale === 'zh-CN'
  return {
    install: {
      title: zh ? '安装 kition' : 'Install kition',
      text: zh
        ? `需要 Node.js ${CLI_NODE} 或更高版本，不用编译。没有 Node.js 的话，用下面「其他方式」里的安装脚本。`
        : `Node.js ${CLI_NODE} or later; nothing to compile. Without Node.js, use the install script under Other ways.`,
      snip: { where: 'terminal', code: INSTALL_NPM },
    } satisfies Step,
    noNode: {
      label: zh ? '没有 Node.js' : 'Without Node.js',
      snip: { where: 'terminal', code: `# macOS, Linux\n${CLI_INSTALL_SH}\n# Windows (PowerShell)\n${CLI_INSTALL_PS1}` },
    },
    tryIt: {
      heading: zh ? '然后，直接跟你的 Agent 说' : 'Then just ask',
      paras: [
        zh
          ? `第一次打开某种文件时，对应的 kit 会自动下载（存在 ~/.kition/kits，所有 Agent 共用）。${N} 个 kit 涵盖文档、表格、幻灯片、PDF、图片、矢量图、视频、CAD 等。`
          : `The first time your agent opens a file of a kind, its kit downloads into ~/.kition/kits, which every agent on the machine shares. ${N} kits cover documents, spreadsheets, slides, PDF, images, vectors, video, CAD and more.`,
      ],
      list: zh ? TRY_ZH : TRY_EN,
    },
    drafts: {
      heading: zh ? '改动先进草稿，由你决定' : 'Drafts: you decide',
      paras: [
        zh
          ? '让 Agent「改成草稿」（或者启动服务时加 --drafts），它的改动会先放进草稿，存在工作区隐藏的 .kition/data/ 里，原文件不动。你对比之后再合并或丢弃。合并和丢弃不是 Agent 的工具，只有你能做。'
          : 'Ask for a draft (or start the server with --drafts) and the agent’s edits go to a draft, kept in the workspace’s hidden .kition/data/ folder; the file stays as it is. You compare, then merge or discard. Merge and discard are not tools an agent has: only you run them.',
      ],
      snip: { where: 'terminal', code: DRAFTS_CLI },
    },
    trouble: {
      heading: zh ? '不工作？' : 'Not working?',
      paras: [
        zh
          ? 'kition doctor 会依次检查：kition 版本、Kition 主目录、PATH、kit 索引、每个已安装的 kit 能否启动，以及哪些 Agent 注册了 kition。每个失败项后面都会给出修复命令。'
          : 'kition doctor checks kition’s version, its home, the PATH, the kit index, whether each installed kit starts, and which agents have kition registered. Each failed check ends with the command that fixes it.',
      ],
      snip: { where: 'terminal', code: 'kition doctor' },
    },
  }
}

function clientPage(locale: AgentLocale, id: 'claude-code' | 'codex' | 'cursor'): AgentPageCopy {
  const zh = locale === 'zh-CN'
  const c = common(locale)
  const name = { 'claude-code': 'Claude Code', codex: 'Codex', cursor: 'Cursor' }[id]
  const add = { 'claude-code': 'kition agent add claude', codex: 'kition agent add codex', cursor: 'kition agent add cursor' }[id]
  const where = {
    'claude-code': zh
      ? '在项目文件夹里运行：它会为这个文件夹注册 kition mcp（Claude Code 的 local 作用域），并打印它执行了什么。在 Claude Code 里输入 /mcp，可以看到服务有没有启动。'
      : 'Run it in your project folder: it registers kition mcp for that folder (Claude Code’s local scope) and prints what it ran. /mcp in Claude Code shows whether the server started.',
    codex: zh
      ? 'Codex 的 MCP 服务是按用户保存的（~/.codex/config.toml），所以在哪里运行都可以；kition 编辑的是 Codex 当前工作的文件夹。'
      : 'Codex keeps MCP servers for your user, in ~/.codex/config.toml, so run it anywhere; kition edits the folder Codex works in.',
    cursor: zh
      ? '在项目文件夹里运行：它把服务合并进项目的 .cursor/mcp.json，文件里其他内容原样保留。Cursor 会自动填入 ${workspaceFolder}。'
      : 'Run it in your project folder: it merges the server into the project’s .cursor/mcp.json and leaves the rest of the file as it is. Cursor fills in ${workspaceFolder}.',
  }[id]
  const byHand: Snip = {
    'claude-code': { where: 'terminal', code: 'claude mcp add kition -- kition mcp --workspace "$PWD"' },
    codex: { where: '~/.codex/config.toml', code: `[mcp_servers.kition]\ncommand = "kition"\nargs = ["mcp", "--workspace", "${FOLDER}"]` },
    cursor: { where: '.cursor/mcp.json', code: `{\n  "mcpServers": {\n    "kition": { "command": "kition", "args": ["mcp", "--workspace", "\${workspaceFolder}"] }\n  }\n}` },
  }[id]
  const npx: Snip = {
    'claude-code': { where: 'terminal', code: 'claude mcp add kition -- npx -y @kition/cli mcp --workspace "$PWD"' },
    codex: { where: '~/.codex/config.toml', code: `[mcp_servers.kition]\ncommand = "npx"\nargs = ["-y", "@kition/cli", "mcp", "--workspace", "${FOLDER}"]` },
    cursor: { where: '.cursor/mcp.json', code: `{\n  "mcpServers": {\n    "kition": { "command": "npx", "args": ["-y", "@kition/cli", "mcp", "--workspace", "\${workspaceFolder}"] }\n  }\n}` },
  }[id]
  const sections: AgentPageCopy['sections'] = [c.tryIt, c.drafts]
  if (id === 'claude-code') {
    sections.push({
      heading: zh ? 'Claude Code 插件' : 'The Claude Code plugin',
      paras: [
        zh
          ? '插件会在项目文件夹上启动同一个服务（所有 kit 共用一套工具），并带上每个 kit 的编辑技能，以及审草稿的命令：/kition-kits:drafts-list、drafts-compare、drafts-merge、drafts-discard。插件的启动器是 POSIX shell 脚本（macOS、Linux）；Windows 上请用 kition agent add claude。'
          : 'The plugin starts the same server on your project folder with one tool set for every kit, adds an editing skill for each kit, and gives you draft commands: /kition-kits:drafts-list, drafts-compare, drafts-merge and drafts-discard. Its launcher is a POSIX shell script (macOS and Linux); on Windows use kition agent add claude.',
      ],
      snip: { where: zh ? 'terminal · kition-sdk 仓库里' : 'terminal · in a kition-sdk checkout', code: 'claude plugin marketplace add ./plugins/claude-code\nclaude plugin install kition-kits@kition' },
    })
  }
  sections.push(c.trouble)
  return {
    name,
    card: {
      'claude-code': zh ? '在项目文件夹里运行，注册到这个文件夹；也有 Claude Code 插件。' : 'Run it in your project folder; there is a Claude Code plugin too.',
      codex: zh ? 'Codex 按用户保存 MCP 服务，在哪里运行都可以。' : 'Codex keeps the server for your user, in ~/.codex/config.toml.',
      cursor: zh ? '在项目文件夹里运行，写入 .cursor/mcp.json。' : 'Run it in your project folder: it adds the server to .cursor/mcp.json.',
    }[id],
    cardCommand: add,
    title: zh ? `在 ${name} 里使用 Kition：编辑 docx、xlsx、pptx、PDF、PSD` : `Kition in ${name}: edit docx, xlsx, pptx, PDF and PSD files`,
    description: zh
      ? `两条命令让 ${name} 用上 Kition 的 ${N} 个 kit：打开、编辑、检查 Word、Excel、PowerPoint、PDF、PSD 等文件，改动可以先进草稿由你合并。免费，不需要密钥。`
      : `Two commands give ${name} Kition’s ${N} kits: it opens, edits and checks Word, Excel, PowerPoint, PDF, PSD and other files with the kits’ own commands, and can leave its edits as drafts you merge. Free, no key.`,
    eyebrow: zh ? `Agent · ${name}` : `Agents · ${name}`,
    h1: zh ? `在 ${name} 里编辑专业文件` : `Pro files, in ${name}`,
    lede: zh
      ? `装上 kition，注册到 ${name}。之后它就能用每个 kit 自己的命令打开、编辑、检查文件，而不是去猜文件格式。`
      : `Install kition, register it with ${name}, and it opens, edits and checks files with each kit’s own commands, instead of guessing at file formats.`,
    steps: [
      c.install,
      { title: zh ? `注册到 ${name}` : `Add it to ${name}`, text: where, snip: { where: 'terminal', code: add } },
      { title: zh ? '开始用' : 'Ask', text: zh ? '让它打开、编辑并检查一个文件。' : 'Have it open, edit and check a file.', snip: { where: zh ? '提示词' : 'prompt', code: (zh ? TRY_ZH : TRY_EN)[0] } },
    ],
    alternatives: [
      { label: zh ? '手动注册' : 'By hand', snip: byHand },
      { label: zh ? '不安装（npx）' : 'Without installing (npx)', snip: npx },
      c.noNode,
    ],
    sections,
  }
}

function hub(locale: AgentLocale): AgentPageCopy {
  const zh = locale === 'zh-CN'
  return {
    name: zh ? 'Agent' : 'Agents',
    card: '',
    cardCommand: '',
    title: zh ? '给你的 AI Agent 装上 Kition：Claude Code、Codex、Cursor、DeepSeek Harness' : 'Kition for your AI agent: Claude Code, Codex, Cursor, DeepSeek Harness',
    description: zh
      ? `让你正在用的 Agent 打开、编辑、检查 ${N} 种专业文件（docx、xlsx、pptx、PDF、PSD、SVG、DXF 等），用的是 kit 自己的命令和检查，改动可以先进草稿由你合并。免费，不需要密钥。`
      : `Let the agent you already use open, edit and check ${N} kinds of professional file (docx, xlsx, pptx, PDF, PSD, SVG, DXF and more) with each kit’s own commands and checks, and leave drafts you merge. Free, no key.`,
    eyebrow: zh ? 'Agent' : 'Agents',
    h1: zh ? '让你的 Agent 编辑专业文件' : 'Give your agent real files',
    lede: zh
      ? '装一次 kition，注册到你用的 Agent。之后 Word、Excel、PowerPoint、PDF、Photoshop 这类文件，它都能用 kit 自己的引擎去改：改完让 kit 检查一遍，或者先放进草稿给你审。'
      : 'Install kition once and add it to the agent you use. Word, Excel, PowerPoint, PDF and Photoshop files then go through each kit’s own engine: the agent edits with real commands, has the kit check its work, and can leave a draft for you to review.',
    steps: [],
    sections: [
      {
        heading: zh ? '你的 Agent 能做什么' : 'What your agent can do',
        paras: [],
        list: zh
          ? [
              `打开 ${N} 种文件：文档、表格、幻灯片、PDF、图片、矢量图、版式、界面设计、视频、动效、CAD、3D 场景、白板、笔记、数据表、网页。`,
              '用 kit 真实的命令去改，不是生成一份相似的文件：命令的 id 和参数都来自 kit 本身。',
              '改完让 kit 自己检查（_check），按错误码修，直到没有问题。',
              '改动先进草稿：原文件不动，由你对比、合并或丢弃。',
              '所有 Agent 共用一个 kit 仓库：kit 装一次，Claude Code、Codex、Cursor、DeepSeek Harness 都能用。',
            ]
          : [
              `Open ${N} kinds of file: documents, spreadsheets, slides, PDF, images, vectors, layouts, interface designs, video, motion, CAD, 3D scenes, whiteboards, notes, tables and web pages.`,
              'Edit with the kit’s real commands, not by writing a look-alike file: command ids and parameters come from the kit.',
              'Have the kit check its work (_check) and fix what it reports, by error code, until it is clean.',
              'Work in a draft: the file stays as it is until you compare and merge it, or discard it.',
              'One kit store for every agent: a kit installed once serves Claude Code, Codex, Cursor and DeepSeek Harness alike.',
            ],
      },
      {
        heading: zh ? '在 Kition Desktop 里' : 'Inside Kition Desktop',
        paras: zh
          ? [
              'Kition Desktop 也能用你电脑上已有的 Agent。在 AI 对话里选 Codex、Claude Code、Gemini 或 Grok，代替 Kition 自带的 Agent。它们用自己的登录和模型，并且已经接好 kit 的工具，不用另外安装 kition。',
              '在“设置 › 本地智能体”里可以看到装了哪些、选默认的 Agent，还可以选 Kition 自带的 Agent 怎么改文档：直接编辑，或者先出草稿。你电脑上的 Agent 总是直接编辑。',
            ]
          : [
              'Kition Desktop works with the agents already on your computer. In AI Chat, choose Codex, Claude Code, Gemini or Grok instead of Kition’s own agent. Each keeps its own sign-in and model, and has the kits’ tools without installing kition.',
              'Settings › Local agents shows which ones are installed, sets the default, and sets how Kition’s own agent edits a document: Edit directly, or Draft first. The agents on your computer always edit directly.',
            ],
      },
      {
        heading: zh ? '怎么运作' : 'How it works',
        paras: zh
          ? [
              '你的 Agent 启动 kition mcp，这是一个 MCP 服务，只管一个工作区文件夹。它启动每个 kit 的无头引擎，并把 kit 的工具交给 Agent。工作区之外的路径一律拒绝，也不需要打开 Kition 应用。',
              '想看 Agent 实时改？kition gateway 会在浏览器里用 kit 自己的编辑器打开工作区文件；同一个文件夹上的 kition mcp 会转给它，Agent 的每一步都会出现在编辑器里。',
            ]
          : [
              'Your agent starts kition mcp, an MCP server on one workspace folder. It launches each kit’s headless engine and hands the agent the kit’s tools. Paths outside the folder are refused, and no Kition app has to run.',
              'Want to watch? kition gateway opens a workspace file in its kit’s own editor in your browser; a kition mcp on the same folder relays to it, so each of the agent’s edits appears in the editor as it happens.',
            ],
      },
    ],
  }
}

function dsh(locale: AgentLocale): AgentPageCopy {
  const zh = locale === 'zh-CN'
  const c = common(locale)
  return {
    name: 'DeepSeek Harness',
    card: zh ? '插件 @kition/dsh-kits：kit 的编辑器开在侧边栏，Agent 的改动实时可见，每轮结束给出审阅卡片。' : 'Its plugin, @kition/dsh-kits: the kits’ editors in its sidebar, the agent’s edits live, a review card after each turn.',
    cardCommand: DSH_PLUGIN.replace('<profile>', 'web'),
    title: zh ? 'DeepSeek Harness 插件 @kition/dsh-kits：在 DeepSeek Harness 里用 Kition 编辑文件' : 'Kition in DeepSeek Harness: the @kition/dsh-kits plugin',
    description: zh
      ? `一个插件把 Kition 的 ${N} 个 kit 装进 DeepSeek Harness：编辑器开在右侧边栏，Agent 的改动实时出现，每轮结束有审阅卡片，草稿由你合并。自带 kition，免费。`
      : `One plugin puts Kition’s ${N} kits in DeepSeek Harness: their editors in its right sidebar, the agent’s edits live, a review card after each turn, drafts you merge. Its own kition included. Free.`,
    eyebrow: `DeepSeek Harness · @kition/dsh-kits ${DSH_KITS_VERSION}`,
    h1: zh ? '在 DeepSeek Harness 里用 Kition' : 'Kition, inside DeepSeek Harness',
    lede: zh
      ? `一个插件，${N} 个 kit 全部就位：它们的编辑器开在 DeepSeek Harness 的右侧边栏；DeepSeek Harness 的 Agent 用 kit 的工具创建、查看、编辑、检查同样的文件。Agent 改一个已经打开的文件时，编辑器里会实时显示。不需要运行 Kition 应用。`
      : `One plugin puts all ${N} kits in DeepSeek Harness: their editors open in its right sidebar, and its agents create, inspect, edit and check the same files with the kits’ tools. An agent’s edit of an open file appears in the editor as it happens. No Kition app needs to run.`,
    steps: [
      {
        title: zh ? '网页版：装进你运行的 profile' : 'Web: add it to the profile you run',
        text: zh
          ? '浏览器界面用 web profile。需要 Node.js 24.9 或更高版本，并且 PATH 上有 pnpm。装完重启正在运行的 profile。'
          : 'web is the browser UI’s profile. Needs Node.js 24.9 or later and pnpm on the PATH. Restart a running profile after adding it.',
        snip: { where: 'terminal', code: DSH_PLUGIN.replace('<profile>', 'web') },
      },
      {
        title: zh ? '桌面版：从插件页安装' : 'Desktop: from the Plugins page',
        text: zh ? '插件 → 添加插件 → 输入 @kition/dsh-kits → 安装 → 立即启用，然后重启应用。' : 'Plugins → Add plugin → @kition/dsh-kits → Install → Enable now, then start the app again.',
      },
      {
        title: zh ? '开始用' : 'Ask',
        text: zh ? '在文件树里点开一个 kit 文件，或者直接让 Agent 改。' : 'Click a kit file in the file tree, or just ask the agent to edit one.',
        snip: { where: zh ? '提示词' : 'prompt', code: (zh ? TRY_ZH : TRY_EN)[2] },
      },
    ],
    sections: [
      {
        heading: zh ? '插件带来什么' : 'What it adds',
        paras: [],
        list: zh
          ? [
              '侧边栏里的编辑器：在文件树里点开 .ktable、.kslide、.kdesign、.psd、.dxf 等文件，就会在对应 kit 的编辑器里以标签页打开。DeepSeek Harness 自己能预览的类型（.md、.docx、.xlsx、.pptx、.pdf 等）在「打开方式」里选 Kition，也可以在设置里改成默认用 Kition 打开。编辑器跟随 DeepSeek Harness 的主题和语言（中文、英文）。',
              'Agent 的改动实时可见：Agent 拿到 KHP 工具（kit_inspect、_commands、_run、_check、_query、_export、_create 以及草稿工具），按文件扩展名路由到对应的 kit。已经打开的文件直接在编辑器里改，每一步都进编辑历史；没打开的文件会弹出一个小的实时窗口，让你看着它改。',
              '每轮结束的审阅卡片：这一轮改过的每个 kit 文件都会在对话里出一张卡片，有草稿的预览图、新增、修改、删除了哪些对象，以及当前状态。「合并」「丢弃」是给你的按钮，不是 Agent 的工具。',
              '草稿由你审：Agent 的草稿不动原文件。编辑器顶部会出现横幅，显示对比和前后预览图；在对话里输入 /drafts-list、/drafts-compare、/drafts-merge、/drafts-discard 也行，这些命令只有你输入才会执行。',
              '每个 kit 一个技能（<kit>-editing）：包括这个 kit 的文档结构、对象怎么定位、工作流程（查看、找命令、小步执行、检查、修复）和示例。',
            ]
          : [
              'The kits’ editors in the sidebar: click a .ktable, .kslide, .kdesign, .psd, .dxf or any other kit file in the file tree and it opens in its kit’s editor, in a tab. For the types DeepSeek Harness previews itself (.md, .docx, .xlsx, .pptx, .pdf, …) the kit is under Open with, or first when you set it so. The editor follows DeepSeek Harness’s theme and language (English and Chinese).',
              'The agent’s edits, live: the agents get the KHP tools (kit_inspect, _commands, _run, _check, _query, _export, _create and the draft tools), routed to the right kit by the file’s extension. A file open in the editor is edited there, as a step in its history; a file that is not open shows in a small live window while the agent works.',
              'A review card after each turn: each kit file the turn changed gets a card in the chat, with a picture of the draft, the objects created, changed and deleted, and where it stands. Merge and Discard are buttons for you, never an agent’s tool.',
              'Drafts for you to review: an agent’s draft leaves the file as it is. The editor shows a banner with the comparison and pictures before and after; /drafts-list, /drafts-compare, /drafts-merge and /drafts-discard do the same from the chat, and only start when you type them.',
              'A skill per kit, <kit>-editing: how its documents are built, how objects are addressed, the workflow (inspect, find commands, run in small steps, check, fix) and worked examples.',
            ],
      },
      {
        heading: zh ? '设置' : 'Settings',
        paras: [zh ? '在 DeepSeek Harness 的插件页（插件 → @kition/dsh-kits）里，按 profile 保存。' : 'On the plugin’s own page in DeepSeek Harness (Plugins, @kition/dsh-kits), kept in the profile.'],
        table: {
          head: zh ? ['设置', '默认', '作用'] : ['Setting', 'Default', 'What it does'],
          rows: zh
            ? [
                ['实时窗口', '开', 'Agent 改一个没打开的 kit 文件时，在浮动窗口里显示'],
                ['Agent 第一次编辑后打开', '关', '一轮里 Agent 第一次改某个文件后，在右侧边栏打开它（代替浮动窗口）'],
                ['优先打开方式', 'DeepSeek Harness 预览', '.md、.html、.pdf、.docx、.xlsx、.pptx、.csv、.svg 先用 DeepSeek Harness 预览打开，还是先用 Kition 编辑器打开'],
              ]
            : [
                ['Live window', 'on', 'While an agent edits a kit file that is not open, show it in a floating window'],
                ['Open after the agent’s first edit', 'off', 'Open a file in the right sidebar after an agent’s first edit of it in a turn, instead of the floating window'],
                ['Open first in', 'DeepSeek Harness’s preview', 'Which opens a .md, .html, .pdf, .docx, .xlsx, .pptx, .csv or .svg file first: the preview, or the Kition editor'],
              ],
        },
      },
      {
        heading: zh ? '需要知道的' : 'Good to know',
        paras: [],
        list: zh
          ? [
              '插件自带 kition（依赖同版本的 @kition/cli），不需要另外安装。',
              '插件本身约 0.7 MB，自带的 kition 约 14 MB；每个 kit 连同编辑器约 40–70 MB，第一次打开这类文件时从 npm 下载（国内会自动退到 npmmirror 镜像）。',
              'kit 仓库 ~/.kition 是机器上所有 kition 共用的：给 Claude Code 装过的 kit，这里不用再装。',
              '支持 DeepSeek Harness 0.2.2-rc.2 及之后所有的 0.2.x 版本；超出这个范围时，dsh plugin add 会拒绝安装。',
            ]
          : [
              'The plugin brings its own kition (it depends on @kition/cli at its own version); nothing else to install.',
              'The plugin takes about 0.7 MB and its kition about 14 MB; each kit with its editor about 40 to 70 MB, downloaded from npm (or its mirror) the first time a file of it is opened.',
              'The kit store, ~/.kition, is shared by every kition on the machine: a kit installed for Claude Code is installed here too.',
              'It supports DeepSeek Harness 0.2.2-rc.2 and every later 0.2.x; outside that range dsh plugin add refuses it.',
            ],
      },
    ],
  }
}

function mcp(locale: AgentLocale): AgentPageCopy {
  const zh = locale === 'zh-CN'
  const c = common(locale)
  return {
    name: zh ? '任意 MCP 客户端' : 'Any MCP client',
    card: zh ? '一个 stdio 服务，只管一个工作区文件夹。把这条命令注册到你的客户端。' : 'A stdio server on one workspace folder: register this command with your client.',
    cardCommand: 'kition mcp --workspace <folder>',
    title: zh ? 'Kition MCP 服务：任意 MCP 客户端都能编辑专业文件' : 'Kition over MCP: professional files for any MCP client',
    description: zh
      ? `kition mcp 是一个 stdio MCP 服务，把 ${N} 个 kit 的工具交给 Claude Desktop 或任意 MCP 客户端：inspect、commands、run、check、query、batch、export、create，以及草稿。免费，不需要密钥。`
      : `kition mcp is a stdio MCP server that gives Claude Desktop or any MCP client the tools of ${N} kits: inspect, commands, run, check, query, batch, export, create and drafts. Free, no key.`,
    eyebrow: zh ? 'Agent · MCP' : 'Agents · MCP',
    h1: zh ? '一个 MCP 服务，所有 kit' : 'One MCP server, every kit',
    lede: zh
      ? '任何支持 MCP 的客户端都可以：注册 kition mcp，指定一个工作区文件夹。它只读写这个文件夹，kit 在第一次用到时安装。'
      : 'Any client that speaks MCP: register kition mcp on one workspace folder. It reads and writes that folder only, and installs each kit the first time it is needed.',
    steps: [
      c.install,
      {
        title: zh ? '注册到客户端' : 'Register it with your client',
        text: zh ? '用绝对路径。客户端在 PATH 上找不到 kition 的话，command 写 kition 的绝对路径。' : 'Use absolute paths. If the client does not find kition on its PATH, give kition’s absolute path as the command.',
        snip: { where: 'claude_desktop_config.json · .mcp.json', code: `{\n  "mcpServers": {\n    "kition": { "command": "kition", "args": ["mcp", "--workspace", "${FOLDER}"] }\n  }\n}` },
      },
    ],
    alternatives: [{ label: zh ? '不安装（npx）' : 'Without installing (npx)', snip: { where: 'mcpServers', code: `"kition": { "command": "npx", "args": ["-y", "@kition/cli", "mcp", "--workspace", "${FOLDER}"] }` } }, c.noNode],
    sections: [
      {
        heading: zh ? '工具' : 'The tools',
        paras: [
          zh
            ? '默认情况下，每个 kit 有自己的一套工具，名字带 kit 的前缀；加 --unified 则所有 kit 共用一套，按文件扩展名路由。客户端对工具数量有限制时，用 --unified。'
            : 'By default each kit adds its own set of tools, named by its prefix; with --unified one set serves every kit, routed by the file’s extension. Choose --unified when your client limits tools.',
        ],
        snip: { where: 'tools/list', code: `${TOOLS_PER_KIT}\n\n${TOOLS_UNIFIED}` },
      },
      {
        heading: zh ? '循环：查看、执行、检查' : 'The loop: inspect, run, check',
        paras: [zh ? '告诉 Agent 每次修改后都调用 _check，先修错误再修警告，按 code 匹配，不按消息文字匹配。' : 'Tell your agent to call _check after every edit and fix what it reports, errors first, matching on code rather than the message.'],
        snip: { where: 'SKILL.md', code: CHECK_LOOP },
      },
      c.drafts,
      {
        heading: zh ? '选项' : 'Options',
        paras: [],
        list: zh
          ? [
              '--workspace <folder>：它唯一读写的文件夹；不写时就是启动时所在的文件夹。',
              '--unified：所有 kit 共用一套工具。',
              '--drafts：改动默认进草稿。',
              '--sandbox：每个 kit 进程都跑在操作系统的沙箱里（macOS、Linux）。',
              '--no-install：不自动安装 kit。',
              'kition mcp --schemas：打印每个工具参数和结果的 JSON Schema。',
            ]
          : [
              '--workspace <folder>: the only folder it reads or writes; the folder it starts in when left out.',
              '--unified: one tool set for every kit.',
              '--drafts: edits go to drafts by default.',
              '--sandbox: every kit process in the operating system’s sandbox (macOS, Linux).',
              '--no-install: no automatic kit installs.',
              'kition mcp --schemas: every tool’s argument and result JSON Schema.',
            ],
      },
      c.trouble,
    ],
  }
}

function kitionCli(locale: AgentLocale): AgentPageCopy {
  const zh = locale === 'zh-CN'
  const c = common(locale)
  return {
    name: zh ? 'kition 命令' : 'The kition command',
    card: zh ? '像 Docker 拉镜像一样拉 kit：装一次，所有 Agent 共用。' : 'Pull kits like Docker pulls images: install once, every agent uses them.',
    cardCommand: 'kition kit install doc sheet slide',
    title: zh ? 'kition 命令：像 Docker 一样安装和运行 kit' : 'The kition command: install and run kits, as Docker does images',
    description: zh
      ? 'kition 是一个很小的程序，本身不含任何 kit。它从 kit 索引把 kit 装进本地仓库，再给你的 Agent 运行起来，用法和 Docker 拉取、运行镜像一样。支持 macOS、Linux、Windows，免费。'
      : 'kition is one small program with no kit inside: it installs kits from the kit index into a local store and runs them for your agent, as Docker pulls and runs images. macOS, Linux and Windows. Free.',
    eyebrow: zh ? 'Agent · kition 命令' : 'Agents · the kition command',
    h1: zh ? '拉取 kit，交给 Agent 运行' : 'Pull a kit. Your agent runs it.',
    lede: zh
      ? 'kition 本身不含任何 kit。你需要时它才从 kit 索引下载（或者 Agent 第一次打开某类文件时自动下载），装进 ~/.kition/kits。机器上的所有 Agent 都用这一份。'
      : 'kition has no kit inside. It downloads kits from the kit index when you ask, or when your agent first opens a file of theirs, into ~/.kition/kits, which every agent on the machine uses.',
    steps: [
      c.install,
      { title: zh ? '装几个 kit（也可以不装，用到时自动装）' : 'Pull kits (or let your agent do it on first use)', text: zh ? '加 --all 安装这台机器能用的全部 kit。' : '--all installs every kit for this machine.', snip: { where: 'terminal', code: 'kition kit install doc sheet slide' } },
      { title: zh ? '注册到你的 Agent' : 'Add it to your agent', text: zh ? '可选 claude、codex、cursor；其他客户端见「任意 MCP 客户端」。' : 'claude, codex or cursor; any other client: Any MCP client.', snip: { where: 'terminal', code: 'kition agent add claude' } },
    ],
    alternatives: [c.noNode],
    sections: [
      {
        heading: zh ? '如果你熟悉 Docker' : 'If you know Docker',
        paras: [zh ? '对应关系到这里为止：kit 是系统里的普通进程，不是容器（--sandbox 会把它放进操作系统的沙箱）；一个 gateway 只服务一个工作区，不是整台机器。' : 'The likeness ends there: a kit runs as a process of your system, not in a container (--sandbox puts it in the operating system’s sandbox), and a gateway serves one workspace, not the whole machine.'],
        table: {
          head: ['Docker', 'kition', zh ? '是什么' : 'What it is'],
          rows: zh
            ? [
                ['镜像', 'kit', '一种文件的引擎、编辑器和 Agent 工具'],
                ['镜像仓库（registry）', 'kit 索引 @kition/kits', '所有 kit 和版本，kit 本身是 npm 包'],
                ['docker pull', 'kition kit install <kit>', '也可以不手动装：第一次打开这类文件时自动安装'],
                ['本地镜像', '~/.kition/kits', 'kit 仓库，这台机器上所有 kition 共用'],
                ['docker run', 'kition mcp · gateway', '在一个工作区文件夹上运行 kit'],
                ['挂载卷', '--workspace <folder>', 'kit 唯一能读写的文件夹'],
                ['Docker Desktop', 'Kition Desktop', '带窗口的应用：kit 的编辑器和 agent 在一处，不用敲命令'],
              ]
            : [
                ['an image', 'a kit', 'One kind of file’s engine, editor and agent tools'],
                ['a registry', 'the kit index, @kition/kits', 'Every kit and version; the kits are npm packages'],
                ['docker pull', 'kition kit install <kit>', 'Or nothing: a kit installs the first time a file of it is opened'],
                ['the local images', '~/.kition/kits', 'The kit store, shared by every kition on the machine'],
                ['docker run', 'kition mcp · gateway', 'The kits running on one workspace folder'],
                ['a mounted volume', '--workspace <folder>', 'The only folder the kits read and write'],
                ['Docker Desktop', 'Kition Desktop', 'The app with a window: the kits’ editors and an agent in one place'],
              ],
        },
      },
      {
        heading: zh ? '日常用到的命令' : 'The commands you will use',
        paras: [],
        table: {
          head: zh ? ['命令', '作用'] : ['Command', 'What it does'],
          rows: zh
            ? [
                ['kition kit list', '索引里有哪些 kit、装了哪些，正在用的版本和最新版本'],
                ['kition kit install <kit>…', '安装 kit；写 <kit>@<version> 会固定到这个版本'],
                ['kition kit upgrade', '把所有 kit 升到最新'],
                ['kition kit remove <kit>', '删除这个 kit 的所有版本'],
                ['kition agent add <claude|codex|cursor>', '把 kition 注册成这个 Agent 的 MCP 服务'],
                ['kition agent list', '哪些 Agent 注册了 kition'],
                ['kition gateway --workspace <folder> --open', '在浏览器里用 kit 的编辑器打开文件，看 Agent 实时改'],
                ['kition doctor', '出问题时运行，每个失败项都会给出修复命令'],
              ]
            : [
                ['kition kit list', 'The kits in the index and those installed, the version in use and the newest'],
                ['kition kit install <kit>…', 'Install kits; <kit>@<version> pins that version'],
                ['kition kit upgrade', 'Move every kit to its newest version'],
                ['kition kit remove <kit>', 'Remove every version of a kit'],
                ['kition agent add <claude|codex|cursor>', 'Register kition as the agent’s MCP server'],
                ['kition agent list', 'Where kition is registered'],
                ['kition gateway --workspace <folder> --open', 'Open files in their kits’ editors in your browser and watch the agent’s edits live'],
                ['kition doctor', 'When something is wrong: each failed check ends with the command that fixes it'],
              ],
        },
        snip: {
          where: 'terminal',
          code: `$ kition kit list\nKIT     NAME    INSTALLED  EDITOR     LATEST  FILES\n…\nnote    Note    ${KIT_VERSIONS.note}      installed  ${KIT_VERSIONS.note}   .md .markdown\n…\nslide   Slide   -          none       ${KIT_VERSIONS.slide}   .kslide .pptx\n…`,
        },
      },
      {
        heading: zh ? '从哪里下载' : 'Where kits come from',
        paras: [
          zh
            ? 'kit 和 kition 都来自 npm：先试 KITION_NPM_REGISTRY，再试你 .npmrc 里配的源，然后是 registry.npmjs.org，最后是它在国内的镜像 registry.npmmirror.com。每次下载都会按 kit 索引给出的完整性校验，不管是哪个源下载的。安装脚本不需要管理员权限，也不会改你的 shell 配置。'
            : 'Kits and kition come from npm: KITION_NPM_REGISTRY, then the registry your .npmrc names, then registry.npmjs.org, then its mirror registry.npmmirror.com. Every download is checked against the integrity the kit index gives, whichever registry served it. The installers never ask for administrator rights and never change your shell profile.',
        ],
      },
    ],
  }
}

/** Every page's copy in a locale. */
export function agentPage(locale: AgentLocale, slug: AgentSlug): AgentPageCopy {
  switch (slug) {
    case '':
      return hub(locale)
    case 'claude-code':
    case 'codex':
    case 'cursor':
      return clientPage(locale, slug)
    case 'deepseek-harness':
      return dsh(locale)
    case 'mcp':
      return mcp(locale)
    case 'kition':
      return kitionCli(locale)
  }
}

/** The agents in the order the hub and the side list show them. */
export const AGENT_ORDER: AgentSlug[] = ['claude-code', 'codex', 'cursor', 'deepseek-harness', 'mcp']

/** Words of the pages' frame (side list, buttons), per locale. */
export const AGENT_UI: Record<AgentLocale, { setup: string; other: string; pick: string; agents: string; more: string; inDesktop: string; inDesktopText: string; inDesktopLink: string; forDevelopers: string; forDevelopersText: string; kition: string; language: string; home: string }> = {
  en: {
    setup: 'Set it up',
    other: 'Other ways',
    pick: 'Pick your agent',
    agents: 'Agents',
    more: 'Set it up',
    inDesktop: 'Want to watch it work?',
    inDesktopText: 'Kition Desktop is free and runs Codex, Claude Code, Gemini or Grok in its AI Chat, under the plan you already have with them. The document changes in front of you, and you can edit it too.',
    inDesktopLink: 'Get Kition Desktop',
    forDevelopers: 'Building a product?',
    forDevelopersText: 'Embedding the editors, scripts on a server and the full command reference are on the developer site.',
    kition: 'The kition command',
    language: '中文',
    home: 'Home',
  },
  'zh-CN': {
    setup: '安装',
    other: '其他方式',
    pick: '选择你的 Agent',
    agents: 'Agent',
    more: '查看安装',
    inDesktop: '想看着它干活？',
    inDesktopText: 'Kition Desktop 免费。Codex、Claude Code、Gemini 或 Grok 可以直接在它的 AI Chat 里运行，用你已有的套餐。文档就在你眼前改，你也可以动手改。',
    inDesktopLink: '下载 Kition Desktop',
    forDevelopers: '在做自己的产品？',
    forDevelopersText: '嵌入编辑器、在服务器上跑脚本，以及完整的命令参考，都在开发者站。',
    kition: 'kition 命令',
    language: 'English',
    home: '首页',
  },
}
