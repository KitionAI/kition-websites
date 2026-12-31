<!--
The Chinese (zh-CN) of kition-sdk docs/sdk/hosts.md.
Translated from English revision sha256 594b64a0fd24f149a9b05080dbf075868590fa63237ce708501c5518175b4e75
When the English page changes, translate the change and update this hash (docs/i18n.md, "The docs in Chinese").
The title and the description below are the Chinese of what the site gives this page (tools/sync-sdk-docs.mjs PAGES).
description: 在一个工作区文件夹上启动 kition serve，通过向它的标准输入发送 JSON 行，在任何 kit 中打开、编辑、检查和保存文件，可以用 Python、Node、Go 或任何语言。
-->
# 任何语言的宿主：kition serve

宿主是一个在 Kition 的 kit 中打开用户文件的程序：桌面应用、服务器、脚本。它用什么语言编写都无所谓。每个宿主都以同样的方式使用 kit：它启动一个程序 `kition serve`，在这个程序的标准输入和标准输出上，用 JSON、一次一行地与它通信。文件按它们在工作区文件夹中的路径命名。

`kition serve` 完成 [Kit Process Protocol](https://github.com/KitionPkg/kition-base/blob/main/docs/platform/reference/kit-process-protocol.md) 对宿主要求的其余事情，所以没有哪个宿主需要自己实现它：

- 当某类文件第一次被打开时，它启动对应 kit 的 headless 可执行文件，并在宿主离开时停止它；
- 它为每个文件给 kit 一个文件句柄而不是路径，并从工作区应答 kit 的 `storage.*` 请求，绝不超出工作区，绝不涉及隐藏文件（`.git/`、`.kition/`）；
- 保存先写入一个临时文件，再一步移动到位，并且只在文件仍是 kit 读取时的那个版本时才进行：如果在此期间有人修改了它，保存以 `file_conflict` 失败，对方的修改被保留；
- 新文档绝不会替换一个已有文件。

[`base/examples/hosts/`](https://github.com/KitionPkg/kition-base/tree/main/examples/hosts) 中的示例是用 Python、Node 和 Go 写成的完整宿主，每个都只有一个文件，只用标准库。Kition Base 的测试会运行全部三个。

## 启动它

```sh
npm install -g @kition/cli          # or install.sh / install.ps1 (cli.md)
kition kit install note table       # the kits your host opens; --all for every kit
kition serve --workspace <folder>
```

既不带 `--kit` 也不带 `--kits-dir` 时，`kition serve` 运行 kit 存储 `~/.kition/kits`（[cli.md](cli.md#the-store)）中已安装的每个 kit 当前使用的版本；它自己不安装任何 kit，所以先安装你的宿主需要的 kit。`--kit <executable>` 指定一个在别处构建的 kit（它的 `kit.json` 是它上方最近的那一个），`--kits-dir <folder>` 指定一个文件夹，其中每个 kit 一个文件夹，各自含有它的 `kit.json`；使用其中任一个时，不使用 kit 存储。

标准输入关闭时，进程先等正在执行的调用结束，再关闭它的各个 kit（它们会保存自己持有的内容），然后结束。它不会等待一个不再读取应答的宿主。

这个程序和 `kition mcp` 都提供 `--sandbox`、`--no-system-fonts`、`--call-timeout-secs`（120）、`--idle-timeout-secs`（600）以及可选的 `--memory-limit-mib`。对同一个文档的调用按先进先出（FIFO）处理；不同文档有各自独立的工作进程。空闲回收会先保存未保存的状态。平台层面的强制执行、恢复以及 MCP 控制方面的缺口，见[进程控制](process-control.md)。

## 与它通信

你写入的每一行是一个 JSON-RPC 2.0 请求；它写出的每一行是一个应答，带有请求的 `id`。应答在请求完成时返回，不一定按顺序：一次只发送一个请求的宿主可以直接读取下一行。

```text
→ {"jsonrpc":"2.0","id":1,"method":"kits.initialize","params":{"client":{"name":"my-app","version":"1.0"}}}
← {"jsonrpc":"2.0","id":1,"result":{"serviceVersion":1,"protocolVersion":1,"workspace":true,"kits":[{"id":"kit.note","name":"Note","extensions":["md","markdown"],"creates":["md"],"installed":true}]}}
→ {"jsonrpc":"2.0","id":2,"method":"documents.open","params":{"path":"Plan.md"}}
← {"jsonrpc":"2.0","id":2,"result":{"kitId":"kit.note","documentId":"82aab04c…:1","path":"Plan.md","format":"markdown","readOnly":false,"dirty":false,"canUndo":false,"canRedo":false,"conflict":false,"details":{…},…}}
→ {"jsonrpc":"2.0","id":3,"method":"command.execute","params":{"kit":"kit.note","documentId":"82aab04c…:1","command":"block.append","params":{"markdown":"- [ ] Ship the plan"},"origin":"system"}}
→ {"jsonrpc":"2.0","id":4,"method":"documents.save","params":{"kit":"kit.note","documentId":"82aab04c…:1"}}
```

各方法、它们的参数和应答都在 [`base/schemas/kits-service.schema.json`](https://github.com/KitionPkg/kition-base/blob/main/schemas/kits-service.schema.json) 中；如果你的语言喜欢类型，可以从它生成类型。

| 方法 | 参数 | 应答 |
| --- | --- | --- |
| `kits.initialize` | `client: { name, version }` | `serviceVersion`（1）、`protocolVersion`（kit 的，1）、`workspace`、`kits` |
| `kits.list` | 无 | `kits`：每个 kit 的 `id`、`name`、`extensions`、`creates`、`installed` |
| `kits.ping` | 无 | `{}` |
| `documents.open` | `path` | 一个文档 |
| `documents.create` | `path`，可选的 `options`（例如 `width`、`height`） | 一个新文档，已保存，因此文件存在；当 `path` 已存在时使用下一个空闲的名字（`Untitled 2.md`），所以要读取应答中的 `path` |
| `documents.get` | `kit`、`documentId` | 该文档 |
| `documents.save` | `kit`、`documentId` | 该文档 |
| `documents.saveAs` | `kit`、`documentId`、`path`，可选的 `format` | 该文档，它现在位于 `path` |
| `documents.reload` | `kit`、`documentId` | 从文件重新读取的文档，未保存的编辑被丢弃 |
| `documents.changedOnDisk` | `path` | `{}`；告诉各 kit 某个文件在它们之外被修改了：干净的文档会被重新读取，有未保存编辑的文档得到 `conflict: true` |
| `documents.close` | `kit`、`documentId`，可选的 `discardChanges` | `{}` |
| `documents.preview` | `kit`、`documentId`，可选的 `maxSize` | `{ mimeType, data }`，一张 base64 PNG |
| `documents.check` | `kit`、`documentId` | `{ diagnostics }`，kit 发现的每一条 |
| `command.list` | `kit`，可选的 `documentId`，可选的 `query` | `{ commands }` |
| `command.execute` | `kit`、`documentId`、`command`、`params`、`origin`（`user`、`agent` 或 `system`），可选的 `originLabel` | `{ changed, result, document }` |
| `model.describe`、`model.batch` | `kit`、`documentId` 以及批处理内容 | 与[对象模型](https://github.com/KitionPkg/kition-base/blob/main/docs/platform/reference/object-model.md)中相同 |
| `tools.list`、`tools.call` | 与 MCP 的 `tools/list` 和 `tools/call` 相同 | 各 kit 的 agent 工具，供宿主自己的 agent 使用 |

`origin` 表示是谁做出的修改：`user` 是用户本人，`agent` 是代表用户行事的 agent（与 kit 的一个单独连接，带有 agent 的限制），`system` 是宿主自己代表用户行事，例如把邮件导入一个表格。`system` 修改不是一个撤销步骤：用户的撤销和 agent 的撤销都不会把它撤回。`originLabel` 在文档的历史中命名宿主的功能（`emailsync`）。无法把某个修改排除在撤销之外的 kit 会以 `command_disabled` 拒绝 `system`。

## 错误

错误有一个 `code` 和一个稳定的 `data.reason`；`data.detail` 是供日志使用的消息。请按 `data.reason` 匹配：[errors.md](errors.md) 说明为什么，以及 kit 的原因在 agent 的调用中叫什么。

| 原因 | 代码 | 含义 |
| --- | --- | --- |
| `file_conflict` | -32015 | 文件在 kit 读取之后被修改了；什么都没有写入，文档的 `conflict` 为 `true`。`documents.reload` 采用文件，`documents.saveAs` 把编辑保存到别处 |
| `file_not_allowed` | -32018 | 路径在工作区之外，或是隐藏的 |
| `invalid_path` | -32602 | 没有 kit 能打开这类文件，或者文件不存在 |
| `unknown_kit` | -32602 | 没有 kit 有这个 id |
| `kit_unavailable` | -32050 | kit 没有安装、无法启动，或已停止；重试会再次启动它 |
| `call_timeout` | -32051 | 一个请求超过了它的期限；工作进程被停止，下次使用时会重新打开已保存的文件 |
| `memory_limit` | -32052 | 常驻监视器因工作进程超出内存上限而停止了它 |
| `document_not_found` | -32010 | 没有这个打开的文档 |
| `command_not_found`、`command_disabled`、`invalid_params` | -32020、-32021、-32022 | 命令未知、当前未启用，或参数有误 |
| `unsupported_format` | -32012 | kit 无法打开、保存或导出这种格式，或者文件已损坏 |
| `password_required` | -32024 | 文件已加密：向用户询问它的密码，并带上 `password` 再次发送 `documents.open` |
| `password_incorrect` | -32025 | 密码打不开该文件 |

## 加密的文件

服务应答 `password_required` 之后，在 `documents.open` 中用 `password` 给出文件的密码：`{ "path": "Plan.docx", "password": "…" }`。请求通过标准输入发送，所以密码不会出现在任何命令行中。服务在运行期间一直把它保存在内存中，以便 kit 的进程重新启动时再次打开该文件，并且不把它写到任何地方；没有任何应答或错误含有它。对于你没有给出密码的加密文件，使用服务环境中的 `KITION_DOCUMENT_PASSWORD`。这时文档的 `encrypted` 为 `true`，任何含有其内容的东西都不会保存在工作区的 `.kition/` 文件夹中：没有版本历史，文件旁边没有批注，也没有 agent 的草稿（[文档数据](document-data.md#opening-a-document)，D21）。

## 自己提供文件的宿主

把文件存放在本地文件夹以外地方（云存储、数据库、页面的存储）的宿主，可以改为直接对每个 kit 使用 Kit Process Protocol，并从它自己的存储提供 `storage.*`：[协议](https://github.com/KitionPkg/kition-base/blob/main/docs/platform/reference/kit-process-protocol.md)、它的 [schema](https://github.com/KitionPkg/kition-base/blob/main/schemas/kit-process-protocol.schema.json) 以及[打开的文档之外的文件](https://github.com/KitionPkg/kition-base/blob/main/docs/platform/sets/files.md)说明了它必须做的一切。已发布的 kit 就是它的测试：SDK 中的 `regressions/issue-2` 用例就是以这种方式驱动一个 kit 的，只用一个 socket 和 JSON。

## 基于 gateway 的桌面应用

`kition serve` 适合自己编辑文件、不显示 kit 编辑器的宿主。一个显示 kit 编辑器并且自己也写入（agent 的工具、它自己的邮件同步或导入）的桌面应用，改用 `kition gateway`：gateway 是持有该工作区各个 kit 的唯一进程，所以在某个文件上打开的编辑器会立即看到对它的每一次写入。一个工作区只用其中一个，绝不同时使用两者。

1. 安装一次 kit：`kition kit install table note --progress json`（每次下载的进度以 JSON 行写到 stderr，供应用显示）。
2. 每个打开的工作区启动一个 gateway，并使用你自己的宿主令牌：

   ```sh
   KITION_GATEWAY_HOST_TOKEN=<32 to 256 random characters> \
     kition gateway --workspace <folder> --stdin-lifetime
   ```

   在 stdout 上读取就绪行，并从它指明的锁文件中读取启动令牌（[cli.md](cli.md#the-gateway)）。gateway 在它的 stdin 关闭时停止、保存并删除它的锁文件，所以它绝不会比应用活得更久。
3. 在应用的 Web 视图中，通过一个同源代理显示编辑器页面（[gateway-page.md](gateway-page.md)），该代理添加 `Kition-Token`，并去掉 `Origin`、`Cookie` 和 `Referer`。
4. 在你自己的一个连接（`Kition-Mcp-Connection`）上，通过 `POST /api/v1/mcp/kits` 写入，使用的工具与 agent 拥有的相同。对于应用自己的写入，把它们标记为应用的：

   ```sh
   curl -s "$URL/api/v1/mcp/kits" -H "Kition-Token: $TOKEN" -H "Kition-Host-Token: $HOST_TOKEN" \
     -H 'Content-Type: application/json' -H 'Kition-Mcp-Connection: myapp-host-0123456789' \
     -H 'Kition-Mcp-Options: {"origin":"system","originLabel":"emailsync"}' \
     -d '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"table_run","arguments":{"path":"contacts.ktable","steps":[{"command":"record.add","params":{"table":"table:1","records":[{"values":{"name":"Ada Lovelace"}}]}}]}}}'
   ```

   这样的一次执行是应用的修改：打开的编辑器显示 "Edited by the app (emailsync)"，它不是用户或 agent 撤销历史中的一步，并且在应用之外对文件做的修改不会使它被拒绝（应答在 `changedOutside` 中说明一次；agent 们仍会各自得到通知，并各自被拒绝一次）。它的步骤按 `table_commands` 列出的写法来写，不论文件是否在编辑器中打开，参数都相同。它不使用草稿，没有 `edit.undo`/`edit.redo` 步骤，也不能用 `table_batch`。没有宿主令牌时，gateway 应答 `403`；agent 的 `kition mcp` 用锁文件的令牌转发，所以永远做不到这一点。

agent 的连接保持默认设置：它的写入是 agent 的，属于 agent 的撤销范围，并且在外部发生修改之后的第一次写入会被拒绝一次（`failed`，错误输出中带有 `changedOutside`），于是 agent 会在按先前读到的 id 编辑之前重新读取。一个以 agent 身份写入、又不想要这种拒绝的宿主连接，在 `Kition-Mcp-Options` 中发送 `{"guard":"off"}`。

`<kit>_inspect` 和 `<kit>_run` 对打开的文件和关闭的文件应答同样的结构，只有文档所在的位置不同：带 `live: true` 时是编辑器应答的，`<kit>_inspect` 对关闭的文件放在顶层的内容（`summary`、`dirty`、`canUndo`、`details`）此时在 `document` 之下（`document.details`）。

`<kit>_create` 会在工作区内创建它的路径中缺少的文件夹（`mail/x.ktable`，而 `mail/` 还不存在）；经由链接指向工作区之外的路径仍会被拒绝。
