<!--
The Chinese (zh-CN) of kition-sdk docs/sdk/agent.md.
Translated from English revision sha256 d6ac1d17162d0c00ce27c7cd105eac499daeb264f601f90601e20284e22eed6a
When the English page changes, translate the change and update this hash (docs/i18n.md, "The docs in Chinese").
The title and the description below are the Chinese of what the site gives this page (tools/sync-sdk-docs.mjs PAGES).
description: kition mcp（npm install -g @kition/cli）在一个工作区上为 Claude、Cursor 或任何 MCP 客户端提供每个 kit 的工具：inspect、run、query、batch 和 check，以及由用户审阅并合并的草稿。
-->
# Agent：通过 MCP 使用 kit 工具

`kition mcp` 是一个 stdio MCP 服务器，是 Kition 命令行 `kition`（npm 上的 `@kition/cli`）的一个命令。它在一个工作区文件夹上，为任何 MCP 客户端（Claude Code、Claude Desktop、Cursor、Codex、DeepSeek Harness、你自己的 agent）提供各个 kit 的工具。agent 通过每个 kit 的 headless 可执行文件在那里创建、检查、编辑和检查（check）文件；agent 第一次打开某个 kit 的文件时，`kition` 把该 kit 下载到 `~/.kition/kits` 中。不需要运行任何 Kition 应用，服务器在任何机器上都免费，不需要许可密钥。16 个 Kition kit 全部已经发布：Note，用于 Markdown 笔记；Table，用于 `.ktable` 表格；Board，用于白板；Doc，用于文字处理文档（`.docx`）；Sheet，用于电子表格；Slide，用于演示文稿；PDF；HTML，用于 `.html` 页面；Photo，用于分层图像；Design，用于海报、封面和社交媒体配图；Mockup，用于界面设计；Film，用于视频项目；Motion，用于动态图形；Music，用于歌曲和配乐；CAD，用于 `.dxf` 图纸；以及 Scene，用于 3D 场景。

## 连接你的 agent

使用 Node.js 20 或更高版本，在你的项目文件夹中：

```sh
npm install -g @kition/cli
kition agent add claude          # or codex, cursor
```

`kition agent add` 把 `kition mcp --workspace <folder>` 作为名为 `kition` 的 MCP 服务器注册到 agent，并打印它执行了什么或写了什么；`kition agent list` 显示它注册在哪里（[cli.md](cli.md#your-agent)：各个范围，以及每个 agent 把它保存在哪里）。没有 Node.js 时，用 `install.sh`（macOS、使用 glibc 的 Linux）或 `install.ps1`（Windows）安装 `kition`，然后运行同样的 `kition agent add`（[cli.md](cli.md#installing-it)）。`kition` 运行在 macOS arm64 和 x64、Linux arm64 和 x64（glibc）以及 Windows x64 上。

### 手动配置

每个客户端都启动同一个命令：`kition mcp --workspace <folder>`，或者在什么都没安装时，`npx -y @kition/cli mcp --workspace <folder>`（npx 把 `kition` 保存在 npm 的缓存中）。`--workspace` 是服务器读写的唯一文件夹。相对路径相对于客户端启动服务器时所在的文件夹解析。如果客户端不在你的项目中启动服务器（Claude Desktop、Codex），就把 `<folder>` 换成一个绝对路径。如果客户端在它的 `PATH` 上找不到 `kition`，就给出它的绝对路径（`install.sh` 安装的是 `~/.kition/bin/kition`）；`kition agent add` 会替你这样做。

**Claude Code**：在项目文件夹中，

```sh
claude mcp add kition -- kition mcp --workspace "$PWD"
# with nothing installed:
claude mcp add kition -- npx -y @kition/cli mcp --workspace "$PWD"
```

加上 `--scope project` 可以通过项目的 `.mcp.json` 共享它。`/mcp` 显示服务器是否已启动。kition-sdk 中的 Claude Code 插件（`plugins/claude-code`，市场 `kition`，插件 `kition-kits`）为每个 kit 添加一个技能和草稿审阅命令，并启动同一个服务器。

**Claude Desktop，以及任何使用 `mcpServers` 文件的客户端**（`claude_desktop_config.json`、`.mcp.json`……）：

```json
{
  "mcpServers": {
    "kition": {
      "command": "kition",
      "args": ["mcp", "--workspace", "/absolute/path/to/folder"]
    }
  }
}
```

**Cursor**：项目中的 `.cursor/mcp.json`：

```json
{
  "mcpServers": {
    "kition": {
      "command": "kition",
      "args": ["mcp", "--workspace", "${workspaceFolder}"]
    }
  }
}
```

**Codex**：`~/.codex/config.toml`：

```toml
[mcp_servers.kition]
command = "kition"
args = ["mcp", "--workspace", "/absolute/path/to/folder"]
```

改用 npx 时，命令是 `npx`，参数以 `-y`、`@kition/cli` 开头：`["-y", "@kition/cli", "mcp", "--workspace", "<folder>"]`。

适用于每种形式的选项：

- `--unified` 为所有 kit 提供一组共用的工具，例如 `kit_inspect`、`kit_run` 和 `kit_check`。由文件扩展名选择 kit。对于 kit 很多、或者对工具数量或工具定义 token 有限制的客户端，这样可以让工具列表保持简短。
- `--drafts` 默认把编辑送进草稿。带有 `draft: false` 的调用直接编辑文件（[草稿](#drafts)）。
- `--sandbox`：在操作系统的沙箱中运行每个 kit 进程。
- `--no-system-fonts`：不把本机安装的字体借给 kit。默认情况下，文档指定了一个已安装的字体，就用它来绘制和导出；服务器上的字体不是读者的字体，所以服务器用这个选项启动。
- `--no-install`：首次使用时不安装任何 kit；`--index <address or file>`：另一个 kit 索引（[cli.md](cli.md#kits-installed-on-first-use)）。
- `kition mcp --list-kits` 打印服务器找到的 kit 并退出。`kition mcp --schemas` 打印每个工具的参数和结果 JSON Schema。`kition mcp --help` 列出所有选项。

其他客户端：

- **DeepSeek Harness**：npm 上的插件 `@kition/dsh-kits`（源码在 kition-sdk 的 `plugins/deepseek-harness/kition-kits` 中，附有 README）。用 `dsh plugin --profile <profile> add @kition/dsh-kits` 安装它，或者从 kition-sdk 的检出中打包它（`npm pack ./plugins/deepseek-harness/kition-kits`）并添加该归档。它运行自己的 kition（与它版本相同的 `@kition/cli`）：每个 kit 文件在右侧边栏中以其 kit 的编辑器打开，工具通过每个会话自己的 `kition gateway` 作用于该会话自己的文件夹（在打开的编辑器中实时进行），每个 kit 一个编辑技能，以及用户的草稿审阅。
- **Kition Desktop**：它在 AI Chat 中运行的 agent 从应用本身得到这些工具（它的回环端点 `POST /api/v1/mcp/kits`），并实时编辑在 kit 编辑器中打开的文件。这个端点需要应用每次启动时生成的令牌，`kition mcp` 不会连接到它：应用之外的 agent 编辑的是磁盘上的文件。
- **该工作区的一个 `kition gateway`**：`kition mcp` 会转发给它（[见下文](#editors-attached-to-a-gateway)）。
- **Agent 技能**：[skill/SKILL.md](skill/SKILL.md) 告诉编码 agent 如何使用这些工具。

## 服务器

**按给出的参数理解。** 有些模型会填写工具 schema 中的每个可选参数，而工具的 schema 列出了每个 kit 的成员（`target` 的 `slide`、`page`、`slideId`、`pageId`，时间线的 `time`，电子表格的 `sheet`）。服务器把这样的调用理解为它本来的意思（`base/crates/kition-kits/src/tools/given.rs`）：一个参数，或者 `target`、`view`、`size` 或某一步的 `at` 和 `at.part` 的一个成员，如果是 `null`、空白字符串、空列表或空对象，就视为没有给出（`basis: ""` 表示没有 basis，`fields: []` 表示没有字段列表；某一步的 `params` 和 `on` 保持原样，`on: []` 会被拒绝）；对于用几种方式命名的部件，一个取其 schema 最小值的成员（`slideId: 0`、`slide: 1`）如果旁边有一个不是最小值的成员，就被忽略；一个 id 旁边有一个编号时，如果文档中有带这个 id 的部件（询问打开的编辑器，或询问处于已保存编辑器状态的 kit），就由 id 指定部件，没有时让位于编号；其他 kit 的部件成员让位于本 kit 自己的名词，编号相同的 `slide` 和 `page` 变成本 kit 的名词；预览的 view 一旦指定了 kit 渲染命令接受的部件，就省略其他 kit 的 view 成员；inspect 只把部件交给打开的编辑器的 `context.set`。错误而非空的值仍会被拒绝：不是一个修订版本的 `basis`（写入时是 `conflict`）、用两个编号或两个 id 指定两个部件的 target、任何 kit 都没有的 view 成员。

```sh
kition mcp --workspace <folder>          # the kits of the kit store, installed on first use
kition mcp                               # the same, on the folder it starts in
```

既没有 `--kits-dir` 也没有 `--kit` 时，它的 kit 是 kit 存储（`~/.kition/kits`，或 `KITION_HOME` 的）中的 kit：每个已安装 kit 正在使用的版本，以及 kit 索引中的每个 kit，在 agent 第一次指定它的文件时安装（[cli.md](cli.md#kits-installed-on-first-use)）。`--kit <path>`（可重复）或 `--kits-dir <folder>` 改为指定 kit，不使用存储；`KITION_KIT_<KIT>_BINARY` 指定一个代替存储中那个的 kit 可执行文件（开发构建）。没有 `--workspace` 时，它服务它启动时所在的文件夹，并在标准错误上给出这个文件夹。

选项：`--unified`（为所有 kit 提供一组 `kit_<action>`）、`--drafts`（agent 的编辑是草稿，除非调用声明 `draft: false`；`kit.json` 没有声明 `agent.drafts` 的 kit 会拒绝草稿，见[草稿](#drafts)）、`--guard premise|epoch|off` 和 `--require-basis`（见[别人改了什么](#what-others-changed)）、`--sandbox`、`--no-system-fonts`、`--help`。服务器在任何机器上都免费，不需要许可密钥。`kition mcp --schemas` 打印每个工具的参数和结果 JSON Schema（`input`、`output`；与 Kition 的 `contracts/kit/mcp-tools.schema.json` 相同）。自带 kit 的产品会指定自己的 kit，而不是存储中的（[存储之外的 kit](#kits-outside-the-store)）。

每个设置了可执行文件的 kit 都会添加它的工具（前缀 = 该 kit，例如 `note`）：

| 工具 | 作用 |
| --- | --- |
| `<prefix>_inspect` | 以 JSON 表示的文档，`preview: true` 时附带一张渲染的预览；agent 写入它所需的一切都在一个应答中（见下文**一次读取，然后一次执行**）；`target` 是要列出的部件，对于有渲染命令（`agent.render`）的 kit，也是要绘制的视图（`{ time }`、`{ range, frames }`、`{ sequence }`……），应答中的 `preview` 说明图片显示的是什么 |
| `<prefix>_commands` | 按关键词搜索 kit 的命令；逗号之间的短语各自是一次单独的搜索，多个命令 id 各自得到完整的应答，所以一次调用就能问到一个任务需要的全部内容 |
| `<prefix>_run` | 按顺序执行命令步骤，然后保存（`{ path, target?, steps: [{ command, params?, on?, at?, as? }] }`：`on` 是一个步骤作用的 id，`at` `{ part? }` 是它作用的部件（时间是命令自己的参数，以秒计；`at.time` 会被拒绝），`as` 是一个名字，本次执行中后面的步骤用 `"$name"` 来指代这一步创建的对象；调用之后会恢复 kit 的选区和当前部件；`preview: true` 配合 `view` 时，通过 kit 的渲染命令在该视图上绘制执行后的图片） |
| `<prefix>_query`、`<prefix>_batch` | 通过对象模型读取和编辑对象（`_batch` 只适用于声明了 `agent.batch` 的 kit；否则 agent 对它的调用会被拒绝，`unsupported`） |
| `<prefix>_draft_ready`、`<prefix>_draft_reopen` | 由用户审阅的草稿；`{ path, state, version }` |
| `<prefix>_check` | kit 发现的文件问题：`{ diagnostics: [{ code, severity, target, message, fix? }] }`；每种代码给出前十条（当应答会超过约 6,000 个字符时更少；再放不下时每种代码只给一条，它的消息缩短为以 `…` 结尾，并省略它的 `fix`），`truncated` 按代码计算省略了多少；当代码的种类多到一个应答列不下时，`next` 指明其余代码所在的页（把它作为 `cursor` 传入）；`code` 完整列出一种代码，每次一页（`total`，以及与前面相同的 `next`；比一个应答还长的诊断以其 JSON 文本的若干片段 `part` 给出，需要拼接起来）；诊断的 `target` 与 inspect 的 `target` 写法相同。kit 的 schema 不允许的已存值，由 SDK 为每个 kit 报告为警告 `<kit>.invalid-value`：文件保留这个值，但 kit 可能把它当作不存在或当作默认值来读；`<prefix>_inspect` 也会列出这些，放在 `diagnostics` 中 |
| `<prefix>_create` | 在 `path` 处创建一个新文件（可选：`kind`，kit 的 `creates` 中某一项的 `id`，必须是与该路径扩展名对应的那一项；`from`，作为起点的工作区模板文件，通过 kit 的 `template.instantiate` 创建；`size`，不能与 `from` 同时使用，新文档没有尺寸的 kit 不提供它，`agent.createSize: false`） |
| `<prefix>_export` | 以 kit 可以导出的另一种格式写出文件，作为一个新文件 `to`（`format`，以及 kit 导出命令的 `options`） |

每个工具都用 `path`（相对于工作区）指定它的文件；`<prefix>_query` 用 `follow`（`slides.0.shapes`）沿着对象前进，绝不用 `path`。`draft` 是 `_inspect`、`_query`、`_run`、`_batch` 和 `_check` 的参数。工具会在执行任何操作之前拒绝它的 `inputSchema` 没有列出的参数（`invalid-params`，并说明它接受哪些参数）。失败的调用应答 `isError`，带有 `structuredContent.error.code`（`not-found`、`read-only`、`unknown-command`……；[errors.md](errors.md) 列出每个错误码和接下来该做什么），以及表示失败步骤的 `error.index`。对象也是 `kit://` 资源。告诉模型在编辑之后调用 `<prefix>_check`，并修复它报告的问题。

**检查结果中文档的位置。** 对没有编辑器打开的文件，`<prefix>_inspect` 把文档的成员放在顶层：`summary`、`dirty`、`canUndo`、`canRedo`、`details`。由打开该文件的编辑器应答时（`live: true`），同样的成员在 `document` 之下（`document.details`）。`canUndo` 和 `canRedo`，在这里和在写入的应答中，说的都是调用者自己：这个 agent 现在执行 `edit.undo` 或 `edit.redo` 步骤，是否会撤回一步或重做一步。在另一个 agent 的步骤之后它们为 false；对宿主的系统调用始终为 false，因为它没有撤销。用户在编辑器中能撤销什么，这里不会说明。

**一次读取，然后一次执行。** 不带 `target` 的 inspect 以命令接受的形式，应答 agent 写入该文档所需的一切，所以填写一个模板或修改一个文件，只需要一次读取和一次执行：

- **每个放文字的地方**，用它的 id 或地址指明，并给出那里现在的文字：文档的段落、表格单元格、页眉和页脚（`content.paragraphs`……），工作簿的单元格和公式（`content.rows`、`content.formulas`，以及 `content.otherSheets` 中的其他工作表），演示文稿的形状、表格、图表和备注（`details.slides[].shapes`）。
- **它的外观**，在 `formats` 中列出一次，别处用名字引用（`"format": "f3"`）：实际生效的格式，用 kit 的格式命令接受的成员表示，不包括取默认值的成员。
- **什么限制写入**：命名字段、受保护的工作表允许写入的单元格（`unlocked`）、受保护的文档允许写入的内容（`protection`），以及每个版式含有什么（`placeholders`）。

值读出来是什么形式，写入时就是什么形式：单元格的日期是 `"2027-04-18"`，公式以 `=` 开头。kit 把这些作为它的 `file.inspect {"text": true}` 的 `content` 给出，该命令接受 target 的 `sheet` 和 `range`；如果 kit 的 `details` 已经列出了这些对象，就在 `details` 中给出。一个应答放不下的内容，在完整的段落、行或幻灯片处截断，应答会说明怎样读取其余部分（`more`、`shapeCount`）。文档会说明每一页含有哪些段落（`content.pages`），所以 `target` 为 `page:3` 时只列出那一页的段落。当一页或一个段落范围需要读取多次时，每个 `more` 提示都保留最初的最后一个段落。整个应答应保持在约 42,000 字节（按它的 JSON 计）：更长的应答会被客户端放进一个文件，agent 就要一段一段地读取它。省略取默认值的值，并在指南中说明默认值是什么。

写入与读取相对应：新文字沿用它所替换的文字的外观；整个表格或范围用一个步骤写入（`range.setValues`、`drawing.text {ids, cells}`）；表格的新行连同文字一起写入，外观与相邻的行相同（`table.insertRowBelow {id, row, cells}`）。

**长应答。** 一个步骤的 `result` 超过 8,000 个字符时会被截短：最长的列表保留开头的若干项，该步骤的条目在 `truncated` 中说明这一点（`path`、`shown`、`total`、`hint`）。被截短的一页不会带有说明这一页在哪里结束的成员（`next`、`nextOffset`、`to`、`returned`），因为从那里继续会跳过被截掉的项；`hint` 给出放得下的 `limit`。

**执行失败时。** 第一个失败的步骤会让执行停下，它之前的步骤会被撤回（[`KitAgent` Recover](https://github.com/KitionPkg/kition-base/blob/main/docs/platform/sets/agent.md#6-recover)）。`alsoWrong` 列出后面同样有错的步骤（`index`、`message`；最多 8 个），这样再调用一次就能把它们全部改正；如果一个步骤作用的对象本来要由某个失败的步骤创建或修改，就不对它作判断。错误的输出只说明核实过的情况：当文档回到了调用之前的样子（它自那以后的修改是一个有效的空变化集，或者一个干净的文档回到了它未改变的文件之上），或者文档未保存就被关闭了（`closed: true`）时，`rolledBack` 列出这些步骤；当已知这些步骤仍然留着、但未保存时，`completed` 列出它们；当不确定哪些步骤还留着时，两个列表都没有（对于丢失了的文档，没有任何步骤是 `completed`）：继续之前先检查。撤销一旦让文档回到原样就停下，所以一次撤回了两个步骤的撤销，不会撤回更早一次调用的任何编辑。`saved: true` 表示文件已经带着 `completed` 的步骤保存，只是之后读取文档失败了：错误保留那次读取自己的代码，并且不可重试。`saved: null` 加上 `savedUnknown: true` 表示保存在文件被改动之后失败了，所以文件可能含有这些步骤：什么都不回滚，这次执行也不能重复。在任何东西执行之前就发现的拒绝，针对最早的那一步应答：一个步骤的 `params` 不是对象（包括 `null`；只有省略的 `params` 才算 `{}`）、一个导出步骤、一个名字、一个关闭的命令；被拒绝的 `at.time` 会给出所给的值。

**agent 不执行的东西。** kit 在其 `kit.json` 的 `agent.editorOnly` 中把一些命令留给人使用，每个都注明 agent 应改用什么（键 `<command>#<parameter>` 保留一个参数）：`<prefix>_commands` 不列出它们，指定了其中之一的 `<prefix>_run` 步骤或 `<prefix>_batch` 命令操作会在任何东西执行之前，以那段文字被拒绝（`unknown-command`，参数则为 `invalid-params`）。如果一次搜索只找到这样的命令（搜的是其中一个的 id，或者没有任何提供给 agent 的命令包含全部搜索词），应答会说明它们归编辑器使用，并在 `editorOnly` 中列出它们，每个都带有那段文字（`{id, title?, instead}`），这样 agent 就不会以为 kit 做不到这件事。以 `nothing` 开头的文字表示没有这样的调用。在每个 kit 中，无需声明，有三个工具已经会做的读取对 agent 关闭：`file.inspect`（用 `<prefix>_inspect`）、`file.render`（带 `preview: true` 的 `<prefix>_inspect`）和 `file.export`（`<prefix>_export`）。工具仍然会替 agent 执行它们。`file.properties` 保持开放：它也会写入文档的标题和元数据。agent 的批注以其调用者的身份、用调用者自己的名字、在写入的那一刻写入：`comment.add` 和 `comment.reply` 的 `author`、`name` 和 `created`，以及 `comment.edit`、`comment.move` 和 `comment.delete` 的 `author`，在每个 kit 中也都对 agent 关闭（agent 以它的调用者的身份移动和删除批注）。agent 的撤销只撤销 agent 自己的步骤：Kition 的工具在 agent 的撤销范围内执行 agent 的每一次 `edit.undo` 和 `edit.redo`，两者的 `scope` 在每个 kit 中都对 agent 关闭（给出它的步骤会被拒绝：`edit.undo` 不带它）。kit 为这些之一写的自己的条目，会改写拒绝的措辞；`false`（`"file.render": false`）则为该 kit 的 agent 打开它（[manifest K21](https://github.com/KitionPkg/kition-base/blob/main/docs/platform/kits/manifest.md)）。

**命令不接受的成员。** 给出这样一个成员的步骤会被拒绝（`invalid-params`），只列出提供给 agent 的成员（不包括上面那些）、与之相似的那个已提供成员，以及唯一的写法：`` `task.set` has no parameter `done` (it takes `id`, `checked`); write it as
task.set {id, checked} ``。这种写法是命令加上它提供的成员（可选成员后面加 `?`），除非 kit 在 `agent.editorOnly` 中以 `<command>#*` 声明了它，用于列表无法显示其形状的成员：`"comment.add#*": "comment.add {anchor: {range: {start,
end}}, body}"`。kit 自己的关卡（kition-headless）用同样的措辞回答 agent，所以带不带 `basis` 的执行得到的提示相同；对人则列出每个成员。

### 说明和 kit 资源

服务器的 `initialize` 说明（instructions）说明已安装的 kit 编辑什么，以及工具如何工作。在这段通用文字之后，对于每个其包中带有面向模型的指南（`agent/guide.md`，在其 `kit.json` 旁边，KHP K17）的 kit，会在一个指明该 kit 及其工具的标题下给出该指南的开始部分（``## Slide kit (`slide_*` tools)``）。开始部分是指南中 `<!-- agent-start -->` 和 `<!-- /agent-start -->` 这两行之间的文字：agent 在规划之前必须知道的东西，例如如何开始一个新文件。使用 `--unified` 时，标题会指明该 kit 的格式，并说明指南中的 `<prefix>_<action>` 名字在这里是 `kit_<action>`。没有开始部分的指南，或者开始部分超过 8,000 个字符的指南（这时会省略它，并在标准错误上给出警告，以免许多 kit 塞满提示），会得到一行指向该指南资源的文字。只计入所服务的 kit：已安装的 kit，或由 `--kit`、`--kits-dir` 或 `KITION_KIT_<KIT>_BINARY` 给出的 kit（开发构建使用其 kit 仓库中 `kit.json` 旁边的指南）。

`resources/list` 为每个所服务的 kit 列出 `khp://kits/<id>/kit.json`（它的清单）、`khp://kits/<id>/agent/guide.md`（`text/markdown`）和 `khp://kits/<id>/agent/checks.json`（它的检查目录）——在该 kit 有它们时（KHP K20），然后是当前打开的文档的 `kit://` 资源。`kition kit install`、`kition kit add` 和 `kition kit pack` 把 `agent/guide.md` 和 `agent/checks.json` 保存在该 kit 的 `kit.json` 旁边。

### 一次写入改了什么

每个被接受的 `<prefix>_run` 和 `<prefix>_batch`（在文件上，或在一个 headless 草稿上）都会应答整次调用改了什么，这样模型不必仅仅为了看到这些而再次 inspect。服务器通过 kit 从文档的数据模型中读取这些信息（Kit Process Protocol：第一步之前的 `model.version`，最后一步之后的 `model.changes`；kit 不需要为此做任何事）：

| 成员 | 含义 |
| --- | --- |
| `changes` | `{ created, changed, moved, deleted, truncated? }`，对象用 `_inspect` 和 `_query` 使用的 id 命名（kit 声明了工具 id 时用工具 id），每个列表按 id 排序。一个创建的对象是 `{ id, type, values?, at? }`（`at`：`{ parent, field, index }`，表示持有它的列表或树中的位置；`values` 只包含命名它的那些值——`name`、`title`、`label`、`text`、`caption`、`kind`，当它们是字符串或数字时——以及它的 `position` 字段；使用 `changes: "all"` 时为 `{ id, type, fields, values, at? }`，包含每个值）；一个修改的对象是 `{ id, type, fields, edits: [{ field, before, after, marks? }] }`（`marks` 用于字符不变而标记改变的文本：`[{ start, end, mark, before, after }]`，字符偏移，未设置的标记为 `null`）；一个移动的对象是 `{ id, type, from, to }`（既移动又修改的对象两个列表里都有）；一个删除的对象是 `{ id, type, fields: [], at? }`（`at`：曾经持有它的列表或树中的位置）。值按原样给出，但超过 80 个字符的文本（`{ excerpt, length }`）和 blob（`{ size }`）除外；列表或树字段的变化由 `moved`、`created`、`deleted` 说明。一个不拥有对象的 `map` 字段按每个变化的键说明（`{ field: "attrs.stretch", before: 100, after: 200 }`，新增或移除的键为 `null`）；一个 `json` 值，或一个键的值，在最多 16 处编辑、并且比整个值的字节更少时，细化到它变化的叶子（对象成员、长度相同的数组中的项：`look.kind.start`、`attrs.markers.1.time`），否则给出整个值；每个路径在 `fields` 中代表该字段，因此一个 batch 对某一个键的 `map.set` 只与其他人对该键的修改冲突。在 kit 的 schema 说明了被持有对象如何命名的地方（`pathName`，图层的属性树），其中的编辑还会给出 `named`，即用 kit 命令的说法表示的位置（`{ field: "props.children.2.children.7.value.v", named: "transform/opacity.value.v" }`）。一个没有工具 id、由一个有工具 id 的对象持有的对象（通过列表或树，或 schema 标记为 `owns` 的引用：形状文本正文中的一个段落），被说明为最近的这种持有者的一次编辑，`field` 是从持有者出发的路径（`body.paragraphs.0.text`）：创建为 `{ field: "body.paragraphs.2", before: null, after: { text: "New" } }`，删除则反过来，移动为 `{ field: "body.paragraphs", before: "body.paragraphs.1", after: "body.paragraphs.0" }` |
| `revision` | 调用之后文档的修订版本（见[别人改了什么](#what-others-changed)）；什么都没改的调用之后保持不变；没有对象模型的 kit 省略它 |
| `changesUnavailable` | `changes` 为 `null` 的原因：kit 没有对象模型、调用期间文档被替换（重新加载）了，或者文件在一个不报告变化的编辑器中打开（列出 Kit UI 能力 `changes` 的编辑器会从它的 KDM 状态报告）。绝不会用一个空的变化集来代替 |
| `diagnostics` | `{ new, resolved }`：第一步之前和最后一步之后 kit 的检查结果，按 `code` 和 `target` 匹配 |

失败的调用不应答其中任何一个，只有保存已经完成、之后的读取失败了的执行（`saved: true`）例外：它应答 `changes: null` 并带 `changesUnavailable`。参数：`changes`，三个词之一（默认为 `"summary"`：各列表合计最多 50 个对象，总共最多 8,000 字节，一个对象约 2,000 字节；`truncated` 计算每个列表省略了多少，以及所有列出的对象合计省略了多少条 `edits`、多少个 `fields` 和多少个过长的 `values`；创建的对象只给出命名它的值；`"all"` 取消这两个上限并给出每个值；`"none"` 省略 `changes`）以及 `check`（默认为 `true`；`false` 跳过两次检查）。在 mock kit 上，一次调试构建的执行裸跑用时 1.4 ms，带变化集 5.4 ms，再加上检查 5.8 ms。

许多对象的平移只说明一次（`footprint`）：当一个列表中至少 4 个连续的对象都有同一个数值字段改变了相同的量，而它们没有其他变化时（一次波纹编辑移动了后面的每个片段），它们的条目被替换为 `{ parent, field, from, count, shift: { field, by } }`（`from` 和 `count` 按调用之后的列表索引；`by` 是一个数，或者对于以字符串保存的整数——视频 kit 的 tick——是一个字符串）。一个列表自己的条目如果只说明了该列表变了（`{ id: "V1", fields: ["clips"], edits: [] }`），当 footprint 或该列表中创建、删除或移动的对象已经说明了这一点时，就会被省略。至少 4 个对象，其每个变化都是相同的平移，而它们不在这样的连续段中（分散在一个列表中，或不在变化集提到的任何列表中：一个场景的 200 个节点移动了同一个偏移量），作为一个按 id 列出的条目，`{ ids: [...], edits: [{ field: "location.2", by: 1 }] }`。一个对象的变化可以说明它连带了哪些不是存储层面的变化，`carries: { count, what }`（父对象的一次移动：`{ count: 200, what: "world location" }`），由它的 kit 回答（`model.carried`）；当 kit 说这次变化让它留在了对象模型中、但不再单独显示时，为 `gone: true`（并入前一个段落的段落保留它的记录）。在一个对象内部，被持有列表各项的同一个叶子上、移动了相同量的至少 4 次编辑（200 个关键帧移动了半秒：`keys.0.time`、`keys.1.time`……）作为一次编辑 `{ field:
"keys.*.time", named?, count, shift: { by } }`，`fields` 指明这个模式。一个列表中被创建、删除或移动的对象所导致的索引平移也只说明一次：对于索引移动了相同量的、至少 4 项保留项的每个连续段，在 `footprint` 中给出 `{ parent, field, from,
count, shift: { index } }`（200 个图层中最底层的移到了最顶层：`{ from: 1, count: 199, shift: { index:
1 } }`），除非某个字段的 footprint 已经说明了该列表。在 `others` 中，别人创建的对象按 `changes` 中的方式说明：用它的 id、类型、`at`，以及只包括它的命名字段（`name`、`title`、`label`、`text`、`caption`、`kind`）和 `position` 字段的值；`changes: "all"` 说明每个值。`changes: "all"` 列出每个对象，不使用 footprint。不带前缀的 `integer` 字段上的工具 id（片段 `9`）在 `changes`、`others`、`conflicts`、`_query` 的对象以及 batch 的 `loaded` 中是一个数，与 kit 的命令接受它的方式一致；`on`、`_query` 的 `objects` 和 batch 的 `target` 接受 `9` 或 `"9"`。位置的 parent 采用其类型的形式。

### 别人改了什么

几个 agent 以及编辑该文件的人，可能同时处理一个文档。在 headless kit 编辑的文件（或一个 headless 草稿）上，`<prefix>_inspect`、`_query`、`_run` 和 `_batch` 的每个应答都带有 `revision`，一个简短的令牌（`qxa7`），指明它所描述的文档状态。服务器为每个文档保存日志：每一次被接受的写入，以及做出它的 agent；以及在文件中发现的每一个变化（记为 `outside`，按工具使用的 id，与服务器读到的内容逐个对象比较）。在列出 Kit UI 能力 `changes` 的编辑器中打开的文件也有日志，记录编辑器中的文档：每次调用之前，服务器读取编辑器的 KDM 状态版本，自它上次读到的版本以来、不是由任何 agent 调用做出的变化（每次写入都会让它越过自己的变化）属于别人：如果编辑器把该变化报告为用户的，就记为 `person`，否则记为 `other`，并附上其变化集。它的修订版本是编辑器自己的：来自 headless kit 应答的 `basis` 在那里是未知的，反过来也一样，只有一个例外：当编辑器在 headless kit 最近一次应答之后打开了文件（宿主的实时窗口为 agent 的第一次编辑打开它），并且其间什么都没变（headless kit 和编辑器都没有未保存的编辑，文件还是 headless kit 留下的样子，编辑器日志也没有看到任何变化）时，那次应答的 `revision` 代表编辑器日志的开始。每个作用于文档内容的工具都接受 `basis`，即 agent 得到的最近一次应答的 `revision`：

| 成员 | 含义 |
| --- | --- |
| `others` | 自 `basis` 以来别人改了什么，合并为一个与 `changes` 读法相同的变化集（上限 50 个对象，`truncated` 计算每个列表省略了多少；当它列出的比实际变化的少时，被创建、删除或移动的部件排在最前，然后是待执行调用指定的对象，然后是其余的，所以另一个程序复制的幻灯片总会被列出），带有 `by`（其他 agent 的名字、`outside`，在打开的编辑器中为 `person` 或 `other`）、`unnamed`（文件中对没有任何工具 id 命名的对象的修改，按类型和列表计数：`{ "Media": { "changed": 1 } }`；当 kit 在每次读取中都保留根对象时，根对象自己的字段和派生值用它的对象 id 命名）、`renumbered`（一行文字，指明另一个程序在文件中重新编号的 id），以及在其中一部分无法逐个对象说明时的 `unknown: true`；没有变化时省略 |
| `conflicts` | 写入被拒绝时：`[{ id?, reason, now? }]`，`reason` 为 `deleted`、`relocated`、`changed` 或 `unknown`；`now` 是对象现在所在的位置（`{ parent, field, index }` 及其 `position` 字段，名字与这三者之一相同的字段在 `now.fields` 中；或者一个部件，形如 `{ "slide": n }`） |
| `interface` | （`_inspect`）协议、kit 及其版本，`khp/1 kit.slide@1.4.0`；`serverInfo.version` 是 kit 的版本 |

带有 `basis` 的写入在任何东西执行之前，先对照它的前提进行检查：它的目标（每一步的 `on` 中的 id，以及命令声明为其 `targets` 的参数中的 id，batch 操作指定的对象，以及 batch 的 `command` 操作声明的目标）、任何其他参数指定的每个对象、一个步骤指向的部件（`at.part`，本次执行的 `target`），以及 batch 替换的字段（`set`、`text.set`）。参数指定的对象：在一个步骤或一个 batch `command` 操作的其他参数中、一个 `set` 操作的 `value` 中和一个 `create` 操作的 `fields` 中，每个作为参数完整值的字符串、列表中的一项，或者对象或列表中对象的一个成员（只深入一层，不再更深），以及当该参数指定对象时（`"x-khp-role": "object"`，或一种索引写法：整数工具 id，`from: 5`；计数或元素索引不是 id）其中的每个整数，当**整个**字符串指定了文档在 `basis` 时的一个对象（别人的变化指明、且不是别人创建的对象，或者文档现在有的对象，按工具 id 或对象 id）时，都算作一个目标，涉及任何字段。所以作为 `id` 传给声明了 `ids` 的命令的形状，或者作为连接线的 `from` 和 `to` 的形状，会像声明的目标一样被检查；不指定任何对象的自由文本什么都不算，字符串的一部分永远不算（恰好等于某个对象 id 的文本算）。当别人自 `basis` 以来做了下列事情时，它会被整体拒绝，`error.code` 为 `conflict`（`retryable`），并给出 `others`、`conflicts` 以及下次要传的 `revision`：

- 删除了一个目标，或一个以 id 指定的部件，或修改了一个目标使它不再单独显示（它的变化被标记为 `gone`：一个段落被并入另一个段落）（`deleted`）；
- 移动了一个目标或一个持有它的对象，在它的列表中它之前创建、删除或移动了对象从而使它的索引改变，或者改变了一个部件编号（`{"slide": 3}`）指定的是哪个部件（`relocated`）。索引会跟踪自 `basis` 以来的每一个条目，包括 agent 自己的。部件的名词指明其工具 id 带有该名词的类型（`slide` 是带前缀 `slide:` 的类型），部件就是根对象中该类型的列表；kit 声明的名词（`agent.parts`，包括 `page` 和 `slide`）只按 id 指定部件，当没有任何类型的工具 id 以该名词为前缀时，部件的类型是以该名词命名的类型（`sheet` → `Sheet`），它的 id 按列出的形式。按编号指定的部件按它的工具 id（`slide:271`）冲突，`now` 给出它现在的编号；
- 在时间、顺序或空间上移动了一个目标：修改了 kit 的 schema 标记为 `position` 的字段（片段的 `start`），或其中的一个路径（`location.0`，json 位置的一个坐标），这是一次移动，而不是内容的修改（`relocated`，`now` 带有这些字段现在的值；名为 `parent`、`field` 或 `index` 的位置字段在 `now.fields` 中，与列表位置分开）。声明为与位置无关的命令（`x-khp-position: independent`，片段的不透明度），在它的目标只是移动了、索引平移了或持有者移动了时不会被拒绝：写入照常执行，`others` 说明目标移动了；
- 改变了一个步骤按位置指定的东西（`relocated`）：一个步骤给出了命令标记为 `x-khp-role: place` 的参数（一条轨道、一个时间；也包括与它的 `targets` 参数并列时，一个被放置的片段落在哪里），在任何参数中给出了命令的索引写法的值（`"#3"`、`parent: "#2"`），给出了一个时间参数（也包括与 `on` 或它的 `targets` 参数并列时：按 id 指定、写在某个时间的一个来源；一个步骤的 `at.time` 会被拒绝），或者在没有 `on` 也没有 `targets` 参数时，使用当前时间，这些都指定了那里的任何东西（kit 的 `context.under` 说明是什么：对于不选择任何对象的时间，是空）。它的前提是位置下面现在的对象（Kit Process Protocol 的 `context.under`）就是 `basis` 时在那里的对象。对于 kit 以其各项的时间字段上的一个区间给出的时间位置（`within.time`），防护根据变化集携带的时间（修改前的 `start` 值、被删除项的时间，由日志保存，从不显示），在自 `basis` 以来的每次变化之后重放哪些项覆盖了它：只有当别人把某一项放到了该位置下面或从那里拿走了某一项时才拒绝，紧挨着该位置的变化（相邻项被修剪、在它之后插入了一个片段）不会导致拒绝。索引写法的位置会跟踪自 `basis` 以来的每次变化：它指定的对象必须仍在那个索引上（当别人移动了它时，冲突会指明那个对象，带有表示其所在位置的 `now`，此外还有 `"#3"` 现在指定的那个对象）。树的子节点中的索引（组中的一个图层）也同样跟踪，经过它下面以及跨组的插入、删除和移动；当防护无法读取计算索引所依据的列表时，写入被拒绝（`unknown`）。从另一端计算索引的命令（`x-khp-index-order: "reversed"`，一个从顶部开始显示的堆叠）从那一端跟踪，按索引指定位置的冲突会用该命令的写法说明对象现在在哪里（`now.spelled`，`"#2"`）。对于 kit 只用索引给出的窗口，位置下面现在有别人创建或移动来的对象，或者 `basis` 时在窗口中或紧挨着窗口、后来被别人删除或移走的对象，都会导致拒绝。对于任何窗口都无法声明的位置（一个世界坐标点，它取决于几何、层级和可见性），kit 应答 `covers`，防护询问它（`context.covered`）：别人自 `basis` 以来移动、改变父级、隐藏、删除或创建的每个对象，根据变化集携带的值，当时是否在该位置下面：当位置下面现在的某个对象是别人放到那里的，或者原来在那里的某个对象不在了时拒绝（冲突指明它，带有表示它去了哪里的 `now`，以及表示那里现在是什么的 `place.under`）；在别处的移动、删除或改变父级不会导致拒绝。位置下面的对象也是目标，就像按 id 指定的一样：它们的内容和位置是前提，每个字段和每个位置都是，除非 kit 声明了更少（见下文）。每个冲突都指明对象、`now`（它在哪里：索引和 `position` 字段）以及 `place`（步骤所指定的位置，带有 `under`，表示它现在指定的是什么），这样重试时可以按 id 指定该对象。无法说明一个位置指定了什么的 kit（没有 `context.under`），在别人做了任何创建、删除、移动或位置修改之后，这样的写入都会被拒绝（`place.unknown`）。一个没有自己的时间、在同一次执行中较早的步骤（它可能移动了时间）之后读取 `time` 的步骤，在别人做了任何修改之后都会被拒绝（`place.unknown`），除非 kit 说它的时间什么都不指定。位置参数不是步骤所提到的对象。在声明了 `x-khp-index-numbers` 的命令的 `targets` 参数中，一个整数如果在 `basis` 时或现在都不指定任何对象，就是一个从 1 开始计数的位置，否则是一个 id。`on` 只接受 id：当命令声明了索引写法时，在那里使用它是 `invalid-params`；
- 改变了 kit 声明的、一次调用所需要的东西：防护会为带有 `basis` 的写入的每一步询问 `context.under`，kit 可以应答 `premises`，即 `{ id, fields?, positions? }`，针对调用指定的对象（按 id、按位置，或者它读取的、没有任何参数指定的对象，例如持有它所编辑的字幕的序列项）。在它给出 `fields`（按回执给出的路径，位置式的或用 kit 的说法，`named`）的地方，只有别人在其中之一上、内部或持有它的地方做的修改才是 `changed`（一个有工具 id 的被持有对象按它在该对象下的路径计，`sequence.videoTracks.0.items.3`）；路径可以用一个成员而不是索引来指定列表项，`keys[time=2]` 或 `markers[id=7]`，防护会跟踪自 `basis` 以来的每次保存：当与它匹配的项被修改或移除，或者现在与它匹配的项以前不匹配时算作被触及，其他项的索引平移不算；在它给出 `positions`（schema 标记为 `position` 的字段，以及按字段名持有该对象的列表，`clips` 或 `comp.layers`，表示它在其中的索引）的地方，只有这些的变化才是 `relocated`（`[]`：调用不依赖对象在哪里，就像 `x-khp-position: independent` 对一个命令的每次调用所说的那样）。kit 没有说明的对象保留每个字段和每个位置。`fields` 可以指定一个派生值（`~topology`：kit 计算、从不存储的值，变化集会在存储的字段旁边说明它，较小时给出 `before` 和 `after`）：按面索引的写入持有网格的拓扑，而不是整个网格，在一个顶点移动之后仍然适用。服务器无法读取其派生值的变化集，会对该对象的任何变化拒绝这样的前提；
- 改变了一个 batch 替换的字段，或者一个命令的目标的任何字段（其 `position` 字段除外），因为不知道一个命令会写什么（`changed`）。目标内部的变化也算：一个没有工具 id 的对象，在一个路径上报告到持有它的、最近的有工具 id 的对象之下（编辑一个形状的文本，就是在 `body.paragraphs.0.text` 处对该形状的修改，它与替换 `body` 的 batch 冲突，但与替换 `color` 的 batch 不冲突），而目标持有的一个有工具 id 的对象（有自己 id 的文本正文）的修改，就是目标的修改。持有就是 schema 的所有权：列表和树字段，以及声明为 `owns` 的引用；普通引用指向的共享对象不算被持有。用 query 应答的对象 id 指定一个被持有对象的 batch，通过沿着别人的变化给出的路径找到它来检查；
- 对于作用于其部件的步骤，改变了部件本身：一个没有 `on`、没有给出 `targets` 参数、没有位置、也没有指定对象的参数、但指向一个部件（`at.part`，本次执行的 `target`；合成的标记、它的设置、幻灯片自身的属性）的步骤，以该部件为目标（`changed`，带有部件的工具 id）。只计入部件自己的字段，以及它所持有的、没有自己工具 id 的变化（合成项下的 `attrs`）；不计入它的位置、它的对象列表（添加了一个图层），也不计入它持有的有工具 id 的对象（一个图层的不透明度）。指定了一个对象的步骤只把它的部件作为存在性的前提（按编号时，还有位置）。

一个步骤给出了命令的 schema 不接受的参数（`additionalProperties: false`）时，会在防护之前，用 kit 的措辞以 `invalid-params` 拒绝：一个拼错的参数，即使它的值碰巧指定了一个被修改的对象，也永远不会是 `conflict`。一个顶层参数的值的类型如果不被它的 schema 允许（`type`，或由若干类型组成的 `oneOf`/`anyOf`；`null` 算作省略），会以同样的方式被拒绝；在那里不检查更深的东西（数组的项、对象的成员、`enum`、取值范围），这些仍由 kit 在步骤执行时、在防护之后拒绝。

位置前提的局限：kit 以索引窗口给出的位置（没有 `within.time`）只能近似说明：紧挨着窗口、被别人删除、移动或在时间上移动的对象会导致写入被拒绝，尽管该位置指定的可能还是同样的对象。时间位置只有在变化集携带时间时才能精确重放。SDK 编辑器回执保留私有的 `$was` 位置值；自定义的变化适配器必须保留它们。当历史位置无法确定时，kit 必须应答"无法说明"，被持有的比较会以 `unknown` 拒绝。时间以 64 位浮点数比较：对于低于 2^53 的 tick 数是精确的（以每秒 254 016 000 000 tick 计约为十个小时）。对于没有标记任何 `position` 字段的 kit，位置只按索引跟踪：保持顺序的对象时间变化是看不到的。

服务器以 agent 的身份为防护读取文档（一个 origin 为 `{ kind: agent }`、没有任何操作的 batch，它不做编辑，也不产生撤销步骤），这是 kit 进程的要求。

#### 文件中发生的修改

当文件在 agent 对它的上一次调用结束之后发生了变化（另一个程序保存了它）时，下一次调用会让 kit 重新读取它一次，并把服务器上次提供的文档与现在读到的文档进行比较。前者是在任何东西要求 kit 打开文件之前（kit 在打开一个文件、而该文件已变化时，可能会重新读取一个干净的文档），从 kit 仍然持有的文档中读取的，并且只有当 kit 持有的文档处于服务器上次提供的对象模型版本时才这样做；否则（kit 自己读取了文件，或被重新启动了），这次变化是 `unknown`。两次读取逐个对象配对，而不是按对象 id 比较：从文件构建 KDM 状态的 kit 每次读取都会生成新的对象 id，只有工具 id 能保留下来（配对方式：[数据模型](https://github.com/KitionPkg/kition-base/blob/main/docs/platform/data-model.md)，"Two reads of one file compared"）。所以 `others` 像回执一样说明同事的编辑（`shape:9/2` 在 `body.paragraphs.0.text` 处，修改前和修改后），一张共享媒体获得了新 id 的图片没有变化，而对没有 agent 能够命名的对象（版式、母版、媒体）的修改，在 `unnamed` 中按类型计数。再次保存而未修改的文件（换了一种形式：包的部件被重新排序或重新存储）不算变化：什么都不报告，也不拒绝。按编号指定的部件会像其他变化一样跟踪这次变化（在步骤编号的那张幻灯片之前插入一张幻灯片是 `relocated`，删除它是 `deleted`）。

当另一个程序对对象重新编号时（两个形状交换了编号，内容不变），`others` 用一行（`renumbered`）说明这一点，而不是把每个形状的文本说成变成了另一个的文本，指定其中之一的写入会以 `unknown` 被拒绝，并带有它的 id，提示重新 inspect。这次拒绝给出的 `revision` 是 agent 自己的 `basis`，而不是当前的：一个修订版本的意思是"你已经看到了文档到此为止的样子"，用更新的修订版本重试会让过期的 id 变成当前的，从而写进另一个形状。所以在一次读取（`_inspect`、`_query`）给出 agent 现在的 id 之前，重试会再次被拒绝。

对共享对象（媒体、版式）的修改，永远不会导致对指向它的对象的写入被拒绝：写入的目标没有变，共享对象是另一个对象，就像写入不作用于的任何对象一样。

在 mock kit 上（调试构建，十张幻灯片，三十个带文本的形状，一个表格，两条连接线，10 次的中位数，在一台共享机器上），带 `basis` 的写入在文件中没有修改时用时 40 到 80 ms，在一次无关的修改之后用时 280 到 650 ms（两次读取各用几次批量加载遍历文档，再多一次加载来命名 json 值中的 id），被拒绝时用时 190 到 240 ms；一次文本编辑的 `others` 约为 230 字节。在演示文稿 kit 的 20 页测试文稿上，50 次文件修改之后的 50 次写入，每次用时 170 到 260 ms（中位数），没有一次被拒绝。配对的复杂度是两次读取中对象数的 `O(N log N)`。任何大小的文档都会被遍历：在 mock kit 上，一份 2,100 张幻灯片、21,026 个对象的文稿，在一次无关的修改之后每次写入用时 19 s（调试构建；每次读取文档约 4.4 s，kit 重新读取 1.2 s，比较 2 s），变化被逐个对象说明，对未被触及的形状的写入没有一次被拒绝。之后只保留变化集。

#### kit 必须提供什么，才能精确比较外部修改

- agent 指向的对象（幻灯片、形状、备注）上的工具 id（`toolId`）：它们在构造上就把两次读取配对起来。工具 id 字段可以有任何名字，包括 `id`（加载会在 `fields` 中应答每个声明的字段）。
- 在持有对象部件的引用和 map 上声明 `owns`（形状的文本正文、表格的单元格）：没有工具 id 的对象按它们在已配对持有者之下的位置配对，它们的变化在持有者之下的一个路径上说明。
- json 值和 map 键中保存的对象 id 是完整字符串，或以 `:` 分隔的键段（连接线的 `look.kind.start`，单元格的 `<row id>:<col id>`），绝不嵌在更长的文本中。

除此之外没有别的要求：不需要跨读取保持稳定的对象 id，也不需要 kit 端的比较。

别人对其他任何东西的修改永远不会导致拒绝：写入照常执行，它的应答带有 `others`。同一个连接在 `basis` 之后的较早写入也会导致拒绝，只要已知它修改、删除或移动了这次写入所作用的东西：一个连接无法分辨是共用它的哪一个 agent（一个主 agent 和它的子 agent）发出了调用。拒绝会说明这一点，而 `others` 仍然只列出别人改了什么。传入最新 `revision` 的 agent 永远不会因为自己的写入被拒绝。当几个 agent 同时编辑一个文件时，给每个 agent 分配它自己的工作表、幻灯片或页面，传入 `basis`，用 id 指定对象，并在被拒绝之后重新读取。一个日志已经不再覆盖的 `basis`（默认每个文档保留 256 个条目和 20,000 个对象的变化集，`KitManager::with_journal_limits`；它最先丢弃最旧的条目，从不丢弃最新的，所以最近一次变化之前发出的修订版本总是被覆盖，无论那次变化有多大），或者之后有一个无法逐个对象说明的条目（没有对象模型的 kit，文档有未保存编辑时文件被修改），会以 `unknown` 被拒绝：重新 inspect。当 agent 们的最后一步是另一个 agent 的时，一个 agent 的撤销（`edit.undo`，工具在 agent 的范围内执行它）会以 `conflict` 被拒绝，所以 agent 永远不会撤回另一个 agent 的编辑。什么都没改的步骤不算可以撤销的步骤：在同一次执行中，它后面的 `edit.undo` 会在执行到时被拒绝，整次执行被撤回。对于在编辑器中打开的文件，编辑器会一起接受一次执行的各个步骤，撤销之前的步骤被视为什么都没改：把撤销放在单独的一次调用中。`<prefix>_batch` 不接受 `edit.undo` 或 `edit.redo`。

每个 MCP 连接都是一个独立的 agent：客户端的 `clientInfo.name` 加上为该连接随机生成的后缀（`claude-code-x3k9`），它是该连接的写入在日志中的作者，也是它的 batch 的 `origin` 的标签；用户仍是它的编辑所归属的主体。不区分连接的服务器（`mcp::handle_with`）是一个 agent，`agent-` 加上每个进程随机生成的后缀。

`--guard epoch` 在任何其他人修改之后拒绝任何带 `basis` 的写入（该连接自己的修改不算）；`--guard off` 关闭过期拒绝，包括外部修改之后的那一次，但仍会应答 `others` 和 `changedOutside`；原始 batch 声明和模型验证仍然适用。`--require-basis` 拒绝没有 `basis` 的 `_run` 和 `_batch`（`invalid-params`）。没有 `basis` 的调用仍会收到外部修改的通知：文件在外部被修改之后，下一次读取会说明一次（`changedOutside`），下一次 `_run` 或 `_batch` 会被拒绝一次（`failed`，可重试，KHP A56；错误的输出带有 `changedOutside`，用来把这次拒绝与其他拒绝区分开）；读取不会清除这次拒绝。两者都按文件保存，而不是按连接：修改之后第一个写入的 agent 就是被拒绝的那一个。宿主的系统调用单独得到一次通知，不会被拒绝，并把这两者都留给 agent。从未对该文件发出过调用的一方，不论是 agent 还是宿主，都不会被告知在它第一次调用之前发生的修改。在 mock kit 上，一次调试构建的执行不带 `basis` 用时 5.8 ms，带 `basis` 7.0 ms（20 次的中位数，每次执行之间另一个 agent 在写入）；一个 `revision` 约 4 个字符，一个修改了一个对象的典型 `others` 约 175 个字符。

### 回执、替换和声明

<!-- site-cut -->
回执和 `others` 暴露公开的模型变化。私有的派生前提和未经证实的派生比较保留在防护的日志中；未改变的派生事实被省略。请求全部变化时遵循同样的可见性规则。缺少 `before` 或 `after` 成员与一个已知的 JSON null 值是不同的。

替换文档的命令可以通过 `Exchange` 和隔离的规划器完成。`Exchange` 加载新文档并丢弃它旧的临时 KDM 状态。原始版本属于被替换文档的回执可能报告 `changesUnavailable`；它从不声称什么都没变。格式错误的替换导出仍然会带着原因失败。

显式的 `region: null` 作为 null 传给 kit 的内容回调；省略必需的 region 仍然无效。显式声明的 `targets` 取代回退的选区读取。其他对象参数和每次调用的前提保留 kit 声明的依赖，包括它显式持有的新创建对象。不必要的选区或兄弟持有要求 kit 收窄它的声明。见[调用上下文指南](https://github.com/KitionPkg/kition-base/blob/main/docs/platform/kits/call-context.md#selection-and-list-holds)。

干净的外部文件重新加载会保留正在解析的编辑器状态。kit 把文件差异协调进现有的会话，这样 agent 的撤销仍然指向 agent 自己的历史，并保留外部的编辑。被删除的活动目标，或无法协调保留历史的 kit，会以 `file-conflict` 拒绝；之前的会话保持不变。解决冲突之后重新观察。kit 通过[重新读取契约](https://github.com/KitionPkg/kition-base/blob/main/docs/platform/kits/call-context.md#session-continuity-on-reread)采用这一点。

有条件的命令接收者可以用现有的覆盖回调来防护。kit 声明所选的参数分支，并重建历史的子集或内容匹配，包括现在已不再匹配的接收者。见[有条件的接收者](https://github.com/KitionPkg/kition-base/blob/main/docs/platform/kits/call-context.md#conditional-recipients)。

JSON 资源冲突把 `deleted` 的稳定地址与 `relocated` 的索引占用者和被重命名的来源区分开。kit 用 `Premise.identities` 为选择器路径或索引路径声明一个不可变成员。外部的、按身份配对的工具 ID 重命名报告 `relocated` 和 `now.id`。见[资源身份契约](https://github.com/KitionPkg/kition-base/blob/main/docs/platform/kits/call-context.md#json-resource-identity)。字面前提路径可以使用 JSON Pointer 语法，例如 `/data/flag[id=7]`，这样包含选择器语法的 map 键仍然是字面的。回执编辑可以省略 `before` 或 `after`；缺少表示没有提供该值，而存在的 `null` 是一个已知的 null 值。kit 可以为对象 ID 的 map 声明 `{kind:"map",owns:true,of:"Cell"}`。SDK 在 Rust 和 TypeScript 中都强制执行被引用的类型，并在 `map.set` 中解析公开 ID；无类型的拥有型 map 省略 `of`。成功的关闭命令返回 `closed:true`，并以 `saved:false`、没有 `document` 视图结束执行。不运行关闭后的状态恢复、回执捕获或预览。`notRun` 计算其后的所有步骤；把关闭放在最后。kit 通过在关闭后返回 `{closed:true}`，并只声明关闭真正需要的前提来采用这一点。

命令 schema 和每次调用的前提描述一次写入所读取的对象、字段、位置、编辑器状态和外部输入。带有 `basis` 时，服务器把这些依赖与记录的变化比较，并在执行之前拒绝过期的写入。无法进行的比较以 `unknown` 拒绝。

<!-- /site-cut -->
kit 作者应遵循[调用上下文指南](https://github.com/KitionPkg/kition-base/blob/main/docs/platform/kits/call-context.md)来处理声明、隔离的 batch 规划、投影对象、回调和历史限制。[环境任务](env.md)使用同样受防护的调用进行重放。

示例：[examples/agent-mcp](../../examples/agent-mcp) 在一个笔记中追加一节，然后让 Note kit 检查它。

## 连接到 gateway 的编辑器

`kition mcp` 在它自己的进程中运行 kit，所以它无法触及某人已打开的 kit 编辑器：它的编辑写到文件中，编辑器只能通过监视文件才知道。`kition gateway`（[cli.md](cli.md#the-gateway)）为所有人持有一个工作区的 kit：编辑器连接到它的 Kit AI 桥，当 `kition mcp` 为一个有存活 gateway 服务的工作区启动时，它会转发给 gateway：

```text
$ kition mcp --workspace ~/notes --unified
kition mcp: workspace /Users/me/notes: relaying to the Kition gateway (pid 32783, http://127.0.0.1:51512); --no-relay serves in this process
```

之后每条消息都带着 gateway 的令牌（从它的锁文件读取）发往 gateway 的 `POST /api/v1/mcp/kits`，应答回到 stdout 上。对一个在连接到 gateway 的编辑器中打开的文件的调用，在那个编辑器中执行，作为编辑器历史中的一步（属于 agent 的撤销范围：agent 的 `edit.undo` 在那里撤回它，用户自己的撤销不动它），并应答 `live: true`；对任何其他文件的调用在 gateway 的 headless kit 中执行。Claude Code、Codex、Cursor 和 DeepSeek Harness 不需要其他任何东西：它们的 `kition mcp` 会自行转发。

gateway 的编辑器页面（[gateway-page.md](gateway-page.md)）就是这样一个编辑器：它用 kit 的能力（`context`、`changes`、`model`……）应答桥的 `kit/documents`，所以 gateway 能规划一次执行的调用上下文，为回执和修订链跟踪编辑器的 KDM 状态（`version`、`changes {since}`），并像在 headless 路径上一样防护前提（`premise`）。

- 每个转发的 `kition mcp` 都是与 gateway 的一个独立连接（`Kition-Mcp-Connection` 头，16 到 128 个字母、数字、`-` 或 `_`）：它的请求 id 和取消都只属于它自己，它是一个独立的 agent，以客户端的 `clientInfo.name` 命名，gateway 重启后仍是同一个。`POST /api/v1/mcp/kits` 的任何其他客户端也可以用同样的方式命名它的连接（[cli.md](cli.md#the-gateway) 列出了这些请求头）。
- 宿主自己的写入（邮件同步、导入）不是 agent 的：使用宿主的令牌，一条消息可以请求 `origin: "system"`，它的执行就是应用的修改，不属于任何撤销历史，它的步骤和 agent 的写法相同（[hosts.md](hosts.md#a-desktop-app-on-the-gateway)）。转发的 `kition mcp` 永远做不到。
- `--drafts`、`--guard` 和 `--require-basis` 随每条消息发送。kit、沙箱、各种限制和 kit 存储都是 gateway 的：`--kit`、`--kits-dir` 和其他选项只在 `kition mcp` 在它自己的进程中服务时才适用，它会在 stderr 上说明。带或不带 `--unified` 的 gateway 只服务工具名相同的 `kition mcp`，而另一个 kition 版本或 gateway 协议的 gateway（它的锁文件中的 `version`、`protocol`）一个也不服务：这样的 `kition mcp` 在它自己的进程中服务并说明这一点（插件自带的 kition 旁边的系统 kition，一次只完成了一半的升级），所以它的调用永远不会由一个工具与其客户端得到的工具不同的服务器来读取。
- 当 gateway 停止时，它没有收到的下一条消息在 `kition mcp` 自己的进程中执行，该进程会把客户端的 `initialize` 再告诉它的 kit 一次，从此由它服务。连接断开时 gateway 可能已经执行的调用不会再次执行：它应答一个说明这一点的工具错误。
- 当之后为该工作区启动了一个 gateway 时，`kition mcp` 会在下一个请求之前（在它自己没有正在执行的请求时）交接给它：它保存并停止它的 kit，然后开始转发。
- 进度通知和 `notifications/tools/list_changed` 不会经过转发传过来。
- `--no-relay` 从不转发。

## 草稿

在一次调用上使用 `draft: true`（或者用 `--drafts` 对每次调用），agent 的编辑会进入它对该文件的**草稿**，文件保持原样。草稿位于该文件的文档数据 `.kition/data/<fileId>/drafts/` 中（`draft.json`：`path`、`kit`、`mode`、`state`、`baseSha256`、`dataRead`、`dataGeneration`、`listsComments`、时间），所以它在服务器重启后仍然存在；带 `draft: true` 的 `<prefix>_inspect`、`_query` 和 `_check` 读取它。每个关于草稿的应答都在 `draft` 下说明它的状态 `{ state, version }`：`state` 是 `open` 或 `ready`；`version` 指明内容，内容每次变化后都不同，内容不变时保持不变（标记就绪、撤回、读取、kit 停止后重新启动都不改变它）。带 `draft: true` 的 `<prefix>_inspect` 读取它而不改变任何东西，程序由此可以判断一个草稿是不是它见过的那一个。agent 用 `<prefix>_draft_ready` 请求审阅，它和 `<prefix>_draft_reopen` 一样，应答同样的两个成员。它从不合并：合并和丢弃不是工具。在以这种方式保存草稿的服务器（`kition mcp`、`kition gateway`）上，即使文件在连接到 gateway 的编辑器中打开，草稿也是 headless 的：编辑器保留用户的文档，在草稿存在时显示一个横幅，并打开用户的审阅（放在编辑器页面中的草稿会随它的标签页一起消失）。每当一个草稿被分出、编辑、标记为就绪或撤回、合并或丢弃时，每个桥窗口都会收到 `kit/draftsChanged {path}`。

只有 `kit.json` 声明了 `agent.drafts` 的 kit 才保存草稿，并提供 `<prefix>_draft_ready` 和 `<prefix>_draft_reopen`。向其他 kit 请求草稿（`draft: true`）的调用会以 `unsupported` 被拒绝。在 `--drafts` 下，服务器不直接编辑文件的选择对每个 kit 都成立：对没有 `agent.drafts` 的 kit 的编辑（`<prefix>_run`、`<prefix>_batch`）会以 `unsupported` 被拒绝，并且什么都不改变，除非调用声明 `draft: false`，这时直接编辑文件本身；读取、导出和新文件不是编辑，照常执行。服务器的说明会列出这些 kit。这样，就不会有编辑留在一个没有工具能交给用户、`drafts list` 也不显示的草稿中，也不会在调用没有声明的情况下违背服务器的模式去编辑文件。在 kit 不保存草稿的页面中，`@kition/sdk/embed` 的 agent 端口也做出同样的应答。

用户，或者代表用户的你的页面服务器，用 `kition mcp drafts`（`kition mcp drafts list --workspace <folder>`、`kition mcp drafts merge <path> --workspace
<folder>`……）或 `@kition/sdk/script/node` 中的 `workspaceDrafts` 来审阅和合并：

```ts
import { workspaceDrafts } from '@kition/sdk/script/node'

const drafts = workspaceDrafts({ server: 'kition', serverArgs: ['mcp'], workspace })
// with kits outside the store: { server: 'kition', serverArgs: ['mcp'], workspace, kitsDir: '<folder>' }
const [draft] = await drafts.list() // { path, state: 'ready', version, stale, mode, … }
const comparison = await drafts.compare(draft.path, { previews: true }) // { diff, summary, previews }
await drafts.merge(draft.path) // the person approved: the draft becomes the file
```

| 命令 | 应答 |
| --- | --- |
| `drafts list` | `{ drafts: [{ path, kit, mode, state, version, baseSha256, dataRead, created, updated, stale, changed, versions }] }`；草稿的 `path` 是它的文件 id 现在绑定的那个路径 |
| `drafts compare <path> [--previews]` | `{ path, kit, mode, state, version, stale, changed, versions, diff, summary: { base, draft }, previews? }`；`diff` 是 `{ created, changed, moved, deleted, texts, truncated?, renumbered? }`，对任何声明了的对象模型使用回执的词汇和 id；否则为 `null`，并带有 `diffUnavailable` |
| `drafts merge <path> [--overwrite [--file-version <sha256> --data-version <version>]]` | `{ path, merged, sha256, versions, warnings?, draftKept? }`；KDM 状态的草稿会像保存那样，在文件旁边、在分叉时读到的数据之上保存它的批注部件；做不到时（或者分叉时没有读取数据，或者草稿无法删除），文件照样合并，草稿被保留（`draftKept: true`），`warnings` 说明原因。`versions` 是合并之后留下的 `{ file, data }`：保留的草稿与这些版本的比较只包含合并自己的修改。当文件或它的批注在草稿分出之后发生了变化时，以 `stale` 拒绝；当文件的 headless 文档还有未保存的修改或未保存下来的数据时，以 `unsaved` 拒绝 |
| `drafts discard <path>` | `{ path, discarded }`；草稿无法删除时为 `discarded: false` 并带 `warnings` |

比较最多保留 50 个对象、每个嵌套列表 50 个条目、每个值 80 个 Unicode 字符，`diff.truncated` 计算省略了多少，长值用 `{ excerpt, length }` 表示。文件拷贝会导出并配对它们的状态。见[比较的形状和限制](https://github.com/KitionPkg/kition-base/blob/main/docs/platform/kits/implementations.md#manifests-and-headless-drafts)。

自分叉以来改了什么，对文件和它的文档数据分开说明：`changed` 列出 `file`、`data` 或两者，列出任何一项时 `stale` 为 true；`versions` 是 `{ file, data }`，即文件的 SHA-256（文件读不出来时为 `null`）和数据版本，只从文件 id 的清单中读取（什么都没保存时为 `none`，清单读不出来时为 `null`）。`draft.json` 中的 `dataRead` 说明分叉时读到了什么数据：`read`（在 `dataGeneration` 处）、`none`（什么都没保存）或 `unknown`（没有读出来、kit 无法把它带进来，或者草稿是文件的一份拷贝）；没有读到数据的分叉，无论是否覆盖，都绝不会把批注写在它上面。只用 `--overwrite` 时只替换变化了的文件；只有当覆盖指明了比较所应答的 `versions`（`--file-version`、`--data-version`，数据读不出来时为 `null`）时，变化了的批注才会被替换，如果其中任何一个自那以后又变了，合并会再次以 `stale` 被拒绝。在保留了草稿的合并之后，再次合并是一次普通的合并，会以 `stale` 被拒绝（文件现在已经是合并后的那个）；这时用户要用覆盖来合并，指明一次读得出数据的比较所给的版本。

拒绝时打印 `{ "error": { code, message, data? } }` 并以状态 1 退出（`not-found`、在 `data` 中带 `changed` 和 `versions` 的 `stale`、`unsaved`、`invalid`、kit 的程序不存在时的 `not_installed`，或某个工具的错误代码）。每次 kit 打开文件时，文件的 KDM 状态都会重建，所以草稿合并到它分出时的那个版本上：当文件自那以后没有改变时（并且只有当它仍然是检查时读到的那个文件时），合并把草稿写为该文件。Kition 自己的 agent 则把草稿保存在用户打开的编辑器中。

## 加密的文件

对一个只有用密码才能打开的文件的调用，应答 `password-required`；当服务器持有的密码打不开它时，应答 `password-incorrect`。任何调用都不接受密码，所以对话、调用的日志和回执中都没有密码。用户把密码放进运行这些 kit 的服务器（`kition mcp`；该工作区由 `kition gateway` 服务时，则是这个 gateway）的环境变量 `KITION_DOCUMENT_PASSWORD` 中，并重新启动该服务器；或者在连接到 gateway 的编辑器中打开该文件，在那里输入密码。不要把密码写进 `mcpServers` 文件：那个文件留在磁盘上，还可能被共享。在服务器启动时给出密码：如果应用会把该文件中的 `${NAME}` 替换为它自己环境中的变量，就写 `"env": { "KITION_DOCUMENT_PASSWORD": "${KITION_DOCUMENT_PASSWORD}" }`；否则让服务器的 `command` 是一个脚本，它从系统的钥匙串或密钥存储中把密码读入该变量，然后启动 `kition mcp`。

kit 像处理其他文件一样读取和保存该文件，加密保持原样。任何含有其内容的东西都不会保存在它旁边的 `.kition/` 中，所以它没有版本历史，带 `draft: true` 的调用会以 `unsupported` 被拒绝：agent 直接编辑文件本身。草稿也不接受密码：要在文件本身上设置密码。在文件不用密码就能打开时保存下来的东西（它的批注和历史、第一次保存之前的文件、草稿）保持原样，直到用户删除它们。

## 打开的嵌入（`agentPort`）

当用户在你的页面中（`@kition/sdk/embed`）打开了文件时，你的 agent 可以在那个编辑器中工作，而不是在文件上：`editor.agentPort()` 通过 MCP 提供同样的工具，由你的页面和服务器转发消息（[embed.md](embed.md)、`relayAgentPort`、`createAgentRelay`）。在那里：

- 编辑进入 agent 的**草稿**，除非页面允许实时编辑；用 `<prefix>_draft_ready` 结束，由用户在页面中合并或丢弃它；
- `path` 是打开的文档的名字；只列出 kit 的编辑器支持的工具（有对象模型时的 `<prefix>_query`/`_batch`，有检查时的 `_check`，有草稿时的草稿工具）；
- 应答和错误代码与 `kition mcp` 的相同。

没有转发时，agent 像上面那样以 headless 方式处理文件，文件的版本改变时页面会重新加载。[examples/agent-mcp/live.mjs](../../examples/agent-mcp/live.mjs) 通过示例页面在一个打开的笔记中起草。

## 存储之外的 kit

自带 kit 或固定 kit 版本的产品，会指定自己的 kit，而不是 kit 存储中的：

```sh
kition mcp --workspace <folder> --kits-dir <folder>   # one folder per kit, holding its kit.json
kition mcp --workspace <folder> --kit <path>          # one kit executable (repeatable)
```

使用 `--kits-dir` 或 `--kit` 时，不使用存储，也不安装任何 kit（[cli.md](cli.md#your-agent)）。`--kits-dir` 指定一个文件夹，其中每个 kit 一个文件夹，各自含有它的 `kit.json`；服务器在它旁边、通过 `KITION_KIT_<KIT>_BINARY` 或在 PATH 上找到每个 kit 的可执行文件，并在标准错误上说明它没有为哪个 kit 找到可执行文件（`--list-kits` 给出同样的原因）。`drafts` 命令接受同样的选项（`kition mcp drafts list --workspace <folder> --kits-dir <folder>`）。当一个 `kition gateway` 服务该工作区时，`kition mcp` 会转发给它，kit 是 gateway 的（[见上文](#editors-attached-to-a-gateway)）；`--no-relay` 让它们留在它自己的进程中。在 `mcpServers` 文件中，命令是 `kition`，参数是 `["mcp", "--workspace", "<folder>", "--kits-dir", "<folder>"]`。

Kition kit 平台：[agent 工具](https://github.com/KitionPkg/kition-base/blob/main/docs/platform/sets/agent.md)：工具、对象模型工具、错误代码、资源、验证，以及 DeepSeek Harness。
