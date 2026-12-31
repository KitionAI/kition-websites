<!--
The Chinese (zh-CN) of kition-sdk docs/sdk/comments.md.
Translated from English revision sha256 45ca29d5873ad0cdba633ca4ba3c62a8c87055365180c7007fd72ed8acf682a7
When the English page changes, translate the change and update this hash (docs/i18n.md, "The docs in Chinese").
The title and the description below are the Chinese of what the site gives this page (tools/sync-sdk-docs.mjs PAGES).
description: 每个 kit 中的批注线程，分三个层次接到你产品中的人，并说明权限、锚点、存储的数据、命令和错误，附参考。
-->
# 批注：批注线程在文档里，人来自你的产品

人们在批注线程里讨论文档：一个线程位于文档中的某个位置（一段文字、一个单元格、一个形状、页面上的一个点），按顺序容纳批注，并且可以被解决。16 个 kit 每一个都有批注面板，它的线程属于文档：它们随文档一起保存，并跟着所在的文字移动。编辑器和它的面板读取它们，你的页面收到它们，agent 在 kit 的目录向它提供批注命令的地方读取它们，headless 的 `kition` 从文件和已保存的批注部件中读取它们。人由你的产品提供：谁在写，其他人是谁，一个人可以提及谁，以及被提及的人怎样得知。

这一页先分三个层次说明其中多少由你来接，然后讲关于人、权限、锚点和存储数据的规则，命令，错误，以及所涉及的每个成员的参考。[架构](architecture.md)介绍了这一页所依据的各个部分；[嵌入](embed.md)介绍嵌入本身。在文档中，线程和批注是每个 kit 共有的两种类型的对象，`CommentThread` 和 `Comment`（[KDM](kdm.md#one-table-of-objects)）；批注命令在每个 kit 中都是同一个 id、同一组参数和同一种应答（[命令](#commands)；还没有做到的 kit 在那里指明）。

**版本。** 示例需要 SDK 0.2.9 或更高版本：`storage.documentData`、批注部件，以及事件中的 `thread:…` 和 `comment:…` id，都是 0.2.9 加入的。0.2.0 到 0.2.8 的存储是 `storage.replica`，事件给出的是不带前缀的对象 id。参考中为每个成员给出拥有它的第一个 SDK 版本。按引用文字指定的锚点（[锚点](#anchors)）是实验性的：它的名字和规则可能改变，且不保留别名。

## 三个层次

| 层次 | 你做什么 | 你得到什么 |
| --- | --- | --- |
| **L0，嵌入编辑器** | 用你的 `storage` 挂载编辑器。为格式本身没有批注的文件，以及只能批注的人，保存文档的数据（`storage.documentData`） | kit 的批注面板。线程随文档一起保存 |
| **L1，你的人和你的通知** | 另外指明这个人和其他人（`identity`），说明每个人能做什么（`identity.permissions`），查找可提及的人（`people.mention`），投递通知（`people.notify`），并监听 `comments` 和 `commentChanged` | `@` 推荐你的用户；被提及的人由你的产品通知；你的收件箱、未读数和搜索与线程保持一致 |
| **L2，你自己的批注界面** | 自己保存线程：由 kit 为它们定位锚点（`comments` 选项、`comment.create`、`editor.comments.show` 和 `locate`） | 你的侧边栏和你的存储；kit 在每个线程的位置画一个标记。目前只有 Note 这样做（见 [L2](#l2-threads-your-page-keeps)） |

![一条提及了某人的批注：kit 向你的页面询问可提及的人，把线程写进文档，请你的页面通知被提及的人，你的页面以 comments 和 commentChanged 事件收到这次变化](images/comment-mention-notify.svg)

## L0：嵌入编辑器

只有存储的编辑器也有批注：人打开批注面板，选中某处，写一条批注，回复，解决，再重新打开。对于本身能容纳批注的格式（`.docx`、`.xlsx`、`.pptx`、`.pdf`、`.psd` 和 Kition 自己的格式），不需要别的：kit 在保存时把线程写进文件（[数据存放在哪里](#where-the-data-lives)）。

```ts
import { EmbedConflictError, KitionEmbed, type StorageProvider, type StoredKdmState } from '@kition/sdk/embed'

// The KDM state is two byte buffers and a stamp, opaque to you; this keeps it as JSON.
type KdmStateJson = { snapshot: string; blobs: string; fileStamp: string }
const base64 = (buffer: ArrayBuffer) => {
  let text = ''
  for (const byte of new Uint8Array(buffer)) text += String.fromCharCode(byte)
  return btoa(text)
}
const bytesOf = (text: string) => Uint8Array.from(atob(text), (c) => c.charCodeAt(0)).buffer as ArrayBuffer
const toJson = (k: StoredKdmState): KdmStateJson => ({ snapshot: base64(k.snapshot), blobs: base64(k.blobs), fileStamp: k.fileStamp })
const fromJson = (j: KdmStateJson): StoredKdmState => ({ snapshot: bytesOf(j.snapshot), blobs: bytesOf(j.blobs), fileStamp: j.fileStamp })

// Your API: files by id, each with a version that changes on every write.
// A version your server must answer; a response without one is a failure, never a saved file.
const versionOf = (response: Response, what: string) => {
  const version = response.headers.get('ETag')
  if (!version) throw new Error(`${what}: the server answered no version`)
  return version
}

const storage: StorageProvider = {
  read: async (fileId) => {
    const response = await fetch(`/api/files/${fileId}`)
    if (!response.ok) throw new Error(`file ${fileId}: ${response.status}`)
    return { bytes: new Uint8Array(await response.arrayBuffer()), version: versionOf(response, fileId) }
  },
  stamp: async (fileId) => {
    const response = await fetch(`/api/files/${fileId}`, { method: 'HEAD' })
    if (response.status === 404) return null // the file is gone
    if (!response.ok) throw new Error(`file ${fileId}: ${response.status}`)
    return versionOf(response, fileId)
  },
  write: async (fileId, bytes, { expectedVersion }) => {
    const response = await fetch(`/api/files/${fileId}`, {
      method: 'PUT',
      headers: expectedVersion ? { 'If-Match': expectedVersion } : {},
      body: bytes.slice(), // a copy whose buffer is an ArrayBuffer, as fetch takes it
    })
    if (response.status === 412) throw new EmbedConflictError(fileId, response.headers.get('ETag'))
    // Any other failure must throw: a write that resolves is a saved file (the `saved` event).
    if (!response.ok) throw new Error(`file ${fileId}: ${response.status}`)
    return { version: versionOf(response, fileId) }
  },
  // The document's data: its KDM state and its comments part, kept together with a version of
  // their own. The comments part is where the threads of a .md, .html or .dxf file live, and a
  // commenter's threads.
  documentData: {
    read: async (fileId, parts) => {
      const response = await fetch(`/api/files/${fileId}/data`)
      if (response.status === 404) return { version: null } // nothing kept yet
      // Kept but not readable: throw, so the kit does not write over it.
      if (!response.ok) throw new Error(`document data of ${fileId}: ${response.status}`)
      const { kdmState, comments } = await response.json()
      return {
        version: versionOf(response, fileId),
        ...(parts.includes('kdmState') ? { kdmState: kdmState ? fromJson(kdmState) : null } : {}),
        ...(parts.includes('comments') ? { comments } : {}),
      }
    },
    // Every part given, in one write on your server, or none: null deletes a part, one left out stays.
    commit: async (fileId, parts, { fileVersion, expected }) => {
      const body: Record<string, unknown> = { fileVersion }
      if (parts.kdmState !== undefined) body.kdmState = parts.kdmState ? toJson(parts.kdmState) : null
      if (parts.comments !== undefined) body.comments = parts.comments
      const response = await fetch(`/api/files/${fileId}/data`, {
        method: 'PATCH',
        headers: expected ? { 'If-Match': expected } : { 'If-None-Match': '*' },
        body: JSON.stringify(body),
      })
      // Someone else's comments were committed since: write nothing, say so.
      if (response.status === 412) throw new EmbedConflictError(fileId, response.headers.get('ETag'))
      if (!response.ok) throw new Error(`document data of ${fileId}: ${response.status}`)
      return { version: versionOf(response, fileId) }
    },
  },
}

const editor = await KitionEmbed.mount(document.querySelector('#editor')!, {
  kit: { id: 'kit.note', url: 'https://kits.example.com/note-ui/' },
  file: { id: 'plan-2026', name: 'Plan.md' },
  storage,
})
await editor.ready()
```

**文档的数据**是 kit 按你的 `file.id` 保存在文件旁边的东西，分两个一起提交的部件：

- **KDM 状态**（`StoredKdmState`，`{ snapshot, blobs, fileStamp }`），kit 对文档的工作模型，带着文档中各个对象的 id（[它是什么](architecture.md#the-file-is-the-document)）。它对你不透明：整块保存。它不是缓存：只从文件打开时，格式不容纳对象 id 的文档会得到新的 id。
- **批注部件**（`KitionComments`，`kition-comments/1`）：`{ format, role, file: { sha256 }, threads }`，即 `comment.list` 读到的那些线程，连同其中的提及。它是普通的 JSON，你的服务器不用启动 kit 就可以读取它，用来做收件箱、未读数或搜索。对于格式没有位置容纳批注的文件（`role: 'home'`：`.md`、`.html`、`.dxf`、`.svg`，[完整列表](#where-the-data-lives)），它是这些线程的记录：编辑器打开时，部件中的线程替换文档中的线程。KDM 状态里也有同样的线程；kit 打开一份带线程、却没有部件的 KDM 状态时，会在下一次提交时写出部件；两者都要保存。对于有批注的格式（`role: 'mirror'`），以文件中的批注为准，部件只为文件里仍然存在的批注补回文件无法容纳的作者和被提及者的用户 id。

`commit` 带有 `expected`，即编辑器上次读到或提交的数据版本（`null`：之前什么都没保存）。在任何读取之前（新文件的第一次保存），编辑器会先读取你的数据，只有当你什么都没保存时才提交；读取失败之后，它什么都不提交。你保存的版本已经前移时（两个人同时在一个文件上批注），抛出 `EmbedConflictError`，什么都不写：你的页面会收到 `conflict`。这时 `comment` 模式的人会像遇到文件在别处被修改那样被问到：保留自己的批注（编辑器重新读取数据，再写一次），还是重新加载。被拒绝的提交如果是随 `edit` 模式的一次保存来的，文件已经保存，你的页面已经收到 `saved`，编辑器关于冲突的提示在保存之后仍然保留。选择保留修改会重新读取数据并在它之上提交；选择重新加载会读取当前的数据，于是下一次保存就会提交。无论哪种，下一次提交都会成功。

L0 没有的：

- **没有 `storage.documentData` 时，格式没有位置容纳批注的文件（`.md`、`.html`、`.dxf`、`.svg`）的批注线程会在编辑器关闭时丢失**：Kition 不会往这类文件里写任何格式没有定义的东西。`comment` 模式的人不保存文件，所以无论什么格式，他们的线程都只存在于文档的数据中；没有它时，面板会在他们发第一条批注时告诉他们一次：他们的批注只在文档打开期间存在。在这类格式的文件上处于 `edit` 模式的人也会在发第一条批注时收到同样的提示，只有一次。这类格式的新建、未保存文档打开时关闭批注，你的页面会收到一个说明原因的 `notify`。（之前的存储 `storage.replica` 会被拒绝：`mount` 抛出 `TypeError`。）
- **你保存的数据读不出来时**（`read` 抛出异常），文档从它的文件打开，不带那些线程和它的历史；在这次会话余下的时间里，kit 不会用任何数据覆盖你保存的内容（文件仍然照常保存），这样之后再打开时还能读取它。kit 会告诉这个人，文档的批注和历史没有显示，也不会被覆盖。保存的快照在 kit 里打不开，或者保存的批注部件无法带进文档时（kit 的引擎无法协调部件，或者协调失败），也是一样。
- **`read` 应答了 kit 无法使用的东西时**，按 `read` 抛出异常处理。kit 能使用的只有：什么都没保存；单独一个通过 `kition-comments/1` 检查的批注部件；或者一份完整的 `kdmState`（`snapshot` 和 `blobs` 都是 `ArrayBuffer`，`fileStamp` 是字符串），不带部件或者带一个通过检查的部件。其他一切都是读不出来的数据：通不过检查的部件、不完整的 `kdmState`，以及用了 `storage.blob` 时无法解码的 blob 段，或者你的 blob 存储里缺少、答回别的字节或给不出的 blob。文件照常打开，这次会话中不会覆盖你保存的任何内容，并会告诉这个人；只有 KDM 状态读不出来时，通过检查的批注部件仍然会被带进文档。对于它没有读取并接收的部件，编辑器从不提交 `comments: null`。凡是你无法按提交时的原样交回的东西，仍然要从 `read` 抛出异常：错报"什么都没保存"，会让下一次保存替换掉这些线程。
- **提交失败时**（`commit` 抛出异常），文件的保存仍然有效，你的页面也已经收到了 `saved`。kit 会警告这个人，文档的数据没能保存下来，所以文件无法容纳的批注可能会丢失。
- **没有 `identity` 时**，kit 不知道这个人是谁：它写的批注不带你的用户 id，面板也分不清哪些批注是这个人自己的。至少要给出 `identity.user`（[L1](#l1-your-people-and-your-notices)）。
- **没有 `people.mention` 时**，输入 `@` 不会推荐你的任何用户。

## L1：你的人和你的通知

指明这个人和与他一起工作的人，并提供两项与人相关的服务。之后编辑器会以你的用户身份写下每条批注，在 `@` 之后推荐你的用户，并请你通知一条已发布的批注所提及的人。监听两个事件，保存你自己的一份线程。

```ts
import { KitionEmbed, type EmbedCommentChange, type EmbedCommentThread, type EmbedServices, type IdentityProvider } from '@kition/sdk/embed'

const file = { id: 'contract-17', name: 'Contract.docx' }
const me = await (await fetch('/api/me')).json() // { id: 'u_42', name: 'Ada Park', avatar?: 'https://…' }
const post = (path: string, body: unknown) =>
  fetch(path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).then((r) => r.json())

const identity: IdentityProvider = {
  // The person: their id becomes the author of what they write, their name the name shown with it.
  user: () => me,
  // Other people, by the ids comments carry: answer each with the id it was asked for.
  users: (ids) => post('/api/users/lookup', { ids }), // [{ id, name, avatar? }]
  // What this person may do with this file: 'edit', 'comment' or 'view'.
  permissions: (fileId) => post('/api/files/mode', { fileId }), // { mode }
}

const services: EmbedServices = {
  // While the person types after @: people they may see, best matches first.
  'people.mention': ({ query, limit }) => post('/api/people/search', { fileId: file.id, query, limit: limit ?? 20 }), // { people: [{ id, name, avatar? }] }
  // Once, after the person posts a comment that mentions people.
  'people.notify': ({ people, message, anchor }) => post('/api/notices', { fileId: file.id, people, message, anchor }), // { notified: [id] }
}

const editor = await KitionEmbed.mount(document.querySelector('#editor')!, {
  kit: { id: 'kit.doc', url: 'https://kits.example.com/doc-ui/' },
  file,
  storage, // as in L0, with storage.documentData: the events below need it
  identity,
  services,
})

// Every thread, whenever one changes: your sidebar, your unread counts.
editor.on('comments', (threads: EmbedCommentThread[]) => {
  renderSidebar(
    threads.map((thread) => ({
      id: thread.id,
      resolved: thread.resolved,
      place: thread.anchor?.label ?? thread.anchor?.quote ?? '',
      comments: thread.comments.map((c) => ({ who: c.user?.name ?? c.name ?? c.author, text: c.body, at: c.created })),
    })),
  )
})

// One change at a time: your activity feed and your inbox.
editor.on('commentChanged', (change: EmbedCommentChange) => {
  void post('/api/comments/activity', { fileId: file.id, ...change }) // { kind, threadId, commentId?, by?, mentions? }
})
await editor.ready()
```

每一项做什么，以及没有它会怎样：

| 你给出 | 编辑器用它来 | 没有它 |
| --- | --- | --- |
| `identity.user` | 以你的用户 id 作为 `author`、以他的名字作为 `name` 写下这个人的批注；分辨哪些批注是他的 | 批注不带你的任何 id，也没有一条批注算作这个人自己的 |
| `identity.users` | 在 `comments` 事件的每条批注上加上 `user`（你那边当前的名字和头像） | 事件中的批注没有 `user`：显示 `name`（写批注时的名字）或 `author` |
| `identity.permissions` | 以 `edit`、`comment` 或 `view` 打开编辑器（[权限](#permissions)） | 只由 `permissions` 选项决定（默认为 `edit`） |
| `people.mention` | 在 `@` 之后推荐人 | `@` 不推荐你的任何用户 |
| `people.notify` | 把一条已发布批注所提及的人交给你 | 不通知任何人；提及留在文字里 |
| `comments` 或 `commentChanged` 监听器 | 从 kit 的 KDM 状态中读取线程，只在有人监听时读取 | 你的页面收不到任何关于线程的消息 |

在你的服务器上，对每条通知和每次搜索都要再检查一次：浏览器不是你执行权限的地方。只把通知发给作者能联系到的人，只针对他们可以批注的文件，并限制一个人搜索和通知的频率。把 `message`、名字和引用文字都当作纯文本，绝不当作标记。

### 事件

- `comments` 给出文档的每个线程，最早的在前；每次线程变化时发出一次，添加监听器时也发出一次。只有内容变化时不会发出它。
- `commentChanged` 为自上一次列表以来的每一处变化给出一条：`created`（新线程，带它的第一条批注）、`replied`、`edited`（批注的文字或它的提及）、`deleted`（一条批注，或者不带 `commentId` 时整个线程）、`resolved`、`reopened`。条目按线程的顺序给出，整个线程的删除排在最后。开始监听时线程本来的样子不算变化，没人监听时做的修改也不会报告，所以开始时要从 `comments` 加载完整的列表。
- 对于 `created`、`replied` 和 `edited`，`by` 是批注的 `author`；批注没有作者时省略。谁解决、重新打开或删除了线程不会被记录，所以这些条目没有 `by`。
- `mentions` 是批注的提及，`[{ person, name, start, length }]`：`people.mention` 给出的这个人的 id，显示的名字，以及 `@Name` 在 `body` 中的位置（以 UTF-16 码元计）。`Comment` 类型声明了字段 `mentions` 的 kit 会保留提及（KitCommon CM-C13）；没有声明它的 kit 会拒绝带提及的批注并说明原因，它的事件也没有 `mentions`。
- 只有带 `storage.documentData` 的编辑器才会发出这些事件：嵌入层从 kit 的 KDM 状态中读取线程。每个 kit 都保存一份 KDM 状态。
- id 是 `thread:<id>` 和 `comment:<id>`，由 KDM 状态中对象的 id 构成。使用共享批注命令的 kit（Board、CAD、HTML、Note、Scene、Table）原样接受这些字符串，并在 `comment.list` 和批注部件中给出同样的字符串，所以你用收到的 id 回复即可。其他 kit 在它们的命令和批注部件中用自己的方式指称线程和批注（Sheet 按线程所在的单元格，`Sheet1!B4`；PDF 按注释的名字）：它们的命令所用的 id 要从它们的 `comment.list` 中取（[命令](#commands)）。
- 事件和 `people.notify` 相互独立。不要等其中一个来处理另一个。通过 `editor.commands.run` 或由 agent 写下的批注，一进入文档就会发出事件（agent 的草稿：在这个人合并它时），但不发送通知：只有批注面板会请求 `people.notify`。

## L2：由你的页面保存的线程

你的页面可以把线程保存在自己的存储里，并在自己的界面中显示，由 kit 标出每个线程的位置。给出 `comments` 选项（这个人点击了一个标记），提供 `comment.create`（这个人在他的选区上开始了一个线程）；用 `editor.comments.show` 把你的线程告诉 kit，每次都给出完整的列表。

```ts
import { KitionEmbed, type EmbedCommentAnchor, type EmbedShownThread } from '@kition/sdk/embed'

type MyThread = { id: string; anchor: EmbedCommentAnchor; resolved: boolean; comments: Array<{ who: string; text: string }> }
const threads = new Map<string, MyThread>()
const shown = (): EmbedShownThread[] => [...threads.values()].map((t) => ({ id: t.id, anchor: t.anchor, resolved: t.resolved, count: t.comments.length }))

const editor = await KitionEmbed.mount(document.querySelector('#editor')!, {
  kit: { id: 'kit.note', url: 'https://kits.example.com/note-ui/' },
  file: { id: 'plan-2026', name: 'Plan.md' },
  storage, // as in L0
  identity, // and post, as in L1
  services: {
    // The person started a thread at their selection: keep it, anchor as given.
    'comment.create': async ({ anchor, text }) => {
      const thread: MyThread = await post('/api/threads', { fileId: 'plan-2026', anchor, text })
      threads.set(thread.id, thread)
      editor.comments.show(shown())
      return { thread: thread.id }
    },
  },
  // The person clicked a thread's marker in the document.
  comments: { activated: (threadId) => openInSidebar(threadId) },
})

for (const thread of await (await fetch('/api/threads?fileId=plan-2026')).json()) threads.set(thread.id, thread)
editor.comments.show(shown())
await editor.ready()

// Which of your anchors the kit still finds in the document now.
const found = await editor.comments.locate([...threads.values()].map((t) => t.anchor))
```

- kit 必须能为页面保存的线程定位锚点（它列出能力 `comment-anchors`）。16 个 kit 中，Note 能做到。换成其他任何 kit，`show` 不会改变任何东西，`locate` 对每个锚点都应答 `false`，kit 会像在 L0 和 L1 中那样把线程保存在它的文档里。
- `comment.create` 只提供给有批注权限的人，`text` 是这个人随之写下的批注（最多 2,000 个 UTF-16 码元）。你没有建立线程时，应答 `{ thread: null }`。没有 `comment.create` 时，Note 会改为把新线程写进它的文档。
- `show` 标出未解决的线程；每次变化之后都要发送完整的列表。kit 重新打开时，会再次把它发给 kit。

## 人和身份

Kition 没有账号，也不保存用户表。批注中的人就是你的用户，用你的 id 指称。

- **id 进去和出来都不变。** `identity.user()` 给出的 id 就是这个人所写内容的 `author`，`people.mention` 给出的 id 就是每个提及的 `person`。同样的字符串会在 `comment.list`、事件和批注部件中原样回来，所以你可以在自己的用户表里查到它们。agent 和它所代表的人是两个作者：`editor.commands.run` 以这个人的 agent 的身份执行，它写下的批注带有这个人的名字，而 `author` 对于 `u_42` 这个人是 `agent:u_42`（`person:<p>` 形式的 id 则为 `agent:<p>`）。所以两者都不能修改对方批注的文字，只能批注的人也不能删除自己的 agent 写下的批注。headless 工作的 agent 也以 agent 的身份写入（`kition mcp` 所服务的人对应 `agent:local`）。
- **名字是一份快照。** 每条批注保留 `name`，即这个人写它时的名字。kit 的面板显示这个名字（没有时显示 `author` id）。`comments` 事件加上 `user`，即来自 `identity.users` 的、你那边当前的名字和头像；优先使用它，这样改了名的人在你的界面上显示新名字。一条批注是谁的，按 id 判断。只有作者是名字而没有 id 的批注（从保存名字的文件中读到的，见下文）才按名字判断：当这个名字就是某人 `identity.user()` 的名字时，它就是这个人自己的，所以两个同名的人都拥有它。agent 不会因为名字而拥有任何批注。
- **Office 文件保存名字，不保存 id。** `.docx`、`.xlsx` 或 `.pptx` 按格式的方式、以名字保存每条批注的作者：你的用户 id 不会写进文件。kit 把 id 保存在文档的数据中（它的 KDM 状态，以及批注部件，文件再次被读取时由批注部件把 id 补回来）。从在 Kition 之外被修改过的文件、或者别人发来的文件中读到的线程，以文件中的作者名字作为 `author`，所以 `author` 可能是一个名字，而不是你的某个 id，`identity.users` 也会被问到它。你知道的就应答，其余的省略。
- **提及把你的 id 保存在文档的数据中。** `comment.add`、`comment.reply` 和 `comment.edit` 接受批注的 `mentions`（编辑会替换它们）。文件格式只得到名字（`@Name`，或格式自己不带 id 的提及标记）；批注部件为每个提及保存 `person`，即 `people.mention` 给出的 id，并在带批注的文件再次打开、而批注的文字仍然相同时，把它补回来。

### `identity.users` 必须按被问到的 id 应答

嵌入层会为它在这个编辑器中还没见过的每个作者 id 调用一次 `identity.users(ids)`，并按 `id` 把你的应答与批注对应起来。应答每个人时，要用的正是被问到的那个 id：

| 你应答什么 | 结果 |
| --- | --- |
| 对 `['u_42']` 应答 `[{ id: 'u_42', name: 'Ada Park' }]` | `u_42` 写的批注得到 `user: { id: 'u_42', name: 'Ada Park' }` |
| 同一个人的另一个键（电子邮件、作为数字的数字 id、一份固定的列表） | 没有一条批注得到 `user`；你的界面显示快照 `name` 或裸 id，改了名的人保留旧名字 |
| 对你不认识的 id（从文件中读到的名字、agent）什么都不应答 | 那个作者没有 `user`，这是对的 |
| 一个错误 | 嵌入层为那次请求记录 `identity.users failed`，在这个编辑器中不会再问那些 id |

每个 id 在每个编辑器中只问一次：编辑器打开期间改了名的人，要到下次打开文档时才显示新名字。

## 权限

一个人的模式取 `permissions` 选项和 `identity.permissions(fileId)` 中更严格的那个，在编辑器打开时决定：

| 模式 | 文档 | 批注 |
| --- | --- | --- |
| `edit` | 可编辑，可保存 | 可写、可回复、可解决；提供与人相关的服务 |
| `comment` | 只读；不向文件保存任何东西 | 可写、可回复、可解决；保存在文档的数据中（`storage.documentData`）；提供与人相关的服务 |
| `view` | 只读 | 只能读；不提供 `people.mention`、`people.notify` 和 `comment.create` |

谁可以修改哪条批注，按这个人的模式遵循同一条规则，由 KitCommon CM-C12 为每个 kit 规定（见 [kit 标准](https://github.com/KitionPkg/kition-base/blob/main/docs/platform/sets/common.md)）。共享的批注命令和编辑器的批注面板应用这条规则；有自己批注命令的 kit 在这些命令中应用它。嵌入层没有任何选项能改变它；要更严格，就给这个人一个更窄的模式。

| 操作 | `edit` | `comment` | `view` |
| --- | --- | --- | --- |
| 写批注、回复 | 可以 | 可以 | 不可以 |
| 修改批注的文字（`comment.edit`） | 自己的 | 自己的 | 不可以 |
| 删除批注 | 任何 | 自己的 | 不可以 |
| 删除线程 | 任何 | 只有其中每条批注都是自己的时 | 不可以 |
| 移动线程（`comment.move`） | 任何 | 只有其中每条批注都是自己的时 | 不可以 |
| 解决、重新打开 | 可以 | 可以 | 不可以 |

- 批注命令对每个调用者都应用这条规则：面板、你的页面的 `editor.commands.run`，以及 headless 的 `kition`（它的会话是 `edit` 角色）。别人的批注会以 `invalid-params`（`… only its author …`）被拒绝，`view` 模式下的每次写入以 `read-only` 被拒绝。
- 你在打开的编辑器中的 agent（`editor.agentPort()`）更严格：在 `comment` 和 `view` 模式下它只能读，它尝试的每次写入都以 `read-only` 被拒绝，批注也包括在内。
- 面板只显示规则允许的操作：在这个人自己的批注上显示"编辑"；在 `edit` 模式下在任何批注上显示"删除"，在 `comment` 模式下只在自己的批注上显示。
- 没有 `identity.user` 时，没有一条批注是这个人自己的，所以只剩下模式对任何批注都允许的操作（在 `edit` 模式下是删除和移动）。

这些都运行在这个人的浏览器里。对你收到的每次写入和每条通知，都要在你的服务器上再次检查权限。

## 锚点

锚点是线程所在的位置：在每个 kit 中都是同一个结构，`{ ids?, field?, range?, point?, area?, page?, quote?, label?, time?, node? }`。它指明 `ids`（文档中的对象）、一个 `page`，或者两者都有。

- **把它当作令牌。** 保存你得到的锚点，原样传回。它的 id 和范围指向 kit 自己的模型：一个范围计算的是一个你的页面永远看不到的字段中的字符，而且当周围的文字变化时，kit 会移动锚点。不要自己构造锚点，也不要修改它的成员。
- **把 `label` 和 `quote` 展示给人看。** `label` 指明位置（"B4"、"Slide 3"）；`quote` 是线程所在的文字，线程所在的文字更长时是它的开头。它们是纯文本，各自最多 500 个 UTF-16 码元。
- `area`、`time` 和 `node` 是 `since 0.2.6`：分别是以 `point` 的单位表示的一个矩形（图像中的一个选区）、合成或序列上的一个时间，以及 kit 自己的树中按编号指定的一个节点（设计中的一个图层）。kit 使用它的文档所具有的成员。时间以 tick 存储（每秒 254,016,000,000 个），你的页面在 `comment.list`、事件和批注部件中读到的也是 tick。agent 的工具以秒读写它（`1.5`），由这些工具换算。
- 锚点所在的位置可能消失（它所在的文字被删除了）。线程会保留；有些 kit 的 `comment.list` 把它标记为 `orphaned: true`，`comment.goto` 会拒绝它（`not-found`）。在事件中，什么都没指到的锚点是 `null`。
- 给为 `null` 的成员（`"range": null`）就是没有给出的成员：编辑器和工作区存储都把它读作不存在。
- 实验性，从 0.2.5 起：在有文字的 kit 中，`comment.add` 和 `comment.move` 还接受按它所引用的文字指定的锚点（`quote` 加上 `prefix`、`suffix` 或 `occurrence`，不带 `range`）。kit 把它解析为一个选区所形成的锚点。在哪里都找不到的引用文字会被拒绝；在几处都找到的引用文字也会被拒绝，除非 `prefix`、`suffix` 或 `occurrence`（从 1 开始计数）选定了其中一处。

## 数据存放在哪里

线程是文档的一部分，而不是你的页面的一部分。它存放在哪里取决于文件：

| 文件 | 线程在哪里 | 你保存什么 |
| --- | --- | --- |
| 有批注的格式：`.docx`、`.xlsx`、`.pptx`、`.pdf`、`.psd` | 在文件里，作为格式自己的批注（PSD 的注释）；文档保存时写入 | 文件，以及 `storage.documentData`：批注部件是这些线程的镜像（`role: 'mirror'`），带有你的用户 id 和格式没有位置容纳的内容（PSD 的注释只在一个点上保存一段文字：线程的图层、已解决状态和分开的回复都在部件里） |
| Kition 自己的格式（`.kboard`、`.ktable`……） | 在文件里 | 文件 |
| 没有批注的格式，由 kit 的清单指明（`collaboration.comments.home`）：Note 的 `.md` 和 `.markdown`，HTML 的 `.html` 和 `.htm`，以及 CAD 的 `.dxf` | 只在文档的数据中：批注部件是它们的归属（`role: 'home'`），KDM 状态里也有它们。Kition 不往这些文件里写任何批注、id 或隐藏块 | 文件和 `storage.documentData`；没有后者，线程只在编辑器打开期间存在 |

- 编辑器打开时，kit 读取文件和保存的 KDM 状态，以文件为准：如果文件在编辑器之外被修改过，文档就以文件为准，包括它的批注。
- `since 0.2.6`，批注是例外：当文件的格式没有位置容纳批注，或者文件自保存 KDM 状态以来没有变过时，保存的 KDM 状态中的线程会保留（所以评论者的线程在重新打开后仍然存在）。
- 然后，不管 KDM 状态有没有打开，kit 都会把保存的批注部件导入文档一次：`home` 部件的线程为准（文档里缺少的线程按原来的 id 重建，部件里没有的线程被删除）；对于 `mirror`，文件中的线程保留，部件只为文件里已有的批注补回作者和被提及者的用户 id。`mirror` 部件不会产生线程：评论者在有批注的文件上写的线程存在于 KDM 状态中（部件里有一份拷贝）。当这份 KDM 状态没有保存，或者文件在编辑器之外被修改过时，这些线程就不在文档中，下一次提交写出的批注部件里也不会有它们。
- 按文件 id 保存文档的数据；文件改名或移动时，让数据跟着文件；文件的副本不带数据重新开始。KDM 状态是不透明的字节：不要从里面读线程。批注部件可以由你来读；要修改线程，就运行批注命令。

## 命令

每个 kit 都通过 id 相同的命名命令处理批注，供批注面板、你的页面、agent 和 headless 的 `kition` 使用。你的页面和 agent 以同一种形式执行它们，在每个 kit 中都一样（[KitCommon，CM-C2a](https://github.com/KitionPkg/kition-base/blob/main/docs/platform/sets/common.md#11-one-form-of-the-comment-commands-cm-c2a)）：

| 命令 | 做什么 | 参数 | 应答 |
| --- | --- | --- | --- |
| `comment.list` | 列出线程 | `resolved`、`author`（其中有这个主体所写批注的线程），以及 kit 自己的一个按位置的筛选 | `{ threads: [{ id, anchor, resolved, orphaned?, comments: [{ id, author, name?, body, created?, mentions? }] }] }` |
| `comment.add` | 在 `anchor` 处开始一个线程 | `anchor`、`body`、`mentions?` | `{ id }`，新线程的 id |
| `comment.reply` | 在线程 `id` 中加一条批注 | `id`、`body`、`mentions?` | `{ id }`，新批注的 id |
| `comment.edit` | 替换批注 `id` 的文字和提及（只限它的作者） | `id`、`body`、`mentions?` | `{}` |
| `comment.resolve` | 解决线程 `id`；`resolved: false` 重新打开它 | `id`、`resolved?` | `{}` |
| `comment.move` | 把线程 `id` 移到 `anchor` | `id`、`anchor` | `{}` |
| `comment.delete` | 删除批注 `id`，或删除线程 `id` 及其批注 | `id` | `{}` |
| `comment.goto`、`comment.next`、`comment.previous` | 在编辑器中显示一个线程（Table 以外的所有 kit） | `id`（`comment.goto`） | `{ id, anchor }`；"下一个"或"上一个"找不到未解决的线程时为 `{}` |

- id 也是令牌：完全按照 kit 的 `comment.list` 给出的样子使用。它们是 `thread:…` 和 `comment:…`，与 `comments` 和 `commentChanged` 事件以及批注部件中的字符串相同。
- `comment.add` 总是要带 `anchor`：不带它的调用会被拒绝，绝不会用这个人当前的选区来代替。
- 给 `comment.delete` 一条批注的 id，它删除那条批注，保留其余的，删除线程的第一条批注时也是如此；最后一条批注删除后，线程也随之删除。给它一个线程的 id，它删除这个线程和其中的每条批注。
- `comment.edit`、`comment.move` 和 `comment.delete` 遵循[权限规则](#permissions)。
- 批注以它的调用者的身份写下，带有调用者自己的名字，并以写下的时间为日期。写入中的 `author`、`name` 和 `created` 供编辑器自己的那个人使用；agent 不能给出它们。
- 各个 kit 的包正在改为这种形式。在一个 kit 的包改好之前，它接受什么、应答什么，见这个 kit 自己的页面；[差异列表](https://github.com/KitionPkg/kition-base/blob/main/docs/platform/sets/common.md#111-departures-today)说明每个 kit 有什么不同：Doc、Sheet 和 Slide 的 `comment.list` 应答裸的线程列表，有些 kit 在线程的 `id` 之外以 `comment` 指称批注，有些 kit 对写入应答它所涉及的 id，Table 不向 agent 提供任何批注命令。Design 和 Music 还没有批注。编辑或删除之前，要查看 kit 的目录（`editor.commands.list`）。
- `comment.goto`、`comment.next` 和 `comment.previous` 会移动这个人的视图，每个 kit 都把它们留给人使用：agent 的工具不提供它们。
- 有些 kit 加上了自己的命令：Doc 的 `comment.accept` 和 `comment.reject`（修订建议），Sheet 的备注（`comment.addNote`、`comment.showNote`、`comment.convertNotes`），PDF 的标记种类和审阅状态。每个 kit 的页面列出它的命令及其参数：[Note](https://developer.kition.ai/docs/kits/note)、[Doc](https://developer.kition.ai/docs/kits/doc)、[Sheet](https://developer.kition.ai/docs/kits/sheet)、[Slide](https://developer.kition.ai/docs/kits/slide)、[PDF](https://developer.kition.ai/docs/kits/pdf)，以及[其他 kit](https://developer.kition.ai/docs/kits)；例如 [Note 的 `comment.list`](https://developer.kition.ai/docs/kits/note/commands/comment.list) 和 [`comment.add`](https://developer.kition.ai/docs/kits/note/commands/comment.add)。

在打开的编辑器中用 `editor.commands.run` 执行它们，作为这个人的 agent 的一个步骤：它是 agent 的一个撤销步骤，这个人的"撤销"不会把它撤回（[KDM](kdm.md#undo-per-author)）。带 `origin: 'system'` 时，它根本不是撤销步骤。

```ts
const { result } = await editor.commands.run('comment.list', { resolved: false })
// The one form is { threads }; the packages of Doc, Sheet and Slide still answer the bare list.
const threads = (Array.isArray(result) ? result : (result as { threads?: unknown } | null)?.threads) as Array<{ id: string }> | undefined
if (!Array.isArray(threads)) throw new Error(`comment.list answered no threads: ${JSON.stringify(result)}`)
if (threads.length) await editor.commands.run('comment.reply', { id: threads[0].id, body: 'Approved by legal.' })
```

在 headless 下，同样的命令用 `kition serve` 在文件上执行（`command.execute`，[hosts.md](hosts.md)），面向 agent 则用 `kition mcp`（`<prefix>_run`，[agent.md](agent.md)）。

## 错误

六个 kit 运行 Kition Base 的共享批注命令：Board、CAD、HTML、Note、Scene 和 Table。共享的命令拒绝时会说明原因：它的消息以一个代码开头（`invalid-params: …`）。通过 `editor.commands.run` 时，消息先指明步骤（``step 0 (`comment.edit`) failed: invalid-params: …``）；agent 工具以 `code` 给出代码。下表是共享命令的：有自己批注命令的 kit 用它们自己的方式表述拒绝。

| 代码 | 什么时候 |
| --- | --- |
| `invalid-params` | 缺少 `id`，或者在需要线程 id（`thread:…`）或批注 id（`comment:…`）的地方给的不是；缺少 `anchor`；命令不接受的参数（消息会指明它接受哪些）；`body` 为空或超过 10,000 个字符；`name` 超过 200 个字符；agent、宿主的步骤或 `editor.commands.run` 给出了 `author`、`name` 或 `created`，不论它的值是什么，调用者自己的名字也包括在内（只有编辑器自己的那个人可以给出），或者 `created` 不是 ISO 8601 UTC；锚点不符合 kit 的形式（消息会给出该形式）；修改别人的批注而[权限规则](#permissions)不允许（`… only its author …`）；`mentions` 超出正文、落在一个字符内部、相互重叠、没有覆盖 `@` 和名字，或者给了一个 `Comment` 没有声明它的 kit |
| `not-found` | 没有这个 id 的线程或批注（"`comment.list` gives the ids"）；锚点指向文档中没有的对象或页面；`comment.goto` 的线程所在的位置已经不在；（实验性）文档中没有的引用文字，有附近的文档文字时会一并给出 |
| `invalid-value` | （实验性）在几处都找到、又没有区分开的引用文字，最多给出其中十处；`occurrence` 超过了最后一处 |
| `read-only` | `comment` 模式的人执行了一个改动不止批注的命令；`view` 模式的人改动了任何东西；你在打开的编辑器中的 agent 在 `comment` 或 `view` 模式下写入了任何东西 |
| `conflict` | （agent 工具，带 `basis`）自 agent 读取以来，另一个写入者修改了命令所依赖的东西（线程的解决状态或锚点、批注的文字；删除整个线程时，是其中的每条批注），例如回复一个别人已经解决了的线程，或者删除一个别人回复过的线程；什么都没有执行 |

你的服务在你的 `services` 中以抛出一个带 `reason` 的错误来拒绝：

```ts
'people.notify': async ({ people, message, anchor }) => {
  const answer = await fetch('/api/notices', { method: 'POST', body: JSON.stringify({ people, message, anchor }) })
  if (answer.status === 429) throw Object.assign(new Error('too many notices'), { reason: 'not-allowed' })
  return answer.json()
},
```

| `reason` | 什么时候用 |
| --- | --- |
| `not-allowed` | 这个人不能做这件事（你的权限检查、你的频率限制） |
| `no-gesture` | 请求不是来自这个人的操作 |
| `cancelled` | 这个人在你自己的对话框中取消了 |
| `not-found` | 问到的人或线程不存在 |
| `failed` | 其他任何情况；不带上述原因之一的错误都按 `failed` 发送 |

参数格式不对的请求永远不会到达你的服务：嵌入层会先拒绝它。被拒绝的 `people.mention` 不显示任何推荐；被拒绝的 `people.notify` 不影响批注的发布，也不告诉这个人任何事，所以如果这很重要，就在你自己的界面中报告它；被拒绝的 `comment.create` 会报告给这个人，除非它的原因是 `cancelled`。嵌入层无法为事件读取线程时，会记录一次 `could not read the comment
threads`，并且不发出任何事件。

## 参考

### 事件（`editor.on`）

`Since` 是拥有该成员的第一个 SDK 版本。0.2.0 之前的版本与 0.2 不兼容。

| 名称 | 类型 | 说明 | Since | 示例 |
| --- | --- | --- | --- | --- |
| `comments` | `EmbedCommentThread[]` | 每个线程，最早的在前：`{ id, anchor, resolved, comments }`，每条批注为 `{ id, author, name?, body, created?, mentions?, user? }`。id 是 `thread:<id>` 和 `comment:<id>`（从 0.2.9 起；之前是不带前缀的对象 id）。在线程变化时和添加监听器时发出。需要 `storage.documentData`（从 0.2.9 起；之前是 `storage.replica`） | 0.2.0 | `editor.on('comments', (threads) => render(threads))` |
| `commentChanged` | `EmbedCommentChange` | `{ kind, threadId, commentId?, by?, mentions? }`，自上一次列表以来每处变化一条；`kind` 是 `created`、`replied`、`edited`、`deleted`、`resolved` 或 `reopened`。id 同 `comments`。需要 `storage.documentData` | 0.2.4 | `{ kind: 'replied', threadId: 'thread:02yS…', commentId: 'comment:02yT…', by: 'u_42' }` |

`EmbedCommentThread` 及其各部分：

| 成员 | 类型 | 说明 | Since |
| --- | --- | --- | --- |
| `id` | `string` | 线程的 id，`thread:<id>`，共享批注命令按这个形式接受它（其他 kit：见[命令](#commands)） | 0.2.0 |
| `anchor` | `CommentAnchor \| null` | 它在哪里；保存的锚点什么位置都没指到时为 `null` | 0.2.0 |
| `resolved` | `boolean` | 已解决或未解决 | 0.2.0 |
| `comments[].id` | `string` | 批注的 id，`comment:<id>`，共享批注命令按这个形式接受它 | 0.2.0 |
| `comments[].author` | `string` | `identity.user` 给出的你的用户 id；agent 为 `agent:<id>`；从文件中读到的批注为一个名字 | 0.2.0 |
| `comments[].name` | `string`，可选 | 作者写批注时的名字 | 0.2.0 |
| `comments[].body` | `string` | 批注的文字，纯文本 | 0.2.0 |
| `comments[].created` | `string`，可选 | ISO 8601 UTC；不知道时省略（文件给出的不带日期的批注） | 0.2.0 |
| `comments[].mentions` | `CommentMention[]`，可选 | `{ person, name, start, length }`，`start` 和 `length` 以 `body` 的 UTF-16 码元计；来自 `Comment` 声明了 `mentions` 的 kit | 0.2.4 |
| `comments[].user` | `EmbedUser`，可选 | `identity.users` 为 `author` 应答的 `{ id, name, avatar? }` | 0.2.0 |

`CommentAnchor`（原样传回）：

| 成员 | 类型 | 说明 | Since |
| --- | --- | --- | --- |
| `ids` | `string[]` | 线程所在的 1 到 256 个对象 | 0.2.0 |
| `field` | `string` | 它所在的对象字段 | 0.2.0 |
| `range` | `{ start, end }` | `field` 中的一段文字或一组单元格 | 0.2.0 |
| `point` | `{ x, y }` | 对象或页面上的一个点，以文档单位表示 | 0.2.0 |
| `page` | `string` | 页面、幻灯片、工作表或画板，按 id | 0.2.0 |
| `quote` | `string` | 它所在的文字，或这段文字的开头：最多 500 个 UTF-16 码元 | 0.2.0 |
| `label` | `string` | 位置的简短名字，最多 500 个 UTF-16 码元 | 0.2.0 |
| `area` | `{ x, y, width, height }` | 以 `point` 的单位表示的一个矩形 | 0.2.6 |
| `time` | 整数 | 以 tick 表示的一个时间（agent 的工具给出秒） | 0.2.6 |
| `node` | 整数 | kit 自己的树中的一个节点 | 0.2.6 |

### 你实现的（`identity`、`services`）

每一项都可以立即应答，也可以返回一个 promise。

| 名称 | 类型 | 说明，以及没有它时 | Since | 示例 |
| --- | --- | --- | --- | --- |
| `identity.user` | `() => EmbedUser \| Promise<EmbedUser>` | 这个人，`{ id, name, avatar? }`：他所写内容的作者。没有它，批注不带你的任何 id | 0.2.0 | `user: () => ({ id: 'u_42', name: 'Ada Park' })` |
| `identity.users` | `(ids: string[]) => EmbedUser[] \| Promise<EmbedUser[]>` | 按 id 指定的其他人，用于事件中的 `user`；应答每个人时用被问到的 id；每个 id 在每个编辑器中只问一次。没有它，事件中没有 `user` | 0.2.0 | `users: (ids) => directory.lookup(ids)` |
| `identity.permissions` | `(fileId: string) => { mode } \| Promise<{ mode }>` | `edit`、`comment` 或 `view`，每次编辑器打开时询问；它与 `permissions` 选项中更严格的那个生效。没有它，只由该选项决定 | 0.2.0 | `permissions: async () => ({ mode: 'comment' })` |
| `services['people.mention']` | `({ query, limit? }) => { people: KitPerson[] } \| Promise<…>` | 这个人能看到的、与 `query`（`@` 之后的内容，一行，最多 256 个 UTF-16 码元）匹配的人；最多 `limit` 个（1 到 100；面板请求 20 个）。只在有批注权限时提供。没有它，`@` 不推荐你的任何用户 | 0.2.0 | `({ query }) => ({ people: [{ id: 'u_7', name: 'Bo Chen' }] })` |
| `services['people.notify']` | `({ people, message, anchor? }) => { notified: string[] } \| Promise<…>` | 一条已发布批注所提及的人（1 到 256 个 id），`message` 是它的文字（最多 2,000 个 UTF-16 码元；面板会缩短更长的批注），`anchor` 是线程的位置。对每条提及了人的已发布批注、回复或编辑询问一次（编辑：只针对它新增的人，在保留提及的 kit 中）。只在有批注权限时提供。没有它，不通知任何人 | 0.2.0 | `({ people, message }) => ({ notified: people })` |
| `services['comment.create']` | `({ anchor, text? }) => { thread: string \| null } \| Promise<…>` | L2：这个人在 `anchor` 处开始了一个线程；保存它并应答它的 id。只适用于有 `comment-anchors` 的 kit（Note） | 0.2.0 | 见 [L2](#l2-threads-your-page-keeps) |
| `comments.activated` | `(threadId: string) => void` | L2：这个人点击了你所显示的某个线程的标记 | 0.2.0 | `activated: (id) => openInSidebar(id)` |

`KitPerson` 是 `{ id, name, avatar? }`；面板使用 `id` 和 `name`。

### 你调用的（`editor`）

| 名称 | 类型 | 说明 | Since | 示例 |
| --- | --- | --- | --- | --- |
| `editor.mode` | `'edit' \| 'comment' \| 'view'` | 这个人的模式，即编辑器打开时决定的那个 | 0.2.0 | `if (editor.mode === 'view') hideCommentButton()` |
| `editor.commands.run` | `(id, params?, options?) => Promise<{ command, changed, result, saved? }>` | 执行一个命令（包括 `comment.*`），作为这个人的 agent 的一个步骤 | 0.2.0 | `editor.commands.run('comment.list', {})` |
| `editor.comments.show` | `(threads: EmbedShownThread[]) => void` | L2：交给 kit 标记的你的线程，`[{ id, anchor, resolved, count }]`，每次都给出完整的列表 | 0.2.0 | `editor.comments.show(shown())` |
| `editor.comments.locate` | `(anchors: EmbedCommentAnchor[]) => Promise<boolean[]>` | L2：kit 现在能否找到每个锚点；没有 `comment-anchors` 的 kit 全部为 `false` | 0.2.0 | `await editor.comments.locate([thread.anchor])` |

完整的嵌入参考，包括其他所有选项和成员，见[嵌入参考](../platform/reference/embed.md)；这些服务的传输格式见 [Kit UI 协议](https://github.com/KitionPkg/kition-base/blob/main/docs/platform/reference/ui-protocol.md)第 7k 节。
