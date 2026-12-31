<!--
The Chinese (zh-CN) of kition-sdk docs/sdk/architecture.md.
Translated from English revision sha256 cdda6b496c8daf95891b32042ea6c5e4dba883fd537d9f84c3490bf1453ba7e3
When the English page changes, translate the change and update this hash (docs/i18n.md, "The docs in Chinese").
-->
# 架构：一个集成由哪些部分组成，以及为什么这样设计

这一页是地图。它说明一个集成由哪些部分组成，展示文档被打开、编辑和保存时这些部分如何相互通信，并给出每个主要设计决定的理由，这样你就能分清哪些要在你这边构建、可以指望我们这边提供什么。它链接的各篇指南里有细节。

接入有两种方式：**嵌入式编辑器**，即 kit 的单用户编辑器连同它的 WebAssembly 引擎运行在你页面的一个 iframe 里；以及 **headless**，即在你的机器或服务器上运行的 `kition` 命令行和各 kit 的可执行文件。没有任何东西运行在 Kition 的服务器上：没有 Kition 账号，你的文件和你的用户所经过的路径上也没有任何 Kition 服务。唯一的下载是这些软件包本身，来自 npm 仓库：一是你从自己的 CDN 提供的 kit 包，二是 `kition` 安装的 kit（`kition kit install`，或 `kition mcp` 首次使用时）。

![Kition 集成的组成部分：你的页面（含嵌入层，以及在 iframe 里的 kit 编辑器）、你的服务器、你的 kit CDN，以及经由 kition 命令行的 headless 路径](images/architecture.svg)

每个 kit 内部分三层，各有一页：[KHP](khp.md)，agent 怎样和 kit 通信；[KCA](kca.md)，agent 能读、能改什么；[KDM](kdm.md)，文档怎样存储。贯穿这三层的想法写在[每件事只有一种做法](one-way.md)中。

## 组成部分

| 部分 | 运行在哪里 | 由谁提供 | 做什么 |
| --- | --- | --- | --- |
| **你的应用** | 你的页面和你的服务器 | 你 | 你的界面、你的用户、你的文件、你的权限 |
| **嵌入层**，`@kition/sdk/embed` | 你的页面 | SDK（npm） | `KitionEmbed.mount` 把一个 kit 的编辑器放进一个元素。它调用你实现的提供者（provider），并向你提供方法和事件（[embed.md](embed.md)） |
| **kit 的编辑器** | 一个来自该 kit 自己的源（origin）的 iframe | kit 的 npm 包 `@kition/<kit>`，由你的 CDN 提供 | 编辑器的界面和 kit 的引擎，编译为 WebAssembly。打开的文档在它手里 |
| **Kit UI 协议** | 嵌入层与 iframe 之间（`postMessage`） | SDK | 编辑器向宿主发出的每个请求，以及宿主向编辑器发出的每个请求（[参考](https://github.com/KitionPkg/kition-base/blob/main/docs/platform/reference/ui-protocol.md)） |
| **你的提供者和服务** | 你的页面 | 你 | `storage`（文件及其版本）、`identity`（这个用户是谁，其他人是谁，这个用户可以做什么），以及宿主服务，如 `people.mention` 和 `people.notify` |
| **`kition`**，命令行 | 你的机器或你的服务器 | SDK（`@kition/cli`） | 安装 kit，并在没有页面的情况下运行它们：`kition serve` 面向程序（JSON 行），`kition mcp` 面向 agent（MCP），`kition gateway` 面向你自己的、会显示编辑器的应用（[cli.md](cli.md)） |
| **kit 的可执行文件**，`kition-<kit>` | 由 `kition` 启动 | kit 的 npm 包 `@kition/<kit>-<platform>` | 同一个引擎，原生构建。它使用 [Kit Process Protocol](https://github.com/KitionPkg/kition-base/blob/main/docs/platform/reference/kit-process-protocol.md)，只通过它的宿主读写文件 |
| **Script API**，`@kition/sdk/script` | 你的页面或 Node | SDK | 把文档作为带类型的对象来操作，可以作用于打开的编辑器，也可以作用于 headless 的 kit（[script.md](script.md)） |

## 打开、编辑和保存一个文档

![在打开、编辑、批注和保存文档的过程中，用户、kit 编辑器、嵌入层、你的页面和你的服务器之间的调用顺序](images/open-edit-save.svg)

1. **打开。** `KitionEmbed.mount` 向你的 `identity` 询问这个用户能对该文件做什么、他是谁，通过你的 `storage` 读取文件（它的字节和一个版本），启动 kit 的 iframe，并把字节、模式和用户交给它。如果你保存文档数据（`storage.documentData`，按你的 `file.id`），kit 会请求已保存的 KDM 状态和批注部件（`host/kdmStateRead`），并带着它们打开文件（[KDM 状态是什么](#the-file-is-the-document)）。文档显示出来时，`editor.ready()` 完成（resolve）。
2. **编辑和批注。** kit 把每次修改告诉嵌入层（`changed` 事件）。用户在批注里输入 `@` 时，kit 会调用你的 `people.mention` 服务；当用户发布一条提及了他人的批注时，kit 调用一次你的 `people.notify`。嵌入层从 kit 的 KDM 状态中读取批注线程，为它还没见过的作者向 `identity.users` 查询名字，并发出 `comments` 和 `commentChanged` 事件。
3. **保存。** 用户的保存操作（或你调用的 `editor.save()`）带着编辑器读取时的版本到达你的 `storage.write`。如果文件在此期间已在别处被修改，你就用 `EmbedConflictError` 拒绝：什么都不会被覆盖，保存失败，你的页面收到 `conflict`。文件写入之后，kit 提交它保存时用的 KDM 状态和批注部件（`host/kdmStateWrite`，即你的 `documentData.commit`）。提交失败不会撤销这次保存，你的页面也已经收到了 `saved`：kit 会警告用户，文档的数据没有保存下来。你以冲突（`EmbedConflictError`）拒绝的提交，不影响文件已经保存；kit 会告诉用户，并在保存之后保留这条提示，在用户选择保留自己的修改或重新加载之前不再提交任何数据，你的页面收到 `conflict`（[文档数据](document-data.md#one-commit-one-version)）。
4. **打开期间。** kit 向 `storage.stamp` 询问文件的当前版本。当版本已经变了（某个 agent 保存了文件，或另一个标签页保存了），kit 会提示重新加载。

## 为什么这样构建

下面每个决定，你都可以拿 SDK 现在的实际行为来核对。

### 编辑器是 iframe 里的一个 kit，通过协议通信

**是什么。** 编辑器运行在一个 iframe 里，该 iframe 由 kit 包自己的源提供并处于沙箱中（`FRAME_SANDBOX`），只通过 Kit UI 协议与你的页面通信。协议的握手只绑定到这一个源。

**为什么。**

- *隔离。* 由于它来自一个不同于你页面的源，iframe 里的代码无法访问你页面的 cookie、存储或会话，你页面的代码也无法伸进编辑器内部。kit 只看到一个文件：它的文档的字节，以文档的名字出现。对任何其他路径的请求都会被拒绝（`not-allowed`），kit 以另一个名字写出的内容（导出）只有通过你的 `storage.create` 才会成为一个新文件。
- *任意宿主。* 协议就是全部契约，所以同一个 kit 包可以不加修改地运行在你的页面里，也可以运行在 `kition gateway` 的编辑器页面里。凡是能应答这套协议的，就是宿主。
- *到处是同一个 kit。* kit 没有“嵌入版”。对 kit 的修复会在宿主提供新包时到达每一个宿主。

**对你而言。** 从一个不同于你页面的源提供 kit 包，并且只应答协议所询问的内容。[嵌入参考](../platform/reference/embed.md)第 3 节列出了 kit 所在的源需要的响应头。

### 宿主服务由你实现；Kition 不保存文件，也没有账号

**是什么。** 编辑器向它的宿主索取一切属于你产品的东西：文件及其版本（`storage`），用户及其模式（`identity`），用户可以提及的人以及如何通知他们（`people.mention`、`people.notify`），以及其余的宿主服务（重命名、附件、剪贴板……）。

**为什么。**

- *你的存储。* 文件留在你的产品存放它们的地方，受你的访问控制、备份和保留策略管理。SDK 没有自己的文件存储需要和你的同步。
- *你的用户。* 用户就是你的用户。`identity.user()` 给出的 id 被写为该用户所写批注的作者，`people.mention` 给出的 id 原样成为批注中提及所携带的 id，因此你可以在自己的用户表里查到它们。没有 Kition 账号，也没有映射表。
- *功能取决于你提供了什么。* 你没有实现的服务，就是编辑器不提供的功能：没有 `people.mention`，输入 `@` 时不会推荐你的任何用户；没有 `storage.create`，导出会被拒绝。没有任何东西会退回到 Kition 的存储。

**对你而言。** 实现 `storage.read`、`storage.write` 和 `storage.stamp`（或 `storage.info`），就能打开和保存文件。其余一切都是可选的，每一项会增加一个功能。

### 文件就是文档

**是什么。** 文档就是以其自身格式存在的文件：`.docx`、`.xlsx`、`.pptx`、`.pdf`、`.psd`、`.md`、`.html`、`.dxf`，或 Kition 自己的某种格式（`.kboard`、`.ktable`……）。格式能容纳的内容，按该格式自己的方式写进文件：`.docx` 文件的批注就是该格式自己的批注。格式容纳不了的内容，由宿主保存在文件旁边，每类数据一个部分：KDM 状态和批注部件（`comments.json`），两者一起提交（`storage.documentData`）；用户的视图状态（`storage.viewState`）；KDM 状态中的图片和媒体（`storage.blob`）。

**KDM 状态**是 kit 对文档的工作模型：[KDM](kdm.md) 的对象表及其版本，也就是打开的编辑器所持有、宿主保存在文件旁边的那一份（一个不透明的快照，`{ snapshot, blobs, fileStamp }`）。它保存文档中各个对象的 id、文档的批注线程和当前版本。它不是缓存：没有位置容纳对象 id 的格式（`.md`、`.docx` 的段落）在没有它的情况下打开，会得到新的 id，于是指向文档对象的东西（指向某个对象的链接、检查点中的对象）就再也对不上了。对于格式本身不支持批注的文件，以及不保存文件的 `comment` 模式用户，它和批注部件是批注线程仅有的存放之处。kit 通过 Kit UI 协议读写它（`host/kdmStateRead`、`host/kdmStateWrite`，能力 `kdm-state`）；`editor.kdmStateVersion()` 给出它的版本，kit 不保存它时为 `null`。读取已保存的数据失败（`documentData.read` 抛出异常），或者它的快照打不开时，文件照常打开；在这次会话余下的时间里，kit 不会用任何文档数据覆盖已保存的内容（文件仍然照常保存），这样重试一次或换一个更新的 kit 还能读取它；kit 会告诉用户，文档的批注和历史没有显示，也不会被覆盖。kit 无法使用的应答也按同样的方式处理（[文档数据](document-data.md#when-the-data-does-not-read)）。

**为什么。**

- *没有锁定。* 文件可以在任何能读取其格式的其他程序里打开，里面没有任何东西依赖 Kition。
- *标准格式保持标准。* 对于没有位置容纳文档 id、批注或隐藏块的格式，Kition 不会往里写这些东西：`.md`、`.html` 或 `.dxf` 文件只保留其格式规定的内容。这类文件的批注线程存放在它的批注部件里，批注部件就是它们的归属：kit 每次打开文件时，都会让 KDM 状态与它保持一致。
- *以文件为准。* Kition 容器格式的文件不保存历史、视图状态、预览、保存时间或写入者名字，所以一个文档在没有改动的情况下再次保存，得到的是相同的字节。当文件在编辑器之外被修改时，kit 会采用这个文件。

**对你而言。** 把文件当作正式记录。如果用户会在格式本身不支持批注的文件（`.md`、`.html`、`.dxf`）上批注，或者在 `comment` 模式下批注，就要保存文档数据：没有 `storage.documentData`，这些批注在编辑器关闭后就不复存在。文档数据中的批注部件是公开的 JSON（`kition-comments/1`），你的服务器可以读取它，用来做收件箱或搜索。[数据架构](https://github.com/KitionPkg/kition-base/blob/main/docs/platform/data-architecture.md)介绍了 Kition 文件的各个层次。

### 人、程序和 agent 使用同一套命令

**是什么。** 每个 kit 有一份命名命令的目录，每个命令带有参数 schema（`text.insert`、`comment.add`、`file.export`）。编辑器的菜单和快捷键执行这些命令；`editor.commands.run` 在你的页面里执行它们；`kition serve` 以 `command.execute` 执行它们；agent 通过 MCP 用 `<kit>_run` 执行它们；脚本通过对象模型调用它们。16 个 kit 的命令 id 遵循同一条命名规则，一个值无论在哪里被读取或写入，都只有一个名字和一个单位。

**为什么。**

- *同一种行为。* 不论谁调用，一个命令做的事情都一样，所以 agent 做过的事就是人也能做的事，而且它是一个撤销步骤（agent 的步骤在 agent 自己的撤销范围内撤销，[KDM](kdm.md#undo-per-author)）。
- *可测试。* 一个命令接收一个文档和参数，给出修改后的文档和一个回答，所以每个命令都可以在 headless 下测试，不需要浏览器。
- *可学习。* 一个共有的操作在每个 kit 里都是同一个 id（`edit.delete`、`comment.add`），所以你为一个 kit 写的东西在下一个 kit 里也能用。批注命令在每个 kit 里也是同一种形式；包里还没有这种形式的 kit，和这些命令列在一起（[批注](comments.md#commands)）。

**对你而言。** 从 kit 的命令目录（`editor.commands.list`、`command.list`、[生成的参考](integration-reference.md)）读取命令，而不是从菜单里读取。

### 同一个引擎，在浏览器里，也在 headless 下

**是什么。** 每个 kit 的引擎是一份 Rust 代码，构建两次：编译为 WebAssembly 供编辑器使用（以及供 Node 中的 `@kition/sdk/script` 使用），以及原生构建为 `kition-<kit>` 供 `kition` 使用。

**为什么。** 一个文档在用户的编辑器里和在你的服务器上，以同样的方式打开、排版和保存，所以在 headless 下工作的 agent 看到的就是用户看到的，脚本写出的文件在编辑器里打开就是写出时的样子。headless 不需要你的服务器上有浏览器。

**对你而言。** 按工作发生在哪里来选择接入方式，而不是按功能来选：kit 在编辑器里能做的，在 headless 下也能做，需要屏幕的除外（选区、滚动、批注面板）。

### 同一时间只有一个写入者：版本和冲突，而不是合并

**是什么。** SDK 的编辑器是单用户的。一个文档的修改按单一顺序应用。每次保存都带着它读取时的版本，覆盖较新版本的保存会被拒绝，绝不合并（页面中是 `EmbedConflictError`，headless 下是 `file_conflict`）。文档数据的提交同样说明它读到的数据版本：在你的页面中如此，在工作区上则对每个写入者（编辑器、headless 保存、草稿的合并）都如此，以存储的提交代数为准。agent 的编辑可以进入一个草稿，由人作为一个步骤合并；如果某些字段在草稿开始之后被双方都修改过，合并会拒绝。多人同时编辑同一个文档不是 SDK 做的事：同一时间只有一个编辑器写一个文件。

**为什么。**

- *普通文件。* 没有合并，文档就不需要合并用的元数据：模型是一张普通的对象表，文件就是普通文件。
- *不会悄悄丢失。* 冲突会展示给人或程序；另一方的修改会被保留。
- *对 agent 可预测。* 在 agent 之外发生了修改之后，agent 的写入会被拒绝一次，于是它会在按先前读到的 id 编辑之前重新读取（[agent.md](agent.md#what-others-changed)）。

**对你而言。** 让 `storage.write` 比较 `expectedVersion` 和文件的当前版本，两者不同时抛出 `EmbedConflictError`。不要为同一个用户在两个编辑器里打开同一个文件并指望它们合并。

### 批注的锚点是一个不透明令牌

**是什么。** 批注线程附着的位置，即它的锚点，在每个 kit 里都是同一个结构：文档的对象 id、一个字段、该字段中的一个范围、一个点、一个页面、一段引用的文本和一个标签（从 0.2.6 起，还有一个区域、一个时间和一个节点）。

**为什么。** 这些 id 和范围指向文档自己的模型，而你的页面并不持有这个模型：一个范围计算的是一个你永远看不到的字段里的字符，而且当周围的文本变化时，kit 会移动锚点。只有 kit 能解析它，所以锚点是一个令牌：你保存它，并原样传回。`label`（"B4"、"Slide 3"）和 `quote` 是用来展示给人看的。

**对你而言。** 永远不要自己构造或修改锚点的成员。要展示一个线程在哪里，就展示它的 `label` 或 `quote`。批注集成的其余部分见[批注](comments.md)。

### 角色在 iframe 内和宿主边界上都会被强制执行

**是什么。** 用户的模式是 `edit`、`comment` 或 `view`：取 `permissions` 选项和 `identity.permissions(fileId)` 中更严格的那个。kit 在打开时得到这个模式：在 `comment` 和 `view` 下，它拒绝对内容的每一次编辑；在 `comment` 下，它只执行自己的批注命令。嵌入层在边界上再检查一次：在 `comment` 和 `view` 下，它拒绝 kit 的保存（`not-allowed`）；它只在模式允许时才提供各项宿主服务（批注、提及和通知需要批注权限；插入图片或重命名需要编辑权限）；agent 端口拒绝写入（`read-only`），批注的写入也包括在内。一个用户可以修改、删除或移动哪些批注，按模式遵循同一条规则 KitCommon CM-C12，共享的批注命令和编辑器的批注面板都应用这条规则（[批注](comments.md#permissions)）。

**为什么。** kit 知道自己哪些命令会修改内容，所以它在自己的界面里隐藏并拒绝这些命令。边界是你的页面能控制的部分：即使某个 kit 没能拒绝一次编辑，它也无法写入你的文件，也无法访问该模式不允许的服务。

**对你而言。** 这两道检查都运行在用户的浏览器里。对每一次写入和每一条通知，都要在你的服务器上再次检查用户的权限。

## 文档的数据存放在哪里

| 数据 | 在你的页面中（嵌入层） | headless（`kition`） |
| --- | --- | --- |
| 文档 | 你的 `storage`，按文件 id | 工作区文件夹中的一个文件 |
| KDM 状态，即 kit 对文档的工作模型 | `storage.documentData` 的 `kdmState`，按文件 id（其中的图片和媒体放在它里面，或按哈希放在 `storage.blob` 里），与批注部件一起提交；没有它就不存在 | 工作区的文档数据 `.kition/data/<fileId>/state.bin`（由 `kition gateway` 为它的编辑器保存；headless kit 每次打开文件时从文件重新构建它） |
| 批注部件：`comment.list` 读到的那些批注线程，也是格式本身不支持批注的文件的批注线程的归属 | `storage.documentData` 的 `comments`，按文件 id，与 KDM 状态一起提交 | `.kition/data/<fileId>/comments.json`，与 `state.bin` 在同一次提交中写入（由 `kition gateway` 为它的编辑器写入，`kition mcp` 和 `kition serve` 则在保存时写入） |
| 用户的视图状态（看到哪里、缩放、打开的面板） | `storage.viewState`；没有它则只在本次会话中保留 | 由 `kition gateway` 为它的编辑器保存在它自己为该工作区准备的数据文件夹中，从不放在工作区里；headless kit 没有 |
| agent 的草稿 | 在打开的编辑器中 | 该文件的文档数据 `.kition/data/<fileId>/drafts/` |

## 没有页面时：headless 和 agent

`kition serve --workspace <folder>` 为一个文件夹运行已安装的 kit：你的程序可以用任何语言，在它的标准输入上发送 JSON 行（`documents.open`、`command.execute`、`documents.save`）（[hosts.md](hosts.md)）。`kition mcp` 把同样的命令作为 MCP 工具提供给 agent（[agent.md](agent.md)）。当你自己的应用也显示编辑器时，`kition gateway` 为它提供一个工作区，这样 agent 对一个已打开文件的编辑会立即出现在编辑器中（[gateway-page.md](gateway-page.md)）。在这几种方式中，kit 都看不到路径：它通过 `kition`、按句柄、在工作区内读写文件，而且只有当文件仍是 kit 读取时的那个版本时，保存才会提交。

agent 也可以通过 `editor.agentPort()` 在你页面中打开的编辑器里工作：它在打开的文档上得到同样的工具，所能编辑的不超过该用户被允许的范围，它的编辑会进入一个草稿，由用户审阅（[embed.md](embed.md)）。
