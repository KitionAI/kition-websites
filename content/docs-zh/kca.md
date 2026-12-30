<!--
The Chinese (zh-CN) of kition-sdk docs/sdk/kca.md.
Translated from English revision sha256 deefe3ada88091db6579ab84a7229ace10df8af3387a09271103c8093fae0bac
When the English page changes, translate the change and update this hash (docs/i18n.md, "The docs in Chinese").
-->
# KCA：agent 能读、能改什么

这一页讲 Kit Control API（KCA），即 Kition 三层中的中间层：agent、脚本和编辑器用来读取和修改文档的 API。它说明这个 API 由什么组成（每个 kit 的命令、它的对象类型和字段，以及描述它们的值的一套词汇），让它的名字在 16 个 kit 中保持稳定的规则，执行这些规则的检查，它怎样处在 [KHP](khp.md) 和 [KDM](kdm.md) 之间，以及每条规则为什么是这样。

![Kition 的三层：agent 经由 KHP 进入 kit，人和程序经由 Kition 的宿主协议进入；他们都使用 kit 的命令和对象（KCA），引擎把它们写成 Kit Data Model（KDM）的事务，保存到文件和宿主的存储中](images/three-layers.svg)

## 它在哪一层

[KHP](khp.md) 规定 agent 怎样调用 kit：`<prefix>_run` 运行步骤，`<prefix>_query` 读取对象。它不规定幻灯片 kit 有哪些命令，也不规定形状的字段叫什么。KCA 就是这部分内容：agent 在这些调用里写下的词。[KDM](kdm.md) 在它下面：引擎把每条命令变成文档数据模型的一个事务。

KCA 对每个修改文档的人和程序都一样。编辑器的菜单和快捷键运行的是同样的命令（[architecture.md](architecture.md#one-set-of-commands-for-people-programs-and-agents)），你的页面用 `editor.commands.run` 运行它们，`kition serve` 用 `command.execute`，agent 用 `<prefix>_run`，脚本通过 `@kition/sdk/script`（[script.md](script.md)）。

## 它由什么组成

| 部分 | 是什么 | agent 怎样使用它 |
| --- | --- | --- |
| **命令** | kit 的动词，每条有一个 id 和一个参数 schema：`text.insert`、`comment.add`、`file.export`。一条命令能做到写一个字段做不到的事：排版、重算、套用模板 | 用 `<prefix>_commands` 查找，用 `<prefix>_run` 运行 |
| **对象** | 文档作为带 id 和字段的类型化对象，由 kit 的 schema 声明：幻灯片、形状、段落、批注讨论串 | 用 `<prefix>_query` 读取，用 `describe` 看类型，用 `<prefix>_batch` 新建、设置、移动和删除 |
| **词汇** | 每个概念一个名字、一种形状、一个单位，在命令、读出的值和存储字段中都一样，16 个 kit 相同 | 每个参数和每个读出的值 |

## 命令

命令 id 的形式是 `namespace.action`：两段或三段，每段都是小驼峰（`page.insertBlank`、`layer.mask.add`）。16 个 kit 的命令目录里，每个命令 id 都是这个形式。

- **命名空间是对象**，不是菜单、工具栏选项卡或 kit 的名字：`layer`、`page`、`clip`、`comment`。`file` 在每个 kit 里都指整个文件。
- **共用的动作在每个 kit 里只有一个 id。** 能导出的 kit 响应 `file.export`；有批注的 kit 响应 `comment.add`、`comment.reply`、`comment.resolve`……，参数相同（`body`、`anchor`、`id`），应答也相同（[目前的偏离](https://github.com/KitionPkg/kition-base/blob/main/docs/platform/sets/common.md#111-departures-today)）。[`KitCommon`](https://github.com/KitionPkg/kition-base/blob/main/docs/platform/sets/common.md#3-common-commands) 规范列出了它们；符合该规范的 kit 不会用别的 id 提供这些动作。
- **没有别名。** 一条命令只有一个 id。一个 id 改名后，旧的就不存在了。
- **agent 可以运行的每条命令都有 schema。** 没有 schema 的命令不提供给 agent（KHP A6），`<prefix>_run` 在任何步骤运行之前，按 schema 检查每一步。

一次运行，取自 [hosts.md](hosts.md)（Table kit）：

```json
{ "name": "table_run",
  "arguments": { "path": "contacts.ktable",
                 "steps": [{ "command": "record.add", "params": { "tableId": 1, "values": { "name": "Ada Lovelace" } } }] } }
```

`<prefix>_commands` 默认用一行列出一条命令：可选参数后面带 `?`，枚举的取值用 `|` 连接（`{text: string, align?: left|center|right}`）；传 `detail: true` 时列出完整形式。

有些命令只给人用。kit 把它们列在清单的 `agent.editorOnly` 里，每条都写明 agent 应改用什么；`<prefix>_commands` 不列出它们，点名其中一条的步骤会带着那段说明被拒绝。在每个 kit 中，agent 都用 `<prefix>_inspect` 而不是 `file.inspect` 读取文档，也不能设置批注的作者、名字或日期：agent 写的批注属于它的调用者。

## 对象

有对象模型的 kit 在它的 schema 里声明对象类型和字段（[kdm.md](kdm.md#the-schema)）。带 `describe` 的 `<prefix>_query` 返回它们，每个类型一行，或者是 JSON Schema：字段的种类、枚举的取值、存放另一个对象 id 的字段标为 `ref to <type>`、不能写的字段标为 `read-only`。`<prefix>_query` 按 id 读取对象，或者从根对象沿着字段读取（`follow: "slides.0.shapes"`）；`<prefix>_batch` 修改它们：`create`、`set`、`delete`、`text.insert`、`list.move`、`map.set` 等等，再加上 `command`，在同一个批次里运行一条命令（[`KitObjectModel`](https://github.com/KitionPkg/kition-base/blob/main/docs/platform/sets/object-model.md)）。

**读出的就是写入的。** 一个值读回来时，就是写入时接受的形式。回执报告的修改前或修改后的文字，就是 `set` 接受的字符串，所以 agent 可以把它原样写回。Doc、Sheet 和 Slide 这几个 kit 存储形状的填充、线条、框和文字时，用的就是 `drawing.describe` 读出它们的形式，所以同一个值在描述中和在文件中读起来一样。每次被接受的写入都会返回它改了什么，用的是 `<prefix>_query` 使用的 id 和写入时接受的字段名。返回的 `changes` 中，一个被修改的对象是 `{ id, type, fields, edits: [{ field, before, after }] }`，map 字段的一个键的修改是 `{ field: "attrs.stretch", before: 100, after: 200 }`（[agent.md](agent.md#what-a-write-changed)）。

## 16 个 kit 一套词汇

一个概念无论出现在哪里，都只有一个名字、一种形状、一个单位：在命令的参数中，在 `<prefix>_inspect`、`describe` 或 `<prefix>_query` 读出的内容中，在回执中，以及在存储字段中。

| 规则 | 例子 |
| --- | --- |
| 每个概念一个名字；词汇表列出不能用的名字 | 位置和大小是 `frame`，从不是 `xfrm`、`rect` 或 `box`；`opacity`，从不是 `transparency` |
| 由几部分组成的值是有具名成员的对象 | `frame` 是 `{x, y, width, height, rotation?, flipH?, flipV?}`，不是 `[x, y, w, h]` |
| 成员名是完整的单词，小驼峰 | `width`，不是 `w`；`rotation`，不是 `rot` |
| 枚举值是普通单词 | `shortDot`，不是 `sysDot`；`center`，不是 `ctr` |
| 名字不带单位；单位单独声明 | `rotation` 以度为单位，`opacity` 是 0 到 1 的比例，长度用 kit 的标准格式的单位（Doc、Sheet、Slide、PDF 和 Design 用点） |
| 每个 kit 用同一种颜色类型 | `{"rgb":"#2E6FD8"}`、`{"theme":"accent1","mods":[["lumMod",0.75]]}`，从不是单独的 `"#RRGGBB"` |
| 没有设置的成员就不写 | `{"width":1.5}`，从不是 `"width": null` |

**对 agent 来说，时间是秒。** Film 和 Motion 把时间存为整数个 tick，每秒 254,016,000,000 个，所以每种常见的帧率和采样率都落在整数 tick 上。kit 用 `"unit": "tick"` 声明这样的参数或字段，MCP 服务器在边界上做换算：agent 写和读的都是一个表示秒数的 JSON 数字（预览某一帧是 `{ "id": "comp:3", "time": 1.5 }`）。没有第二种形式：其他形式的时间会被拒绝，并指出是哪一步；kit 如果声明了 `{seconds}` 形式，词汇检查会把它列为问题。

查一个概念的名字：在 kition-sdk 中运行 `node base/tools/vocabulary.mjs --find frame`，它会给出应该用的名字、不能用的名字，以及哪些 kit 在哪里用了它。

## 是什么让名字保持稳定

这些规则靠检查来维持，而不是靠记性。

- **词汇检查。** `base/tools/vocabulary.mjs` 读取每个 kit 的存储模型和命令目录，对照词汇进行检查：每个概念一个名字，每种量一个单位，枚举值是普通单词，同一个概念读和写用同一个名字。检查开始时已经存在的差异列在 `base/tools/vocabulary-known.json` 里；这份清单只会变短，新出现的问题会让 kit 的 CI（`Vocabulary` 作业）和 SDK 的夜间运行失败（[development.md](https://github.com/KitionPkg/kition-base/blob/main/docs/development.md#the-vocabulary-gate)）。
- **共用命令。** `base/tools/check-common.mjs` 检查 kit 是否用唯一的 id 和参数名响应每个共用动作，并且不保留已被替换的 id。它把每个 kit 提供给 agent 的七条批注命令与它们唯一的形式作比较，逐个参数、逐个应答地比较。
- **schema。** `<prefix>_run` 拒绝参数和命令 schema 不符的步骤；agent 对模型的写入只能存入 kit 的 schema 声明了形状的值；kit 的一致性测试断言它的 schema 描述了它存储的每个值。
- **教会正确写法的错误信息。** 命令不接受的参数会被拒绝，并给出唯一可用的写法：`` `task.set` has no parameter `done` (it takes `id`, `checked`); write it as task.set {id, checked} ``（[agent.md](agent.md#the-server)）。

## 为什么这样设计

### 人、程序和 agent 用同一个 API

**为什么。** 一条命令不管由谁调用都做同样的事，所以 agent 做的事人也能做，它是同一份历史中的一个撤销步骤，而且每条命令都可以不开界面测试。给 agent 另做一套 API，就会和编辑器的行为渐渐偏离。

### 命令和对象并存

**为什么。** 有些修改只是一个字段（形状的名字）；另一些需要 kit 的规则（插入一页并对后面的文字重新排版，重算一张表）。对象让小的修改精确而便宜；命令承载规则。两者都写成同一文档的事务，所以可以在一次调用里混用。

### 命名空间是对象，不是菜单

**为什么。** 菜单和工具栏会随版本移动，在不同 kit 之间也不同；人编辑的对象不会。取自对象的名字，是 agent 能猜到的名字，也是能长期保持的名字。

### 一个概念一个名字，没有别名

**为什么。** 学会一次的用法在每个 kit 和以后每个版本中都有效。别名是要多读、多测、多一种写错可能的第二种形式，而模型会照抄它见过的任何形式。只有一种形式，错误信息也才能准确说出正确的调用。

### 具名成员、完整单词、普通的枚举值

**为什么。** `{x, y, width, height}` 说明了每个数是什么；`[x, y, w, h]` 依赖读者必须知道的顺序。文件格式的缩写（`sysDot`、`ctr`）是格式内部的词，agent 不应该为了改文档而去了解文件格式。

### 名字不带单位，每种量一个单位

**为什么。** 在 Doc、Sheet 和 Slide 中 `width` 都以点为单位，这是只需学一次的事实。名字里带单位（`widthPt`）会让名字成倍增加，而每条命令各选单位，会让同一个值在两次调用里表示不同的大小。

### 存的是 tick，显示的是秒

**为什么。** 存储需要精确的整数时间，每种常见帧率都能落在上面；模型用秒来思考。在 agent 的边界上换算，让两边各得其所，而一条规则（秒，用一个数字表示）让 agent 无需选择。

### 稳定由检查来保证

**为什么。** 16 个 kit 每天都在变。没人检查的规则会走样；一项在出现新问题时让 kit 的 CI 失败的检查，能防止词汇重新长出来，而旧问题的清单准确地显示还剩哪些要修。
