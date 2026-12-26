<!--
The Chinese (zh-CN) of content/pages/dev/sdk-quick-start.md (the docs' Quick start page, written for the site).
Translated from English revision sha256 68f895b5842f6520187b1d2783e7bd4020f3786f4e1844c8279a316555e5d035
When the English page changes, translate the change and update this hash (docs/i18n.md, "The docs in Chinese").
The title and the description below are the Chinese of what the site gives this page (tools/sync-sdk-docs.mjs PAGES).
description: 安装 @kition/sdk，把 kit 包（静态文件：编辑器及其 WebAssembly 引擎）放到你自己的 CDN 上，把编辑器挂载到一个元素上，并通过你自己的存储保存：四步得到一个可用的文档编辑器。
-->
# 快速开始：在你的页面中放一个真正的编辑器

四步就能在你的页面中放一个真正的编辑器：安装软件包，把 kit 包放到你的 CDN 上，把编辑器挂载到一个元素上，并通过你自己的存储保存。每个 kit 都这样工作，16 个 kit 全部已发布；下面以 Note 为例（换成其他 kit 时只需改 kit 和文件）。它免费，不需要密钥。

## 1. 安装

```sh
npm i @kition/sdk
```

`@kition/sdk` 是 Kition SDK 的 TypeScript 库，合在一个包里，每个库是一个子路径；编辑器用的是 `@kition/sdk/embed`。它没有依赖，一次单用户挂载大约运行其中的 110 KB（[distribution](/docs/distribution)）。

## 2. 在你的 CDN 上托管 kit 包

编辑器就是一组静态文件：它的页面、WebAssembly 引擎和它用到的字体。把它们托管在你的 CDN、对象存储或任何静态托管服务上。有人打开文件时，浏览器从这个地址下载编辑器、`.wasm` 和文档需要的字体：Note 第一次大约下载 6 MB，之后从缓存读取。这个过程不涉及任何 Kition 服务器，Kition 也不为你的产品托管 kit 包。

一条命令从 npm 取得 Note（[@kition/note](https://www.npmjs.com/package/@kition/note) 和它的字体所在的包），并写出两个文件夹：`note-ui/` 是编辑器，`resources/` 是字体，由你托管的所有 kit 共用。

```sh
# 1. Write the Note editor and the fonts it uses into a new folder, kition/.
npx -y @kition/cli kit export note --out kition

# 2. Upload note-ui/ and resources/ from kition/ side by side to your CDN.
#    For example, https://cdn.example.com/kition/note-ui/ should serve the editor's index.html.

# 3. Check the engine on your host. For the example above its URL would be
#    https://cdn.example.com/kition/note-ui/engine/kition_note_kit_bg.wasm
printf 'Enter the URL of your hosted note-ui/ folder: '
IFS= read -r kit_url
curl -fsSI "${kit_url%/}/engine/kition_note_kit_bg.wasm" | grep -i '^content-type:'
# content-type: application/wasm
```

使用一个不同于你页面的源：编辑器运行在该源的一个沙箱框架中，所以它无法访问你页面的 cookie、存储或会话。在该源上：

- 以 `application/wasm` 提供 `.wasm`；
- 发送一个内容安全策略，其 `frame-ancestors` 指明你的页面，并且不要发送 `X-Frame-Options: DENY` 或 `SAMEORIGIN`；
- CORS：框架本身不需要；如果你的页面要审阅 agent 的草稿，就允许它读取 `model/schema.json`；
- 把 `assets/` 和 `resources/` 下带哈希的文件缓存一年（`immutable`），其余文件缓存较短时间，这样新版本才能到达用户。

完整清单以及确切的策略，见[嵌入参考](https://github.com/KitionAI/kition-sdk/blob/main/docs/platform/reference/embed.md#3-hosting-kit-packages)（"Hosting kit packages"）；[Embed](/embed#host-the-kit) 有同样的步骤。

## 3. 挂载

把示例中的 `kit.url` 换成你上传的 `note-ui/` 文件夹的 URL；编辑器会到它旁边的 `resources/` 里找字体。

```ts
import { KitionEmbed } from '@kition/sdk/embed'

const editor = await KitionEmbed.mount(element, {
  kit: {
    id: 'kit.note',
    // static files on your CDN: the editor and its WebAssembly engine
    url: 'https://cdn.example.com/kition/note-ui/',
  },
  file: { id: 'plan-2026', name: 'Plan.md' },
  storage,             // your StorageProvider: read, stamp, write (versioned), create, documentData
  identity,            // your IdentityProvider: user, users, permissions
})
await editor.ready()
```

编辑器在一个来自你 CDN 源的框架中以沙箱方式运行。`identity` 说明这个用户是谁，以及他能对该文件做什么：`edit`、`comment` 或 `view`。

## 4. 保存到你的存储

编辑器只通过你的 `StorageProvider` 读写。一次写入带着它读取时的版本；用 `EmbedConflictError` 拒绝过期的版本，这样在别处做的编辑永远不会被覆盖：

```ts
import { EmbedConflictError } from '@kition/sdk/embed'

const storage = {
  read: async (fileId) => {
    const file = files.get(fileId)
    return { bytes: file.bytes.slice(), version: `v${file.version}` }
  },
  stamp: async (fileId) => (files.has(fileId) ? `v${files.get(fileId).version}` : null),
  write: async (fileId, bytes, { expectedVersion }) => {
    const file = files.get(fileId)
    const current = `v${file.version}`
    if (expectedVersion !== null && expectedVersion !== current) throw new EmbedConflictError(fileId, current)
    files.set(fileId, { ...file, bytes: bytes.slice(), version: file.version + 1 })
    return { version: `v${file.version + 1}` }
  },
  create: async (name, bytes) => { /* an export or a copy: keep it, answer { fileId, name, version } */ },
}
```

在你自己的按钮上保存，并跟踪文档的状态：

```ts
saveButton.onclick = () => editor.save()
editor.on('changed', () => showUnsaved())
editor.on('saved', () => hideUnsaved())
editor.on('error', (error) => report(error))
```

`.md` 文件里没有存放批注的地方。要保留大家在 Note 里写的批注，请加上 `storage.documentData`；不加的话，批注只保留到编辑器关闭。代码见[批注](/docs/comments#l0-embed-the-editor)。`.docx`、`.xlsx`、`.pptx` 和 `.pdf` 文件的批注保存在文件里。

## 接下来

- [Embed](/docs/embed)：检查、在页面中审阅 agent 的草稿、你的 agent 在打开的编辑器中工作。
- [批注](/docs/comments)：告诉编辑器有哪些人，让他们互相提及，并收到每一条新批注。
- [文档数据](/docs/document-data)：在文件旁边保存什么，以及为什么。
- [Kition Viewer](/viewer)：以只读方式打开附件，没有工具栏，按文件名选择 kit。
- [Script](/docs/script)：用 `@kition/sdk/script` 从代码编辑打开的文档。
- [协同编辑](/docs/collab)：SDK 的编辑器是单用户的；协同编辑是 Kition One 的一部分。
- [URL 嵌入](/docs/url)：你的页面中不需要模块，由 `@kition/sdk/embed/server` 提供一个带签名的 iframe URL。
- 先在 [playground](/playground) 里试用这些编辑器。
