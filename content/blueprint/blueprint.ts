import { claim, isShown } from '../claims/claims'
import { SITE_LINKS } from '../site/site-links'

/**
 * The Kition blueprint: the product pages that left kitharness.org when it became the neutral
 * kitharness.org protocol site (decision D27). kition.ai serves them at /blueprint and
 * /blueprint/<slug>, with Simplified Chinese under /zh-CN (the same prefix as the AI topic pages).
 *
 * Product statements follow the claims register (claims.ts). A paragraph, bullet or table row
 * that states a claim not yet true lists it in `requires`, and is left out of the build when
 * that claim is switched off (FLAGS.showLaunch / FLAGS.showLater).
 *
 * Inline text supports `code`, **bold** and [links](/path) (internal) or [links](https://…).
 */
export const BLUEPRINT_LOCALES = ['en', 'zh-CN'] as const
export type BlueprintLocale = (typeof BLUEPRINT_LOCALES)[number]

export const BLUEPRINT_SLUGS = ['', 'why-now', 'architecture', 'data-model', 'commands', 'collaboration', 'integrate', 'open'] as const
export type BlueprintSlug = (typeof BLUEPRINT_SLUGS)[number]

/**
 * The shared commands the Commands chapter counts, in its table's order. How many kits have each,
 * and the other figures the chapter states, are not typed here: text holds `{{name}}` tokens that
 * the page fills from the command snapshot (content/generated/commands, `commandFacts` in
 * dev-commands-data.ts, read by the route's loader when the page is prerendered):
 * `{{kits}}` the kits with commands, `{{agentCommands}}` the commands they offer agents,
 * `{{namedCommands}}` those of them named `namespace.action`, `{{kits:<id>}}` the kits whose
 * catalog has <id> (offered to agents or kept for the editor).
 */
export const SHARED_COMMAND_IDS = [
  'edit.undo',
  'edit.redo',
  'file.render',
  'edit.copy',
  'edit.paste',
  'edit.selectAll',
  'edit.cut',
  'edit.delete',
  'file.inspect',
  'arrange.group',
  'file.export',
  'format.bold',
] as const

/** The figures a page fills its `{{name}}` tokens with. */
export type BlueprintFacts = Record<string, string>

/** A piece of text, optionally shown only while the listed claims are shown. */
export type Gated = string | { text: string; requires: string[] }
export type GatedRow = string[] | { cells: string[]; requires: string[] }

export interface BlueprintSection {
  heading?: string
  paragraphs?: Gated[]
  bullets?: Gated[]
  steps?: Gated[]
  table?: { caption: string; headers: string[]; rows: GatedRow[] }
  links?: Array<{ label: string; href: string }>
  code?: { lang?: string; body: string }
  /** The whole section is left out while any of these claims is switched off. */
  requires?: string[]
}

export interface BlueprintCopy {
  /** Sidebar label. */
  nav: string
  title: string
  summary: string
  body: BlueprintSection[]
}

export interface BlueprintPage {
  slug: BlueprintSlug
  copy: Record<BlueprintLocale, BlueprintCopy>
}

export const BLUEPRINT_UPDATED = '2026-12-22'

export const BLUEPRINT_SITE_COPY: Record<BlueprintLocale, {
  label: string
  htmlLang: string
  ogLocale: string
  nativeName: string
  languageLabel: string
  next: string
  updated: string
  closing: string
}> = {
  en: {
    label: 'Blueprint',
    htmlLang: 'en',
    ogLocale: 'en_US',
    nativeName: 'English',
    languageLabel: 'Language',
    next: 'Next',
    updated: 'Updated',
    closing: 'The protocol itself, the Kit Harness Protocol (KHP), lives at [kitharness.org](https://kitharness.org).',
  },
  'zh-CN': {
    label: '蓝图',
    htmlLang: 'zh-CN',
    ogLocale: 'zh_CN',
    nativeName: '简体中文',
    languageLabel: '语言',
    next: '下一篇',
    updated: '更新于',
    closing: '协议本身，Kit Harness Protocol（KHP），在 [kitharness.org](https://kitharness.org)。',
  },
}

const KITS_16 = 'Board, CAD, Design, Doc, Film, HTML, Mockup, Motion, Music, Note, PDF, Photo, Scene (3D), Sheet, Slide and Table'
const DEV = 'https://developer.kition.ai'
const ONE = 'https://one.kition.ai'

export const BLUEPRINT_PAGES: BlueprintPage[] = [
  {
    slug: '',
    copy: {
      en: {
        nav: 'A new paradigm',
        title: 'A new paradigm',
        summary: 'Seven principles for professional software in the AI era, and how Kition is built on them.',
        body: [
          {
            paragraphs: [
              '**AI will rebuild professional software.** More and more, the one opening, editing and delivering professional files will be an AI agent, with a person judging and approving. Software designed around a person clicking one step at a time was not built for that.',
              'Kition redesigns professional software around seven principles.',
            ],
          },
          {
            heading: '1. Files need a workspace',
            paragraphs: [
              '**Before**: file formats were designed for storage. A .docx is a pile of XML, a .psd is binary layers; formulas, layout and rendering are locked inside desktop apps. AI can only regenerate the whole file or patch XML, without seeing the result or knowing whether it is right.',
              '**Now**: every kind of file gets a **kit**: complete professional software, packaged as a component that both AI and people can use. It gives AI five abilities:',
            ],
            table: {
              caption: 'What a kit gives an AI agent',
              headers: ['Ability', 'When writing code', 'When working on files, the kit provides'],
              rows: [
                ['Observe', 'Read the source', 'Typed objects, the document as JSON, rendered previews'],
                ['Act', 'Edit, run commands', 'Commands with documented parameters, batch edits'],
                ['Execute', 'Compiler, runtime', 'The kit’s own engine recalculates, lays out and renders'],
                ['Verify', 'Tests, type checks', 'The engine reports what is wrong: overflowing text, formula errors…'],
                ['Recover', 'Branches, revert', 'Drafts a person reviews, and a person decides what merges'],
              ],
            },
          },
          {
            heading: '2. AI does, people decide',
            paragraphs: [
              '**Before**: people clicked through every step. AI could draft the first version, but the dozen rounds of revisions after that were still manual.',
              '**Now**: AI does most of the work, and checks and fixes its own output. People look at the comparison and decide. **Merging and discarding are always done by a person; they are never tools AI can call.**',
            ],
          },
          {
            heading: '3. One engine, shared by people and AI',
            paragraphs: [
              '**Before**: AI got a separate stack: have the model write python-docx scripts, patch XML, or click through screenshots. What AI changed was not what people saw.',
              '**Now**: AI and people edit the same document on the same engine. The same script runs in a page, in Node and headless on a server. **What AI changes is exactly what you see and export.**',
            ],
          },
          {
            heading: '4. Your files are yours',
            paragraphs: [
              '**Before**: files were locked in someone’s cloud, or in a format only one app could open.',
              '**Now**: local-first. Working alone needs no server: your files live in your own folder and work offline. Where a common format exists, the kit works with it directly: Doc with `.docx`, Sheet with `.xlsx`, Photo with `.psd`, CAD with `.dxf`, Note with Markdown. Where none does, the kit saves its own file: a board as `.kboard`, a film as `.kfilm`. Content a kit doesn’t recognize is kept and written back wherever possible.',
            ],
          },
          {
            heading: '5. One architecture for every tool',
            paragraphs: [
              '**Before**: every app built its own format, undo, collaboration, plugins and AI integration.',
              `**Now**: 16 kits across office, design, video and engineering (${KITS_16}) are built on one architecture: one data model, one way to undo, draft and merge, and one way for AI to use them. A new kit starts with undo, drafts and AI access. That is also why a small team working with AI can build a full suite of professional software.`,
            ],
          },
          {
            heading: '6. Free software; pay for compute and collaboration',
            paragraphs: [
              '**Before**: editing a photo, cutting a video or writing a document meant a monthly subscription.',
              '**Now**: the software is free. Kition Desktop and every kit in it cost nothing; you pay only for the compute of hosted AI, rented by the month from Kition Cloud ([pricing](/pricing)). Developers use the Kition SDK free, with no key. Kition One, the self-hosted team workspace with real-time co-editing, is free for up to 10 concurrent connections; more connections take a yearly licence.',
            ],
            links: [
              { label: 'Kition Desktop pricing', href: '/pricing' },
              { label: 'Kition One pricing (teams)', href: `${ONE}/pricing` },
              { label: 'Kition SDK pricing (developers)', href: `${DEV}/pricing` },
            ],
          },
          {
            heading: '7. Open',
            paragraphs: [
              '**Before**: closed formats and closed interfaces, so only the vendor’s own AI could drive the vendor’s software.',
              { text: '**Now**: Kition Desktop, the 16 kits and the Kition SDK are open source under Apache-2.0, on [GitHub](https://github.com/KitionAI), and so is the KHP specification ([kitharness/kitharness](https://github.com/kitharness/kitharness)). How AI uses a kit is defined by an open protocol, the [Kit Harness Protocol (KHP)](https://kitharness.org), which any AI and anyone can implement. Every kit is an MCP server with basic KHP support. Kition is KHP’s first implementation and maintains it for now; the protocol is meant to move to a neutral foundation.', requires: ['O78', 'D40', 'D78', 'D9'] },
            ],
          },
          {
            heading: 'In short',
            paragraphs: [
              'Kition is not another office-suite clone. It redesigns professional software so that AI can use it, people can trust it, and anyone can build on it.',
            ],
          },
        ],
      },
      'zh-CN': {
        nav: '新范式',
        title: '新范式',
        summary: 'AI 时代专业软件的七条原则，以及 Kition 怎样按它们来做。',
        body: [
          {
            paragraphs: [
              '**专业软件会被 AI 重做。** 以后打开、修改、交付专业文件的，越来越多是 AI agent，人负责判断和审核。为人一笔一笔点鼠标设计的软件，不是为这件事准备的。',
              'Kition 用七条原则重新设计专业软件。',
            ],
          },
          {
            heading: '1. 文件需要一个工作环境',
            paragraphs: [
              '**过去**：文件格式只为存储设计。docx 是一堆 XML，psd 是二进制图层；公式计算、排版、渲染都锁在桌面软件里。AI 只能整份重新生成，或者拼 XML，看不见结果，也不知道对不对。',
              '**现在**：每一类文件有一个 **kit**：一个完整的专业软件，做成组件，AI 和人都能用。它给 AI 五种能力：',
            ],
            table: {
              caption: 'kit 给 AI agent 的能力',
              headers: ['能力', '写代码时靠什么', '处理文件时，kit 提供什么'],
              rows: [
                ['观察', '读源码', '带类型的对象、文档的 JSON、渲染出来的预览图'],
                ['操作', '编辑、跑命令', '带参数说明的命令，批量修改对象'],
                ['执行', '编译器、运行时', 'kit 自己的引擎重算、排版、渲染'],
                ['校验', '测试、类型检查', '引擎报告哪里不对：文字溢出、公式错误……'],
                ['恢复', '分支、回滚', '由人审阅的草稿，合并由人决定'],
              ],
            },
          },
          {
            heading: '2. AI 操作，人判断',
            paragraphs: [
              '**过去**：人一笔一笔地点；AI 只能做第一版，之后的十几轮修改还是人来。',
              '**现在**：AI 做大部分操作，并且能自己检查、自己修；人看对比、做决定。**合并和丢弃永远由人做，不是 AI 能调用的工具。**',
            ],
          },
          {
            heading: '3. 同一个引擎，人和 AI 共用',
            paragraphs: [
              '**过去**：给 AI 另做一套：让模型写 python-docx 脚本、拼 XML，或者截图点鼠标。AI 改的和人看到的不是一回事。',
              '**现在**：AI 和人在同一个引擎上改同一份文档。同一段脚本在网页里、在 Node 里、在服务器上无头运行都一样。**AI 改的，就是人看到的、导出的。**',
            ],
          },
          {
            heading: '4. 文件属于你',
            paragraphs: [
              '**过去**：文件锁在某家的云里，或者锁在只有某个软件能打开的格式里。',
              '**现在**：本地优先。单人使用不需要服务器，文件就在你自己的文件夹里，离线照样能用。有通用格式的就直接用通用格式：Doc 读写 `.docx`，Sheet 读写 `.xlsx`，Photo 读写 `.psd`，CAD 读写 `.dxf`，Note 读写 Markdown；没有的，kit 存自己的文件：白板存成 `.kboard`，视频工程存成 `.kfilm`。认不出的内容尽量原样保留、写回文件。',
            ],
          },
          {
            heading: '5. 一套架构，所有专业软件',
            paragraphs: [
              '**过去**：每个软件各写一套：自己的格式、自己的撤销、自己的协同、自己的插件、自己的 AI 接入。',
              `**现在**：16 个 kit（办公、设计、影像、工程：${KITS_16.replace(' and ', '、').replace(/, /g, '、')}）建在同一套架构上：一套数据模型、一种撤销、草稿和合并的做法、一种让 AI 使用的方式。新的 kit 一开始就有撤销、草稿和 AI 接入。这也是一个小团队加上 AI 能做出整套专业软件的原因。`,
            ],
          },
          {
            heading: '6. 软件免费，按算力和协同收费',
            paragraphs: [
              '**过去**：修个图、剪个片、写个文档，都要按月交租。',
              '**现在**：软件免费。Kition Desktop（桌面端）和里面的每个 kit 都不收钱；只有托管 AI 的算力收费，在 Kition Cloud 按月租用（[价格](/pricing)）。开发者用 Kition SDK 免费，不要 key。带实时协同的自托管团队工作台 Kition One 10 个并发连接免费；更多连接按年付授权费。',
            ],
            links: [
              { label: 'Kition Desktop 价格', href: '/pricing' },
              { label: 'Kition One 价格（团队）', href: `${ONE}/pricing` },
              { label: 'Kition SDK 价格（开发者）', href: `${DEV}/pricing` },
            ],
          },
          {
            heading: '7. 开放',
            paragraphs: [
              '**过去**：封闭的格式、封闭的接口，只有厂商自己的 AI 能用自家软件。',
              { text: '**现在**：Kition Desktop、16 个 kit 和 Kition SDK 都以 Apache-2.0 开源，在 [GitHub](https://github.com/KitionAI) 上；KHP 规范也一样（[kitharness/kitharness](https://github.com/kitharness/kitharness)）。AI 怎么用 kit，由开放协议 [Kit Harness Protocol（KHP）](https://kitharness.org) 定义，任何 AI、任何人都能实现。每个 kit 都是支持 KHP 基础级的 MCP 服务器。Kition 是 KHP 的第一个实现，目前由 Kition 维护，以后打算交给中立的基金会。', requires: ['O78', 'D40', 'D78', 'D9'] },
            ],
          },
          {
            heading: '一句话',
            paragraphs: [
              'Kition 不是又一个仿制的办公软件，而是把专业软件重新设计成 AI 能用、人能信、谁都能接的样子。',
            ],
          },
        ],
      },
    },
  },
  {
    slug: 'why-now',
    copy: {
      en: {
        nav: 'Why now',
        title: 'Why now',
        summary: 'The main user of professional software is shifting from people to AI, software prices are heading toward free, and nobody owns open, AI-operable professional software yet.',
        body: [
          {
            heading: '1. AI will rebuild professional software',
            paragraphs: [
              'Coding agents have already changed how programmers work, because code has a full working environment. Other professions produce professional files: contracts, budgets, designs, videos, drawings. Those don’t have one yet.',
            ],
            table: {
              caption: 'What AI has with code, and lacks with professional files',
              headers: ['What AI needs to do the work', 'With code', 'With professional files'],
              rows: [
                ['Understand it', 'Source is plain text', 'Formats are built for storage and hard for AI to read'],
                ['Change it', 'Editors, the command line', 'Regenerate the whole file, or patch a corner with a one-off library'],
                ['Run it', 'Compilers, runtimes', 'Formulas, layout and rendering are locked inside desktop apps'],
                ['Know if it’s right', 'Tests, type checks', 'Nothing tells AI whether text overflows or a formula fails'],
                ['Roll back', 'Branches, revert', 'A change is a change; undoing only the AI’s step is hard'],
                ['Work with people', 'Code review, pull requests', 'Real-time collaboration is built for people; an AI edit overwrites theirs'],
              ],
            },
          },
          {
            paragraphs: [
              'The result: AI is good at the first draft and bad at every version after it. **Whoever builds the working environment for professional files defines the next generation of professional software.**',
            ],
          },
          {
            heading: '2. The main user shifts from people to AI',
            paragraphs: [
              { text: 'Developer tools already show the shift: Supabase said in June 2026 that more than 60% of its new databases are launched by some sort of AI tool ([source](https://supabase.com/blog/supabase-series-f)).', requires: ['D79'] },
              'Professional files will follow: a lawyer asks an agent to revise a clause, a finance team asks one to update the budget model, a designer asks one to produce a batch of images. The agent operates the software; the person reviews.',
              'So professional software has to be designed for AI: interfaces AI can get right the first time, and every step verifiable and reversible.',
            ],
          },
          {
            heading: '3. Software prices head toward free',
            paragraphs: [
              'People have long resented paying a subscription just to edit a photo, and the big vendors are making software free themselves.',
              { text: 'In October 2025 Canva relaunched its Affinity design apps as one app, free for individuals ([source](https://www.canva.com/newsroom/news/all-new-affinity/)).', requires: ['D80'] },
              'The software itself is no longer where the value is; compute, collaboration and services are.',
            ],
          },
          {
            heading: '4. A small team can build professional software',
            paragraphs: [
              `A professional suite used to take a team of hundreds and a decade or more. Today a few experts working with AI agents can do it. Kition has 16 kits: ${KITS_16}.`,
            ],
            links: [{ label: 'See every kit', href: SITE_LINKS.showcase }],
          },
          {
            heading: 'The window',
            table: {
              caption: 'Where AI and professional files stand today',
              headers: ['Today', 'What it means'],
              rows: [
                ['Big vendors’ agents are locked into their own apps', 'They only drive the vendor’s paid apps; nobody else can embed them or run them headless on a server'],
                ['AI handles office files with workarounds', 'Usually a script library plus headless LibreOffice: heavy dependencies, middling fidelity'],
                ['Creative files are barely covered', 'AI edits video by writing transcoding commands, with no idea of timelines or layers; image libraries push pixels but can’t edit layers'],
                ['The open position is only starting to be contested', 'Some teams are building “office for AI”, but design, video and engineering are still empty'],
              ],
            },
            paragraphs: ['**The default way AI works on professional files hasn’t been set yet.** That is why now.'],
          },
        ],
      },
      'zh-CN': {
        nav: '为什么是现在',
        title: '为什么是现在',
        summary: '专业软件的使用者正在从人变成 AI；专业软件的价格正在走向免费；“AI 能操作的开放专业软件”这个位置还没有人站稳。',
        body: [
          {
            heading: '1. 专业软件会被 AI 重做',
            paragraphs: [
              '程序员的工作已经被 coding agent 改变，因为代码有一整套工作环境。其他职业的工作成果是专业文件：合同、报表、设计稿、视频、图纸，它们还没有这样的环境。',
            ],
            table: {
              caption: 'AI 写代码时有什么，处理专业文件时缺什么',
              headers: ['AI 要干活需要什么', '写代码时有', '处理专业文件时'],
              rows: [
                ['看得懂', '源码是纯文本', '格式为存储设计，AI 读起来费劲'],
                ['改得动', '编辑器、命令行', '只能整份重新生成，或者用零散的库改一小部分'],
                ['跑得起来', '编译器、运行时', '公式、排版、渲染锁在桌面软件里'],
                ['知道对不对', '测试、类型检查', '没有东西告诉 AI 有没有字溢出、公式有没有报错'],
                ['改错了能退回', '分支、回滚', '改了就是改了，很难只撤销 AI 的那一步'],
                ['和人一起改', '代码评审、PR', '实时协同为人设计，AI 一改就覆盖人的工作'],
              ],
            },
          },
          {
            paragraphs: ['结果是：AI 很会做第一版，却很难参与之后的每一版。**谁先给专业文件造出工作环境，谁就定义下一代专业软件。**'],
          },
          {
            heading: '2. 使用专业软件的主角会从人变成 AI',
            paragraphs: [
              { text: '开发者工具已经能看到这个变化：Supabase 在 2026 年 6 月说，它超过 60% 的新数据库是由某种 AI 工具创建的（[来源](https://supabase.com/blog/supabase-series-f)）。', requires: ['D79'] },
              '专业文件会走同样的路：律师让 agent 改合同条款，财务让 agent 更新预算模型，设计师让 agent 批量出图。真正“操作软件”的是 agent，人在旁边审核。',
              '所以专业软件要为 AI 设计：接口让 AI 一次写对，每一步都能校验、能撤销。',
            ],
          },
          {
            heading: '3. 专业软件的价格会走向免费',
            paragraphs: [
              '用户对“修个图也要订阅”早就不满；大厂自己也在把软件变免费。',
              { text: 'Canva 在 2025 年 10 月把旗下的 Affinity 设计软件合成一个应用重新推出，个人免费使用（[来源](https://www.canva.com/newsroom/news/all-new-affinity/)）。', requires: ['D80'] },
              '软件本身不再值钱，值钱的是算力、协同和服务。',
            ],
          },
          {
            heading: '4. 小团队也能做专业软件',
            paragraphs: [
              `以前做一套专业软件，要几百人的团队、十几年的积累。现在几个懂行的人，加上一群 AI agent，也能做。Kition 有 16 个 kit：${KITS_16.replace(' and ', '、').replace(/, /g, '、')}。`,
            ],
            links: [{ label: '看全部 kit（英文）', href: SITE_LINKS.showcase }],
          },
          {
            heading: '窗口期',
            table: {
              caption: 'AI 处理专业文件的现状',
              headers: ['现状', '说明'],
              rows: [
                ['大厂的 agent 锁在自家软件里', '只能驱动自家的付费应用，别人没法嵌进自己的产品，也没法在服务器上无头运行'],
                ['AI 处理 Office 文件靠临时方案', '常见做法是脚本库加无头 LibreOffice，依赖重，保真度一般'],
                ['创意文件几乎没人做', 'AI 处理视频靠写转码命令，不懂时间线和图层；图片库只能处理像素，不能编辑图层'],
                ['开放的位置刚开始有人抢', '已经有人在做“给 AI 用的 Office”，但设计、影像、工程还是空的'],
              ],
            },
            paragraphs: ['**AI 处理专业文件的“默认选项”还没定型。** 这就是现在。'],
          },
        ],
      },
    },
  },
  {
    slug: 'architecture',
    copy: {
      en: {
        nav: 'Architecture',
        title: 'Architecture',
        summary: 'Three layers, four rules and one engine that runs everywhere: the short version, with links to the developer docs.',
        body: [
          {
            paragraphs: [
              'Kition Desktop is a desktop app with an AI agent and 16 kits: a Tauri shell around a Rust runtime. The same kits are delivered to other products through the Kition SDK, and to teams in Kition One.',
            ],
          },
          {
            heading: 'Three layers',
            table: {
              caption: 'The three layers inside every kit',
              headers: ['Layer', 'The question it answers', 'What it is'],
              rows: [
                [`[Kit Harness Protocol (KHP)](${DEV}/docs/khp)`, 'How does an agent talk to a kit?', 'An open protocol on top of MCP: the same few tools in every kit, to look at a file, change it, check the result and hand it to a person'],
                [`[Kit Control API (KCA)](${DEV}/docs/kca)`, 'What can an agent read and change?', 'The kit’s commands and objects. The editor’s own menus and keys, your scripts and an agent all use them'],
                [`[Kit Data Model (KDM)](${DEV}/docs/kdm)`, 'How is a document stored?', 'One data model for every kit: objects with ids, and changes that each have an author'],
              ],
            },
          },
          {
            heading: 'Four rules',
            steps: [
              '**Every change is a transaction.** Typing, dragging, a menu, a script, an import and an agent all go through the same path, with no back doors. Each change records who made it.',
              '**An agent never writes a file’s bytes.** It runs the kit’s commands or edits its objects; the kit’s engine checks each change and writes the file.',
              '**The file is the document.** Each kit saves its own kind of file: Doc saves `.docx`, CAD saves `.dxf`, Board saves `.kboard`.',
              '**Private state is not document data.** Your selection, cursor, zoom and open panels are never stored in the file.',
            ],
          },
          {
            heading: 'One engine everywhere',
            paragraphs: [
              'Most kit engines are written in Rust. They compile to WebAssembly for the editor on the web and in the desktop app, and to native executables (`kition-<kit>`, such as `kition-slide`) that run without a page. So a file an agent edits on a server is what a person sees in the editor, and previews, exports and checks need no second implementation.',
            ],
            links: [{ label: 'Architecture in detail, with the reason for each decision', href: `${DEV}/docs/architecture` }],
          },
        ],
      },
      'zh-CN': {
        nav: '总体架构',
        title: '总体架构',
        summary: '三层、四条规矩、一个到处运行的引擎：这里是简短的说法，细节在开发者文档里。',
        body: [
          {
            paragraphs: [
              'Kition Desktop 是一个桌面应用，自带 AI agent 和 16 个 kit：Tauri 外壳加上 Rust 运行时。同样的 kit 通过 Kition SDK 交给别的产品，也用在团队版 Kition One 里。',
            ],
          },
          {
            heading: '三层',
            table: {
              caption: '每个 kit 里的三层',
              headers: ['层', '回答什么问题', '是什么'],
              rows: [
                [`[Kit Harness Protocol（KHP）](${DEV}/docs/khp)`, 'agent 怎么和 kit 说话？', '建在 MCP 上的开放协议：每个 kit 都是同样几个工具，用来看文件、改文件、检查结果、交给人'],
                [`[Kit Control API（KCA）](${DEV}/docs/kca)`, 'agent 能读什么、改什么？', 'kit 的命令和对象。编辑器自己的菜单和快捷键、你的脚本、agent 用的都是它们'],
                [`[Kit Data Model（KDM）](${DEV}/docs/kdm)`, '文档怎么存？', '所有 kit 共用的一套数据模型：对象有 ID，每个修改有作者'],
              ],
            },
          },
          {
            heading: '四条规矩',
            steps: [
              '**所有修改都是事务。** 打字、拖拽、菜单、脚本、导入、agent，全部走同一条路，没有后门。每个修改都记着是谁做的。',
              '**agent 从不直接写文件的字节。** 它运行 kit 的命令，或者修改 kit 的对象；由 kit 的引擎检查每个修改，再写文件。',
              '**文件就是文档。** 每个 kit 存自己那一类文件：Doc 存 `.docx`，CAD 存 `.dxf`，Board 存 `.kboard`。',
              '**私有状态不是文档数据。** 你的选区、光标、缩放和打开的面板从不存进文件。',
            ],
          },
          {
            heading: '同一个引擎到处跑',
            paragraphs: [
              'kit 的引擎大多用 Rust 写，编译成 WebAssembly，供网页和桌面端的编辑器使用；也编译成原生程序（`kition-<kit>`，比如 `kition-slide`），不需要界面就能运行。所以 agent 在服务器上改的文件，就是人在编辑器里看到的；预览、导出和检查也不用再写第二套。',
            ],
            links: [{ label: '架构详解和每个决定的理由（英文）', href: `${DEV}/docs/architecture` }],
          },
        ],
      },
    },
  },
  {
    slug: 'data-model',
    copy: {
      en: {
        nav: 'Data model',
        title: 'Data model: the Kit Data Model (KDM)',
        summary: 'The Kit Data Model (KDM): one plain data model the kits share, where every change has an author, applies in one order and can be undone.',
        body: [
          {
            requires: ['D81'],
            paragraphs: [
              '**A Kition document is one table of objects.** Every object has an id, a type and fields. Objects refer to each other by id and do not nest: a slide lists the ids of its shapes. Every kit uses the same table, so undo, drafts and an agent’s report of what it changed work the same way in all of them.',
              'What a kit adds is its **schema**: which object types it has, and which fields each type holds. It ships in the kit’s package. The types a script uses are generated from it, and every write is checked against it.',
            ],
          },
          {
            heading: 'The file is the document',
            requires: ['D81'],
            table: {
              caption: 'What a kit writes into each kind of file',
              headers: ['Kind of file', 'Examples', 'What is in it'],
              rows: [
                ['Kition format', '`.kslide`, `.ksheet`, `.kboard`', 'The table of objects itself'],
                ['Standard format', '`.docx`, `.xlsx`, `.pptx`, `.psd`, `.dxf`, `.pdf`', 'The format’s own content, written from the model on each save. Most of what the model does not hold is kept and written back'],
                ['Text format', '`.md`, `.html`', 'The text; the objects are a view of it'],
              ],
            },
          },
          {
            paragraphs: [
              'A file holds content only. Beside it, in the workspace’s `.kition` folder, Kition keeps the document’s history, the pictures and fonts a Kition-format file refers to, and the editor’s working copy.',
            ],
          },
          {
            heading: 'One order, one author per change',
            requires: ['D81'],
            bullets: [
              '**Every edit is a transaction**: typing, a menu command, a script, an import or an agent’s step. Each becomes one change that records its origin: a person, an agent, an extension, an import or the system.',
              '**Changes apply in one order.** Every transaction keeps the document valid on its own, so nothing needs repairing after it.',
              '**Undo per author**: your Undo takes back your own steps, never an agent’s, and an agent’s never takes back yours; a value someone else wrote since is kept.',
              '**Drafts**: an agent can work on a copy of the document. You compare it with the current document and merge or discard it. A merge keeps what you changed while the draft was open, and is refused only where both sides changed the same thing.',
            ],
          },
          {
            heading: 'What is kept',
            requires: ['D81'],
            bullets: [
              '**Transactions are checked before they apply**: a failed command never leaves a half-applied change.',
              '**Unrecognized content is kept wherever possible**: such parts are stored as read-only objects on import and written back on save.',
              '**Unknown fields are kept**: fields added by a newer version are left untouched when an older version opens the file.',
            ],
            links: [{ label: 'The Kit Data Model in detail', href: `${DEV}/docs/kdm` }],
          },
        ],
      },
      'zh-CN': {
        nav: '数据模型',
        title: '数据模型：Kit Data Model（KDM）',
        summary: 'Kit Data Model（KDM）：kit 共用的一套朴素的数据模型，每个修改都有作者，按一个顺序生效，都能撤销。',
        body: [
          {
            requires: ['D81'],
            paragraphs: [
              '**一份 Kition 文档就是一张对象表。** 每个对象有 ID、类型和字段。对象之间用 ID 互相引用，不嵌套：一张幻灯片记着它的形状的 ID。所有 kit 用同一种表，所以撤销、草稿、agent 报告自己改了什么，在每个 kit 里都是一样的做法。',
              'kit 自己加的是它的 **schema**：有哪些对象类型，每种类型有哪些字段。schema 放在 kit 的包里。脚本用的类型从它生成，每次写入都按它检查。',
            ],
          },
          {
            heading: '文件就是文档',
            requires: ['D81'],
            table: {
              caption: 'kit 往每一类文件里写什么',
              headers: ['文件种类', '例子', '里面是什么'],
              rows: [
                ['Kition 格式', '`.kslide` `.ksheet` `.kboard`', '对象表本身'],
                ['标准格式', '`.docx` `.xlsx` `.pptx` `.psd` `.dxf` `.pdf`', '格式自己的内容，每次保存时从模型写出。模型装不下的部分大多保留下来，一起写回'],
                ['文本格式', '`.md` `.html`', '就是文本；对象是从文本读出来的视图'],
              ],
            },
          },
          {
            paragraphs: [
              '文件里只有内容。文档的历史、Kition 格式文件引用的图片和字体、编辑器的工作副本，放在文件旁边，在工作区的 `.kition` 目录里。',
            ],
          },
          {
            heading: '一个顺序，每个修改有作者',
            requires: ['D81'],
            bullets: [
              '**每次编辑都是一个事务**：打字、菜单命令、脚本、导入、agent 的一步。每个事务成为一个修改，记着它从哪里来：人、agent、扩展、导入还是系统。',
              '**修改按一个顺序生效。** 每个事务自己就保证文档合法，之后没有需要修复的东西。',
              '**按作者撤销**：你的撤销只撤你自己的步骤，不撤 agent 的；agent 的撤销也不撤你的；别人后来写的值保留。',
              '**草稿**：agent 可以在文档的副本上改。你拿它和当前文档对比，再合并或丢弃。合并保留草稿打开期间你做的修改，只有两边改了同一处时才拒绝合并。',
            ],
          },
          {
            heading: '保留什么',
            requires: ['D81'],
            bullets: [
              '**事务先检查再应用**：命令失败不会留下半截修改。',
              '**认不出的内容尽量保留**：导入时存成只读对象，保存时写回。',
              '**不认识的字段保留**：新版本加的字段，旧版本打开时不动它。',
            ],
            links: [{ label: 'Kit Data Model 详解（英文）', href: `${DEV}/docs/kdm` }],
          },
        ],
      },
    },
  },
  {
    slug: 'commands',
    copy: {
      en: {
        nav: 'Commands',
        title: 'Commands',
        summary: 'Editor commands have an id, a description and typed parameters. How the commands are named, how an agent calls them, and where the catalog is.',
        body: [
          {
            paragraphs: [
              '**Many editor actions have a command id.** You can use commands to undo a change, insert a row or cut a clip. This page explains how kits name commands and expose them to agents.',
            ],
          },
          {
            heading: '1. Why commands',
            requires: ['D71'],
            paragraphs: [
              'Each **command** has a stable id, a title, a description, and parameters described by a JSON Schema.',
              'The editor and the agent use the same engine. Pressing Undo and calling `edit.undo` run the same command. Each kit publishes the commands that agents can call.',
            ],
          },
          {
            heading: '2. One way to name them',
            requires: ['D72', 'D73'],
            paragraphs: [
              'A command id is `namespace.action`, each part in lower camel case: `page.add`, `text.insert`, `format.bold`. A third part may name a part of the object: `layer.mask.invert`.',
              'The namespace is the object the command acts on (`layer`, `page`, `clip`), not the menu, ribbon tab or panel where the editor shows it: bold is `format.bold`, not the name of the tab its button sits on. An object has one name in every kit: a file is `file`, never `document`.',
              'Of the {{agentCommands}} commands the kits offer agents, {{namedCommands}} are named this way.',
              'The action says what is done. The common verbs each have one meaning:',
            ],
            table: {
              caption: 'Common verbs and what each means',
              headers: ['Verb', 'Meaning', 'Example'],
              rows: [
                ['`add`', 'Adds a new thing to a container that exists', '`page.add` (Board)'],
                ['`new`', 'Makes a thing that stands alone: a file, a sequence', '`file.new`, `sequence.new` (Film)'],
                ['`insert`', 'Puts something at a place in an ordered whole: text, rows, pages', '`text.insert`'],
                ['`delete`', 'Makes an object stop existing', '`layer.delete` (CAD)'],
                ['`remove`', 'Takes one thing off another, where the thing taken off is not an object of its own: an effect, a link', '`effect.remove` (Film)'],
                ['`clear`', 'Empties content or values; the object stays', '`format.clear` (Doc)'],
                ['`set`', 'Sets one or more properties', '`element.set` (Board)'],
                ['`update`', 'Refreshes from its source: a table of contents, a linked file', '`toc.update` (Doc)'],
                ['`change`', 'Swaps for another: another picture', '`image.change` (Slide)'],
                ['`get`', 'Reads one object or value', '`cell.get` (Sheet)'],
                ['`list`', 'Reads a set', '`block.list` (CAD)'],
                ['`inspect`', 'Reads the structure of the whole', '`file.inspect`'],
                ['`toggle`', 'Switches on or off; with no parameter, flips', '`effect.toggle` (Motion)'],
                ['`show`, `hide`, `lock`, `unlock`', 'Come in pairs', '`row.hide` (Sheet), `layer.lock` (CAD)'],
              ],
            },
          },
          {
            requires: ['D73'],
            paragraphs: ['A word a profession already uses keeps its place: Film cuts a clip with `timeline.razor`.'],
          },
          {
            heading: '3. The same action, the same id',
            requires: ['D74'],
            paragraphs: [
              'Where kits share an action, they share its id. A script or a host that undoes, copies or reads a file’s structure in one kit uses the same command in the next, and so does an agent wherever the kit offers the command to agents. A kit without the action has no such command, so the counts differ. The table counts each kit’s whole catalog, the commands it keeps for its editor included.',
            ],
            table: {
              caption: 'Shared commands, and how many of the {{kits}} kits have each',
              headers: ['Command', 'Kits', 'What it does'],
              rows: [
                ['`edit.undo`', '{{kits:edit.undo}}', 'Undoes the last step'],
                ['`edit.redo`', '{{kits:edit.redo}}', 'Redoes the step undone'],
                ['`file.render`', '{{kits:file.render}}', 'Draws the file, or a part of it, as a picture'],
                ['`edit.copy`', '{{kits:edit.copy}}', 'Copies the selection'],
                ['`edit.paste`', '{{kits:edit.paste}}', 'Pastes'],
                ['`edit.selectAll`', '{{kits:edit.selectAll}}', 'Selects everything'],
                ['`edit.cut`', '{{kits:edit.cut}}', 'Cuts the selection'],
                ['`edit.delete`', '{{kits:edit.delete}}', 'Deletes the objects a step names, or the selection'],
                ['`file.inspect`', '{{kits:file.inspect}}', 'Reads the structure of the whole file'],
                ['`arrange.group`', '{{kits:arrange.group}}', 'Groups objects'],
                ['`file.export`', '{{kits:file.export}}', 'Writes the file in another format'],
                ['`format.bold`', '{{kits:format.bold}}', 'Makes text bold'],
              ],
            },
          },
          {
            heading: '4. One way to call them',
            requires: ['D75'],
            paragraphs: [
              'An agent calls a kit through one tool, `<kit>_run` (`note_run`, `sheet_run`, …), with the file and a list of steps. A step is a command id and its parameters, and it may say where it acts:',
            ],
            bullets: [
              '`command`: the id, as the catalog lists it.',
              '`params`: the command’s parameters, as a JSON object.',
              '`on`: the objects the step acts on, by the ids `<kit>_inspect` lists.',
              '`at`: the part the step acts in, as `part` (a page, a slide, a sheet, a sequence). A time is a parameter of the command, in seconds.',
            ],
          },
          {
            requires: ['D75'],
            paragraphs: ['One run of one step, for example: it adds a section with a task to the end of a note. These are the arguments of `note_run`:'],
            code: {
              lang: 'json',
              body: `{
  "path": "Notes.md",
  "steps": [
    { "command": "section.insert", "params": { "markdown": "## Agent review 2\\n\\n- [ ] Check the numbers" } }
  ]
}`,
            },
          },
          {
            requires: ['D75'],
            paragraphs: [
              'The steps that edit the document run in order, each one undoable, and then the file is saved. The answer says what changed: the objects created, changed, moved and deleted. If a step fails, the run stops and the steps before it are taken back. If that fails too, the answer says which steps stayed, or that it is not known: look at the document before you go on. File operations are not taken back. To export a file, call `<kit>_export` separately.',
            ],
          },
          {
            heading: '5. Where the catalog is',
            requires: ['D69', 'D76'],
            bullets: [
              '**The command reference**: every command an agent can call has a page with its parameters, at [developer.kition.ai/docs/kits](https://developer.kition.ai/docs/kits).',
              '**commands.jsonl**: the same commands as JSON Lines, one per line, with the kit, the id, the title, the description and the JSON Schema of its parameters and result: [developer.kition.ai/commands.jsonl](https://developer.kition.ai/commands.jsonl).',
              '**In a session**: `<kit>_commands` searches a kit’s commands by keywords and gives each one’s parameters; with `detail: true`, the full schema.',
            ],
          },
          {
            heading: '6. Why this matters for models',
            requires: ['D77', 'D40'],
            paragraphs: [
              'A model uses a tool well when it already knows it. Regular names are there so that what is learned in one kit carries to the next: `edit.undo` and `comment.add` are the same commands in Sheet and in Slide.',
              'The kits are open source, and the command catalog and this blueprint are public, so the commands can be read where they are defined.',
            ],
          },
        ],
      },
      'zh-CN': {
        nav: '命令',
        title: '命令',
        summary: '编辑器命令有 id、说明和带类型的参数。命令怎么起名，agent 怎么调用，命令目录在哪里。',
        body: [
          {
            paragraphs: [
              '**许多编辑操作都有对应的命令。** 例如撤销修改、插入一行、剪开片段。这一篇讲命令如何命名，以及 agent 如何调用。',
            ],
          },
          {
            heading: '1. 为什么是命令',
            requires: ['D71'],
            paragraphs: [
              '每条**命令**都有 id、标题和说明，参数用 JSON Schema 描述。',
              '编辑器和 agent 使用同一个引擎。你按“撤销”和 agent 调用 `edit.undo`，执行的是同一条命令。每个 kit 都有一份 agent 可调用的命令清单。',
            ],
          },
          {
            heading: '2. 一种起名方式',
            requires: ['D72', 'D73'],
            paragraphs: [
              '命令 id 写成 `命名空间.动作`，每一段都是小驼峰：`page.add`、`text.insert`、`format.bold`。第三段可以指对象的一个组成部分：`layer.mask.invert`。',
              '命名空间是命令操作的对象（`layer`、`page`、`clip`），不是编辑器把它放在哪个菜单、哪个功能区选项卡、哪个面板：加粗是 `format.bold`，不跟着按钮所在的选项卡起名。同一种对象在每个 kit 里叫同一个名字：文件就是 `file`，不叫 `document`。',
              'kit 提供给 agent 的 {{agentCommands}} 条命令里，有 {{namedCommands}} 条是这样命名的。',
              '动作说的是做什么。常用的动词，每个只有一个意思：',
            ],
            table: {
              caption: '常用动词和它们的意思',
              headers: ['动词', '意思', '例子'],
              rows: [
                ['`add`', '在已有的容器里加一个新东西', '`page.add`（Board）'],
                ['`new`', '新建一个独立的东西：文件、序列', '`file.new`、`sequence.new`（Film）'],
                ['`insert`', '在有顺序的东西里的某个位置加：文字、行、页', '`text.insert`'],
                ['`delete`', '让对象不再存在', '`layer.delete`（CAD）'],
                ['`remove`', '把一样东西从另一样上拿掉，拿掉的不是独立的对象：效果、链接', '`effect.remove`（Film）'],
                ['`clear`', '清空内容或值，对象还在', '`format.clear`（Doc）'],
                ['`set`', '设一个或多个属性', '`element.set`（Board）'],
                ['`update`', '从来源刷新：目录、链接的文件', '`toc.update`（Doc）'],
                ['`change`', '换成另一个：换一张图片', '`image.change`（Slide）'],
                ['`get`', '读一个对象或一个值', '`cell.get`（Sheet）'],
                ['`list`', '读一组', '`block.list`（CAD）'],
                ['`inspect`', '读整体的结构', '`file.inspect`'],
                ['`toggle`', '开关；不给参数时取反', '`effect.toggle`（Motion）'],
                ['`show`、`hide`、`lock`、`unlock`', '成对出现', '`row.hide`（Sheet）、`layer.lock`（CAD）'],
              ],
            },
          },
          {
            requires: ['D73'],
            paragraphs: ['行业里已经有固定说法的动作，保留原词：Film 剪开片段用 `timeline.razor`。'],
          },
          {
            heading: '3. 同一个动作，同一个 id',
            requires: ['D74'],
            paragraphs: [
              '几个 kit 有同一个动作，就用同一个 id。在一个 kit 里撤销、复制、读文件结构的脚本或宿主程序，换一个 kit 还是用同一条命令；kit 把这条命令提供给 agent 时，agent 也一样。没有这个动作的 kit 也就没有这条命令，所以每一行的数字不一样。表里数的是每个 kit 的全部命令，只留给编辑器的也算在内。',
            ],
            table: {
              caption: '共用的命令：{{kits}} 个 kit 里有几个有它',
              headers: ['命令', 'kit 数', '做什么'],
              rows: [
                ['`edit.undo`', '{{kits:edit.undo}}', '撤销上一步'],
                ['`edit.redo`', '{{kits:edit.redo}}', '重做撤销掉的一步'],
                ['`file.render`', '{{kits:file.render}}', '把文件或其中一部分画成图片'],
                ['`edit.copy`', '{{kits:edit.copy}}', '复制选中的内容'],
                ['`edit.paste`', '{{kits:edit.paste}}', '粘贴'],
                ['`edit.selectAll`', '{{kits:edit.selectAll}}', '全选'],
                ['`edit.cut`', '{{kits:edit.cut}}', '剪切选中的内容'],
                ['`edit.delete`', '{{kits:edit.delete}}', '删除这一步指明的对象，没有指明就删除选中的'],
                ['`file.inspect`', '{{kits:file.inspect}}', '读整个文件的结构'],
                ['`arrange.group`', '{{kits:arrange.group}}', '编组'],
                ['`file.export`', '{{kits:file.export}}', '导出成别的格式'],
                ['`format.bold`', '{{kits:format.bold}}', '加粗'],
              ],
            },
          },
          {
            heading: '4. 一种调用方式',
            requires: ['D75'],
            paragraphs: [
              'agent 通过一个工具调用 kit：`<kit>_run`（`note_run`、`sheet_run`……），交给它文件和一串步骤。一步就是一个命令 id 加上它的参数，还可以说明在哪里做：',
            ],
            bullets: [
              '`command`：命令 id，和目录里写的一样。',
              '`params`：命令的参数，一个 JSON 对象。',
              '`on`：这一步作用在哪些对象上，用 `<kit>_inspect` 列出的 id。',
              '`at`：这一步在哪一部分里做，写作 `part`（页、幻灯片、工作表、序列）。时间是命令自己的参数，以秒为单位。',
            ],
          },
          {
            requires: ['D75'],
            paragraphs: ['下面是一次调用，只有一步：在笔记末尾加一节，节里有一条待办。这是 `note_run` 收到的参数：'],
            code: {
              lang: 'json',
              body: `{
  "path": "Notes.md",
  "steps": [
    { "command": "section.insert", "params": { "markdown": "## Agent review 2\\n\\n- [ ] Check the numbers" } }
  ]
}`,
            },
          },
          {
            requires: ['D75'],
            paragraphs: [
              '编辑文档的步骤按顺序执行，每一步都能撤销，做完再保存文件。返回结果里写着改了什么：新建、修改、移动、删除了哪些对象。有一步失败，执行就停下，之前的步骤会被撤回。如果撤回也失败了，结果里会写明哪些步骤留了下来，或者说明无法确定。继续之前，先检查文档。文件操作不会被撤回。要导出文件，请单独调用 `<kit>_export`。',
            ],
          },
          {
            heading: '5. 命令目录在哪里',
            requires: ['D69', 'D76'],
            bullets: [
              '**命令参考**：agent 能调用的每条命令都有一页，写着它的参数：[developer.kition.ai/docs/kits](https://developer.kition.ai/docs/kits)（英文）。',
              '**commands.jsonl**：同样这些命令，每行一条 JSON，带 kit、id、标题、说明，以及参数和结果的 JSON Schema：[developer.kition.ai/commands.jsonl](https://developer.kition.ai/commands.jsonl)。',
              '**会话里**：`<kit>_commands` 按关键词搜索一个 kit 的命令，给出每条命令的参数；加上 `detail: true`，给出完整的 schema。',
            ],
          },
          {
            heading: '6. 这对模型意味着什么',
            requires: ['D77', 'D40'],
            paragraphs: [
              '模型用得好的工具，是它已经熟悉的工具。命名有规律，就是为了让在一个 kit 里学到的东西能带到下一个：`edit.undo` 和 `comment.add` 在 Sheet 和 Slide 里是同样的命令。',
              'kit 是开源的，命令目录和这份蓝图都是公开的：命令在哪里定义，就能在哪里读到。',
            ],
          },
        ],
      },
    },
  },
  {
    slug: 'collaboration',
    copy: {
      en: {
        nav: 'Collaboration',
        title: 'Collaboration',
        summary: 'Kition Desktop and the Kition SDK are for one person at a time, working with AI that edits the document directly or a draft first; teams edit together in Kition One, whose server puts everyone’s changes in one order.',
        body: [
          {
            heading: 'You and AI on one document',
            requires: ['D81', 'D82'],
            table: {
              caption: 'The two ways an agent works on your document',
              headers: ['Mode', 'How', 'When'],
              rows: [
                ['**Edit directly**', 'The agent edits the open document; you see each step, and can compare or undo the agent’s turn afterwards', 'Small, conversational edits'],
                ['**Draft first**', 'The agent edits a draft and checks it; you compare it with the current document, then merge or discard it', 'Large or risky edits, batch work'],
              ],
            },
            paragraphs: [
              'Merging and discarding are always done by a person. A merge keeps what you changed while the draft was open, and is refused only where both sides changed the same thing.',
            ],
          },
          {
            heading: 'Details designed for people',
            requires: ['D81', 'D82'],
            bullets: [
              '**Per-author undo**: your Undo takes back only your own steps, never the agent’s; where someone else changed a value after you, their value stays.',
              '**One person per document**: Kition Desktop and the Kition SDK’s editors are single-user. Two tabs of one file conflict on save rather than overwrite each other.',
            ],
          },
          {
            heading: 'Teams: Kition One',
            requires: ['D12', 'O14', 'O6', 'O83', 'O85'],
            paragraphs: [
              'Real-time co-editing is part of **Kition One**, the self-hosted team workspace built on the same kits. Its server puts everyone’s changes in one order.',
            ],
            bullets: [
              'Several people edit the same file at once, in every kind that opens today, each in their own color. Typing merges; the cell, shape or layer someone is changing stays theirs until they finish.',
              'People who can only view a file follow it live, and see each change as it happens.',
              'A server restart loses no acknowledged edit.',
              '**Kition One** is free for up to 10 concurrent connections, with every feature; beyond 10, $240 per connection per year. See [one.kition.ai](https://one.kition.ai).',
            ],
          },
          {
            heading: 'For hosts that build co-editing themselves',
            requires: ['D82'],
            paragraphs: [
              'The sync protocol, `kition-sync/1`, is open, with its client in `@kition/sdk/sync`. See [developer.kition.ai/collaboration](https://developer.kition.ai/collaboration).',
            ],
            links: [{ label: 'Co-editing guide for developers', href: `${DEV}/docs/collab` }],
          },
        ],
      },
      'zh-CN': {
        nav: '协同',
        title: '协同',
        summary: 'Kition Desktop 和 Kition SDK 一次给一个人用，AI 可以直接编辑文档，也可以先出草稿；团队一起改用 Kition One，它的服务器把所有人的修改排成一个顺序。',
        body: [
          {
            heading: '你和 AI 改同一份文档',
            requires: ['D81', 'D82'],
            table: {
              caption: 'agent 改你的文档的两种方式',
              headers: ['方式', '怎么做', '什么时候用'],
              rows: [
                ['**直接编辑**', 'agent 直接改打开的文档；每一步你都看得到，改完后可以对比，或撤销 agent 这一轮的修改', '小的、对话式的修改'],
                ['**先出草稿**', 'agent 改草稿并自己检查；你拿它和当前文档对比，再合并或丢弃', '大的、有风险的修改，批量工作'],
              ],
            },
            paragraphs: ['合并和丢弃永远由人做。合并保留草稿打开期间你做的修改，只有两边改了同一处时才拒绝合并。'],
          },
          {
            heading: '为人设计的细节',
            requires: ['D81', 'D82'],
            bullets: [
              '**按作者撤销**：撤销只撤你自己的步骤，不撤 agent 的；别人在你之后改过的值，保留别人的。',
              '**一份文档一个人**：Kition Desktop 和 Kition SDK 的编辑器都是单人的。同一个文件开两个标签页，保存时会报冲突，不会互相覆盖。',
            ],
          },
          {
            heading: '团队：Kition One',
            requires: ['D12', 'O14', 'O6', 'O83', 'O85'],
            paragraphs: ['实时协同是 **Kition One** 的一部分：自托管的团队工作台，用的是同一套 kit。它的服务器把所有人的修改排成一个顺序。'],
            bullets: [
              '十六种文件都可以几个人同时改同一份，每人一种颜色。打字会自动合并；某人正在改的单元格、形状或图层归这个人，直到改完。',
              '只有查看权限的人可以实时跟看，随时看到每个修改。',
              '服务器重启不会丢掉已确认的修改。',
              '**Kition One** 10 个并发连接免费，包含所有功能；超出 10 个，每个连接每年 $240。见 [one.kition.ai](https://one.kition.ai)。',
            ],
          },
          {
            heading: '给自己实现协同的宿主',
            requires: ['D82'],
            paragraphs: ['同步协议 `kition-sync/1` 是开放的，客户端在 `@kition/sdk/sync` 里。见 [developer.kition.ai/collaboration](https://developer.kition.ai/collaboration)。'],
            links: [{ label: '开发者协同指南（英文）', href: `${DEV}/docs/collab` }],
          },
        ],
      },
    },
  },
  {
    slug: 'integrate',
    copy: {
      en: {
        nav: 'Build Kition into your product',
        title: 'Build Kition into your product',
        summary: 'The Kition SDK puts the same kits in your web app, desktop app, servers and AI agents. Every way in is free; real-time co-editing is part of Kition One.',
        body: [
          {
            paragraphs: [
              'Kition’s kits aren’t only for Kition. The **Kition SDK** delivers them to your own product: the professional editors, the engines and the AI tools. Every use of the Kition SDK is free, in development and in production, and needs no key.',
              'The how-to lives in the developer docs at [developer.kition.ai/docs](https://developer.kition.ai/docs). This page is the map.',
            ],
          },
          {
            heading: 'Ways in',
            table: {
              caption: 'The ways in to the Kition SDK, by where the kit runs',
              headers: ['Way in', 'Use it to', 'What you use'],
              rows: [
                ['Embed', 'Put a kit’s editor in your web page, over your storage and your users', '`@kition/sdk/embed`'],
                ['Viewer', 'Preview files in your page, read-only', '`KitionViewer` of `@kition/sdk/embed`'],
                ['By link', 'Give one person a signed link to edit one file, with no kit code in your page', '`@kition/sdk/embed/server`'],
                ['Headless', 'Open, edit, render and save on your servers, from any language or from Node', '`kition serve`, `@kition/sdk/script/node`'],
                ['Command line', 'Install kits and run them on a folder, for agents and for your own app', '`kition` (npm `@kition/cli`)'],
              ],
            },
          },
          {
            paragraphs: [
              'An agent works beside people in every one of them: in an open editor, on a folder over MCP (`kition mcp`), or on your server. A script (`@kition/sdk/script`) runs in a page and in Node, on the same engine a person sees in the editor.',
            ],
          },
          {
            heading: 'Guides',
            links: [
              { label: 'Quick start: a real editor in your page', href: `${DEV}/docs/quick-start` },
              { label: 'Embed: in your page', href: `${DEV}/docs/embed` },
              { label: 'Viewer', href: `${DEV}/docs/viewer` },
              { label: 'Embed: by link', href: `${DEV}/docs/url` },
              { label: 'Headless', href: `${DEV}/docs/headless` },
              { label: 'Script', href: `${DEV}/docs/script` },
              { label: 'kition CLI', href: `${DEV}/docs/cli` },
              { label: 'Agents (MCP)', href: `${DEV}/docs/agent` },
              { label: 'Co-editing', href: `${DEV}/docs/collab` },
              { label: 'Distribution: the bundle and your private registry', href: `${DEV}/docs/distribution` },
            ],
          },
          {
            heading: 'Collaboration',
            paragraphs: [
              'The SDK’s editors are single-user. Real-time co-editing is part of Kition One, free for up to 10 concurrent connections: [one.kition.ai](https://one.kition.ai).',
              'The sync protocol, `kition-sync/1`, is open, with its client in `@kition/sdk/sync`, for a host that builds co-editing itself.',
            ],
          },
          {
            heading: 'Built with the Kition SDK',
            paragraphs: [
              'Kition One, the self-hosted team workspace, is built with the Kition SDK: the same editors and engines, with AI that edits a draft a person compares and merges. See [one.kition.ai](https://one.kition.ai).',
            ],
          },
          {
            heading: 'How this relates to KHP',
            bullets: [
              'If you only want AI to use kits, [KHP](https://kitharness.org) is all you need, and any conformant kit works.',
              'If you want **full professional software** in your product (editors, engines, a shared data model), use the Kition SDK, as this page describes.',
            ],
          },
        ],
      },
      'zh-CN': {
        nav: '把 Kition 集成进你的产品',
        title: '把 Kition 集成进你的产品',
        summary: 'Kition SDK 把同一套 kit 装进你的网页、桌面应用、服务器和 AI agent。每种接入方式都免费；实时协同是 Kition One 的一部分。',
        body: [
          {
            paragraphs: [
              'Kition 的 kit 不只给 Kition 自己用。**Kition SDK** 把它们交给你的产品：专业编辑器、引擎和 AI 工具。Kition SDK 的所有用法都免费，开发和生产环境都一样，不要 key。',
              '具体怎么做，看开发者文档 [developer.kition.ai/docs](https://developer.kition.ai/docs)（英文）。这一页是地图。',
            ],
          },
          {
            heading: '接入方式',
            table: {
              caption: 'Kition SDK 的接入方式，按 kit 在哪里运行分',
              headers: ['方式', '用来', '用什么'],
              rows: [
                ['嵌入', '把 kit 编辑器放进你的网页，用你的存储和用户', '`@kition/sdk/embed`'],
                ['Viewer', '在你的网页里只读预览文件', '`@kition/sdk/embed` 里的 `KitionViewer`'],
                ['链接', '给一个人一条签名链接，编辑一个文件；你的网页里不用放 kit 的代码', '`@kition/sdk/embed/server`'],
                ['无头', '在你的服务器上打开、修改、渲染和保存，任何语言都行，也可以用 Node', '`kition serve` `@kition/sdk/script/node`'],
                ['命令行', '安装 kit，在一个文件夹上运行它们，供 agent 和你自己的应用使用', '`kition`（npm 包 `@kition/cli`）'],
              ],
            },
          },
          {
            paragraphs: [
              '每种方式里 agent 都能和人一起工作：在打开的编辑器里、通过 MCP 在一个文件夹上（`kition mcp`），或者在你的服务器上。脚本（`@kition/sdk/script`）在网页里和 Node 里都能跑，用的是人在编辑器里看到的同一个引擎。',
            ],
          },
          {
            heading: '指南（英文）',
            links: [
              { label: '快速开始：在页面里放一个真正的编辑器', href: `${DEV}/docs/quick-start` },
              { label: '嵌入：放进你的网页', href: `${DEV}/docs/embed` },
              { label: 'Viewer', href: `${DEV}/docs/viewer` },
              { label: '嵌入：用链接', href: `${DEV}/docs/url` },
              { label: '无头', href: `${DEV}/docs/headless` },
              { label: '脚本', href: `${DEV}/docs/script` },
              { label: 'kition 命令行', href: `${DEV}/docs/cli` },
              { label: 'agent（MCP）', href: `${DEV}/docs/agent` },
              { label: '协同', href: `${DEV}/docs/collab` },
              { label: '分发：发布包和你的私有仓库', href: `${DEV}/docs/distribution` },
            ],
          },
          {
            heading: '协同',
            paragraphs: [
              'SDK 的编辑器是单人的。实时协同是 Kition One 的一部分，10 个并发连接免费：[one.kition.ai](https://one.kition.ai)。',
              '同步协议 `kition-sync/1` 是开放的，客户端在 `@kition/sdk/sync` 里，供自己实现协同的宿主使用。',
            ],
          },
          {
            heading: '用 Kition SDK 做的产品',
            paragraphs: [
              'Kition One，自托管的团队工作台，就是用 Kition SDK 做的：同样的编辑器和引擎，AI 改草稿，人对比后合并。见 [one.kition.ai](https://one.kition.ai)。',
            ],
          },
          {
            heading: '和 KHP 是什么关系',
            bullets: [
              '只想让 AI 用 kit：看 [KHP](https://kitharness.org) 就够了，任何符合协议的 kit 都行。',
              '想在你的产品里拿到**完整的专业软件能力**（编辑器、引擎、统一数据模型）：用 Kition SDK，就是这一页。',
            ],
          },
        ],
      },
    },
  },
  {
    slug: 'open',
    copy: {
      en: {
        nav: 'Open source and pricing',
        title: 'Open source and pricing',
        summary: 'What is open source, what each Kition product costs, and what Kition is not.',
        body: [
          {
            heading: 'Open source',
            table: {
              caption: 'Licences, part by part',
              headers: ['Part', 'Licence'],
              rows: [
                { cells: ['Kition Desktop', 'Apache-2.0, open source on [GitHub](https://github.com/KitionAI/kition)'], requires: ['O78'] },
                { cells: ['Kition SDK and the 16 kits: the editors, the packages and the headless executables', 'Apache-2.0, open source on [GitHub](https://github.com/KitionAI)'], requires: ['D40'] },
                { cells: ['The Kit Harness Protocol (KHP) specification', 'Apache-2.0, open source on [GitHub](https://github.com/kitharness/kitharness); an open protocol anyone can implement'], requires: ['D78'] },
                ['Kition One', 'Proprietary, closed source'],
              ],
            },
          },
          {
            heading: 'Local-first',
            bullets: [
              'Working alone needs no server; your files live in your own folder.',
              'Kition One stores files on your servers. If you enable AI, requests can include file content and go to the provider you configure.',
            ],
          },
          {
            heading: 'Pricing',
            paragraphs: ['Each Kition site has one pricing page, for one kind of buyer:'],
            table: {
              caption: 'What each Kition product costs',
              headers: ['Product', 'For', 'Price'],
              rows: [
                ['Kition Desktop', 'Individuals', 'Free, with every kit. Hosted AI through Kition Cloud runs on compute rented by the month: [kition.ai/pricing](/pricing)'],
                ['Kition One', 'Teams, self-hosted', 'Free for up to 10 concurrent connections; $240 per connection per year beyond the first 10: [one.kition.ai/pricing](https://one.kition.ai/pricing)'],
                ['Kition SDK', 'Developers', 'Free in development and in production, with no key: [developer.kition.ai/pricing](https://developer.kition.ai/pricing)'],
              ],
            },
            links: [
              { label: 'kition.ai/pricing', href: '/pricing' },
              { label: 'one.kition.ai/pricing', href: `${ONE}/pricing` },
              { label: 'developer.kition.ai/pricing', href: `${DEV}/pricing` },
            ],
          },
          {
            heading: 'What Kition is not',
            bullets: [
              '**Not a clone**: comparisons with Office, Adobe or Autodesk software are only there to help you get oriented. Kition is redesigned for AI and is not affiliated with those vendors.',
              '**Not a single editor**: it’s a suite of professional software on one shared architecture, plus an open protocol.',
              '**Not a lock-in**: local files, common formats, open-source code, an open protocol.',
            ],
          },
          {
            heading: 'Kition and KHP',
            bullets: [
              '**KHP** is an open protocol that defines how AI uses kits. Its name, website ([kitharness.org](https://kitharness.org)) and GitHub organization are separate from Kition. Kition maintains it for now, and it is meant to move to a neutral foundation.',
              '**Kition** is KHP’s first implementation. What goes beyond the protocol, such as the shared data model, the editors, embedding and collaboration, is Kition’s product.',
            ],
          },
        ],
      },
      'zh-CN': {
        nav: '开源和价格',
        title: '开源和价格',
        summary: '什么是开源的，每个 Kition 产品怎么收费，以及 Kition 不是什么。',
        body: [
          {
            heading: '开源',
            table: {
              caption: '各部分的授权',
              headers: ['部分', '授权'],
              rows: [
                { cells: ['Kition Desktop', 'Apache-2.0，已在 [GitHub](https://github.com/KitionAI/kition) 开源'], requires: ['O78'] },
                { cells: ['Kition SDK 和 16 个 kit：编辑器、包和无头程序', 'Apache-2.0，已在 [GitHub](https://github.com/KitionAI) 开源'], requires: ['D40'] },
                { cells: ['Kit Harness Protocol（KHP）规范', 'Apache-2.0，已在 [GitHub](https://github.com/kitharness/kitharness) 开源；开放的协议，任何人都能实现'], requires: ['D78'] },
                ['Kition One', '专有授权，闭源'],
              ],
            },
          },
          {
            heading: '本地优先',
            bullets: [
              '单人使用不需要服务器，文件在你自己的文件夹里。',
              'Kition One 将文件保存在你自己的服务器上。启用 AI 后，请求可能包含文件内容，并会发送给你配置的模型服务商。',
            ],
          },
          {
            heading: '价格',
            paragraphs: ['每个 Kition 站点只有一个价格页，对应一种用户：'],
            table: {
              caption: '每个 Kition 产品怎么收费',
              headers: ['产品', '给谁', '价格'],
              rows: [
                ['Kition Desktop', '个人', '免费，包含所有 kit。通过 Kition Cloud 使用托管 AI 时按月租用算力：[kition.ai/pricing](/pricing)'],
                ['Kition One', '团队，自托管', '10 个并发连接免费；超出 10 个，每个连接每年 $240：[one.kition.ai/pricing](https://one.kition.ai/pricing)'],
                ['Kition SDK', '开发者', '开发和生产环境都免费，不要 key：[developer.kition.ai/pricing](https://developer.kition.ai/pricing)'],
              ],
            },
            links: [
              { label: 'kition.ai/pricing', href: '/pricing' },
              { label: 'one.kition.ai/pricing', href: `${ONE}/pricing` },
              { label: 'developer.kition.ai/pricing', href: `${DEV}/pricing` },
            ],
          },
          {
            heading: 'Kition 不是什么',
            bullets: [
              '**不是仿制品**：和 Office、Adobe、Autodesk 的软件做比较只是帮助理解；Kition 是为 AI 重新设计的，和这些厂商没有关联。',
              '**不是单个编辑器**：是一套共用架构的专业软件，加一个开放协议。',
              '**不把你锁住**：本地文件、通用格式、开源代码、开放协议。',
            ],
          },
          {
            heading: 'Kition 和 KHP',
            bullets: [
              '**KHP** 是开放协议，定义 AI 怎么用 kit。它的名字、网站（[kitharness.org](https://kitharness.org)）、GitHub 组织都和 Kition 分开。目前由 Kition 维护，以后打算交给中立的基金会。',
              '**Kition** 是 KHP 的第一个实现。协议之外的东西，比如统一的数据模型、编辑器、嵌入、协同，是 Kition 的产品能力。',
            ],
          },
        ],
      },
    },
  },
]

export function isBlueprintLocale(value: string): value is BlueprintLocale {
  return (BLUEPRINT_LOCALES as readonly string[]).includes(value)
}

export function isBlueprintSlug(value: string): value is BlueprintSlug {
  return (BLUEPRINT_SLUGS as readonly string[]).includes(value)
}

/** `/blueprint`, `/blueprint/why-now`, `/zh-CN/blueprint/why-now`. */
export function blueprintPath(locale: BlueprintLocale, slug: BlueprintSlug = ''): string {
  return `${locale === 'en' ? '' : `/${locale}`}/blueprint${slug ? `/${slug}` : ''}`
}

/** Every blueprint page in every locale, for prerendering. */
export function blueprintPaths(): string[] {
  return BLUEPRINT_LOCALES.flatMap((locale) => BLUEPRINT_SLUGS.map((slug) => blueprintPath(locale, slug)))
}

export function getBlueprintPage(slug: BlueprintSlug): BlueprintPage {
  return BLUEPRINT_PAGES.find((p) => p.slug === slug) as BlueprintPage
}

const shown = (requires?: string[]) => (requires ?? []).every((id) => isShown(claim(id)))
const keep = (item: Gated) => (typeof item === 'string' ? item : shown(item.requires) ? item.text : null)
const keepAll = (items?: Gated[]) => items?.map(keep).filter((t): t is string => t !== null)

/** A section with its gated parts resolved against the claims register; null when it is hidden. */
export interface ResolvedSection {
  heading?: string
  paragraphs?: string[]
  bullets?: string[]
  steps?: string[]
  table?: { caption: string; headers: string[]; rows: string[][] }
  links?: Array<{ label: string; href: string }>
  code?: { lang?: string; body: string }
}

/** Every `{{name}}` token of a text, filled from `facts`; a token with no figure is an error, never shown. */
export function fillFacts(text: string, facts: BlueprintFacts = {}): string {
  return text.replace(/\{\{([^}]+)\}\}/g, (_, name: string) => {
    const value = facts[name]
    if (value === undefined) throw new Error(`blueprint: no figure for {{${name}}}`)
    return value
  })
}

export function resolveSection(section: BlueprintSection, facts: BlueprintFacts = {}): ResolvedSection | null {
  if (!shown(section.requires)) return null
  const fill = (text: string) => fillFacts(text, facts)
  const fillAll = (items?: string[]) => items?.map(fill)
  return {
    ...section,
    heading: section.heading && fill(section.heading),
    paragraphs: fillAll(keepAll(section.paragraphs)),
    bullets: fillAll(keepAll(section.bullets)),
    steps: fillAll(keepAll(section.steps)),
    table: section.table && {
      caption: fill(section.table.caption),
      headers: section.table.headers.map(fill),
      rows: section.table.rows.flatMap((row) => (Array.isArray(row) ? [row] : shown(row.requires) ? [row.cells] : [])).map((cells) => cells.map(fill)),
    },
  }
}
