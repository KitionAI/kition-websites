<!--
The Chinese (zh-CN) of kition-sdk docs/sdk/collab.md.
Translated from English revision sha256 3b754223757609aec63e0d4a509d309e3059c56ac3fc56a16dd19141ea1f4186
When the English page changes, translate the change and update this hash (docs/i18n.md, "The docs in Chinese").
The title and the description below are the Chinese of what the site gives this page (tools/sync-sdk-docs.mjs PAGES).
description: Kition SDK 是单用户的；协同编辑由 Kition One 提供。同步协议 kition-sync/1 及其客户端和类型保持开放，供自己构建协同编辑的宿主使用。
-->
# 协同编辑：Kition One 的一部分

多人同时编辑一个文档（协同编辑、房间、在线状态、共享链接）由 Kition 的团队工作区 **Kition One** 提供。Kition SDK 的各种接入方式都是单用户的：`@kition/sdk/embed`、`@kition/sdk/embed/server`、`@kition/sdk/script` 和 kit 编辑器都不做协同编辑。同一个文件的两个标签页会在保存时冲突，而不是互相覆盖。

同步协议保持开放，供自己构建协同编辑的宿主使用：

- [`kition-sync/1`](https://github.com/KitionPkg/kition-base/blob/main/docs/platform/reference/sync-protocol.md)，编辑器与同步服务器之间的协议，以及 [`KitCollab`](https://github.com/KitionPkg/kition-base/blob/main/docs/platform/sets/collab.md)，宿主及其服务器遵循的规则（打开令牌和保存见[托管协同编辑](https://github.com/KitionPkg/kition-base/blob/main/docs/platform/managed-collab.md)）；
- `@kition/sdk/sync`，该协议的客户端和类型（`SyncClient`、租约、保存状态机、打开令牌），以及 Rust crate `kition-sync-protocol` 和 `kition-open-token`。

Kition 文档是一个普通模型，它的修改按单一顺序应用（[数据模型](https://github.com/KitionPkg/kition-base/blob/main/docs/platform/data-model.md)）；SDK 不把任何 kit 的 KDM 状态连接到房间。
