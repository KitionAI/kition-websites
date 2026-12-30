<!--
The Chinese (zh-CN) of kition-sdk docs/sdk/headless.md.
Translated from English revision sha256 9c09fe824e7ce1cbc1e1473772b1d8933266eda4f3840258ec8e78212ee713f6
When the English page changes, translate the change and update this hash (docs/i18n.md, "The docs in Chinese").
The title and the description below are the Chinese of what the site gives this page (tools/sync-sdk-docs.mjs PAGES).
description: 在没有窗口的情况下运行 kit 的原生引擎，在服务器上、批处理作业中和测试中打开、编辑、渲染和保存文件，可以从代码调用，也可以由 agent 调用。免费，不需要密钥。
-->
# Headless kit：没有页面，没有窗口

每个 kit 都有一个原生可执行文件 `kition-<kit>`（例如 `kition-note`），它在没有窗口的情况下打开、编辑、渲染和保存自己的文档。每个 kit 都把它以 `@kition/<kit>-<platform>` 发布到 npm，覆盖 macOS（arm64、x64）、Linux（arm64、x64）和 Windows（x64）（[distribution.md](distribution.md#kit-packages-and-the-kit-index)），`kition` 把它安装到自己的 kit 存储中，并对照 kit 索引给出的大小和完整性进行校验（[cli.md](cli.md)）：

```sh
npm install -g @kition/cli
kition kit install note table       # or --all
kition serve --workspace <folder>   # the installed kits, for your host
```

它们也可以从每个 kit 的仓库构建（`cargo build --release -p kition-<kit>`），再用 `kition kit add <path>` 添加到 kit 存储中。

它们在 `headless` 通道上（一个私有 socket 或命名管道，每次启动一个新令牌）使用 [Kit Process Protocol](https://github.com/KitionPkg/kition-base/blob/main/docs/platform/reference/kit-process-protocol.md) 第 1 版：kit 永远看不到路径，只通过它的宿主、按句柄读写文件。你很少需要自己驱动它：

- **从任何语言**：`kition serve` 为一个工作区文件夹运行各个 kit，在它的标准输入和标准输出上以 JSON 行接收按路径的请求（[hosts.md](hosts.md)，含 Python、Node 和 Go 的示例）。
- **从 Node**：`@kition/sdk/script/node` 中的 `openHeadless(binary, file, options)`（[script.md](script.md)），基于 Kits Service：对象模型、`commands()`、`execute()`、`save()`、`saveAs()`。
- **从 agent**：`kition mcp`（`npm install -g @kition/cli`）替你启动这些可执行文件（[agent.md](agent.md)）。
- **作为你自己的宿主**：把文件存放在文件夹以外地方的宿主，对每个 kit 使用该协议，并提供它的 `storage.*`（[hosts.md](hosts.md#hosts-that-serve-files-themselves)）。

宿主要遵守的规则（[宿主契约](https://github.com/KitionPkg/kition-base/blob/main/docs/platform/kits/host.md)、[引擎契约](https://github.com/KitionPkg/kition-base/blob/main/docs/platform/kits/engine.md)）：

- 文件限制在工作区内：工作区之外的一律不行，隐藏的一律不行，不能有指向工作区之外的链接。
- kit 只在被要求保存时才写文件，并且只有当文件仍是 kit 读取时的那个版本时，保存才会提交（否则为 `file_conflict`）；以只读方式打开时拒绝写入。
- 失败带有一个稳定的原因（`KitProtocolError.reason`，对象模型的 `BatchError`）。

查找可执行文件：`kition serve` 和 `kition mcp` 以同样的方式查找 kit。既不带 `--kit` 也不带 `--kits-dir` 时，它们运行 kit 存储中已安装的 kit（`kition kit install`）。否则，`--kits-dir <folder>` 指定一个文件夹，其中每个 kit 一个文件夹，各自含有它的 `kit.json`；`--kit <path>`（可重复）或 `KITION_KIT_<KIT>_BINARY` 指定一个可执行文件，它的 `kit.json` 是它上方最近的、指明了它的那一个；如果某个可执行文件的文件名没有任何 `kit.json` 指明，就询问它是哪个 kit（`kit.initialize`），如果它不是任何已知的 kit，程序会报错停止，错误中给出该路径和已知的 kit。找到时没有可执行文件的 kit，会使用程序旁边或 `PATH` 上的 `kition-<kit>`。没有可执行文件的 kit 会在标准错误上列出；`--help` 列出所有选项。报告的 `kit.version` 与其 `kit.json` 不同的可执行文件（过期的构建）在启动时会被拒绝，agent 对该 kit 的工具调用会应答 `unavailable`，并给出该可执行文件、两个版本以及应该怎么做：提升 `kit.json` 的 `version` 并重新构建，或者安装匹配的包。headless 使用是免费的，可以在你的机器或你的服务器上，不需要许可密钥。

没有编辑器时的草稿：agent 的 `draft: true` 编辑会留在工作区中该文件的文档数据里（`.kition/data/<fileId>/drafts/`），直到有人合并它们（[agent.md](agent.md#drafts)）。可执行文件能打开 KDM 状态（`model.open`）的 kit 在那里保存一个 KDM 状态分支，它的比较会列出草稿创建、修改和删除的对象；其他 kit 保存文件的一份拷贝。

Kition kit 平台：[引擎契约](https://github.com/KitionPkg/kition-base/blob/main/docs/platform/kits/engine.md)、[宿主契约](https://github.com/KitionPkg/kition-base/blob/main/docs/platform/kits/host.md)、[agent 工具](https://github.com/KitionPkg/kition-base/blob/main/docs/platform/sets/agent.md)（headless 的 Kit Process Protocol）。
