<!--
The Chinese (zh-CN) of kition-sdk docs/sdk/script.md.
Translated from English revision sha256 2e57f786fa8861b6af9c5e68524bd92a29971b9120551e11d3c98244992e493d
When the English page changes, translate the change and update this hash (docs/i18n.md, "The docs in Chinese").
The title and the description below are the Chinese of what the site gives this page (tools/sync-sdk-docs.mjs PAGES).
description: 用 @kition/sdk/script 把文档作为带类型的对象来读取和编辑：同一个脚本可以在页面中、在 Node 中，或针对 headless kit 运行。
-->
# 用对象模型以脚本操作文档

完整的参考是[对象模型参考](https://github.com/KitionPkg/kition-base/blob/main/docs/platform/reference/object-model.md)。

`@kition/sdk/script` 把文档作为带类型的对象来读取和编辑，每次 `sync()` 把操作合并为一次修改。同一个脚本可以在三个地方运行：

| 在哪里 | 它如何打开文档 |
| --- | --- |
| 带有嵌入式编辑器的页面 | 在 `@kition/sdk/embed` 的编辑器上调用 `editor.document(noteKit)`，传入它的 kit 的类型定义，即 `@kition/sdk/script/kits/note` 的 `noteKit`（使用编辑器自己的引擎和撤销历史） |
| Node，进程内 | `@kition/sdk/script/node` 的 `openKitPackage(folder)`：在 Node 中加载的 kit 的 WebAssembly 引擎 |
| Node，headless 可执行文件 | `openHeadless(binary, file, options)` 通过 [Kits Service](hosts.md) 运行 kit 的原生引擎 |

当[命令行](cli.md#installing-it)在你的 `PATH` 上时，传入 `executable: 'kition'` 来启动 `kition serve`。在 `kition kit install note` 之后，把 `KITION_KIT_NOTE_BINARY` 设为 `kition kit info note` 显示的可执行文件路径。如果你省略 `executable`，这个辅助函数会使用 `KITION_KITS`，或者在你的 `PATH` 上查找 [SDK 捆绑包](distribution.md)中独立的 `kition-kits` 程序。

```ts
import { openHeadless } from '@kition/sdk/script/node'
import '@kition/sdk/script/kits/note'

const file = await openHeadless(process.env.KITION_KIT_NOTE_BINARY!, 'Review.md', { executable: 'kition' })
const note = await file.model()
// ... edit through typed proxies, then:
await file.save()
await file.shutdown()
```

`openKitPackage` 接收一个 kit 的编辑器文件夹，也就是 `kition kit export note --out kition`（[cli.md](cli.md#kits-for-a-web-server-of-your-own)）写出的那种，字体在它旁边：

```ts
import { readFileSync } from 'node:fs'
import { openKitPackage } from '@kition/sdk/script/node'

const notes = await openKitPackage('kition/note-ui') // its fonts: kition/resources/
const review = notes.open('Review.md', readFileSync('Review.md')) // or notes.create('Review.md')
const model = await review.model()
```

它从该文件夹旁边的 `resources/` 读取文档需要的字体（第二个参数 `{ resources }` 可以指定另一个文件夹），否则从 Kition 主目录（`~/.kition`，或 `KITION_HOME`）的 `resources/` 读取：`kition kit install note` 把该 kit 要安装的字体放在那里，`kition resources fetch note` 为已安装的 kit 取得它的全部字体。它不下载任何东西：如果一个文件或命令的文本必须用某个字体来测量，而这两处都没有该字体，就会被拒绝，错误中给出该字体和取得它的命令。npm 包 `@kition/note` 不含这些文件；它的引擎本身只有一开始自带的少数几个字体。

每个已发布 kit 的类型定义：`@kition/sdk/script/kits/<kit>`（从每个 kit 的 schema 生成）。

在 kit 的 schema 声明了工具 id 的地方，对象按 kit 自己的工具对它们的命名方式命名（[对象模型](https://github.com/KitionPkg/kition-base/blob/main/docs/platform/sets/object-model.md)）：代理的 `id`、引用字段的值以及 batch 的 `refs` 读作 `item:10`，而不是 KDM 对象 id，所以脚本、agent 的 inspect 和 kit 的诊断共用一个 id 空间。其他对象保留它们的 KDM 对象 id。示例：[examples/sdk-scripts](../../examples/sdk-scripts)。

Kition kit 平台：[对象模型](https://github.com/KitionPkg/kition-base/blob/main/docs/platform/sets/object-model.md)；[Kit Data Model](https://github.com/KitionPkg/kition-base/blob/main/docs/platform/sets/model.md) 中的交换和事务（origin、撤销）。
