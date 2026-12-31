<!--
The Chinese (zh-CN) of kition-sdk docs/sdk/errors.md.
Translated from English revision sha256 71bfb20f941e1291b0c173103e695f51e461b35ae88f2074a774929d7574cee1
When the English page changes, translate the change and update this hash (docs/i18n.md, "The docs in Chinese").
description: Kition SDK 的每个错误码，以及接下来该做什么：agent 调用的十九个错误码、kition serve 的原因、嵌入式编辑器抛出的错误码、由你的服务返回的错误码，以及为什么 16 个 kit 共用一张表。
-->
# 错误：每个 kit 共用一张错误码表

这一页列出 Kition SDK 的错误码，并说明遇到每个该做什么。16 个 kit 没有为失败的调用另设自己的错误码：电子表格、演示文稿和视频项目失败时用的是同样的词，所以能处理一个 kit 的代码就能处理所有 kit。这里也给出其他接入方式的错误码（`kition serve`、嵌入式编辑器、由你实现的服务），以及错误为什么这样设计。

## 规则

1. **按那个词匹配，不要按 message 匹配。** 在 agent 的工具调用中，这个词是 `error.code`；在 JSON-RPC 协议中是 `data.reason`。message 是写给读它的模型或人看的，任何一次发布都可能改写它。同一个 JSON-RPC 数字在另一个协议里可能是别的意思（[见下文](#why-the-word-and-not-the-number)）；只有当错误没有词时才用数字。
2. **错误码说明是哪一类失败，message 说得更多。** 参数写错时，message 通常会指出是哪个成员，以及这条命令接受什么形式。
3. **`retryable: true` 表示这个调用以后可能成功。** 它不表示什么都没有发生。读取可以再试一次；重复写入之前，先查看文档。没有这个标记时，不要再发同样的调用：改了再发，或者停下来。
4. **错误只说已知的事。** 一次运行在后面某一步失败时，应答说明哪些步骤被撤回，或者哪些保留了下来。两者都不知道时，它会这样说，由你去查看文档。
5. **不认识的错误码就当作普通的失败。** 以后的版本可能增加错误码。遇到不认识的，按 `failed` 处理。

## 错误的样子

agent 的调用失败时带有 `isError: true`，错误在 `structuredContent.error` 中：

| 成员 | 类型 | 含义 |
| --- | --- | --- |
| `code` | string | [十九个错误码](#the-codes-of-an-agents-call)之一 |
| `message` | string | 哪里错了；如果有办法可想，该怎么做 |
| `index` | integer，可选 | 失败的步骤（`<prefix>_run`）或操作（`<prefix>_batch`），从 0 开始数 |
| `retryable` | `true`，可选 | 这个调用以后可能成功 |

下面是 agent 给 Note kit 的 `task.set` 传了它没有的参数时，`kition mcp` 的应答（有省略）：

```json
{
  "isError": true,
  "structuredContent": {
    "error": {
      "code": "invalid-params",
      "index": 0,
      "message": "step 0 (`task.set`) has invalid parameters: `task.set` has no parameter `done` (it takes `checked`, `id`); write it as task.set {checked, id}."
    },
    "rolledBack": []
  }
}
```

agent 不必再去查这条命令：message 里就有它接受的参数。

应答里除了 `error` 还可以有别的成员。对于在后面某一步失败的运行，在知道的情况下，`rolledBack` 列出被撤回的步骤，`completed` 列出保留下来的步骤（[agent.md](agent.md#the-server)，“一次运行失败时”）。

## agent 调用的错误码

每个 kit 工具都返回下列错误码之一，通过 `kition mcp`、`kition gateway` 和 Kition Desktop 都一样。编辑器的 `editor.agentPort()` 返回同样的词，但不带 `retryable`，也没有与 kit 的进程或加密文件有关的那五个（`timeout`、`memory-limit`、`cancelled`、`password-required`、`password-incorrect`）。

一般来说，`unavailable`、`timeout` 和 `conflict` 是带 `retryable` 的错误码。以应答为准，不以这张表为准：如果重复一次写入可能会写两遍，可能就不带这个标记；而别的错误码也可能带上它。即使带有这个标记，重复写入之前也要先查看文档。

### 调用写错了：改正它

| 错误码 | 什么时候 | 该做什么 |
| --- | --- | --- |
| `invalid-params` | 参数、步骤或命令的参数缺失、不认识或值不对；没有 kit 能打开这个文件，或者要打开的文档不存在 | 按 message 说的重写调用 |
| `unknown-command` | 没有这个 id 的命令，或者 kit 把它留给人使用 | 用 message 指出的命令，或者用 `<prefix>_commands` 搜索 |
| `invalid-op` | 批量中的某个操作格式不对 | 改正它。如果是某一个操作的问题，`index` 指出是哪一个 |
| `invalid-value` | 文档的 schema 不接受这个值、字段或位置 | 按 schema 的形式写这个值；带 `describe` 的 `<prefix>_query` 列出各种类型 |
| `not-found` | 调用指明的东西不在那里：文档中的一个对象或一种类型；按文件自己的格式导出时，则是文件本身 | 重新读取文档，取得它现在的 id |
| `not-allowed` | 路径在工作区之外或是隐藏的，这个参数不接受这种文件，或者 agent 不可以做这件事 | 指明工作区内的文件，或者把 message 所要的权限告诉这个人。对于不允许的路径，不论那里有没有文件，应答都相同 |
| `unsupported` | 这个 kit、这种格式或这种工作方式没有调用所要的东西，例如在没有草稿功能的 kit 中要草稿 | 如果 message 指出了办法，就用那个办法；不要再发同样的调用 |

### 文档还没有准备好

| 错误码 | 什么时候 | 该做什么 |
| --- | --- | --- |
| `read-only` | 文档是以只读方式打开的，或者批量操作要写一个它不能写的对象或字段 | 如果是文档，告诉这个人。如果是字段，就把它去掉，找一条能改变它的命令 |
| `not-open` | 这个调用只对在编辑器中打开的文件有效，或者它指明的文件不是这个编辑器打开的那个 | 请这个人打开它，或者照 message 说的做 |
| `draft-required` | 调用需要 agent 的草稿而现在没有，或者这个页面只接受以草稿形式提交的编辑 | 照 message 说的做：先建一个草稿（带 `draft: true` 编辑），或者不写 `draft` |
| `command-failed` | 命令存在，但被拒绝或失败了：它的对象不在了、被锁定了或者是另一种对象，或者它不接受给它的内容 | 读完整的 message，里面有命令自己的原因。先查看，再重新选择 |
| `password-required`、`password-incorrect` | 文件是加密的，而程序没有得到它的密码，或者得到的密码打不开它 | 请这个人照 message 说的做。永远不要索要密码本身：没有哪个调用接受密码 |

### 冲突和进程的失败

| 错误码 | 什么时候 | 该做什么 |
| --- | --- | --- |
| `conflict` | 别人改了带 `basis` 的写入或草稿所要改的东西，或者一次撤销会撤回另一个 agent 的步骤 | 如果要改的东西变了，就重新查看，重新决定，然后以那次查看得到的 `revision` 作为 `basis` 写入。如果是草稿、撤销或其他情况，照 message 说的做 |
| `unavailable` | kit 没有安装、无法启动、停止了，或者没有应答 | 读取可以再试一次。重复写入之前先查看：它可能已经运行过了。如果又失败，把 message 说的告诉这个人 |
| `timeout` | 调用运行的时间超过了允许的 | 重复写入之前先查看：文件可能在那之前刚刚保存过，或者写入仍在打开的编辑器中运行 |
| `memory-limit` | kit 的进程超过了给它的内存 | 不要自行重复。处理小一些的部分，或者请这个人提高上限 |
| `cancelled` | 调用被取消了 | 什么都不用做。及时取消的 MCP 请求返回的是 JSON-RPC 错误 `-32800`；取消来得太晚时，结果照常返回 |
| `failed` | 其他任何情况，包括 kit 内部的故障。旁边带有 `changedOutside` 时：文件在外面被改过，写入被拒绝一次，让 agent 再看一遍 | 读 message。带有 `changedOutside` 时，先查看、重新决定，再写入 |

一次冲突：agent 根据一个已经不是当前的状态去勾选任务时，`kition mcp` 的应答：

```json
{
  "error": {
    "code": "conflict",
    "message": "What this write acts on changed after your `basis`, by an earlier call on this same connection: ... Nothing was run. Read it again with note_inspect ...",
    "retryable": true
  },
  "conflicts": [{ "id": "note", "reason": "changed", "place": { "id": "task:1", "under": ["note"] } }],
  "revision": "cke1"
}
```

这次冲突是在任何东西运行之前发现的，message 也这样说。`basis`、`others` 和 `conflicts` 怎样工作，见 [agent.md](agent.md#what-others-changed)。

请求本身有问题、而不是 kit 的调用有问题时，是 MCP 的普通 JSON-RPC 错误，例如工具不存在是 `-32602`，方法不存在是 `-32601`。读不了的资源返回 `-32002`，上面的某个词在 `data.error.code` 中。

### 在代码中处理

写入失败时，先看哪些已经运行了。如果有步骤保留了下来（`completed`），或者不知道有没有，就先查看文档，再改正调用，而且只发送还缺的部分：把整个运行再发一遍，会把前面的编辑做两次。

然后，在 agent 的循环里，五种回答就覆盖了十九个错误码：

```ts
type KitError = { code: string; message: string; index?: number; retryable?: boolean }

/** What to do next; `read`: the call changes nothing (an inspection, a query, a check). */
function next(error: KitError, read: boolean): 'fix-call' | 'look-again' | 'try-again' | 'ask-person' | 'stop' {
  switch (error.code) {
    case 'invalid-params':
    case 'invalid-op':
    case 'invalid-value':
    case 'unknown-command':
    case 'unsupported':
    case 'draft-required':
      return 'fix-call'
    case 'not-found':
    case 'command-failed':
    case 'conflict':
      return 'look-again' // inspect, decide, then write
    case 'unavailable':
    case 'timeout':
      return read && error.retryable ? 'try-again' : 'look-again' // once; a write may have run
    case 'read-only': // a single field: another command may change it
    case 'not-open':
    case 'not-allowed':
    case 'password-required':
    case 'password-incorrect':
      return 'ask-person'
    case 'memory-limit':
    case 'cancelled':
      return 'stop'
    default: // `failed`, and a code of a later version
      return error.retryable ? 'look-again' : 'stop'
  }
}
```

把完整的 `message` 交给模型，不要截短：对这次失败能做什么，就写在那里。

## 检查发现的问题不是错误

`<prefix>_check` 返回诊断，`{ code, severity, target, message, fix? }`。调用本身成功了；诊断说的是文档：一个出错的公式，一段溢出文本框的文字。它们的代码确实属于各个 kit，因为工作簿里会出的问题和影片里会出的问题不一样：

- 所有 kit 的形式相同：`<kit>.<name>`，例如 `sheet.formula-error`、`slide.text-overflow` 或 `note.broken-link`。一个代码在 kit 的各个版本间保持同样的意思。
- 有一个代码在每个 kit 中都一样：`<kit>.invalid-value`，即 kit 的 schema 不允许的一个存储值。SDK 自己就能发现它。
- kit 的代码列表是 `agent/checks.json`；kit 带有它时，`kition mcp` 把它作为资源提供（[agent.md](agent.md#instructions-and-kit-resources)）。

## `kition serve` 的错误码

`kition serve` 返回 JSON-RPC 错误。kit 或文档的失败，词在 `data.reason` 中（这里用下划线书写），`data.detail` 中可能有供日志使用的消息；协议本身的错误，例如不存在的方法，可能只有数字。[hosts.md](hosts.md#errors) 列出宿主程序会遇到的原因。

agent 的调用背后是同一种 kit 进程。一般来说，kit 的原因在 agent 的调用中会变成这些：

| kit 的 `data.reason` | agent 调用的错误码 |
| --- | --- |
| `command_not_found` | `unknown-command` |
| `command_disabled` | `command-failed` |
| `invalid_params` | `invalid-params`；如果是没有指出哪个参数错了的步骤，则为 `command-failed` |
| `document_not_found` | `not-open` |
| `file_not_allowed`、`file_not_granted`、`role_forbidden` | `not-allowed` |
| `unsupported_format`、`template_unsupported` | `unsupported` |
| `template_invalid` | `invalid-params` |
| `password_required`、`password_incorrect` | `password-required`、`password-incorrect` |
| `request_cancelled` | `unavailable` |
| 其他任何原因 | `failed` |

有两件事先于这张表。文档的对象模型作出的拒绝有自己的错误码（`data.model.code`），会原样传出去。而一次运行中的步骤，只要原因不是关于它的 id、它的参数、权限或 kit 不在，就都返回 `command-failed`。

### 为什么看词，不看数字

JSON-RPC 要求每个错误有一个数字，而每个协议都给自己的错误编号。`-32050` 由 kit 返回时是 `template_unsupported`，由 `kition serve` 返回时是 `kit_unavailable`；`-32051` 在一边是 `template_invalid`，在另一边是 `call_timeout`（`kition serve` 用 `-32053` 和 `-32054` 返回那两个模板原因）。词在两边的意思是一样的。

## 你的页面中的错误码

`KitionEmbed.mount`、`KitionViewer.mount` 和编辑器的方法可能以 `EmbedError` 拒绝。它的 `code` 是下列之一：

| 错误码 | 什么时候 |
| --- | --- |
| `conflict` | 文件或它的文档数据在编辑器读取之后被改过，写入被拒绝了。这是 `EmbedConflictError`，带有 `fileId` 和 `currentVersion`（不知道时为 `null`）：由你的存储抛出，你的页面以事件 `conflict` 收到它 |
| `read-only` | 这个人不能做这件事，或者编辑器是一个查看器 |
| `no-draft` | 没有可以合并或丢弃的草稿 |
| `unsupported` | kit 不提供它，例如草稿 |
| `unsupported-file` | 你给出的 kit 列表中没有能打开这个文件的 |
| `not-found`、`template-unsupported`、`template-invalid` | 带 `template` 的 `mount`：你的模板中没有它、kit 不能用这种格式新建文档，或者模板读不了 |

其他任何失败是别的 `Error`：选项写错时是 `TypeError`，或者是编辑器自己的应答。

```ts
import { EmbedError } from '@kition/sdk/embed'

editor.on('conflict', (error) => offerReload(error.currentVersion))

async function mergeDraft() {
  try {
    await editor.draft.merge()
  } catch (error) {
    if (!(error instanceof EmbedError) || error.code !== 'no-draft') throw error
    hideReview()
  }
}
```

用 `conflict` 事件来得知你的存储拒绝了写入：这个人自己点的“保存”不是你的代码调用的，也会在那里收到。`editor.save()` 被拒绝时也要处理，因为编辑器可能在询问你的存储之前就拒绝保存（[嵌入参考](../platform/reference/embed.md)）。

## 由你的服务返回的错误码

编辑器向你的页面请求的事（`people.mention`、`people.notify`……），你抛出一个带 `reason` 的错误来拒绝。一共有五个：

| `reason` | 什么时候用 |
| --- | --- |
| `not-allowed` | 这个人不能做这件事，或者做得太频繁 |
| `no-gesture` | 请求不是由这个人的操作引起的 |
| `cancelled` | 这个人在你自己的对话框中取消了 |
| `not-found` | 问到的东西不存在 |
| `failed` | 其他任何情况，以及任何不带上述原因的错误 |

例子见 [comments.md](comments.md#errors)。通过签名链接嵌入的服务器改用 HTTP 状态码应答：要打开或读取的文件不存在时是 `404`，写入有冲突时是 `409`，知道当前版本时会带上它（[url.md](url.md)）。

## 为什么这样设计

### 一张表，而不是每个 kit 一张

**为什么。** 否则，在一个任务里处理一个工作簿、一份演示文稿和一篇笔记的 agent，就要学三张失败表，而宿主要把错误处理写 16 遍。kit 之间不同的是调用哪里错了，而那在 message 里。

### 错误码少，每个对应接下来要做的一件事

**为什么。** 只有当调用者会因此做不同的事时，一个错误码才值得有。“工作表不存在”和“形状不存在”带来的下一步相同，所以是同一个错误码 `not-found`。“别人改了工作表”带来的是另一步，所以 `conflict` 是单独的错误码。

### message 教会正确的写法

**为什么。** 模型根据它收到的文字改正自己。只说“参数无效”，它就得重新去搜索这条命令，或者靠猜。指出写错的成员并列出命令接受什么的 message，给了它下一次调用所需要的东西。

### 要么事先拒绝，要么事后撤回

**为什么。** 只有清楚错误留下了什么状态，才能放心地根据它行动。所以，能检查的都在第一步运行之前检查；某一步失败时，服务器把前面的步骤撤回。撤回也可能失败。这时应答会说明哪些步骤保留了下来，或者说不知道，从不猜测。一次保存不确定有没有写进文件时也一样（`saved: null`）。

### 不透露文件是否存在

**为什么。** 工作区不允许的路径，不论那里有没有文件，都用同样的话拒绝。否则，agent，或者一个对 agent 下指示的文档，就能通过读错误来查出磁盘上有什么。

## 目前的偏离

- 工具的词用连字符（`invalid-params`），进程协议的词用下划线（`invalid_params`）。`kition` 两种都读；同时使用两种接入方式的程序，两种都要匹配。
- 命令以自己的原因拒绝时（`not-found: the note has no task:3 now`），返回的错误码是 `command-failed`，那个原因在 message 里。
- 打开不存在的文档是 `invalid-params`，message 是 `` `Missing.md` does not exist ``；按它自己的格式导出不存在的文档则是 `not-found`。
