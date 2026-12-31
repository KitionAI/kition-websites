<!--
The Chinese (zh-CN) of kition-sdk docs/sdk/khp.md.
Translated from English revision sha256 e15299f5ac65776a4fdaace9f579297b651d0cb20ac21aab5ffa0794a267dcf4
When the English page changes, translate the change and update this hash (docs/i18n.md, "The docs in Chinese").
-->
# KHP：agent 怎样和 kit 通信

这一页讲 Kit Harness Protocol（KHP），即 Kition 三层中的最上层：AI agent 使用 kit 的开放协议。它说明这个协议定义了什么，向 agent 和启动 agent 的人承诺了什么，Kition 的 kit 和 `kition` 命令行怎样实现它，它和另外两层（[KCA](kca.md) 和 [KDM](kdm.md)）怎样衔接，以及每个主要部分为什么这样设计。

## 三层，一张图

Kition 把三个问题分开，每个问题有自己的一层：

| 层 | 回答什么 | 定义在哪里 |
| --- | --- | --- |
| **KHP**，Kit Harness Protocol | agent 怎样和 kit 通信？工具、工具的参数和结果、错误、检查、草稿和安全规则 | 开放的 [KHP 规范](https://github.com/kitharness/kitharness/blob/main/spec/index.md) |
| **KCA**，Kit Control API | agent 能读、能改什么？每个 kit 的命令和对象类型，以及它们的值的名字、形状和单位 | 每个 kit 的命令目录和 schema，以及共用词汇（[kca.md](kca.md)） |
| **KDM**，Kit Data Model | 文档怎样存储？对象、事务、修改、撤销、草稿、文件 | Kit Data Model（[kdm.md](kdm.md)） |

![Kition 的三层：agent 经由 KHP 进入 kit，人和程序经由 Kition 的宿主协议进入；他们都使用 kit 的命令和对象（KCA），引擎把它们写成 Kit Data Model（KDM）的事务，保存到文件和宿主的存储中](images/three-layers.svg)

KHP 只是 agent 的入口。人在 kit 的编辑器里工作；你的页面或程序通过 Kition 自己的宿主协议和 kit 通信：iframe 中的编辑器用 [Kit UI 协议](https://github.com/KitionPkg/kition-base/blob/main/docs/platform/reference/ui-protocol.md)，由 `kition` 启动的 kit 可执行文件用 [Kit Process Protocol](https://github.com/KitionPkg/kition-base/blob/main/docs/platform/reference/kit-process-protocol.md)（[architecture.md](architecture.md#the-pieces)）。它们不属于 KHP。所有这些入口最后都到达同一组命令，所以 agent 做的事，人也能做。

## KHP 是什么

**kit** 是一种文件的“驾驭环境”（harness）：它让 agent 查看文件、修改文件、由 kit 自己的引擎算出结果、检查自己做出的东西，再把结果交给人。KHP 只规定怎样做到这些：**kit 是遵循 KHP 工具约定的 MCP 服务器。** 它定义工具、工具的参数和结果、错误码、每个 kit 和 harness 都要遵守的规则、一份小清单（`kit.json`）、三个等级和一致性检查器（`khp check`）。kit 内部怎样构建——它的引擎、数据模型、编辑器或存储——由它自己决定。

| 能力 | 对代码 | 对文件，经由 kit |
| --- | --- | --- |
| **观察** | 读源代码 | `<prefix>_inspect`：文档的 JSON，按需附渲染预览；`<prefix>_query` 按 id 读对象 |
| **操作** | 编辑、运行 shell | `<prefix>_commands` 查找命令；`<prefix>_run` 运行 1 到 50 个命令步骤；`<prefix>_batch` 编辑对象 |
| **执行** | 编译器、运行时 | kit 自己的引擎重算、排版和渲染 |
| **验证** | 测试、类型检查 | `<prefix>_check`：带稳定代码的诊断 |
| **恢复** | 分支、回退 | agent 标记为就绪的草稿，只有人能合并或丢弃 |

`<prefix>` 是 kit 的 `agent.prefix`（`note`、`slide`、`sheet`）。每个 kit 都有同样的工具，参数和结果的形状也相同，不管它有哪些命令。[规范的工具表](https://github.com/kitharness/kitharness/blob/main/spec/agent.md#1-tools)列出了全部工具，包括 `<prefix>_create`、`<prefix>_export` 和草稿工具。

kit 在清单里写明它遵循的协议版本和它声明的等级：`"khp": "202612"` 和 `"level"`。版本是规范的年月（`YYYYMM`）。等级逐级叠加：**basic**（四个核心工具、每条命令都有 schema、结构化错误、安全规则），**Agent-ready**（不打开编辑器也能工作、真实的预览和检查、新建和导出、有对象模型的 kit 提供 `_query` 和 `_batch`、不联网）和 **Agent-ready complete**。

## 一次会话

agent 给一篇笔记加一节，然后请 kit 检查这个文件。下面是 SDK 的 `examples/agent-mcp/run.mjs` 对 Note kit 发出的调用：

```js
await call('note_inspect', { path: 'Notes.md', preview: false })
await call('note_run', {
  path: 'Notes.md',
  steps: [{ command: 'section.insert', params: { markdown: '## Agent review 2\n\n- [ ] Check the numbers' } }],
})
await call('note_check', { path: 'Notes.md' })   // 0 diagnostics, 0 errors
```

`note_inspect` 读取文档，`note_run` 通过 Note kit 的引擎运行这一步并保存文件，`note_check` 返回 `{ diagnostics }`，每条是 `{ code, severity, target, message, fix? }`。`kition mcp` 在每次被接受的写入的结果里附上它改了什么（`changes`）以及它新产生或消除了哪些诊断（[agent.md](agent.md#what-a-write-changed)），所以 agent 不必为了看自己的修改而重新读取文档。

失败的调用返回 `isError`，错误在 `structuredContent.error` 中：`{ code, message, index?, retryable? }`。`code` 取自一张固定的表（`invalid-params`、`not-found`、`read-only`、`unknown-command`、`not-allowed`、`unavailable`……；[errors.md](errors.md) 列出全部，以及每个该怎么处理），`index` 是失败的那一步，message 说明哪里错了、接下来该调用什么。一次运行中某一步失败时，它前面的步骤会被回滚；如果回滚不成功，应答会说明，agent 要先查看文档再继续。

## KHP 保证什么

每一条保证都是规范里有编号的要求（A1 到 A58，K1 到 K21）；`khp check` 对着 kit 正在运行的 MCP 服务器测试它们，并列出它无法观察到的那些。

- **每个 kit 都是同样的工具。** 在一个 kit 上学会的循环——查看、查命令、运行、检查——在下一个 kit 上照样可用。
- **地址是绝对的**（A46、A47）。一次调用返回的 id、页、幻灯片、工作表或单元格，在之后每次调用里意思都一样。没有任何东西依赖“当前”幻灯片或选区，一个文档在工具接口上只有一个 id 空间。
- **一次运行是原子的**（A53）。`<prefix>_run` 的步骤要么全部生效，要么全部不生效。
- **被接受的修改一定被保存**（A50）。kit 如果不能把一个值写进它的文件，就拒绝这次修改，而不是在保存时丢掉它。
- **错误是结构化的，并且告诉你怎么办**（A18、A48）。`code` 给程序看，message 说明正确的值从哪里来。
- **查命令永远不会一无所获**（A49）。没有匹配的查询会返回最接近的命令，并标上 `closest`。
- **检查不改变文档**（A21、A22）。诊断有稳定的代码（`slide.text-overflow`）；agent 和测试只按代码匹配，不按 message 匹配。`fix` 是 agent 可以运行的提示，永远不会替它运行。
- **只有人能合并**（A12 到 A15）。agent 可以把它的草稿标记为就绪或重新打开；合并和丢弃永远不会提供给模型。
- **修改标明作者**（A11）。agent 的修改被记录为 agent 代启动它的人所做，或者单独放在草稿里。
- **工作区是边界**（A29）。每个路径都相对于工作区；工作区以外的路径、经由链接出去的路径、进入隐藏文件夹的路径都被拒绝，而且不论文件是否存在，拒绝的方式都一样。导出永远不会覆盖文件。
- **察觉外部的修改**（A56）。文件如果在 agent 的两次调用之间被改过，下一次 inspect 会说明，下一次 run 会被拒绝一次，这样 agent 会先重新读取，再按之前读到的 id 去编辑。
- **调用去到人所在的地方**（A7）。文件在 kit 的编辑器中打开时，调用作用于打开的文档，加入它的撤销历史并立即显示，或者被拒绝；它绝不会在有未保存修改的编辑器底下写文件。

## Kition 怎样实现它

Kition 的 16 个 kit 都是 KHP kit。一个 MCP 服务器服务全部 kit：`kition mcp --workspace <folder>`（[agent.md](agent.md)）。它后面是每个 kit 的原生可执行文件，运行的是和编辑器相同的引擎。同样的工具还可以通过 `kition gateway` 使用，它能实时编辑在编辑器中打开的文件（[gateway-page.md](gateway-page.md)）；也可以通过 Kition Desktop 的本机端点，以及嵌入式编辑器的 `editor.agentPort()` 使用，在后者中 agent 能编辑的不会超过这个人自己被允许的范围（[embed.md](embed.md)）。

KHP 对 kit 的内部没有任何要求。Kition 的 kit 加上了它们的平台提供的东西：供 `_query` 和 `_batch` 使用的对象模型（[KCA](kca.md)），从 [KDM](kdm.md) 的修改中读出的回执和冲突检查，以及作为文档 KDM 状态分叉的草稿，合并时是一个撤销步骤。其他厂商的 kit 包装一个现有的文件库，就能达到 basic 等级；规范的仓库里有一个处理 `.docx` 文件的小型 Python kit 作为示例。

## 为什么这样设计

### kit 是 MCP 服务器

**为什么。** 每个支持 MCP 的 agent harness 都能使用每个 kit，两边都不需要适配器。MCP 已经规定了怎样列出和调用工具；它没有规定电子表格的服务器该有哪些工具、一次失败的编辑会怎样、谁可以批准一次修改。KHP 只补上这一部分。

### 每个 kit 都是同样的几个工具，而不是每条命令一个工具

**为什么。** 一个 kit 有几百条命令，16 个 kit 有几千条。用少数几个工具——其中 `<prefix>_run` 按 id 运行任何命令——agent 的工具列表就很短，而且 agent 在一个 kit 上学到的调用，在下一个 kit 上是同一个调用。`<prefix>_commands` 在 agent 需要时按词语找到一条命令，连同它的 schema。

### 每条命令都有 schema，每个结果也有

**为什么。** kit 在任何步骤运行之前检查参数，所以错误的调用会带着清楚的说明失败，而不是去做别的事。没有 schema 的命令根本不提供给 agent（A6）。

### 绝对地址，没有隐藏状态

**为什么。** 模型看不到编辑器的当前幻灯片或选区，也不能可靠地记住它们。每次调用都写明它作用于什么，同一个调用每次的意思就都一样，读到一次的 id 可以在之后的每一步使用。

### 全部步骤生效，或全部不生效

**为什么。** 半途停下的运行会留下一个谁也没想要的文档。回滚之后文件和原来一样，错误指出失败的那一步，agent 修好那一步再运行。

### kit 检查自己的输出

**为什么。** 改了文件的 agent 不能从命令的返回值判断结果是否正确：文字可能溢出，公式可能出错。`<prefix>_check` 让 kit 的引擎把问题说出来，并带上程序可以匹配的代码，于是 agent 修复它发现的问题，而不是相信自己已经做对了。

### 草稿，以及只有人能合并

**为什么。** 模型的输出不能自己批准自己。大的或有风险的工作放进草稿，由人和文件对比后作为一步合并，或者丢弃。如果合并会覆盖人在此期间做的修改，合并会被拒绝。

### 协议不管内部

**为什么。** 如果协议要求 Kition 的数据模型或编辑器，它就成了一家厂商的 API。让 KHP 只管工具和它们的规则，任何文件库都能成为 kit，Kition 的 kit 也能加上自己平台提供的东西，而不改变 agent 依赖的约定。
