<!--
The Chinese (zh-CN) of kition-sdk docs/sdk/document-data.md.
Translated from English revision sha256 bcceb615133e339d56cdbee957096c6f28efc536b566430b0d05cd05bf2a25a3
When the English page changes, translate the change and update this hash (docs/i18n.md, "The docs in Chinese").
-->
# 文档数据：文档在文件之外保存什么

这一页讲每个 Kition 编辑器底下的存储：什么写进用户的文件，什么保存在文件旁边，文件的身份由谁给，两者怎样写入才不会丢掉人写下的东西。每个决定都说明理由，并说明嵌入编辑器时你要实现什么、在工作区文件夹上 `kition` 替你做了什么。

本页内容都是 `since 0.2.9`。它取代 `storage.replica`（0.2.0 到 0.2.8）；现在传 `storage.replica`，`mount` 会拒绝，并在报错里指出 `storage.documentData`。

![一份文档是三样东西：你存储里的文件；按文件 id 保存的文档数据（KDM 状态和批注部件一起提交，在工作区上另有检查点和草稿）；工作区共享的附件字节](images/document-data.svg)

## 三个位置，各放什么

| 位置 | 放什么 | 谁保存 |
| --- | --- | --- |
| **文件** | 文档本身，用它自己的格式。格式放得下的都写进文件，按格式自己的方式写：`.docx`、`.xlsx`、`.pptx`、`.pdf`、`.psd` 的批注就是该格式的批注；Kition 自己的格式（`.kboard`、`.ktable` 等）放得下整份文档 | 你（`storage`），或工作区文件夹 |
| **文档数据** | 属于这一份文档、但文件放不下的，每种数据一个部件：KDM 状态和批注部件；在工作区上还有检查点和 agent 的草稿 | 你（`storage.documentData`，保存 KDM 状态和批注部件），或工作区的 `.kition/data/<fileId>/` |
| **附件字节** | 图片、媒体、字体，按 SHA-256 只存一份，文档里用 `kition-asset:<sha256>` 引用 | 你（宿主服务 `asset.put` 和 `asset.get`），或工作区的 `.kition/objects/` |

`storage.blob` 是另一个存储：它按哈希保存 KDM 状态的 blob，这样每一份保存的 KDM 状态就不用带着这些字节。

前两者怎么分，由文件的格式决定，不由 Kition 决定：格式有地方放的，写进文件；没地方放的，保存在文件旁边。Kition 不往没有位置的格式里写文档 id、批注或隐藏块。Kition 保存的 `.md`、`.html`、`.dxf` 文件只有格式规定的内容，一个字节都不多。

## 文件的身份由你给：`fileId`

文档数据按文件的 id 保存，**这个 id 由宿主给**。kit 从不生成 id，也从不把它自己的文档的 id 写进文件。（指向另一个文件的链接可以带上那个文件的 `fileId` 作为提示，见下文。）

| 宿主 | `fileId` 从哪来 |
| --- | --- |
| 你的页面（嵌入） | 传给 `KitionEmbed.mount` 的 `file.id`：你自己的文件 id |
| URL 嵌入 | 你的服务器签进 iframe 地址里的文件 id |
| `kition gateway`、`kition mcp`、`kition serve` | 工作区的索引 `.kition/data/index.json`（工作区路径 → id）：文件第一次需要 id 时分配的随机 UUID |

这个 id 要满足：

- **跟着文件走。** 文件改名、移动，id 不变，批注、历史、草稿跟着它。
- **副本给新的。** 复制出来的文件是另一份文档，不带原文档的数据。复制文件、或用模板新建文件的宿主，应当在那时就给它分配 id（`DocumentStore::assign_new_file_id`），这样它不会被当成内容相同、已被删除的那份文档。
- **不透明。** kit 只做精确比较，不解析它。

在工作区文件夹上，`kition` 替你维护索引。`kition` 自己不改名、不移动文件；被别的程序改名或移动的文件，按内容认回它的 id。数据的清单里记着所绑定文件的 SHA-256 和大小：一个文件所在的路径索引里没有，而它的内容和某份文档相同、这份文档在索引里的路径又都已不在，这个文件就接回那份文档的条目（有几份都符合时，取最近写入的那一份）。`kition mcp` 和 `kition serve` 在打开文件时查找；`kition gateway` 在第一次写这个文件的数据时查找。路径和内容都变了的文件，不带数据重新开始。

KDM 状态里另有一个 `docId`。它是模型的内部 id，用来判断一次修改属于哪份文档：在别的文档的状态里做的修改会被拒绝。它不是文件的身份，也从不出现在链接里。无界面宿主读它（`file.identity`）只为判断两个文件是不是同一份 KDM 状态。文档之间的链接按路径指向目标，目标的 `fileId` 只作提示，用来跟上之后被改名的文件（[embed.md](embed.md)，`storage.resolveLink`）。

## 部件

| 部件 | 是什么 | 谁读 |
| --- | --- | --- |
| **KDM 状态** | kit 对文档的工作模型：[KDM](kdm.md) 的对象表和它的当前版本，存成不透明的快照（`{ snapshot, blobs, fileStamp }`）。重新打开时，对象 id 和批注线程都靠它保持 | 只有 kit。整块保存，不要读里面 |
| **批注部件** | 文档的批注线程，形状就是 `comment.list` 读出的样子，带作者和提及：公开的 JSON，格式 `kition-comments/1` | kit，还有你：收件箱、未读数、搜索可以直接读它，不用启动 kit |
| **检查点** | 文档的历史：带时间、来源和可选标签的状态，每个都有自己保存的快照 | 工作区存储，供会记录检查点的宿主使用（`history.json`、`states/`）。`kition gateway`、`kition mcp`、`kition serve` 和嵌入都不记录 |
| **草稿** | agent 还没合并的修改，直到有人合并或丢弃 | 工作区上的 `kition`；在你的页面里，由打开的编辑器持有 |
| **视图状态** | 人停在哪、缩放、打开的面板。按人保存，不进文件，也不进 KDM 状态 | 你（`storage.viewState`） |

KDM 状态是**工作状态，不是缓存**。没有位置放对象 id 的格式（`.md`、`.docx` 的段落），不带它打开就会得到新的 id，指向文档对象的东西就对不上了。不要为了省空间删掉它，也不要靠重新转换文件来重建它。

### 批注部件

```json
{
  "format": "kition-comments/1",
  "role": "home",
  "file": { "sha256": "c3964bb3b70a957ec9b233c7dd3653f6ba17701ab00facf88ae1393dc6155577" },
  "threads": [
    {
      "id": "thread:02ySyoOnP98hlh7rXjzBar",
      "anchor": { "ids": ["02ySyoOnP98hlh7rXjzBb8"] },
      "resolved": false,
      "comments": [
        {
          "id": "comment:02ySyoOnP98hlh7rXjzBc1",
          "author": "u_42",
          "name": "Ada",
          "body": "@Lin can you check this figure?",
          "created": "2026-12-19T09:30:00Z",
          "mentions": [{ "person": "u_7", "name": "Lin", "start": 0, "length": 4 }]
        }
      ]
    }
  ]
}
```

`role` 说明哪一份批注是准的：

| `role` | 哪些文件 | 以谁为准 |
| --- | --- | --- |
| `home` | 没有位置放批注的格式，由 kit 在清单里列出（`collaboration.comments.home`）：Note 的 `.md` 和 `.markdown`，HTML 的 `.html` 和 `.htm`，以及 CAD 的 `.dxf` | 部件：文档打开时，部件的线程替换文档里的。KDM 状态里也有同样的线程；kit 打开一份带线程、却没有部件的 KDM 状态时，会在下一次提交时写出部件 |
| `mirror` | 其余文件：线程在文件里 | 文件。部件只为文件里已有的批注补上文件放不下的：作者和被提及的人的用户 id；对于 `.psd`，它的注释只在一个点上保存一段文字，所以在注释的文字与部件一致时，还补上线程的图层、已解决状态和分开的回复。它不产生线程 |

`file.sha256` 是写部件时文件内容的哈希，你可以据此知道文件之后有没有变：64 位小写十六进制数字。限制：JSON（UTF-8）不超过 8 MiB，10,000 个线程，一个线程 1,000 条批注，正文 10,000 个字符。工作区存储遇到违反任何一条的部件就整体拒绝，不会只读一半。编辑器检查结构、数量和长度，但不检查 8 MiB，并略去通不过检查的已存部件（[读不出来的时候](#when-the-data-does-not-read)）：在保存部件之前，先在你的服务器上检查它的大小。

要改线程，运行批注命令（[comments.md](comments.md)）。不要直接改部件：KDM 状态和它一起提交，改了就对不上。

## 一次提交，一个版本

KDM 状态和批注部件**一起写，要么都写要么都不写**。两者之间崩溃，不能留下新批注配旧状态。在你的页面里，数据只有一个版本，每次提交都变，提交时要说明它是在哪个版本上读的。在工作区上，任何写入者对一个文件的数据的每次提交都有一个新的提交代数，每个写入者都在它读到的代数之上提交：`kition gateway` 的编辑器、`kition mcp` 或 `kition serve` 中的无界面保存、正在合并的 agent 草稿。另一个写入者在此期间提交过时，这次提交作为冲突被拒绝，和在你的页面里一样。被拒绝的无界面保存让已存的数据保持原样，并在它的 `warnings` 里说明。

在你的页面里，这就是 `storage.documentData`：

```ts
import { KitionEmbed, EmbedConflictError, type DocumentDataStore, type StoredDocumentData } from '@kition/sdk/embed'

// Your encoding of the parts in one body. The KDM state's snapshot and blobs are ArrayBuffers:
// send them as bytes (or base64, as in the L0 example of comments.md), not as plain JSON.
declare function encode(parts: Partial<StoredDocumentData>): BodyInit
declare function decode(body: ArrayBuffer): Partial<StoredDocumentData>

const documentData: DocumentDataStore = {
  // The parts asked for that you keep, and the data's version (null when you keep nothing yet).
  async read(fileId, parts) {
    const response = await fetch(`/api/files/${fileId}/data?parts=${parts.join(',')}`)
    if (response.status === 404) return { version: null } // nothing kept yet
    if (!response.ok) throw new Error(`document data of ${fileId}: ${response.status}`) // kept, not readable
    return { ...decode(await response.arrayBuffer()), version: response.headers.get('ETag') }
  },
  // Every part given, in one step. A part left out stays as it is; null deletes it.
  async commit(fileId, parts, { fileVersion, expected }) {
    const response = await fetch(`/api/files/${fileId}/data`, {
      method: 'PUT',
      headers: { ...(expected ? { 'If-Match': expected } : { 'If-None-Match': '*' }), 'X-File-Version': fileVersion },
      body: encode(parts),
    })
    if (response.status === 412) throw new EmbedConflictError(fileId, response.headers.get('ETag'))
    if (!response.ok) throw new Error(`document data of ${fileId}: ${response.status}`)
    const version = response.headers.get('ETag')
    if (!version) throw new Error(`document data of ${fileId}: the server answered no version`)
    return { version }
  },
}

// read, write and stamp as in embed.md; kit, file and identity as you mount any editor.
const editor = await KitionEmbed.mount(element, { kit, file, storage: { read, write, stamp, documentData }, identity })
```

[URL 嵌入](url.md)里是同一个存储，变成你服务器上的两个 HTTP 回调：`GET` 和 `PUT /files/{file}/data`。`PUT` 带 `X-Kition-File-Stamp`（文件的版本）和 `If-Match: <data version>`，还什么都没存时改带 `If-None-Match: *`；冲突时返回 `409`，并在 `X-Kition-Data-Version` 里给出已存的版本。

你的存储要守的规则：

| 规则 | 为什么 |
| --- | --- |
| `version` 是不透明的非空字符串，每次提交都变；`null` 表示还什么都没存 | 编辑器报出它上次读到的版本，由你比较 |
| 提交的 `expected` 不是已存的版本时，抛 `EmbedConflictError`，什么都不写 | 两个人同时批注，不能在不知情时互相覆盖 |
| 一次提交把给的部件全写入，或者一个都不写 | 状态和批注是同一个版本 |
| 提交里没给的部件保持原样；给 `null` 的部件删除 | kit 没有列出批注时，编辑器就不给批注部件，所以别的 kit 写下的部件得以保留；打开的文档没有线程时，它给 `comments: null` |
| `kdmState` 原样整块保存 | 它是 kit 的字节，对你不透明 |
| 数据跟着文件：一起改名、一起移动，副本不带数据 | 见上面的 `fileId` |

`fileVersion` 是这份数据所属的文件版本：刚保存写出的版本，或者 `comment` 模式的人读到的版本。评论者不保存文件，文档数据是他们的批注唯一写入的地方。

**冲突是拒绝，不是合并。** 另一个编辑器先提交时，你的 `commit` 抛错，页面上编辑器的 `conflict` 事件触发。这时 `comment` 模式的人会像遇到"文件在别处被改"那样被问到：保留自己的批注（重新读数据，再在刚读到的版本上写一次），或者重新加载。被拒绝的提交如果是随 `edit` 模式的一次保存来的，文件已经保存，你的页面已经收到 `saved`，编辑器关于冲突的提示在保存之后仍然保留。人在那里选择：保留自己的修改，会重新读数据并在它之上提交；重新加载，会读当前的数据，于是下一次保存就会提交。无论哪种，下一次提交都会成功。没有任何地方背着人合并两份批注，因为合并分不清"被删掉的线程"和"对方从没有过的线程"。

没有 `storage.documentData` 时，kit 两个部件都不保存。格式里放得下批注的文件，批注仍在文件里。格式里放不下的，线程只在编辑器开着时存在。人发第一条批注时，kit 会告诉他一次，`comment` 模式和 `edit` 模式都一样；打开这类格式的新建、未保存的文档时，kit 会关闭批注。

## 打开一份文档

kit 总是先打开文件。文件是文档内容的依据。

1. **文件。** kit 从 `storage.read` 读字节。
2. **KDM 状态**（有的话）。状态存下之后文件没变，kit 就打开状态。文件在编辑器之外被改过，kit 把文件作为一次 `import` 修改读进来，按对象 id 对应，所以对象保持 id，线程保持锚点。
3. **批注部件**（有的话），不管状态有没有打开。`home` 部件的线程替换文档里的（文档里缺的线程按原 id 重建）。`mirror` 则保留文件里的线程，部件为文件里已有的批注补上用户 id。
4. **只有 `home` 部件也够。** 你存了批注部件而没有 KDM 状态时（迁移后的第一次打开，或者状态是别的 kit 的），kit 打开文件并建出部件里的线程，下一次提交就会保住它们。只有 `mirror` 部件则不够：只在部件里的线程（评论者在带批注的文件上写的）不会重建，下一次提交写出的部件里就没有它们。

**加密的文件**（只有用密码才能打开，由编辑器向用户询问密码）只从它的字节打开。kit 不把它的任何文档数据读进来，也不提交任何文档数据，因为你保存的东西会以明文带着它的内容。用户有文件格式放得下的批注，没有版本历史、实时编辑和 agent 的草稿。文件有密码之前你保存的数据不会被读取、替换或删除；用户要求删除时，由你删除。`protects` 为 `true` 的 `host/write` 是在给文件设密码：不要保留文件原来的副本。

## 读不出来的时候

文档数据里有人写下的、别处没有的东西。所以读失败从不当作"没有数据"。

- `documentData.read` 抛错、存下的快照在 kit 里打不开，或者存下的批注部件无法带进文档时（kit 的引擎没有办法协调它，或者协调失败），文件照常打开。这次会话余下的时间里，kit 不会用任何文档数据覆盖已存的内容（文件仍然能保存），并告诉用户：这份文档的批注和历史没有显示，也不会被覆盖。
- 编辑器用不了的应答，和 `read` 抛错一样处理。用得了的应答是：什么都没存（`version: null`，没有部件）；单独一个通过 `kition-comments/1` 检查的批注部件；或者一份完整的 `kdmState`（`snapshot` 和 `blobs` 都是 `ArrayBuffer`，`fileStamp` 是字符串），不带批注部件或带一个通过检查的部件。其他都读不出来：通不过检查的部件、不完整的 `kdmState`（包括 `false` 或 `{}`）；用了 `storage.blob` 时，无法解码的 blob 段，或者你的 blob 存储里缺少、答回别的字节或给不出的 blob。文件照常打开，这次会话里不会覆盖你保存的任何内容，并告诉用户。KDM 状态读不出来、但批注部件单独能通过检查时，kit 仍然把部件带进文档。对于它没有读取并接收的部件，编辑器从不提交 `comments: null`，所以这样的部件绝不会被删除；它提交时所基于的数据版本，也只会因为通过检查的应答而前移。
- 编辑器只有在你的存储确认数据不存在时，才会在任何读取之前提交：新文件的第一次保存会先读版本，只要保存了任何东西，就什么都不提交。
- 提交失败时，文件的保存仍然有效：`storage.write` 已经返回，你的页面已经收到 `saved`。kit 会警告用户，文档的数据没有保存下来。被拒绝的提交（`EmbedConflictError`）就是上面讲的[冲突](#one-commit-one-version)。
- 在工作区上，批注部件不靠 KDM 状态也能读。一个条目读不出来时，`kition mcp` 和 `kition serve` 仍然读取它的 `comments.json` 并带进文档，这次会话里也不会往这个条目上写任何东西。`kition gateway` 在批注部件仍然读得出来时，只答复它的编辑器这个部件，并标记 `Kition-Kdm-State: unreadable`：编辑器把它带进文档，不会往已存的数据上写任何东西。什么都读不出来时，它答复 `500 unreadable`：编辑器不带已存的批注打开文件，也不会往它们上面写任何东西。
- 在工作区上，读不出的条目（清单解析不了、状态不是清单所指的那个、缺 blob）报为"损坏"，读和写都一样。存储从不删除它。别的格式版本写的条目，在写新条目之前，除草稿以外整体移到旁边（`<fileId>.format-<n>/`）。没有任何清单指到的状态和批注会被移到旁边（`<fileId>.unlisted/`）；blob 和历史留在原处。

**对你来说。** 你的存储出错，或者你保存的内容读回来和提交时不完全一样时，让 `documentData.read` 报错；只有真的什么都没存时才回 `version: null`。报错会显示给用户；错报成"没有"，下一次保存就会替换掉他们的批注。

## 在工作区文件夹上

`kition gateway`、`kition mcp`、`kition serve` 在工作区里保存同样的部件，文档在它们和嵌入的编辑器之间来回不用转换：

```text
<workspace>/.kition/
  data/
    index.json             workspace path -> fileId
    store.lock             the one writer of the parts below
    commit.lock            held by the system lock while one process commits
    <fileId>.generation    the last commit generation given to the file id
    <fileId>/
      meta.json            the manifest: the kit, the state's hash and version, the commit's
                           generation, the bound file's path, SHA-256 and size
      state.bin            the KDM state, opaque bytes
      comments.json        the comments part (kition-comments/1), written with state.bin
      blobs/<sha256>       the KDM state's blobs
      history.json         the checkpoints
      states/<sha256>      each checkpoint's snapshot, stored once
      drafts/              an agent's draft of the document
  objects/sha256/<ab>/<hash>       attachment bytes, shared by the workspace's documents (<ab>:
                                   the hash's first two hex digits)
  objects/sha256/<ab>/<hash>.json  the attachment's type and size
```

- **一个写者。** 拿着 `store.lock` 的进程写状态、批注和历史。任何进程都可以往索引里加条目、保存某份文档的草稿，各用自己的短锁，所以没有编辑器的 agent 可以和开着的编辑器并行工作。在这个进程里，工作区的每个存储对每份文档共用一个临界区：写入把它指明的代数和已存的代数比较，并在同一个临界区里提交。同一台电脑上的多个进程之间，提交时还要拿着 `commit.lock` 上的系统锁，并在锁内重新读一遍 `store.lock`，所以睡眠后锁已被接管的进程什么也不会写入。两台电脑靠文件同步共用这个文件夹时，只有 `store.lock` 一层保护。短锁从不会从这台电脑上仍在运行的进程手里拿走，不管它被挂起多久。
- **代数。** 每次提交的代数都大于这个文件 id 之前有过的任何代数；最后给出的那个保存在条目旁边（`<fileId>.generation`），所以它永远不会再被给出，条目删除之后也是这样。
- **一次写入就是一次提交。** 先把新批注暂存，清单把新状态和新批注记为待定，状态改名到位，再是批注，最后清单把它们记为当前。在已有条目上写入时，任何一步崩溃，留下的状态和批注读出来都是某一个已写入的版本。一个条目的第一次写入还没有清单可以把它记为待定：在这时崩溃，留下的文件没有清单指到，条目读作没有，下一次写入会把它们移到旁边（`<fileId>.unlisted/`）。
- **无界面文档读到的，属于它的会话。** 在 `kition mcp` 或 `kition serve` 中全新打开文档时，会读取已存的数据并把批注部件带进来；之后的保存只在那个代数之上提交。复用一份有未保存工作的文档时，不会再把部件带进来；kit 进程被替换过的文档，或者 kit 从变化了的文件重新读取的文档，在写入之前会重新读取数据；复用一份干净的文档时，它会跟上已经前移的已存数据。每条保存文档的路径都会保存它的数据：保存、空闲回收、关闭。持有某次保存没能存下的数据的 kit 进程，在数据存不下的期间不会被回收；确认自己没有 `comment.list` 的 kit 没有要保存的东西，它的进程可以被回收。在 kit 可能重新读取这样一份文档的文件之前（打开、重新加载、磁盘上的改动），宿主先列出它的批注并拿在手里，再把它们带进 kit 手里的文档；列不出来时，就不重新读取这份文档。文档接收不了这些批注时，它们会立即存到文件旁边。连这也做不到时，这次打开或重新加载会失败并说明原因，批注由宿主拿着，下一次打开、重新加载或保存这个文件时再试；宿主停止时，会存下它们，或者指明哪些文件的批注丢失了。
- **无界面保存会说明什么没存下。** `kition mcp` 或 `kition serve` 保存文档时，如果存不下它的批注部件（已存的部件读不出或带不进来、文档读取之后另一个写入者提交过、列不出批注、存储出错，或者另一个应用如 Kition Desktop 拿着存储的写锁），保存的答复里带 `warnings`，已存的数据保持原样。"另存为"到一个已经有已存数据的文件上时，只写一次目标，目标数据上的冲突作为这次保存的警告。合并 agent 的 KDM 状态草稿时，像保存那样、在草稿分叉时读到的数据之上保存部件；那份数据此后变过时，合并以 `stale` 被拒绝；批注没能保存时，文件照样合并，草稿被保留，答复里会说明（`draftKept`、`warnings`）。没有读取数据的草稿，以及作为文件拷贝做出的草稿，让已存的部件保持原样。没有 `comment.list` 的 kit 不保存部件。
- **不进 Git。** `.kition/data/` 自己写 `.gitignore`：里面有人的批注和草稿，不该随仓库历史被意外公开。

kit 看不到这些路径。编辑器向宿主要部件（[Kit UI 协议](https://github.com/KitionPkg/kition-base/blob/main/docs/platform/reference/ui-protocol.md)里的 `host/kdmStateRead`、`host/kdmStateWrite`）。无界面时，由 `kition` 自己读写它们，围绕 kit 的 `model.reconcileComments`、`comment.list` 和 `model.state` 进行。

## 把文档发给别人

批注保存在文件旁边的文件，单独发出去就丢了批注。Kition 包把它们放在一起：一个 ZIP，用文档自己的扩展名。

```text
<name>.<the document's extension>
  kition.json                { "format": "kition-package/2", "kit": "<kit id>", "document": "document/<file name>" }
  document/<file name>       the document itself
  comments.json              the comments part, when it is the threads' home
  objects/sha256/<hash>      each attachment the document refers to
```

包里不带 KDM 状态：接收方用文档和批注部件重建它，并给文档一个自己的 `fileId`。包里的 `comments.json` 读不出来时，整个包被拒绝，因为它可能是这些批注唯一的一份。

## 为什么这样设计

- **文件还是文件。** Kition 不往用户的文件里写它自己的 id、批注或隐藏块，标准格式保持标准。（在 Kition 里加入的图片以 `kition-asset:<sha256>` 引用，由宿主从它的附件存储中解析。）要做到这一点，格式放不下的东西就必须另有去处，而且规则清楚；这个去处就是文档数据。
- **身份属于管文件的一方。** 你已经有文件 id、权限和改名。写进文件的 id 会成为第二个身份：复制文件就重复，别的程序一存就丢。所以 id 由宿主给，文件里不带它自己的文档的 id。
- **每种数据一个部件，而不是每个功能一个存储。** 批注、历史、草稿各是一个有名字的部件，挂在同一个 id 下。新的数据种类就是新的部件；不会变成自己的文件夹，也不会变成用户文件旁边的一个文件。
- **人写下的东西，不靠我们也读得出。** KDM 状态不透明，是 kit 自己的。批注部件是公开的 JSON，格式有文档，所以你的服务器可以读、索引、备份批注，它们也不依赖某一个版本的 kit。
- **一次提交、一个版本、冲突拒绝**（在你的页面里）。状态和批注是同一样东西的两种编码。分开写，或者背着人合并两个版本，批注就是这样丢的。
- **读不出不等于没有。** 读取失败、编辑器用不了的应答、快照打不开、批注部件带不进来，每一种都会在这次会话里保住已存的数据，并告诉用户（[读不出来的时候](#when-the-data-does-not-read)）。代价是一条报错；另一种做法是一次保存悄悄替换掉别人的批注。

## 对你来说

| 如果你 | 这样做 |
| --- | --- |
| 嵌入编辑器，用户只编辑 Office、PDF 或 Kition 格式的文件 | 不用多做：批注在文件里。加上 `storage.documentData`，可以保住作者和提及上你的用户 id，以及 `comment` 模式下写的批注 |
| 嵌入编辑器编辑 `.md`、`.markdown`、`.html`、`.htm`、`.dxf` 或 `.svg`，或让人以 `comment` 模式打开文件 | 实现 `storage.documentData`。没有它，这些批注在编辑器关闭后就没了 |
| 想做批注的收件箱、未读数或搜索 | 读你存下的 `comments` 部件；不用为此启动 kit |
| 改名、移动或复制文件 | 让数据跟着文件移动；副本不带数据 |
| 在文件夹上跑 agent | 不用做：`kition` 管 `.kition/data/`。不要删它，备份文件夹时带上它 |
| 把文档发到另一个存储 | 批注保存在文件旁边时，发包，不要只发文件 |

相关页面：[架构](architecture.md)讲它在一次接入里的位置，[KDM](kdm.md) 讲 KDM 状态里有什么，[批注](comments.md)讲线程、人和权限，[嵌入](embed.md)讲 `storage` 提供方。
