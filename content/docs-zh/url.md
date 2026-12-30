<!--
The Chinese (zh-CN) of kition-sdk docs/sdk/url.md.
Translated from English revision sha256 ae25e46856d67b442aaa950708259ef977580bddeb3162caaca89c097abd9738
When the English page changes, translate the change and update this hash (docs/i18n.md, "The docs in Chinese").
The title and the description below are the Chinese of what the site gives this page (tools/sync-sdk-docs.mjs PAGES).
description: 运行 @kition/sdk/embed/server，在你的服务器上为一个用户和一个文件生成一个带签名的 iframe URL，并应答以 HMAC 签名的回调，这些回调在你的存储中读取和保存文件。单用户，免费，不需要密钥。
-->
# 通过链接嵌入：带签名 iframe 中的 kit 编辑器（@kition/sdk/embed/server）

适用于无法在自己的页面中运行 [`@kition/sdk/embed`](embed.md) 的集成方：你的服务器生成一个 URL，你的页面用框架嵌入它，**嵌入服务器**（`@kition/sdk/embed/server`）显示 kit 的编辑器，并通过对你服务器的 HTTP 回调读写文档。单用户。设计：[url-embedding.md](../platform/url-embedding.md)。一个可运行的示例是 `examples/url-embed`（`node examples/url-embed/serve.mjs`）。

```html
<iframe src="https://docs.example.com/v1/open?token=ko1.…" allow="clipboard-read; clipboard-write; fullscreen; microphone"></iframe>
```

## 1. 运行嵌入服务器

```sh
npm i @kition/sdk
```

它需要 Node 20.6 或更高版本，并带有 `@kition/sdk/embed`（编辑器页面的模块）和 `@kition/sdk/sync`。

```ts
import { startEmbedServer } from '@kition/sdk/embed/server'

await startEmbedServer({
  id: 'docs-example',                   // the `aud` your tokens name
  secret: process.env.DOC_SESSION_SECRET, // ≥ 32 characters, signs the page's sessions
  integrators: [{
    iss: 'acme.app',                     // the `iss` your tokens name
    keys: [{ kid: 'acme-1', publicKey: '<base64url Ed25519>', tenant: 'acme', iss: 'acme.app' }],
    callbackUrl: 'https://app.acme.com/kition',
    secret: process.env.ACME_CALLBACK_SECRET, // shared with you; signs every callback
    origins: ['https://app.acme.com'],   // who may frame the editor
  }],
  kits: [{ id: 'kit.note', path: 'note-ui/', extensions: ['.md'] }], // one entry per kit package you serve
  kitsUrl: 'https://kits.example.com/',  // kit packages, on another origin (or kitsDir + kitsPort)
  host: '0.0.0.0',                       // default 127.0.0.1
  port: 8080,
})
```

kit 包就是 `npx -y @kition/cli kit export note --out kition` 写出的文件夹（[cli.md](cli.md#kits-for-a-web-server-of-your-own)）：`note-ui/`，以及在它旁边的 `resources/`，即各 kit 共用的字体，只有当 kit 带有字体时才有。`kitsUrl` 是你托管这个文件夹的地址；`kitsDir` 是这个文件夹本身，由服务器在 `kitsPort` 上提供。

`createEmbedServer(config)` 以 Node `http` 处理函数的形式提供同样的功能，供你自己的服务器使用。编辑器页面的模块是已安装的 `@kition/sdk/embed` 的 `dist`；`embedDir` 可以指定另一个。

或者不写任何自己的代码，从一个保存这些选项的文件运行它（`.json`，或者以这些选项为默认导出的模块，这样密钥可以来自 `process.env`）：

```sh
npx -p @kition/sdk kition-embed-server ./embed-server.config.mjs   # or kition-embed-server, once installed
```

## 2. 生成 iframe URL

在你的服务器上，为一个你已登录的用户和一个他可以打开的文件，用 `@kition/sdk/sync/openToken` 中的 `signOpenToken`（或 Rust crate `kition-open-token`）签发一个打开令牌（`ko1.`，与托管协同编辑的相同，[managed-collab.md](https://github.com/KitionPkg/kition-base/blob/main/docs/platform/managed-collab.md) 第 1 节）：

```ts
const token = await signOpenToken({
  iss: 'acme.app', aud: 'docs-example', tenant: 'acme',
  sub: user.id, name: user.name,
  file: 'res-42',            // your immutable file id
  version: 'v7',             // the version you open
  doc_key: 'res-42.g3',      // the file's generation: change it when the file is replaced
  perms: { edit: true, comment: true, download: true, share: false, export: true },
  watermark: null,           // or { text: 'Ann · Confidential' }
  iat: now, exp: now + 300,  // at most an hour; a few minutes is enough
}, 'acme-1', privateKey)
const src = `https://docs.example.com/v1/open?token=${encodeURIComponent(token)}`
```

在那一刻根据你自己的 ACL 决定 `perms`。令牌只用于打开页面：之后页面在嵌入服务器签发的一个会话（默认 8 小时）上工作，并把令牌从它的地址中去掉。

| `perms` | 编辑器 |
| --- | --- |
| `edit` | 编辑并保存 |
| `comment`（没有 `edit`） | 内容只读，可以批注，保存批注 |
| 都没有 | 只能查看；嵌入服务器拒绝它的写入（`403`） |
| `download`、`export`、`share` | 只有为 true 时才显示"下载"、"导出和打印"、"共享" |
| `watermark` | 绘制在文档上方 |

### 只读查看器

对于只预览文件的用户（OA 或 CRM 记录中的一个附件），签发的令牌中 `perms` 全部为 `false`，只保留他可以带走的那些，并在 URL 后加上 `&toolbar=none`：

```ts
const token = await signOpenToken({ /* as above */ perms: { edit: false, comment: false, download: false, share: false, export: false }, watermark: { text: 'Ann · Confidential' } }, 'acme-1', privateKey)
const src = `https://docs.example.com/v1/open?token=${encodeURIComponent(token)}&toolbar=none`
```

- 编辑器以只查看方式打开，嵌入服务器拒绝该会话的每一次写入（`403`）。
- `toolbar=none` 只显示文档，不显示 kit 的功能区选项卡（`full` 是默认值，会显示它们；其他值应答 `400`）。这是界面的选择，而不是权限，所以它不在签名的令牌中。
- 文件名从 `kits` 中选择 kit；列出的 kit 都打不开的文件应答 `415`，这时把它作为下载链接。
- 要向助手询问文档，需要在你自己的页面中使用查看器（`KitionViewer.mount`，[viewer.md](viewer.md)）：URL 页面没有通往你的 agent 的通道。

## 3. 应答回调

嵌入服务器在你的 `callbackUrl` 之下调用：

| 请求 | 应答 |
| --- | --- |
| `HEAD /files/{file}` | `200`，带 `X-Kition-Version` 和 `X-Kition-Name`（文件名选择 kit）；`404` |
| `GET /files/{file}` | `200`，带字节和 `X-Kition-Version`；`404` |
| `PUT /files/{file}`，带 `If-Match: <version>` | `200 {"version": "<new>"}`；当文件已经有了新版本，或 `X-Kition-Doc-Key` 不是它的代时，`409` 并带 `X-Kition-Version` |
| `GET /files/{file}/data` | `200`，带文档数据的内容、`X-Kition-File-Stamp` 和 `X-Kition-Data-Version`；`404` 没有；`501` 不保存 |
| `PUT /files/{file}/data`，带 `X-Kition-File-Stamp` 和 `If-Match: <data version>`（没有保存时为 `If-None-Match: *`） | `200 {"version": "<new>"}`，整体写入；当数据已经有了新版本（两个人同时在批注）时，`409` 并带 `X-Kition-Data-Version`；`501` 不保存 |

文档数据是文件的 KDM 状态和批注部件，两者一起提交。它的内容依次是：KDM 状态的长度（4 字节，大端序；没有时为 0），KDM 状态（快照的长度，4 字节大端序，快照，blob；对你来说是不透明的），然后是批注部件的 JSON（`kition-comments/1`；没有时为空）。批注部件是公开的：不用编辑器就能读取它，用来做收件箱或搜索。对于无法容纳批注的文件（`.md`），它是这些批注唯一的一份：没有 `/data` 回调，这类批注只在本次会话中存在。`@kition/sdk/embed/server` 中的 `documentDataBody` 和 `splitDocumentData` 用来构建和拆分这段内容。

每个请求都带有 `X-Kition-Timestamp`、`X-Kition-Subject`（令牌的 `sub`）、`X-Kition-Doc-Key`，以及 `X-Kition-Signature: v1=<hex>`，即用你的回调密钥对下面内容计算的 HMAC-SHA256：

```text
METHOD "\n" path-and-query "\n" timestamp "\n" hex(SHA-256(body))
```

在做任何其他事情之前先验证它，并拒绝偏差超过 300 s 的时间戳：

```ts
import { verifyCallback } from '@kition/sdk/embed/server/callbacks'
if (!verifyCallback(secret, { method: req.method, path: req.url, headers: req.headers, body })) return res.writeHead(401).end()
```

版本是你的（每次写入都会变化的不透明字符串）。绝不要在没有对照当前版本检查 `If-Match` 的情况下接受一次写入：正是这一点防止两个打开的标签页，或一个过期的标签页，互相覆盖。

## 4. 监听编辑器

页面向它的父页面发送 `{ kitionDocument: 1, event: 'ready' }` 和 `{ kitionDocument: 1, event: 'saved', version }`。

## 安全说明

- 嵌入服务器不保存任何文档：每次读写都是对你的一次回调。
- 页面的内容安全策略只允许嵌入服务器的脚本、只允许 `kitsUrl` 的框架，并且只允许你的 `origins` 作为嵌入方。
- 显示权限（`download`、`export`、`share`、`watermark`）是编辑器显示的内容；它们不能阻止一个能读取文档的人复制它。
