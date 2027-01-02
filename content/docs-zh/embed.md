<!--
The Chinese (zh-CN) of kition-sdk docs/sdk/embed.md.
Translated from English revision sha256 e7922d8896fa160a39163c43eafbaad5eed4ba733064482cfc34ab2f00b9628f
When the English page changes, translate the change and update this hash (docs/i18n.md, "The docs in Chinese").
The title and the description below are the Chinese of what the site gives this page (tools/sync-sdk-docs.mjs PAGES).
description: 用 KitionEmbed.mount 基于你的存储和你的用户挂载一个 kit 的编辑器（编辑器及其 WebAssembly 引擎从你的 CDN 加载），检查文档，并审阅 agent 的草稿，或者让你的 agent 在打开的编辑器中工作。
-->
# 在你的页面中嵌入：用 @kition/sdk/embed 使用 kit 编辑器

完整的参考是[嵌入参考](../platform/reference/embed.md)。本页是 SDK 视角：客户需要接好哪些东西，以及它们在 Kition kit 平台中处于什么位置。

```ts
import { KitionEmbed } from '@kition/sdk/embed'

const editor = await KitionEmbed.mount(element, {
  kit: { id: 'kit.note', url: 'https://kits.example.com/note-ui/' }, // the kit package you host
  file: { id: 'plan-2026', name: 'Plan.md' },
  storage,             // your StorageProvider: read, stamp, write (versioned), create, documentData
  identity,            // your IdentityProvider: user, users, permissions
})
```

- **Kit 包**是静态文件夹。`npx -y @kition/cli kit export note --out kition`（[cli.md](cli.md#kits-for-a-web-server-of-your-own)）写出 `kition/note-ui/`，即这个 kit 的编辑器，以及 `kition/resources/`，即 kit 带来的字体和其他文件，你导出的所有 kit 共用一份（kit 不带这类文件时，不会写出它）。把这个文件夹原样托管在它自己的源上，并使用[嵌入参考](../platform/reference/embed.md)第 3 节中的策略。npm 包 `@kition/<kit>`（[distribution.md](distribution.md#kit-packages-and-the-kit-index)）只包含编辑器，没有 `resources/`。
- **存储**是你的。一次写入带着它读取时的版本；用 `EmbedConflictError` 拒绝过期的版本，并用当前版本应答 `stamp`，这样在别处做的编辑（某个 agent 的保存）永远不会被覆盖。编辑器一次只写一个保存，每次都写在前一次写出的版本之上，并且不会连续两次写入相同的字节，所以过期的版本总是意味着文件在别处被修改了。
- **文档数据**也是你的，放在文件旁边：`storage.documentData` 保存每个文档的 KDM 状态（[它是什么](architecture.md#the-file-is-the-document)）和批注部件，两者一起提交（`read(fileId, parts)` 应答这些部件和一个版本；`commit(fileId, parts, { fileVersion, expected })` 要么全部写入、要么都不写，版本已经前移时抛出 `EmbedConflictError`）。批注部件（`kition-comments/1`）是公开的 JSON，你不用启动 kit 就能读取它，用来做收件箱或搜索；对于无法容纳批注的文件（`.md`），它是批注线程的记录，KDM 状态里也有这些线程。没有 `documentData` 时，这类批注只在本次会话中存在：用户发第一条批注时，kit 会告诉他一次，`comment` 和 `edit` 模式都一样；打开这类格式的新建、未保存的文档时，kit 会关闭批注。它取代 `storage.replica`，`mount` 现在会拒绝后者。只有在什么都没保存时，才在 `read` 的应答中省略这些部件；保存的内容读不出来时就抛出异常：文件照常打开，在这次会话余下的时间里 kit 不会用任何数据覆盖你保存的内容，并会告诉用户。kit 无法使用的应答（通不过检查的批注部件、不完整的 KDM 状态、你的 blob 存储里缺少或者给不出的 blob）也按同样的方式处理；只有 KDM 状态读不出来时，通过检查的批注部件仍然会被带进文档。在任何读取之前（新文件的第一次保存），只有当你的 `read` 说什么都没保存时，编辑器才会提交；读取失败之后，它什么都不提交。抛出异常的 `commit` 不会让保存失败（`saved` 已经触发）；kit 会警告用户数据没有保存下来。保存过程中因冲突被拒绝的提交（`EmbedConflictError`）会由你的页面收到（`conflict`），而且 kit 的冲突提示在保存之后仍然保留：选择保留修改会重新读取数据并提交，重新加载会读取当前的数据。
- **批注 id**：`comments` 和 `commentChanged` 事件中的 id 是 `thread:…` 和 `comment:…`。使用共享批注命令的六个 kit（Board、CAD、HTML、Note、Scene、Table）接受同样的字符串，所以你用收到的 id 回复即可；其他九个 kit 在它们的命令中用自己的方式指称线程和批注（[批注](comments.md#commands)）。
- **身份和权限**是你的：每个用户、每个文件是 `edit`、`comment` 或 `view`。[批注](comments.md)说明你的用户、提及和通知怎样到达各个 kit 的批注。
- **每个文档一个编辑器**：嵌入层不做协同编辑。

- **检查**：`editor.check()` 列出 kit 发现的文档问题（`{ code,
  severity, target, message, fix? }`，错误在前）；`editor.check({ draft: true })` 检查 agent 的草稿。

## 两种模式：编辑器，或带你的助手的只读查看器

一个集成可以用两种方式显示文件，由你的权限决定一个用户得到哪一种。

| | **编辑器** | **查看器** |
| --- | --- | --- |
| 用户 | 编辑文档 | 阅读文档，并向你的助手询问它 |
| 模式 | `edit`，默认值 | `view`：取 `permissions` 和 `identity.permissions(fileId)` 中更严格的那个 |
| 界面 | kit 的完整工具栏，默认值 | `ui: { toolbar: 'none' }`：只有文档，没有 kit 的功能区选项卡 |
| 你的 agent（`agentPort`） | 读取和编辑：一个由用户审阅的草稿，或实时编辑 | 只读：每次写入都以 `read-only` 拒绝，并且没有草稿 |
| 你的存储 | `read`、`stamp`、`write`、`create` | `read` 和 `stamp`：保存会被拒绝 |

不要只给一个 `kit`，而是给 `kits`，即你托管的各个 kit 包以及每个包打开的扩展名：文件名选择包，你的权限检查按用户和文件选择模式。于是同一个文件对可以编辑它的人以编辑器打开，对其他所有人以查看器打开。显示多少界面是另一个独立的设置（`ui`）。

```ts
import { KitionEmbed, type EmbedKitRoute } from '@kition/sdk/embed'

const kits: EmbedKitRoute[] = [
  { id: 'kit.doc', url: 'https://kits.example.com/doc-ui/', extensions: ['.docx'] },
  { id: 'kit.sheet', url: 'https://kits.example.com/sheet-ui/', extensions: ['.xlsx', '.xls', '.csv'] },
  { id: 'kit.note', url: 'https://kits.example.com/note-ui/', extensions: ['.md'] },
]

const file = { id: 'offer-17', name: 'Offer.docx' }
const mode = (await mayEdit(me, file.id)) ? 'edit' : 'view' // your permissions
const editor = await KitionEmbed.mount(element, {
  kits,
  file,
  storage,
  identity: { user: () => me },
  permissions: { mode },
  ui: { toolbar: mode === 'view' ? 'none' : 'full' }, // a viewer without the ribbon tabs
})
```

- 也可以由 `identity.permissions(fileId)` 决定模式；它和 `permissions` 中更严格的那个生效，`editor.mode` 告诉你用户得到的是哪一个。不能就地从查看切换到编辑：要让一个用户编辑，就销毁查看器，并以他的新模式重新挂载该文件。
- 如果列出的 kit 都打不开某个文件，`mount` 会以 `EmbedError` `unsupported-file` 拒绝；这时改为提供下载。`kitForFile(name, kits)` 在挂载之前就能回答同一个问题。
- 对于只预览文件的页面，`KitionViewer.mount` 是简写形式：查看模式和无工具栏是固定的，它的存储只需要 `read` 和 `stamp`，它的句柄没有 `save`、草稿或命令（[viewer.md](viewer.md)）。
- 在 `KitionEmbed.mount` 中，被允许的导出可以通过 `storage.create` 创建文件；在 `view` 和 `comment` 下，只有用户在页面中做过操作之后才可以。`KitionViewer` 提供只读的存储。
- 对话属于你的页面：查看器旁边的一个面板，你服务器上的你的模型。agent 端口把文档交给这个模型：`<prefix>_inspect`（JSON 形式的文档和它的一张图片），以及在 kit 提供时的 `<prefix>_query`（它的对象）和 `<prefix>_check`（kit 发现的文档问题）。用 `relayAgentPort(editor.agentPort(),
  transport)` 把它转发到你的服务器。
- 在 `view` 和 `comment` 下，`<prefix>_commands` 列出可用的读取命令。一个命令需要在 kit 的命令目录中显式声明 `mutates: false`。撤销和重做始终算作编辑。`<prefix>_run` 在执行任何步骤之前先检查每一步。在 kit 提供 `<prefix>_batch` 时，它可以加载对象，或者先执行一个读取命令再执行若干次加载。读取使用打开的文档，不会保存，也不会打开草稿。写入以及没有读取声明的命令会应答 `read-only`，包括 agent 请求草稿的时候。

### 显示权限

向任一种挂载传入 `display: { permissions: { download: false, export: false, share: false, copy: false },
watermark: { text: 'Reader · Confidential' } }`。导出包括打印。复制默认是允许的。关闭复制后，已连接的框架会阻止剪贴板写入、复制、剪切以及把文档内容拖出。用户仍然可以编辑外壳中的搜索文本、截屏，以及让宿主的助手读取附件。重复的水印是一种威慑手段，绘制在页面上，并包含在外壳的打印任务中。请在宿主的存储端点保护原始文件。

在嵌入上使用 `ui: { panels: [] }` 可以收回两侧面板栏的空间。

示例：[examples/viewer-chat](../../examples/viewer-chat) 是一个带有附件、查看器和对话面板的页面；它的服务器把助手转发给打开的查看器。

## 你自己的菜单

`ui` 决定编辑器显示什么、按什么顺序显示。用户不需要任何配置：有了 `customize`，他们右键单击一个按钮，就能把它加入快速访问栏，或者把它隐藏。

```ts
const editor = await KitionEmbed.mount(element, {
  kit, file, storage, identity,
  ui: {
    modes: { default: 'menus' }, // one row of menus; 'classic' is the ribbon
    hide: ['command:file.export'], // refused on every path
    add: [
      { id: 'ticket', place: 'menu:Tickets', label: { 'en-US': 'Link a ticket…' } },
      { id: 'warning', place: 'popup:slash', label: { 'en-US': 'Warning box' }, command: 'callout.insert', params: { kind: 'warning' } },
    ],
    layout: {
      'menu:Insert': ['command:table.insert', '---', '*'], // the table first, then the rest
      quick: ['command:format.bold'],
    },
    personal: await loadChoices(person.id, 'kit.note'),
    customize: (personal) => saveChoices(person.id, 'kit.note', personal),
  },
})
editor.on('action', ({ id }) => id === 'ticket' && openTicketPicker())
```

- 要禁止一个命令，用 `hide` 或 `disable`。`layout` 只负责整理：命令仍然可以用它的快捷键运行，用户也可以把它放回来。
- `personal` 收到什么就原样保存什么，交还时也不要解读它。没有 `customize`，用户就什么都不能改。
- `await editor.places()` 列出可以在 `layout` 中使用的菜单、弹出菜单和命令的 id。
- `layout`、`personal.layout` 和弹出菜单中的按钮，需要一个菜单按列表排列的 kit（它会列出 `ui-layout`；不支持的 kit，`places()` 会 reject）。

列表中可以写哪些条目，以及相关规则，见 [UI 协议第 9a 节](https://github.com/KitionPkg/kition-base/blob/main/docs/platform/reference/ui-protocol.md)。

## 链接、网址和你的快捷键

kit 自己不打开任何窗口。把回调交给存储提供者，kit 就会提供这些回调所支持的功能；不提供，它就把链接显示为纯文本：

```ts
const storage = {
  ...files,
  resolveLink: (fromFileId, link) => workspace.resolve(fromFileId, link), // { fileId, name, kitId, version, path } | null
  open: (fileId, view) => app.openTab(fileId, view),                       // { opened }
  openUrl: async (url) => ({ opened: await app.confirmAndOpen(url) }),     // show the full address first
}
const editor = await KitionEmbed.mount(element, { kit, file, storage, shortcuts: ['Cmd+S', 'Cmd+J'] })
editor.on('shortcut', (key) => app.runShortcut(key))
```

- `link` 是 `{ path?, name?, fileId? }`。以路径为准：先解析 `path`（或 `name`），只有当路径已经解析不到、而且这个 id 是你给的时候，才使用 `fileId`，用来追踪你改名或移动过的文件（忽略不是你给的 `fileId`）。应答目标时给出它的 `fileId` 和当前的 `path`：嵌入层用你的 `open` 打开那个 `fileId`，只告诉 kit 是否打开了。文档里的链接不会被改写。链接从不指明目标的 `docId`。
- 嵌入层只在用户在 kit 中做出操作时才调用它们，并且只把 `https:`、`http:` 和 `mailto:` 地址传给 `openUrl`；在打开地址之前询问用户是页面的工作。
- `shortcuts` 是 kit 转发而不自行处理的按键（`shortcut` 事件）。只有当页面自己用 `editor.save()` 保存时，才列出 `Cmd+S`。

## 在你的页面中审阅 agent 的草稿

agent 编辑的是文档的一个**草稿**；用户查看它改了什么，然后合并或丢弃它。`draft` 事件会在草稿打开、变化、准备好审阅或关闭时通知：

```ts
editor.on('draft', async ({ state }) => {
  if (state !== 'ready') return hideReview()
  const { summary, before, after } = await editor.draft.compare({ maxSize: 640 })
  showReview(summary, before, after) // created / changed / deleted objects, and PNGs of both sides
})
mergeButton.onclick = () => editor.draft.merge()     // one undo step of the person's, its changes the agent's
discardButton.onclick = () => editor.draft.discard() // the document stays as it is
```

- 只在用户点击时调用 `merge()` 和 `discard()`，绝不要根据 agent 或模型的输出调用（Kit UI 协议要求如此）。不能编辑的用户无法调用（`EmbedError` `read-only`）。
- `state()` 应答 `none`、`open` 或 `ready`；不支持草稿的 kit 应答 `none`，并拒绝 `compare`、`merge`、`discard`（`unsupported`）；没有草稿时没有东西可以合并（`no-draft`）。
- 草稿的比较需要 kit 的 schema；嵌入层读取 kit 包附带的那一份（`model/schema.json`；把它和包一起提供，并让页面可以读取），否则从 `@kition/sdk/script` 生成的 kit 中加载，或者由你自己传入 `kit.schema`。

## 你的 agent 在打开的编辑器中（`editor.agentPort`）

你的 agent（在你的服务器上）可以在用户已打开的文档中工作，使用的 MCP 工具与 `kition mcp` 在文件上提供的相同（`<prefix>_inspect`、`_commands`、`_run`、`_query`、`_batch`、`_check`、`_draft_ready`、`_draft_reopen`）。`editor.agentPort()` 是针对一个编辑器的 MCP 服务器；你的页面把它的消息转发到你的服务器，你的服务器再把它们交给 agent：

```ts
// In the page:
import { relayAgentPort } from '@kition/sdk/embed'
const port = editor.agentPort({ principal: 'agent:assistant', label: 'Assistant' })
void relayAgentPort(port, {
  next: async () => { const r = await fetch('/agent/next'); return r.status === 204 ? null : r.json() },
  reply: async (message) => { await fetch('/agent/reply', { method: 'POST', body: JSON.stringify(message) }) },
})

// On the server (Node): one relay per open document.
import { createAgentRelay } from '@kition/sdk/script/node'
const relay = createAgentRelay()
// GET /agent/next  -> relay.next({ signal })   (abort when the page's request closes)
// POST /agent/reply -> relay.reply(body)
// the agent's MCP messages -> relay.request(message)
```

- agent 的编辑默认进入草稿，带 `draft: false` 的调用则实时编辑。`agentPort({ draft: 'only' })` 会拒绝这样的调用，这样用户会审阅每一次编辑；`agentPort({ draft: false })` 把实时编辑变成默认。它可以请求审阅（`<prefix>_draft_ready`），但没有合并或丢弃的工具：由用户在页面中做。
- 它所能编辑的不超过该用户被允许的范围（`view` 和 `comment` 以 `read-only` 拒绝写入），并且只能编辑打开的文档（`path` 必须是它的名字，否则为 `not-open`）。
- 两端的认证由你自己负责：只转发给请求了 agent 的那个用户的页面。
- 没有转发时，agent 以 **headless** 方式处理文件（`kition mcp`，[agent.md](agent.md)），页面把它的保存看作一个新版本（`storage.stamp` 变化；编辑器提示重新加载），而绝不是草稿。

示例：[examples/embed-app](../../examples/embed-app)。设置 `EMBED_WORKSPACE=<folder>` 时，它的服务器把文件保存在一个文件夹中（`workspace.mjs`、`src/workspace-storage.ts`），agent 示例就是这样与它共享文件的；它的服务器还把一个 agent 转发给打开的编辑器（`agent-relay.mjs`、`/api/agent/<name>/mcp`），页面为 agent 的草稿显示一个审阅栏。[examples/agent-mcp/live.mjs](../../examples/agent-mcp/live.mjs) 就是这样一个 agent。

Kition kit 平台：[嵌入](https://github.com/KitionPkg/kition-base/blob/main/docs/platform/sets/embed.md)、Kit UI 协议（[参考](https://github.com/KitionPkg/kition-base/blob/main/docs/platform/reference/ui-protocol.md)）、[kit 编辑器](https://github.com/KitionPkg/kition-base/blob/main/docs/platform/kits/ui.md)。
