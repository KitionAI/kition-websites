<!--
The Chinese (zh-CN) of kition-sdk docs/sdk/README.md.
Translated from English revision sha256 42940bd074172539d20d01fafe4c010eb9ce1811e4cdd40c12d8276824d8060c
When the English page changes, translate the change and update this hash (docs/i18n.md, "The docs in Chinese").
The title and the description below are the Chinese of what the site gives this page (tools/sync-sdk-docs.mjs PAGES).
description: Kition SDK 把真正的 docx、xlsx、pptx、PDF、PSD 等编辑器放进你的产品：嵌入它们、用脚本操作它们、以 headless 方式运行它们，或者把它们交给 AI agent。
-->
# Kition SDK 开发者文档

版本 **0.2.2027010117**（`sdk.json`；变更见 [CHANGELOG.md](../../CHANGELOG.md)）。

Kition 是 16 个专业编辑器，称为 kit。同一个 kit、同一个引擎同时服务于人（编辑器）、AI agent（命令）和程序（代码），所以你 Web 应用里的用户、你的 agent 和你的服务器，用同一个引擎处理同一个文件。

16 个 Kition kit 全部已经发布：Note，用于 Markdown 笔记；Table，用于 `.ktable` 表格；Board，用于白板；Doc，用于文字处理文档（`.docx`）；Sheet，用于电子表格；Slide，用于演示文稿；PDF；HTML，用于 `.html` 页面；Photo，用于分层图像；Design，用于海报、封面和社交媒体配图；Mockup，用于界面设计；Film，用于视频项目；Motion，用于动态图形；Music，用于歌曲和配乐；CAD，用于 `.dxf` 图纸；以及 Scene，用于 3D 场景（`published-kits.json`）。[平台文档](https://github.com/KitionPkg/kition-base/blob/main/docs/platform/index.md)描述了本指南背后的各项契约。

## 两种可编程接口

- **Command API**：每个 kit 的命名命令目录，每个命令带有参数 schema。agent 通过 MCP 调用它（`kition mcp`：`<kit>_run`、`<kit>_commands`……；[agent.md](agent.md)），`kition` 命令行提供它，任何语言的程序都可以用 JSON 行调用它（`kition serve`：`command.list`、`command.execute`；[hosts.md](hosts.md)）。嵌入在你页面中的编辑器向你的 agent 提供同样的工具（`editor.agentPort`，[embed.md](embed.md)）。
- **Script API**：面向 TypeScript 的带类型对象模型，`@kition/sdk/script`（[script.md](script.md)）：同一个脚本可以运行在网页中嵌入的编辑器上，也可以在 Node 中配合 kit 的 WebAssembly 引擎或其原生可执行文件运行。当 kit 提供时，agent 可以用 `<kit>_query` 和 `<kit>_batch` 处理同样的对象。

## 接入方式

各种接入方式的区别在于 kit 运行在哪里。agent 不是一种接入方式，而是一类用户：它在下面这些接入方式中与人并肩工作（见[人和 agent 一起工作](#people-and-agents-together)）。

| 接入方式 | 运行在哪里 | 你使用什么 | 指南 |
| --- | --- | --- | --- |
| **嵌入**（客户端） | 编辑器在你的网页中，它的引擎以 WebAssembly 运行在浏览器里；文件在你的存储中，用户来自你的身份系统 | `@kition/sdk/embed` | [embed.md](embed.md) |
| **查看器**（客户端，只读） | 你的网页中的一次调用即可预览多种文件（`.docx`、`.xlsx`、`.pptx`、`.pdf`、`.md`……）：kit 按文件名选择，只读，没有工具栏；你的助手可以读取文档，但不能修改它 | `@kition/sdk/embed` 的 `KitionViewer` | [viewer.md](viewer.md) |
| **URL**（服务器渲染的页面） | 你的服务器为一个用户和一个文件生成一个带签名的 iframe URL；嵌入服务器显示编辑器，并通过对你服务器的 HTTP 回调读写文件 | `@kition/sdk/embed/server` | [url.md](url.md) |
| **服务器 / headless** | 没有页面：在你的服务器上打开、编辑、渲染和保存，可以从任何语言以 JSON 行调用，也可以在 Node 中用 Script API | `kition serve`、`@kition/sdk/script/node` | [headless.md](headless.md)、[hosts.md](hosts.md)、[script.md](script.md) |
| **命令行**（本地运行时） | `kition`，一个按需安装 kit、并为 agent 和宿主应用运行它们的小程序 | `kition kit install`、`kition mcp`、`kition serve`、`kition gateway`、`kition agent add` | [cli.md](cli.md)、[agent.md](agent.md)、[gateway-page.md](gateway-page.md) |

SDK 的编辑器、URL 嵌入和脚本都是单用户的。Kition One 为团队提供[实时协同编辑](collab.md)。

**宿主集成。** 宿主应用（agent 工具、桌面应用）通过命令行集成：它启动 `kition gateway --workspace <folder>`，并在一个框架或窗口中显示 gateway 的编辑器页面（[gateway-page.md](gateway-page.md)）。它运行的 agent 通过 `kition mcp` 连接，`kition mcp` 会转发给 gateway，所以 agent 对页面中已打开文件的编辑会实时出现在那里。kition-sdk 中的 DeepSeek Harness 插件（`plugins/deepseek-harness/kition-kits`）就是这样一个宿主。

`kition` 的工作方式类似容器工具：kit 是镜像，kit 索引是镜像仓库，`kition kit install` 相当于 `docker pull`，`kition mcp|serve|gateway` 相当于在一个工作区文件夹上执行 `docker run`（[cli.md](cli.md)）。

平台文档，按能力划分：[嵌入](https://github.com/KitionPkg/kition-base/blob/main/docs/platform/sets/embed.md)、[Kit UI 协议](https://github.com/KitionPkg/kition-base/blob/main/docs/platform/reference/ui-protocol.md)和 [kit 编辑器](https://github.com/KitionPkg/kition-base/blob/main/docs/platform/kits/ui.md)；[对象模型](https://github.com/KitionPkg/kition-base/blob/main/docs/platform/sets/object-model.md)和 [Kit Data Model](https://github.com/KitionPkg/kition-base/blob/main/docs/platform/sets/model.md)；[引擎契约](https://github.com/KitionPkg/kition-base/blob/main/docs/platform/kits/engine.md)、[宿主契约](https://github.com/KitionPkg/kition-base/blob/main/docs/platform/kits/host.md)和 [Kit Process Protocol](https://github.com/KitionPkg/kition-base/blob/main/docs/platform/reference/kit-process-protocol.md)；[agent 工具](https://github.com/KitionPkg/kition-base/blob/main/docs/platform/sets/agent.md)；[协同编辑](https://github.com/KitionPkg/kition-base/blob/main/docs/platform/sets/collab.md)和[同步协议](https://github.com/KitionPkg/kition-base/blob/main/docs/platform/reference/sync-protocol.md)。

Kition 为什么这样设计：[one-way.md](one-way.md)（一个引擎、一套命令、每个概念一个名字、一张错误码表）。调用失败了怎么办：[errors.md](errors.md)。

另见：[env.md](env.md)（把任何 kit 用作训练和评估环境：生成的编辑任务、奖励、经过验证的轨迹；`kit-env`）；[process-control.md](process-control.md)（kit 进程的时间和内存限制）；[distribution.md](distribution.md)（一次发布和 npm 上的 kit 包包含什么）。许可：每种接入方式都免费，不需要密钥（见[许可](#licence)）。

## 获取 kit

kit 来自 npm：每个 kit 的引擎是 `@kition/<kit>-<platform>`，编辑器是 `@kition/<kit>`，kit 索引是 `@kition/kits`（[distribution.md](distribution.md)）。`kition` 会替你安装它们：

```sh
npm install -g @kition/cli          # or, without Node.js: curl -fsSL https://unpkg.com/@kition/cli/dist/install.sh | sh
kition kit install note table       # into the kit store, ~/.kition/kits; --all for every kit
# From your workspace folder, choose the server your client uses.
kition serve --workspace "$PWD"    # the installed kits for a host in any language
kition mcp --workspace "$PWD"      # tools for an MCP client, with kit downloads on first use
```

## 连接 agent

连接 agent 的每种方式都使用 Command API：

- `kition agent add <claude|codex|cursor>` 把 `kition mcp` 注册到 Claude Code、Codex 或 Cursor（[cli.md](cli.md#your-agent)）；
- 在任何 MCP 客户端的配置中写 `kition mcp --workspace <folder>`（[agent.md](agent.md#by-hand)）；
- 宿主插件：在 kition-sdk 中，Claude Code 插件（`plugins/claude-code/kition-kits`）启动同一个服务器，DeepSeek Harness 插件（`plugins/deepseek-harness/kition-kits`）为每个工作区启动 `kition gateway`，并通过它向自己的 agent 提供同样的工具；
- `editor.agentPort()`，供在你页面中打开的编辑器里工作的 agent 使用（[embed.md](embed.md)、[agent.md](agent.md#open-embed-agentport)）。

工具是每个 kit 自己的：`<kit>_inspect`、`<kit>_run`、`<kit>_query`、`<kit>_batch`、`<kit>_check` 等（[agent.md](agent.md#the-server)）。`--unified` 则为所有 kit 提供一组 `kit_<action>` 工具，按文件扩展名路由，供限制工具数量的客户端使用。

## 人和 agent 一起工作

一个人和一个 agent 可以用三种方式处理同一个文档：

1. **在文件上轮流工作。** agent 用 `kition mcp` 编辑文件；人的编辑器把这次保存视为一个新版本。Kits Service 和你的嵌入存储提供者在保存时检查版本，拒绝过期的写入（[hosts.md](hosts.md#errors) 中的 `file_conflict`，[embed.md](embed.md) 中的 `EmbedConflictError`，[agent.md](agent.md#what-others-changed) 中的 `basis` 和 `others`）。
2. **由人审阅的草稿。** 对于支持草稿的 kit，`draft: true` 把编辑送进一个草稿。`--drafts` 选项把这设为默认行为，单次调用仍可以用 `draft: false` 请求直接编辑。人可以用 `kition mcp drafts`（[agent.md](agent.md#drafts)）、在 gateway 的审阅页面上（[gateway-page.md](gateway-page.md)），或在你的页面中（`editor.draft`，[embed.md](embed.md)）审阅并合并草稿。
3. **在打开的编辑器中实时进行。** agent 的编辑发生在人已打开的编辑器中，作为其历史中的步骤：通过 `kition gateway`（`kition mcp` 会转发给它，[agent.md](agent.md#editors-attached-to-a-gateway)），或者在页面允许实时编辑时，通过你页面中的 `editor.agentPort()`（`agentPort({ draft: false })`；默认情况下它的编辑是一个草稿，[embed.md](embed.md)）。

## 客户的使用路径

1. 在 Web 应用中用它自己的 `StorageProvider`（文件在它的服务器上）**嵌入** Note。
2. **一个 agent** 用 `kition mcp --workspace <folder>` 编辑同样的文件（`note_run`、`note_query`、`note_batch`），并调用 `note_check`。
3. 人把 agent 的编辑看作这些文件的新版本；agent 读取人的编辑。

<!-- site-cut -->
这两个示例正是这样做的，还有一个端到端测试把它们一起运行：

```sh
pnpm example:embed                                   # the page (examples/embed-app)
EMBED_WORKSPACE=<folder> node examples/embed-app/serve.mjs   # the page keeping files in <folder>
pnpm example:agent <folder>                          # the agent (examples/agent-mcp)
pnpm test:sdk:exit                                   # both, end to end
```

<!-- /site-cut -->
## 版本

- SDK（`@kition/sdk`）、命令行（`@kition/cli` 及其各平台包）和 DeepSeek Harness 插件（`@kition/dsh-kits`）共用 `sdk.json` 中的发布版本。
- 每个 kit 有自己的版本（在它的 `kit.json` 中），由该 kit 的仓库发布到 npm；`kition` 安装它能运行的最新版本，或你指定的版本（[cli.md](cli.md#the-kit-index)）。
- 各协议的版本都是 1：Kit Process Protocol（`kition-kit/1`）、Kits Service API、同步协议（`kition-sync/1`）以及 gateway 的协议（`kition-gateway/1`）。

## 许可

每种接入方式都免费、开源（Apache-2.0），在开发和生产中都不需要许可密钥：嵌入网页的编辑器（`@kition/sdk/embed`）和单用户 URL 嵌入、`@kition/sdk/script` 脚本，以及 `kition` 和它运行的 kit（`kition serve`、`kition mcp`、`kition gateway`），可以在任何机器上运行，包括你的服务器。没有任何地方显示标记或打印警告。
