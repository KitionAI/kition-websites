<!--
The Chinese (zh-CN) of kition-sdk docs/sdk/kdm.md.
Translated from English revision sha256 18ea27f124569629ab5a951885691dd8770a063fd47be9e1b172e7f340f50cf8
When the English page changes, translate the change and update this hash (docs/i18n.md, "The docs in Chinese").
-->
# KDM：文档怎样存储

这一页讲 Kit Data Model（KDM），即 Kition 三层中的最底层：每个 Kition kit 都用来存储文档的那一个数据模型。它说明文档怎样组织成对象，每次修改怎样成为一个带作者的事务，撤销和草稿怎样在这些修改上工作，什么写进用户的文件、什么由宿主保存在文件旁边，它怎样处在 [KHP](khp.md) 和 [KCA](kca.md) 之下，以及每个部分为什么这样设计。

![Kition 的三层：agent 经由 KHP 进入 kit，人和程序经由 Kition 的宿主协议进入；他们都使用 kit 的命令和对象（KCA），引擎把它们写成 Kit Data Model（KDM）的事务，保存到文件和宿主的存储中](images/three-layers.svg)

## 它在哪一层

KDM 上面是 [KCA](kca.md)，即 agent 或人修改的东西：命令和对象。kit 的引擎运行一条命令，把它改了什么写成 KDM 的一个事务。KDM 下面，它的状态被保存进用户的文件和宿主的存储。agent 从不直接写文件的字节，人也一样。文档只能通过 kit 的命令和对象编辑来修改，而它们都会成为 KDM 的事务。

KDM 属于 Kition 的 kit 平台，不属于 [KHP](khp.md)：其他厂商的 KHP kit 不需要数据模型。它唯一负责写入的实现是 kition-sdk 中的 Rust crate `kition-kdm`；`@kition/sdk/kdm` 在 TypeScript 中读取它的快照并跟随它的修改。完整的规则在[数据模型介绍](https://github.com/KitionPkg/kition-base/blob/main/docs/platform/data-model.md)和[数据架构](https://github.com/KitionPkg/kition-base/blob/main/docs/platform/data-architecture.md)中。

## 一张对象表

一个 Kition 文档是**一张对象表**：每个对象有一个 id、一个类型和若干字段；对象之间按 id 引用，对象不嵌套。每个 kit 都用同样的表、同样的编码和同样的值规则；kit 自己定义的是它的 schema，即它有哪些对象类型，每种类型有哪些字段。

| 字段种类 | 存放什么 | 用于 |
| --- | --- | --- |
| `string`、`number`、`integer`、`boolean`、`enum`、`json` | 一个普通的 JSON 值，整体替换 | 形状的框、单元格的样式 |
| `blob` | 一个附件引用，`{ "asset": "kition-asset:<sha256>", "mime", ... }` | 图片、视频、字体 |
| `ref` | 另一个对象的 id | 幻灯片的版式、记录之间的链接 |
| `text` | 带有字段所声明的标记的 Unicode 文字 | 段落、文本框、单元格文字 |
| `list` | 有序的对象 id | 幻灯片、图层、轨道 |
| `map` | 字符串键到 JSON 值 | 按名字的样式、形状的外观 |
| `tree` | 在父节点下有序的对象 id | 编组、大纲、排版项 |

**id。** KDM 给每个对象一个 id（UUID v7），所以新建对象不需要协调，两个文档也不会意外地共用一个 id；读取者按它读到的内容称呼的对象（按文件中的 id 称呼的批注线程）得到一个由该内容派生的 UUID v8，每次读取都相同。它把 id 写成 22 位 62 进制数字（`02ySyoOnP98hlh7rXjzBar`），按 id 创建的先后排序。把 id 当作不透明的文本：严格比较（62 进制区分 `a` 和 `A`），不要解析它，也不要检查它的长度。KDM 状态还带有一个内部 id，即 `docId`（小写、带连字符的 UUID），它只用来判断一个修改属于哪个文档：在另一个文档的 KDM 状态中做出的修改会被拒绝。它不是文件的身份：文件的身份由宿主给出（它的 `fileId`，文件改名或移动时保持不变，复制出的文件得到新的），宿主把文档的数据保存在它之下，从不按 `docId` 存放数据或建立链接。如果 kit 的工具用它自己的短 id（`slide:3`）称呼对象，它就把这些 id 存在 schema 指名的一个只读字段里，这样 agent 看到的只有一个 id 空间。

## schema

每个 kit 在它的包里带有 `model/schema.json`。它写明根类型、每种对象类型，以及每个字段的种类、所引用的类型和文字字段的标记。一个缩短的例子，取自[数据模型介绍](https://github.com/KitionPkg/kition-base/blob/main/docs/platform/data-model.md#4-schema)：

```json
{
  "kdm": 1,
  "kit": "kit.slide",
  "schemaVersion": 3,
  "root": "Slides",
  "types": {
    "Slides": { "fields": {
      "slides":  { "kind": "list", "of": "Slide" },
      "masters": { "kind": "map" }
    }},
    "Slide": { "fields": {
      "layout": { "kind": "ref", "of": "Layout" },
      "shapes": { "kind": "tree", "of": "Shape" },
      "notes":  { "kind": "text", "marks": { "bold": { "expand": "after" } } }
    }}
  }
}
```

schema 是对象模型的唯一来源：`describe` 把它返回给 agent，`@kition/sdk/script` 的类型由它生成，每次写入都按它校验，kit 的一致性测试断言它描述了 kit 存储的每个值。在多个 kit 中意思相同的值，使用在 kition-sdk 中只定义一次的共用类型：`kdm.Color`、`kdm.Tick`（时间）、`kdm.AssetRef`、`kdm.Link`、`kdm.CommentAnchor`，以及 Doc、Sheet 和 Slide 的 `office.Fill`、`office.Frame`、`office.TextBody` 等（[共用类型](https://github.com/KitionPkg/kition-base/blob/main/docs/platform/shared-types.md)）。

## 每次修改都是一个事务

打字、拖动、菜单、脚本、导入和 agent 都走同一条路径：一条命令或一次对象编辑生成一个**事务**。事务先对照文档检查每个操作，只有全部通过才应用；如果某个操作应用失败，已经应用的操作会被撤回，所以失败的事务让文档保持原样。

应用后的事务成为一个**修改**（change）：它的编号、写它的会话、它的**来源**（`person`、`agent`、`extension`、`import` 或 `system`，以及是谁），和它的操作，每个操作都按对象 id 定位，并带有其逆操作需要的信息。一个修改，取自[数据模型介绍](https://github.com/KitionPkg/kition-base/blob/main/docs/platform/data-model.md#62-changes)，只保留一个操作，id 做了缩短：一个人删除了一段文字的前五个字符，`was` 连同它们的标记一起保存下来，以便撤销。

```json
{"seq":42,"actor":"7f3a09c1e2b4d5a6","origin":["person","user:ann",null,1],
 "ops":[
  {"op":"textDelete","id":"02ySyoOnP98hlh7rXjzBc3","field":"text","index":0,"count":5,"was":[{"insert":"Ship "}]}
 ]}
```

修改在一个会话的各个 KDM 状态之间传递（引擎的、页面镜像的、草稿的）；它从不写进文件。

修改按同一个顺序应用。文档的版本是 `(lineage, seq)`：它在哪一条修改线上，以及包含了这条线上的多少个修改。KDM 状态只接受紧接在它的版本之后的修改；其他的都被拒绝（`stale`），绝不靠猜测放进去。SDK 从这些修改中得出一次写入改了什么（[agent.md](agent.md#what-a-write-changed) 中的回执），以及从 agent 上次读取以来别人改了什么。

## 按作者撤销

撤销按作者分范围：人的撤销只撤回这个人自己的上一步，从不撤回 agent 的，agent 的撤销也从不撤回人打的字。撤销不恢复某个保存过的状态：它把这一步的逆操作作为一个新修改应用，并越过此后的所有修改进行调整，所以别人之后做的工作得以保留。agent 的步骤被标记为 agent 所做，启动它的人可以撤销它们。

## 草稿

**草稿**是文档 KDM 状态的一个分叉：状态和版本相同，修改是它自己的。agent 编辑并检查草稿；人把它和文档对比，然后合并或丢弃。合并把草稿的修改作为一个修改、作为这个人的一个撤销步骤应用，并保留这个人在此期间做的修改。只有当双方改了同一处时，合并才会被拒绝，并指出每一处冲突：同一个普通字段或 map 键改成了不同的值、同一段文字、同一个列表项或树节点，或者一方删除了另一方修改过的对象。被拒绝的合并不改变任何东西。

## 什么写进文件

文件就是文档。kit 读写三类文件：

| 类别 | 例子 | 文件里有什么 |
| --- | --- | --- |
| Kition 格式 | `.kslide`、`.kdoc`、`.ksheet`、`.kboard` | 一个 ZIP，含 `mimetype`、`meta.json` 和 `content.json`，即对象表本身 |
| 交换格式 | `.docx`、`.xlsx`、`.pptx`、`.psd`、`.dxf`、`.pdf` | 格式自己的内容，每次保存时由模型写出；模型不持有的内容被保留并原样写回 |
| 文本格式 | `.md`、`.html` | 文字本身；对象是它的一个视图 |

`content.json` 是用一种规范 JSON 编码写出的对象表，每行一个对象，按 id 排序。一个缩短的例子，取自[数据架构](https://github.com/KitionPkg/kition-base/blob/main/docs/platform/data-architecture.md#4-the-content-encoding)：

```text
{"kdm":1,"kit":"kit.slide","docId":"0193a5c4-0000-7000-8000-000000000001","schemaVersion":1,"objects":{
"02ySyoOnP98hlh7rXjzBar":{"$type":"Slide","shapes":["02ySyoOnP98hlh7rXjzBb8"]},
"02ySyoOnP98hlh7rXjzBb8":{"$type":"Paragraph","text":[{"insert":"Ship "},{"attributes":{"bold":true},"insert":"it"}]}
}}
```

- **一个状态，一种编码。** 键按字节顺序，空字段不写，每个数字只有一种写法。一个文档不做修改再保存一次，字节完全相同，不论是谁保存的。
- **只有内容。** 文件里没有历史、没有视图状态、没有预览、没有保存时间、没有写入者的名字，也没有附件的字节：图片和字体是按 SHA-256 的引用。
- **什么都不丢。** 读取方不认识的字段和类型原样保留；导入时不认识的内容作为只读对象保留，并原样写回。
- **标准格式保持标准。** Kition 不往没有地方容纳的格式里写任何东西：`.md`、`.html` 或 `.dxf` 文件只保留它的格式规定的内容。

## 宿主在文件旁边保存什么

文件不容纳的东西，就是文档的数据。宿主按它给文件的 id，即 `fileId`（不是 `docId`，`docId` 留在内容内部）保存这些数据，每种数据一个部分。Kition Desktop、`kition gateway` 和 headless 把它保存在工作区的 `.kition/data/<fileId>/` 中，所用的 id 由工作区的索引（`.kition/data/index.json`）给出；在 Kition 之外改名或移动的文件，会按它的内容找回它的 id（[文档数据](document-data.md#the-files-identity-is-yours-fileid)）。Kition Desktop 把附件的字节保存在工作区的 `.kition/objects/` 中，由它的各个文档共用。嵌入的页面通过它的 `storage` 提供者、按它自己的 `file.id` 保存文档的数据（[embed.md](embed.md)）。

| 部分 | 是什么 |
| --- | --- |
| KDM 状态 | 带版本的模型，即编辑器所持有的那一份，保存为一个不透明的快照（`state.bin`）。当文件的格式不容纳 id 或批注时，它让对象 id 和批注讨论串在重新打开后得以保留（[架构](architecture.md#the-file-is-the-document)）。已保存的 KDM 状态读不出来时（宿主读取失败，或快照打不开），这次会话中不会覆盖它，并会告诉这个人 |
| 批注部件 | `comments.json`（`kition-comments/1`）：`comment.list` 读到的那些批注讨论串，连同其中的提及，与 KDM 状态在同一次写入中提交。对于没有批注的格式，它是这些讨论串的归属；否则它是文件中批注的镜像 |
| 草稿 | agent 对文档的草稿，直到有人合并或丢弃它们：在工作区上放在 `drafts/` 中，在嵌入的页面中放在打开的编辑器里 |
| 检查点 | 文档的历史：带时间、来源和可选标签的状态；恢复一个检查点是人可以撤销的一个修改。工作区存储为会记录检查点的宿主保存它们；`kition gateway`、`kition mcp`、`kition serve` 和嵌入层不记录检查点 |
| 附件字节 | 按 SHA-256 存储，文档中以 `kition-asset:<sha256>` 引用 |
| 视图状态 | 这个人上次看到哪里、缩放、打开的面板：按人保存，从不写进文件或 KDM 状态 |

文件在 kit 之外被修改过时，kit 打开保存的 KDM 状态，把文件的状态作为一个 `import` 修改、按对象 id 写在它上面，这样文档保留它的 id；对于格式没有批注的文件，还保留它的批注讨论串（有批注的文件带着它自己的批注）。kit 每次打开文件时，还会把保存的批注部件导入文档一次，不管保存的 KDM 状态有没有打开：对 `home` 部件，以部件中的讨论串为准；对 `mirror` 部件，以文件中的为准，部件只为文件中已有的批注补回文件无法容纳的作者和被提及者的用户 id；`mirror` 部件不会产生讨论串。

## 格式怎样演进

容器和内容编码不会改变。kit 的 schema 可以增加类型、字段和标记：旧文档把新字段读为空，字节保持不变；旧版本的 kit 保留它不认识的内容。删除字段或改变值的形状，会提高文档的最低 schema 版本，于是旧版本的 kit 会拒绝打开这个文档，而不是读错它。

## 为什么这样设计

### 每个 kit 用同一张对象表

**为什么。** 撤销、草稿、回执、历史、批注和附件在 KDM 中只写一次，每个 kit 都拥有它们。能读一个 kit 文档的工具（diff、检查、agent 的回执）能读所有 kit 的文档。

### 对象按 id 引用，而不是嵌套

**为什么。** 一个修改准确地指出它碰过的对象和字段，所以对两个对象的两次编辑永远不会互相干扰，修改集合、撤销或合并都按对象进行。这也是为什么形状的外观是一个 map（填充和线条是不同的键），而不是一个 JSON 值。

### id 由模型生成，与文件格式的 id 分开

**为什么。** 不经协调生成的 id 在哪里都唯一，经得起改名和移动，也从不依赖位置。没有地方容纳对象 id 的格式（`.md` 文件、`.docx` 的段落）保持它的格式规定的样子；由宿主的 KDM 状态保存这些 id。

### 普通的模型，一个写入者，一个顺序

**为什么。** SDK 的编辑器对每个文档只有一个写入者，所以修改可以按做出的顺序应用，不能接上的修改会被拒绝，而不会被悄悄放进去。于是模型不需要合并用的元数据：不必给每个字符一个 id 或时间戳，一个修改只包含它做了什么和它的逆操作需要的信息，文件也保持为普通文件。

### 每个修改都有来源

**为什么。** 人和 agent 都是作者。每个修改都带着来源，agent 的工作就是可见的，记在启动它的人名下，并且可以单独撤销，而不撤回人的工作。

### 撤销应用逆操作，而不是恢复某个状态

**为什么。** 恢复到较早的状态，也会撤回别人在此之后做的事。把一步的逆操作越过之后的修改再应用，只撤回这一步。

### 草稿按字段合并，有冲突就拒绝

**为什么。** agent 准备草稿时人继续工作，两边都不应该丢。按字段合并，在两边改了不同东西时都能保留；两边改了同一处时，由人来决定，而不是由模型。

### 文件只有内容，只有一种编码

**为什么。** 文件是人们发送、比较、放进版本控制的东西。文件里没有历史和保存时间，同样的内容就是同样的字节，diff 只显示改了什么。历史属于宿主，在那里可以保留、精简和恢复。

### 表达不了的东西保留下来，而不是丢掉

**为什么。** 模型永远无法容纳外部格式能表达的一切。把不认识的内容保留为只读对象，把不认识的字段原样保留，意味着打开再保存一个文件，永远不会丢失 kit 没有理解的东西。

### schema 只增不减

**为什么。** 编码是固定的，新字段读为空，所以今天写的文件在以后的 kit 中照样打开。会让旧 kit 读错文档的改动，则由那个旧 kit 拒绝打开。
