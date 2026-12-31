<!--
The Chinese (zh-CN) of kition-sdk docs/sdk/agents-why.md.
Translated from English revision sha256 a1be1d962f0d04230ab33a9bbe9d6e25a3db34f3ed26486f46c170aafc1aebbb
When the English page changes, translate the change and update this hash (docs/i18n.md, "The docs in Chinese").
-->
# 为什么 agent 用 Kition 更顺手：原理

这一页说明，为什么 AI agent 通过 Kition 的 kit 来新建、编辑和检查文档，比在编辑器里点来点去或直接改写文件字节更可靠。每条原理都讲清它解决什么问题、Kition 怎样做、背后的机制，并给出一个真实的例子。

## agent 处理文档的难处

没有 kit 时，agent 改文档有三种办法，每一种都要它去猜：

- **操作编辑器的屏幕。** agent 读截图，发送点击和按键。它得凭外观找按钮，除了再截一张图，它无从知道一次点击做了什么，而结果还取决于窗口大小、打开的面板和当前的选区。
- **改写文件格式。** agent 解压文件，编辑里面的 XML 或二进制记录。它得懂格式内部的用词，手工保持交叉引用一致，而且没有任何东西帮它排版、重算，或告诉它结果已经打不开了。
- **调用为开发者设计的编程库。** agent 对着一个有成千上万个成员的 API 写代码；同一件事有好几种做法，错误信息是写给能读源码的人看的。

Kition 给 agent 第四种办法：这种文件对应的 kit，通过 [Kit Harness Protocol](khp.md)（KHP）使用。下面这些原理说明它为什么行得通。

![agent 在每个 kit 上跑的循环：查看文档，找到命令，在 kit 的引擎里运行，检查结果；有风险的工作放进草稿，只有人能合并](images/agent-loop.svg)

## 1. 每个 kit 都是同样几个工具

**问题。** 如果每个编辑器操作对应一个工具，一种文件就有几百个工具，工具列表对模型来说太长，而且每换一种文件都要重新学一套。

**Kition 的做法。** 每个 kit 提供同样一小组工具：`<prefix>_inspect` 读取，`<prefix>_commands` 查找命令，`<prefix>_run` 运行命令步骤，`<prefix>_query` 和 `<prefix>_batch` 处理对象，`<prefix>_check` 验证，还有 `<prefix>_create`、`<prefix>_export` 和草稿工具。`<prefix>` 是 kit 的前缀（`note`、`slide`、`sheet`）。

**机制。** kit 是遵循 KHP 工具约定的 MCP 服务器（[khp.md](khp.md#what-khp-is)）。`<prefix>_run` 按 id 运行任何命令，所以命令是 agent 查出来的数据，而不是必须预先交给它的工具。16 个 kit 的参数和结果形状都相同，在一个 kit 上学会的循环（inspect、commands、run、check），到下一个 kit 还是同样的调用。`kition mcp --unified` 更进一步：一组 `kit_<action>` 工具服务所有 kit，由文件扩展名选择 kit（[agent.md](agent.md#connect-your-agent)）。在一次 `<prefix>_run` 中，新建对象的步骤可以命名（`as: "card"`），后面的步骤用 `"$card"` 代表它的 id，所以一次调用就能新建一个对象并设置它的格式。

**例子。** kition-sdk 的 `examples/agent-mcp/run.mjs` 对 Note kit 发出的调用：

```js
await call('note_inspect', { path: 'Notes.md', preview: false })
await call('note_run', {
  path: 'Notes.md',
  steps: [{ command: 'section.insert', params: { markdown: '## Agent review 2\n\n- [ ] Check the numbers' } }],
})
await call('note_check', { path: 'Notes.md' })   // 0 diagnostics, 0 errors
```

## 2. agent 读的是文档的模型，不是像素

**问题。** 截图显示文档看起来怎样，而不是它是什么：哪段文字是一个段落，哪个形状在哪个组里，哪个单元格里是公式。原始文件显示它是什么，但用的是格式自己的用词，而且分散在好几个部件里。

**Kition 的做法。** `<prefix>_inspect` 以 JSON 返回文档（需要时附渲染预览），`<prefix>_query` 读取带 id 和字段的类型化对象。agent 读到的每个 id 就是它写入时用的 id，每个值都以写入所接受的形式返回。

**机制。** kit 的文档是一张对象表，对象有 id、类型和字段，由 kit 的 schema 声明（[kdm.md](kdm.md#one-table-of-objects)）；`describe` 把 schema 告诉 agent。地址是绝对的：一次调用返回的 id、页、幻灯片或单元格，在之后的每次调用中都指同一个东西，没有调用依赖“当前”幻灯片或选区（[khp.md](khp.md#what-khp-guarantees)）。**读到什么，就写什么**（[kca.md](kca.md#objects)）：回执报告的文字就是 `set` 接受的字符串。每次被接受的写入都返回它改了什么，用的是同样的 id 和字段名（[agent.md](agent.md#what-a-write-changed)），所以 agent 不必为了看自己的修改而重新读取整个文档。

**例子。** `<prefix>_query` 从根对象沿字段读取（`follow: "slides.0.shapes"`）；一次写入的 `changes` 中，map 字段的一个键写作 `{ field: "attrs.stretch", before: 100, after: 200 }`：与 `set` 接受的路径和值相同。

## 3. 每个值一个名字、一种写法

**问题。** 一个库如果接受同一个值的好几种写法，或者产品的两个部分用两个名字称呼同一个概念，模型就会照抄它最后看到的那种写法；下一次调用换了写法，就会得到不同的结果或报错。

**Kition 的做法。** 一个概念无论出现在哪里，都只有一个名字、一种形状、一个单位：在命令参数里，在 `<prefix>_inspect`、`describe` 和 `<prefix>_query` 读到的内容里，在回执里，在存储的字段里，16 个 kit 都一样（[kca.md](kca.md#one-vocabulary-in-16-kits)）。命令 id 是 `namespace.action`，namespace 是对象（`layer`、`page`、`comment`），而不是菜单或工具栏页签；共用的操作在每个 kit 里都是同一个 id（`file.export`、`comment.add`）。没有别名：一条命令只有一个 id，改名后旧 id 就不存在了。

**机制。** 规则靠检查来维持，而不是靠记忆（[kca.md](kca.md#what-keeps-the-names-stable)）：`base/tools/vocabulary.mjs` 对照词汇表检查每个 kit 的存储模型和命令目录，出现新问题时让 kit 的 CI 失败；`base/tools/check-common.mjs` 检查 kit 是否用唯一的 id 回应每个共用操作。存储形式不同的值在 agent 的边界上转换，而不是提供两种写法：以 tick 存储的时间，agent 读写时都是一个表示秒数的数字。

**例子。** 摘自 [kca.md](kca.md#one-vocabulary-in-16-kits) 的词汇规则：位置和大小是 `frame`，`{x, y, width, height, rotation?, flipH?, flipV?}`，绝不是 `[x, y, w, h]`；颜色在每个 kit 里都是 `{"rgb":"#2E6FD8"}`，绝不是裸的 `"#RRGGBB"`；合成的某一帧的预览是 `{ "id": "comp:3", "time": 1.5 }`。

## 4. 每次调用先检查，每个错误都说明该怎么做

**问题。** 参数错了却做成了一半的调用，比直接失败更糟：文档以谁也没要求的方式变了。写给开发者看的散文式错误，留给模型去猜怎么修。

**Kition 的做法。** agent 可以运行的每条命令都有 JSON schema，`<prefix>_run` 在任何东西运行之前，按 schema 检查每一步。失败的调用返回结构化错误 `{ code, message, index?, retryable? }`：`code` 取自[所有 kit 共用的一张表](errors.md)（`invalid-params`、`not-found`、`read-only`、`unknown-command`、`conflict`……），`index` 是失败的那一步，message 写出正确的写法。

**机制。** 没有 schema 的命令根本不提供给 agent（KHP A6）。命令不接受的参数会被拒绝，并列出命令接受的成员和唯一的写法（[agent.md](agent.md#the-server)）。什么都匹配不到的命令搜索，返回最接近的命令并标为 `closest`，而不是空列表（KHP A49）。`<prefix>_commands` 用一行显示每条命令的参数，可选参数后面加 `?`，枚举的取值用 `|` 连接，所以 agent 照着看到的东西写调用，而不是靠猜。

**例子。** 给 `task.set` 传了它不接受的参数的步骤，会被这样拒绝：`` `task.set` has no parameter `done` (it takes `id`, `checked`); write it as task.set {id, checked} ``（[kca.md](kca.md#what-keeps-the-names-stable)）。搜索结果中一条命令的参数写作 `{text: string, align?: left|center|right}`。

## 5. kit 算出结果，并检查结果

**问题。** 改写了文件的 agent 看不出文字是否溢出了文本框、公式是否出错、链接是否指向不存在的地方。命令的返回只说明命令运行了。

**Kition 的做法。** 每个结果都由 kit 自己的引擎计算：它重算、排版和渲染，和 kit 编辑器里运行的是同一个引擎。然后 `<prefix>_check` 以诊断的形式返回 kit 发现的文件问题，`{ code, severity, target, message, fix? }`；每次被接受的写入也会报告它新产生或消除的诊断。

**机制。** 诊断的 `code` 在 kit 的各个版本间保持稳定（`slide.text-overflow`、`sheet.formula-error`），所以 agent 和测试按代码匹配，从不按 message 匹配。`target` 指明它说的是哪个对象、页、幻灯片或单元格，用的是 agent 已经在用的 id。检查从不改动文档；`fix` 是 agent 可以运行的命令提示，从不替它运行（[平台：验证](https://github.com/KitionPkg/kition-base/blob/main/docs/platform/sets/agent.md#5-verify)）。每个 kit 发布自己的诊断代码目录（`agent/checks.json`），服务器把它列为资源（[agent.md](agent.md#instructions-and-kit-resources)）。

**例子。** Note kit 检查目录中的一条（kition-note 的 `agent/checks.json`）：

```json
{
  "code": "note.broken-link",
  "severity": "error",
  "summary": "A wikilink or Markdown link names a file that does not exist, or has no target.",
  "fixture": "check-broken-link.md"
}
```

## 6. 修改是事务，人可以审阅和撤回

**问题。** 一串点击或文件写入在中途停下，留下的文档谁也没想要。agent 的修改混在人的撤销历史里，很难分辨，也很难撤回。

**Kition 的做法。** 一次 `<prefix>_run` 要么应用全部步骤，要么一步都不应用：某一步失败时，它之前的步骤会被撤回，错误只说明核实过的情况：已回滚、仍在但未保存，或者不确定，由 agent 去检查。每次修改都记录为 agent 的修改，归属于启动它的人。agent 的撤销只撤回 agent 的步骤，人的撤销只撤回人自己的。大的或有风险的工作可以放进**草稿**：agent 把它标为就绪，只有人能合并或丢弃。调用不留下状态：kit 的选区和当前部件在调用后恢复原样。

**机制。** 每条命令都成为 Kit Data Model 的一个事务，只有当它的所有操作都通过时才应用；每个应用了的事务就是一条带**来源**的修改（`person`、`agent`、`extension`、`import` 或 `system`，以及是谁）（[kdm.md](kdm.md#every-change-is-a-transaction)）。撤销把某一步的逆操作作为一条新修改应用，所以只撤回那一步，并保留别人之后做的事（[kdm.md](kdm.md#undo-per-author)）。草稿是文档 KDM 状态的一个分叉；合并它是一条修改、一个撤销步骤，只有双方改了同一处时才会被拒绝，并列出每处冲突（[kdm.md](kdm.md#drafts)）。合并和丢弃从来不是工具：模型的输出不能批准它自己（[agent.md](agent.md#drafts)）。

**例子。** 嵌入 kit 的页面在人点击后审阅 agent 的草稿（[embed.md](embed.md#the-agents-draft-reviewed-in-your-page)）：

```ts
editor.on('draft', async ({ state }) => {
  if (state !== 'ready') return hideReview()
  const { summary, before, after } = await editor.draft.compare({ maxSize: 640 })
  showReview(summary, before, after) // created / changed / deleted objects, and PNGs of both sides
})
mergeButton.onclick = () => editor.draft.merge()     // one undo step of the person's, with the agent as its author
discardButton.onclick = () => editor.draft.discard() // the document stays as it is
```

## 7. 人和 agent 在同一份打开的文档上工作

**问题。** 人打开着文件时，agent 去写这个文件，要么覆盖人未保存的工作，要么被它覆盖，而且双方都不知道对方改了什么。

**Kition 的做法。** 文件在 kit 的编辑器里打开时，agent 的调用作用于打开的文档，作为 agent 的步骤加入它的撤销历史并立即显示，否则就被拒绝；它从不在有未保存修改时写文件（[khp.md](khp.md#what-khp-guarantees)）。嵌入编辑器的页面可以用 `editor.agentPort()` 把同样的工具提供给它自己的 agent，作用于打开的文档，而且 agent 能做的不超过这个人被允许做的（[embed.md](embed.md#your-agent-in-the-open-editor-editoragentport)）。每次返回都告诉 agent 自它上次读取以来别人改了什么。

**机制。** 每次读和写都返回 `revision`，一个代表文档状态的短标记。把它作为 `basis` 传回的写入会得到 `others`：人、其他 agent 和其他程序在此之后改了什么，合成一份修改集；如果他们改动或移动了这次写入要作用的对象，写入在任何东西运行之前就以 `conflict` 被拒绝，并给出对象现在的位置和下次要传的 revision（[agent.md](agent.md#what-others-changed)）。两次调用之间文件在外部被改动时，下一次读取会说明，下一次写入会被拒绝一次，所以 agent 会先重新读取，再按之前读到的 id 编辑（KHP A56）。

**多个 agent 处理同一个文件。** 在一台机器上，Kition 不给文件加锁，也不合并文件的不同版本。一次写入要作用的东西在它的 `basis` 之后被改动过时，什么都不会运行，agent 重新读取；别处的改动会和它自己的改动一起保留。改动是谁做的并不重要，所以同一个连接上的主 agent 和它的子 agent 之间也这样检查。给每个 agent 分配各自的工作表、幻灯片或页，并按 id 指明对象。锁和实时协同编辑属于 Kition One（[collab.md](collab.md)）。

**例子。** 打开的编辑器中 agent 的页面一侧，摘自 [embed.md](embed.md#your-agent-in-the-open-editor-editoragentport)：

```ts
import { relayAgentPort } from '@kition/sdk/embed'
const port = editor.agentPort({ principal: 'agent:assistant', label: 'Assistant' })
void relayAgentPort(port, {
  next: async () => { const r = await fetch('/agent/next'); return r.status === 204 ? null : r.json() },
  reply: async (message) => { await fetch('/agent/reply', { method: 'POST', body: JSON.stringify(message) }) },
})
```

## 8. agent 看到的是一个小的接口，而不是整个编辑器

**问题。** 编辑器有很多只对人有意义的命令：打印、拖动批注、设置批注的作者、工具栏为同一个操作提供的几种变体。把它们全部交给模型，只会给它更多选错的机会。

**Kition 的做法。** kit 在清单的 `agent.editorOnly` 中列出只给人用的命令，每条都写明 agent 该用什么代替。`<prefix>_commands` 不列出它们，点名其中一条的步骤会在任何东西运行之前被拒绝，并给出那段说明（[agent.md](agent.md#the-server)）。如果一次搜索只找到这样的命令，应答会说明它们归编辑器使用。

**机制。** 这种关闭由服务器和 kit 自己的关卡强制执行，而不是靠 agent 的说明。有些读取在每个 kit 中都对 agent 关闭，因为已经有工具在做：`file.inspect`（用 `<prefix>_inspect`）、`file.render`（`<prefix>_inspect` 加 `preview: true`）和 `file.export`（`<prefix>_export`）。agent 写的批注属于调用它的人：`comment.add` 的 `author`、`name` 和 `created` 对 agent 关闭。

**例子。** Slide kit 的 `agent.editorOnly` 中的一条（kition-slide 的 `kit.json`）：人用的 `shape.insert` 把 agent 引向那一种能新建所有绘图对象的写法。

```json
"shape.insert": "drawing.insert {kind: \"shape\", geometry: {preset}, frame, fill, stroke, text}"
```

## 9. 告诉 agent 的内容来自 kit 本身

**问题。** 脱离产品单独写的说明会和产品脱节：指南里写着一条已经改名的命令，技能里显示一个已经不存在的参数。

**Kition 的做法。** 服务器的 `initialize` 说明包含每个 kit 自己写给模型的指南 `agent/guide.md` 中的开头部分，即 agent 在做计划之前必须知道的内容（[agent.md](agent.md#instructions-and-kit-resources)）。kit 的清单、指南和检查目录都是 MCP 资源。`<prefix>_commands` 读取正在运行的 kit 的命令目录，所以搜索从不返回 kit 没有的命令。

**机制。** kit 的指南是唯一的来源：Kition 的 agent 插件里各个 kit 的技能，由 kition-sdk 的 `tools/agent-plugin-skills.mjs` 从每个 kit 的 `agent/guide.md` 和 `kit.json` 生成，它的 `--check` 在技能和指南不一致时失败。`tools/docs-gen/build.mjs` 从与 SDK 命令类型相同的已提交命令目录，写出一份给 agent 的全部命令参考 `llms.txt` 和 `commands.jsonl`（[integration-reference.md](integration-reference.md)）。通用技能 [skill/SKILL.md](skill/SKILL.md) 讲的就是原理 1 中的那个循环。

**例子。** 在服务器的说明中，每个 kit 的开头部分放在一个写明 kit 及其工具的标题下：``## Slide kit (`slide_*` tools)``。内容是 kit 指南中 `<!-- agent-start -->` 和 `<!-- /agent-start -->` 之间的部分。

## 这对你意味着什么

- **更少的 token。** agent 读的是一份短的工具列表、一个紧凑的 JSON 模型而不是截图，看自己写入的修改集而不是重读整个文档。
- **更少的失败调用。** 它按看到的唯一写法写每个值；错误的调用在运行前就被拒绝，并给出能用的写法；命令搜索从不空手而归。
- **更安全的修改。** 失败的运行什么也不改；人审阅草稿并保有自己的撤销；作用于别人刚改过的对象的修改会被拒绝，而不是盲目地应用。
- **经过检查的结果。** kit 自己的引擎计算并检查 agent 做出的东西，给出程序可以匹配的代码。
- **一次集成。** agent 在一个 kit 上学到的东西在其余 15 个 kit 上同样有效，适用于任何支持 MCP 的 agent harness，无论是 headless 地处理文件，还是在人正打开的编辑器里实时工作。

连接 agent，见 [agent.md](agent.md)；协议，见 [khp.md](khp.md) 和 [KHP 规范](https://github.com/kitharness/kitharness/blob/main/spec/agent.md)；agent 写的名字，见 [kca.md](kca.md)；修改怎样存储，见 [kdm.md](kdm.md)。
