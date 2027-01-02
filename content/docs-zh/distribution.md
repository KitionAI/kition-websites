<!--
The Chinese (zh-CN) of kition-sdk docs/sdk/distribution.md.
Translated from English revision sha256 d50b574ce3ae6028b74918a50545319c4e1bc9474c9e7201d468e930239b3df0
When the English page changes, translate the change and update this hash (docs/i18n.md, "The docs in Chinese").
The title and the description below are the Chinese of what the site gives this page (tools/sync-sdk-docs.mjs PAGES).
description: 一次 Kition SDK 发布包含什么：npm 上的 kition（@kition/cli）、@kition/sdk 中的 TypeScript 库、以 @kition/<kit> 和 @kition/<kit>-<platform> 发布的每个 kit，以及 kit 索引 @kition/kits；如何校验和安装它们。
-->
# 分发：SDK 发布和 kit 包

> 按平台划分的 SDK 捆绑包正在退役，不再作为客户获取 kit 的方式。改为用 `kition` 和 kit 存储获取它们：`npm install -g @kition/cli`，然后 `kition kit install
> <kit>`（[cli.md](cli.md)）；kit 和 kit 索引都在 npm 上（[见下文](#kit-packages-and-the-kit-index)）。本页描述发布工作流现在产出的东西，包括捆绑包。

每个 Kition SDK 版本是 npm 上 `kition` 的一个版本（`@kition/cli` 和 `@kition/cli-<platform>`）以及 SDK 的 TypeScript 库的一个版本（`@kition/sdk`，一个包，每个库一个子路径），以及 [KitionAI/kition-sdk](https://github.com/KitionAI/kition-sdk/releases) 的一个 GitHub Release，标签为 `sdk-v<version>`，附带 SDK 捆绑包。两者都来自仓库发布工作流（`.github/workflows/release.yml`）中的同一次构建<!-- site-cut -->，该工作流还会在另一个 npm scope 上演练发布（[见下文](#releasing-and-rehearsing)）<!-- /site-cut -->。下载它们不需要账号、令牌，也不需要 Rust。

个人或 agent 安装的东西来自 npm：`kition`（包 `@kition/cli` 和 `@kition/cli-<platform>`，以及下载后者的安装脚本 `install.sh` 和 `install.ps1`）、每个 kit（`@kition/<kit>-<platform>`、`@kition/<kit>`）以及 kit 索引（`@kition/kits`）。这条路径上没有任何东西从 GitHub 下载，所以只要有一个 npm 仓库应答，它就能工作：`registry.npmjs.org`、它的镜像 `registry.npmmirror.com`（可以从中国大陆访问），或者用户指定的仓库（[cli.md](cli.md#the-registries)）。

## 一次发布包含什么

| 资产 | 内容 |
| --- | --- |
| `kition-sdk-<version>-<platform>.tar.gz` | 一个平台的 SDK 捆绑包：`darwin-arm64`、`darwin-x64`、`linux-arm64`、`linux-x64`（glibc 2.17 或更高）、`win32-x64` |
| `kition-<version>-<platform>.tar.gz` | 一个平台的 `kition` 命令行：`kition`（Windows 上为 `kition.exe`）和 `LICENSE`，即发布放进 `@kition/cli-<platform>` 的那些字节；为一个已发布版本补发缺失 npm 包的运行会从这里取 `kition`（[见下文](#when-a-release-stops-half-way)） |
| `install.sh`、`install.ps1` | 适用于 macOS 和 Linux 以及 Windows 的 `kition` 安装脚本；同样的文件以 `dist/install.sh` 和 `dist/install.ps1` 放在 `@kition/cli` 中 |
| `kits-index.json` | 发布时 kit 索引的一个快照，作为记录；不是 `kition` 读取的索引（[见下文](#the-snapshot-in-each-release)） |
| `kition-sdk-<version>.json` | 发布清单：SDK 的提交；每个 kit 的版本、npm 包和完整性，以及构建其可执行文件的提交；每个平台的捆绑包以及其中的每个可执行文件，带有它的大小、SHA-256 以及它用 `kit.initialize` 应答的 kit 版本；每个平台的 `kition` 归档（`cli`）、kit 索引快照（`index`）和安装脚本，各自带有大小、SHA-256 和 URL；每个 schema 及其 URL |
| `<name>.schema.json` | SDK 的各个 schema（`kit.schema.json`、`mcp-tools.schema.json`、`kit-process-protocol.schema.json`、`kits-service.schema.json`、`kits-index.schema.json`），每个都在一个带版本的地址上 |
| `SHA256SUMS` | 上面的每个资产，`sha256sum -c` 格式 |

每个资产还带有一份构建来源证明（build provenance attestation）：`gh attestation verify <file> --repo KitionAI/kition-sdk`。

一个捆绑包解包为一个文件夹：

```text
kition-sdk-<version>-<platform>/
  manifest.json        SDK version, source commit, platform; every file with size and SHA-256
  SHA256SUMS           sha256sum -c format, every file
  CHANGELOG.md  LICENSE
  npm/                 the @kition/sdk tarball (kition-sdk-<version>.tgz)
  kits/                each kit's editor package (kition-<kit>-<version>.tgz, as npm packs
                       @kition/<kit>), as pinned in Kition's kits.lock.json,
                       kits/<kit>/kit.json, each package's manifest, and kits/resources/,
                       the fonts and other files the kits bring, once for all of them
  bin/<platform>/      kition-kits, kition-kits-mcp and kition-<kit> for each kit (.exe on Windows)
  docs/                this guide (docs/sdk), the platform documents, the schemas, and the Kit
                       Harness Protocol (KHP) under docs/khp/
```

`bin/<platform>/` 中的每个 kit 可执行文件，都是从构建其编辑器包的那个提交构建的（Kition 的 `kits/kits.lock.json` 为它固定的 `commit`，包的 `kition.build` 字段指明它），并在发布之前在它的平台上启动过：它用其包的 kit id 和版本以及 SDK 的 Kit Process Protocol 版本应答了 `kit.initialize`，否则就没有这次发布。带 `kit_executables: published` 的发布运行不构建任何 kit：它从 kit 已发布的包 `@kition/<kit>-<platform>` 中，按锁文件固定的版本、完整性和提交获取每个 kit 可执行文件（`tools/kit-executables.mjs`；缺少某个包或与锁文件不符会中止运行），并像检查构建出的可执行文件那样检查它。这时它的 `kition-sdk-<version>.json` 会为每个 kit 可执行文件指明那个包、版本和完整性（`package`），它的发布说明会说明这次发布没有构建它们；证明所证明的是这次运行生成的文件，而不是这些可执行文件的一次构建。

`kition` 命令行则一次获取一个 kit：在需要时，它把每个 kit 的 npm 包（按 kit 索引的指明）下载到 `~/.kition` 下的一个存储中（[cli.md](cli.md)）。每个 kit 仓库发布自己的包，索引从它们的仓库元数据汇集而来（见下文）。一次发布不发布任何 kit 包；它的 `kits-index.json` 只是该索引的一个快照（见下文）。

## `kition` 及其安装脚本

npm 包 `@kition/cli-<platform>` 携带为该平台构建的、不含任何 kit 的 `kition`，即 `bin/kition`（Windows 上为 `bin/kition.exe`）；`kition --version` 给出它的版本。npm 包 `@kition/cli` 把它们每一个都作为可选依赖，提供启动它的 `kition` 命令（`npm install -g @kition/cli`、`npx -y @kition/cli <command>`；[cli.md](cli.md#installing-it)）。DeepSeek Harness 插件 `@kition/dsh-kits` 依赖与它自己版本相同的 `@kition/cli`，所以安装它会带来那个 `kition`，由它直接启动；发布会把它和它们一起发布，在 `@kition/cli` 之后<!-- site-cut -->（[见下文](#releasing-and-rehearsing)）<!-- /site-cut -->。一次发布所附带的可执行文件，包括 `kition`，都用工作区的 `dist` 配置构建（LTO、单个代码单元、去除符号）。

没有 Node.js 时，`install.sh` 和 `install.ps1` 安装同一个 `kition`：它们从 `kition` 自己使用的仓库列表中第一个应答的仓库，读取 `@kition/cli-<platform>` 的元数据（它的最新版本，或给定的版本），从该仓库下载它的 tarball，对照元数据给出的完整性（SHA-512）进行校验，并把它的 `bin/kition` 安装为 `~/.kition/bin/kition`；它们需要 `curl`（或 `wget`）和 `tar`（Windows：PowerShell 和 `tar.exe`），不需要 npm。它们随 `@kition/cli` 一起发布，所以任何提供 npm 包文件的服务器都能提供它们（[cli.md](cli.md#installing-it)）：

```sh
curl -fsSL https://unpkg.com/@kition/cli/dist/install.sh | sh
```

## Linux：glibc 下限

一次发布的 Linux 可执行文件（`kition`、`kition-kits`、`kition-kits-mcp` 和每个 kit 的）在 glibc 2.17 及以后的版本上运行：CentOS 7、RHEL 7、Debian 8、Ubuntu 14.04 以及每个更新的 glibc 发行版，x64 和 arm64 都可以。发布工作流用 [cargo-zigbuild](https://github.com/rust-cross/cargo-zigbuild)（`--target <triple>.2.17`）把它们链接到 glibc 2.17，而不是构建机器的 glibc，并且在其中任何一个需要更新的 `GLIBC_` 符号版本时让构建失败（`node base/tools/glibc-floor.mjs --max 2.17 <file>...`，它读取每个文件的 ELF 版本需求）。不支持使用 musl C 库的 Linux（Alpine）。

## kit 包和 kit 索引

每个 kit 仓库用它的 Package 工作流在 npm 上发布自己的包（Kition 的 `docs/kits.md` 第 4b 节，它用本仓库的 `base/tools/kit-npm-package.mjs` 写出并检查这些包）。对于一个 kit 版本 `<version>`（它的 `kit.json` 的 `version`）：

| 包 | 内容 |
| --- | --- |
| `@kition/<kit>-<platform>@<version>` | 一个平台的 headless kit（`darwin-arm64`、`darwin-x64`、`linux-arm64`、`linux-x64`、`win32-x64`；npm 的 `os`、`cpu`，以及 Linux 上的 `libc`）：包顶层是 `kit.json` 和 `kition-<kit>`（Windows 上为 `.exe`），kit 有 `agent/guide.md` 和 `agent/checks.json`（KHP K17）时它们也在旁边（`base/tools/kit-npm-package.mjs headless --agent <kit repository>`） |
| `@kition/<kit>@<version>` | 编辑器：文件夹 `<kit>-ui/`（`index.html`、引擎、该 kit 的 `kit.json`，以及 `resources.lock.json`，它列出编辑器从单独的包中取用的字体和其他文件） |
| `@kition/resource-<kind>-<name>@<version>` | kit 带来的一种字体或其他文件，连同它们的许可证，例如 `@kition/resource-fonts-inter`。`kition` 随 kit 一起获取它们，或者在文档第一次需要某一个时获取；`kition kit export` 把它们写在编辑器旁边 |

kit 索引是 `@kition/kits`。工具、工作流和 `kition` 从 `KITION_NPM_SCOPE` 读取另一个 npm scope（用于在 `@kitionstage` 上的演练），其中的包以同样的方式命名：`<scope>/<kit>-<platform>`、`<scope>/<kit>`（编辑器）和 `<scope>/kits`（索引）。任何 kit 都不能与该 scope 的其他包同名（`cli`、`sdk`、`kits`、`tessera`……；`base/tools/kit-npm.mjs` 的 `NOT_KIT_NAMES`）。

<!-- site-cut -->
发布由 `.github/workflows/release.yml` 自己在这样一个 scope 上用一个 stage scope 演练（[见下文](#releasing-and-rehearsing)）：它发布命令行各个包的副本，重命名为 `<scope>/cli-<platform>` 和 `<scope>/cli`，发布 SDK 的副本，重命名为 `<scope>/sdk`，以及 DeepSeek Harness 插件的副本，重命名为 `<scope>/dsh-kits`，版本为一个预发布版本。启动器启动与它自己同名的平台包（`<launcher>-<platform>`），并且在发布于 `@kition` 以外的地方时，如果 `KITION_NPM_SCOPE` 没有设置，就把它设为自己的 scope，所以 `npx -y @kitionstage/cli@<version> kit install note` 会安装演练用的 kit；它的 `install.sh` 和 `install.ps1` 在它们唯一的 scope 行中写明该 scope，所以它们安装 `<scope>/cli-<platform>`。插件的副本精确依赖该版本的 `<scope>/cli`，它的每个文件在原先写 `@kition` 的地方都写 `<scope>/dsh-kits` 和 `<scope>/cli`（它的补丁和它的浏览器模块 id——DeepSeek Harness 按这个 id 加载它——以及它在其中查找 kition 的启动器），并且它在 `KITION_NPM_SCOPE` 没有设置时，以设为自己 scope 的 `KITION_NPM_SCOPE` 启动那个 kition，与启动器的做法一样：`dsh plugin --profile web add @kitionstage/dsh-kits@<version>` 会安装演练用的插件、它的 kition 以及演练用的 kit。

<!-- /site-cut -->
这些文件就是 kit 在使用 npm 之前的归档中的文件（相同的名字和字节）；只有容器是 npm 的：一个 `.tgz`，所有内容都在 `package/` 下，旁边有一个 `package.json`。每个 `package.json` 都带有一个 `kition` 字段（`base/tools/kit-npm.mjs`）：`kit`、`id`、`name`、`version`、`role`（`headless` 或 `ui`）、`platform`（headless）、`protocol`（它使用的 Kit Process Protocol）、`extensions`（它编辑的文件类型）、`views`（它只查看的文件类型），以及 `build`，即构建它的提交。`package.json` 的其余部分在 npm 上介绍该 kit，来自 Kition Base 的 `base/templates/community/repositories.json`（不在其中的 kit 会被拒绝）：`description` 是该 kit 的一句话描述（headless 包会加上 `(<platform> executable)`），`repository`、`homepage` 和 `bugs` 是它的 GitHub 仓库，以及 `keywords`。headless 包还附带一个简短的 `README.md`；编辑器包的 README（该 kit、包中有什么、`kition` 如何安装它以及如何嵌入它、它的格式、Kition 家族）是它的 `package.json` 的 `readme`，因为 `kition` 和 Kition 认为包的顶层只包含 `<kit>-ui/`。一个版本只发布一次：工作流只发布 npm 缺少的东西，把 npm 已有、字节相同（npm 的完整性）的版本算作完成，而当 npm 有不同的字节时停止。所以一个 kit 版本的包一出现在 npm 上就可以安装；不需要 SDK 发布。

使用 npm 之前发布的最大的 headless 归档，压缩后为 49.2 MB；Kition 的 kit 锁文件中最大的编辑器归档是 Table 的，22.2 MB。npm 的仓库没有公开的包大小限制；实际上几百 MB 的上传会被拒绝，所以这些 kit 远低于这个限制。

`kition` 从 npm 包 `@kition/kits` 读取 kit 索引，即其 `latest` 版本中的文件 `kits-index.json`。`.github/workflows/kits-index.yml` 在维护者启动它时（手动；它没有定时计划）用 `tools/kits-index.mjs` 发布它。它的 `scope` 输入（默认为 `@kition`，作为 `KITION_NPM_SCOPE` 传递下去）把另一个 npm scope 的 kit（`<scope>/<kit>-<platform>`、`<scope>/<kit>`）汇集到 `<scope>/kits` 中：

- 对于 Kition 的 `kits/modules.json` 指明的每个 kit，它读取该 kit 各个包的仓库元数据：至少有一个 headless 包的每个版本、每个包的 tarball 大小和 npm 完整性，以及 `kition` 字段。不下载任何 tarball。仓库是唯一的来源：除了相同字节的大小之外，不从之前的索引沿用任何东西，并且每个 kit 都在其中，而不仅仅是 `base/published-kits.json` 中的那些（本 SDK 记载和捆绑的 kit）。
- 被撤回的版本永远不会列出。npm 不允许替换任何版本，而取消发布并不实际，所以错误发布的版本会留在 npm 上，当它是最高版本时，`kition kit install` 会取用它。本仓库的 `kits-withdrawn.json` 按 kit 列出这样的版本（`{ "<kit>": ["<version>"] }`；目前没有），工具默认读取它（`--withdrawn <file>` 指定另一个）。被撤回的版本在其他任何事情之前就被跳过：不检查它的元数据，不询问它的大小，下面的规则不会拿后面的版本与它比较，报告在其 kit 下列出它（`withdrawn, left
  out: <version>`）；使用 `--previous` 时，它的包被移出。npm 没有列出的被撤回版本不会被提及。如果列表不是一个从 kit 名到非空、不重复版本列表的对象，或者列出了 `kits/modules.json` 中没有的 kit，运行会停止。
- 仍在发布中的版本会被暂缓。kit 的 Package 工作流在几分钟内一个接一个地发布一个版本的各个包，npm 在稍后才逐个显示它们；在此期间汇集的索引会列出一个没有编辑器的版本，而 `kition kit install` 会取用它，而不是有编辑器的较低版本。所以，一个版本如果缺少该 kit 已列出的最高较低版本所拥有的某个包（某个平台，或编辑器），就不列出；下一个版本仍与那个已列出的版本比较。kit 的第一个版本，以及包相同或更多的版本，会被列出。报告列出每个被暂缓的版本（`held <kit> <version>: still being published (no ui package;
  <lower version> has one)`），使用 `--previous` 时，它的包被移出；暂缓不是错误，所以一个真的去掉了某个平台或编辑器的 kit 会一直在那里显示，直到它的维护者采取行动。
- npm 还不提供其 tarball 的包，在那次运行中算作未发布：在一次发布之后的一两分钟内，npm 的元数据会列出该版本，而它的 tarball 应答 404（对大小请求、HEAD 或一字节的范围请求）。该包被排除，所以当一个较低的已列出版本有该包时，这个版本会被暂缓（`held <kit> <version>: still being published (no
  darwin-arm64 package; <lower version> has one; the darwin-arm64 tarball is not downloadable yet)`），而 kit 的第一个版本会在没有它的情况下被列出；报告会说明这一点，之后的一次运行会列出它。之前的索引为同一完整性给出的大小不需要再请求。
- 每个索引条目按平台以及为编辑器指明包、它的大小和它的完整性。`kition` 从任何应答的仓库下载那个包，除非它的字节具有那个大小和完整性、并且它的 `package.json` 指明了那个包和版本，否则拒绝它。
- 一个包的 `kition` 字段缺失，或与该版本的其他包不一致（id、协议、扩展名）时，运行停止；无法读取的仓库（除元数据、大小或 404 之外的任何应答）也会让运行停止。失败永远不会发布一个更小的索引。
- 一个 kit 的 id、名字、扩展名和查看格式来自它最新版本的 `kition` 字段，这样 gateway 在该 kit 安装之前就能以只读方式打开那些查看格式。每个版本保留它的包所声明的 Kit Process Protocol。索引会对照它的 schema 进行检查，并以固定的顺序写出，所以相同的包产生相同的字节。
- 没有任何 kit 的索引永远不会发布：已发布的那个保持不变。
- 新的 kit 版本不能与 npm 上的命令行和 SDK 一起工作时，什么都不会发布。kit 的发布不带 SDK，所以它的新版本遇到的是人们已经有的命令行和 SDK。对于最新版本不在已发布索引中的每个 kit，`tools/check-released-sdk.mjs` 用 `kition kit install` 安装那个版本，通过 `kition mcp` 新建并读取一个文档，再用 `@kition/sdk/embed` 在 Linux 上的 Chromium 中，用该 kit 的编辑器打开这个文档。已发布的 `kition` 运行不了的版本，例如使用更新协议的版本，和打不开的版本一样算没有通过。没有通过的 kit 要修好，或者等到带有它所需内容的 SDK 发布。使用工作流的 `check_only` 输入时，它打开索引中的每个 kit，什么都不发布。
- 只有当索引的字节改变时，工作流才发布 `@kition/kits` 的一个新版本（`0.2.<n>`，比上一个多一），并把它标记为 `latest`。`@kition/kits` 的各个版本就是索引的历史。之后它等待，直到 npm 显示该版本及其字节（它的元数据、指向它的 `latest`、带有元数据所给完整性的 tarball），每 30 秒询问一次，最多 40 分钟（`node base/tools/kit-npm-package.mjs visible`），超过之后失败，并指明 npm 仍然缺少什么。
- 永远不读取 npm 对首次发布的占位。一个包名首次发布之后的几分钟内（一个 30 MB 的包为 12 到 24 分钟），npm 只列出版本 `0.0.0-stage`，并把 `latest` 指向它。汇集器在每个 kit 包中都排除这个版本；如果一次工作流运行的已发布索引的 `latest` 仍然是这个占位，运行会在发布之前停止；`kition` 会说 `<index package> is being published on
  npm (it shows only npm's placeholder 0.0.0-stage yet); try again in a few minutes`，并显示已安装的 kit 或它之前读到的索引。

**这是本仓库发布的唯一会移动的东西。** 每个包版本、发布和资产一经发布就永不改变（见下文）；每当一个 kit 仓库发布一个版本时，索引的 `latest` 就会移动。

手动运行它（只读）：

```sh
node tools/kits-index.mjs --modules <kition>/kits/modules.json --dry-run      # what the index would hold
node tools/kits-index.mjs --modules <kition>/kits/modules.json --out kits-index.json \
  --previous <published kits-index.json>                  # write it; name what enters and leaves
```

`--registry <address>` 读取另一个仓库（一个镜像，或测试用的仓库）；`--withdrawn <file>` 读取 `kits-withdrawn.json` 之外的另一个撤回版本列表；`--package <folder> --version
<version>` 还会写出工作流发布的 npm 包。

### 每次发布中的快照

每次 SDK 发布还附带 `kits-index.json`：发布时由发布工作流中的 `tools/kits-index.mjs` 汇集的索引，此后永不改变，是截至该发布时已发布的 kit 版本的记录。`kition` 不读取它。

发布工作流自己汇集这个快照，而不是复制已发布的包，所以一次发布不依赖于它。失败，或汇集到的索引中没有任何 kit，会中止发布：没有它，任何发布都不会进行。`tools/sdk-release.mjs` 对照 `schemas/kits-index.schema.json` 检查它，在发布清单（`index`）和 `SHA256SUMS` 中列出它，并拒绝它旁边的任何其他 `kits-index*.json`；kit 包也会被拒绝。

## 获取一份

```sh
v=0.2.2027010117 p=darwin-arm64
base=https://github.com/KitionAI/kition-sdk/releases/download/sdk-v$v
curl -fsSLO "$base/SHA256SUMS"
curl -fsSLO "$base/kition-sdk-$v.json"
curl -fsSLO "$base/kition-sdk-$v-$p.tar.gz"
grep -E " (kition-sdk-$v.json|kition-sdk-$v-$p.tar.gz)\$" SHA256SUMS | shasum -a 256 -c
tar -xzf "kition-sdk-$v-$p.tar.gz"
cd "kition-sdk-$v-$p" && shasum -a 256 -c SHA256SUMS
```

要固定一个版本，从 `kition-sdk-<version>.json`（`platforms.<platform>.binaries`）中记录捆绑包的 SHA-256，或你使用的每个可执行文件的 SHA-256。

解包捆绑包之后，安装 SDK，解出 Note 编辑器，并把各个 kit 的字体放在它旁边。kit 有它自己的版本，所以它的归档名可能与 SDK 的不同。

```sh
npm install "./npm/kition-sdk-$v.tgz"
mkdir -p public/kits
tar -xzf kits/kition-note-*.tgz -C public/kits --strip-components=1 package/note-ui
cp -R kits/resources public/kits/
```

对于通常的 CLI 设置，运行 [`kition mcp` 或 `kition serve`](cli.md#commands)。要直接运行捆绑包中的独立可执行文件，在捆绑包文件夹中从下面的命令中选择一个。

```sh
mkdir -p workspace
"bin/$p/kition-kits-mcp" --workspace "$PWD/workspace" --kits-dir kits
"bin/$p/kition-kits" serve --workspace "$PWD/workspace" --kits-dir kits
```

`kition-kits` 和 `kition-kits-mcp` 在捆绑包的 `kits/` 旁边的 `bin/<platform>/` 中找到每个 kit 的可执行文件。自己启动 kit 可执行文件的宿主（Kit Process Protocol，H11）可以对照发布清单为每个可执行文件给出的 SHA-256 检查它。

`@kition/sdk` 携带每个子路径（`embed`、`embed/server`、`script`、`sync`、`kdm`……）；React 和 `@kition/tessera` 是它的可选 peer 依赖。

## 版本一经发布永不改变

已发布的发布、它的标签和它的资产永远不会被删除、替换或移动，一个版本号永远不会被使用两次；每个 npm 包也是如此，包括 kit 包（npm 本身会拒绝以前发布过的版本，即使在取消发布之后）。更正就是一个新版本。各仓库开启了 GitHub 的不可变发布，对发布强制执行这一点。`@kition/kits` 的 `latest` 标签是唯一会移动的东西（见上文）。

<!-- site-cut -->
## 发布和演练

`.github/workflows/release.yml` 是真正发布及其在另一个 npm scope 上演练的唯一路径，所以演练的就是要发布的。它是手动启动的。它的输入在构建任何东西之前，全部由 `node tools/stage-package.mjs target` 检查：

| 输入 | 演练（`@kition` 以外的任何 scope） | 真正发布（`@kition`） |
| --- | --- | --- |
| `scope` | `@kitionstage`，默认值 | `@kition`，显式给出 |
| `version` | 为空时为 `<sdk.json version>-stage.<run number>` | `sdk.json` 的；给出或为空。`sdk.json`、`crates/kition-cli/Cargo.toml`、`packages/kition/package.json`、`packages/sdk/package.json` 和 `plugins/deepseek-harness/kition-kits/package.json`（它的版本以及它对 `@kition/cli` 的依赖）都必须写明它，否则什么都不会开始 |
| `platforms` | 为空时为 `darwin-arm64`（该组织同时最多运行 5 个 macOS 作业） | 每个平台；指定得更少会中止运行 |
| `tessera` | 已发布的 `<scope>/tessera@<version>`，例如 `@kitionstage/tessera@0.2.0-stage.2`；`<scope>/sdk` 把它的 peer `@kition/tessera` 指定为恰好那个版本 | `^0.2.0` 中一个已发布版本的 `@kition/tessera`；`@kition/sdk` 把它的 peer 指定为 `^0.2.0` |
| `kition_commit` | 为空：只有 `kition`、`kition-kits` 和 `kition-kits-mcp`，没有 kit、捆绑包或发布文件；给出时：像真正发布那样构建它们（发布文件是这次运行的一个产物），使用一个在演练 scope 中固定了 npm 上每个已发布 kit 的锁文件 | KitionAI/kition 的一个提交，它的 `kits/kits.lock.json` 在 `@kition` 中固定了 npm 上每个已发布的 kit（见下文），为 SDK 捆绑包构建的 kit |
| `kit` | `note`：每个平台的 `kition` 副本在任何东西发布之前从该 scope 安装它 | 相同 |
| `kit_executables` | `build`，默认值：每个平台从锁文件固定的提交构建每个 kit 的 headless 可执行文件；`published`：改为从锁文件中的包 `<scope>/<kit>-<platform>` 获取它们（见上文），这需要 `kition_commit` | 相同 |
| `dry_run` | `false`；`true`：构建并检查一切，但什么都不发布（没有 npm 包、没有 GitHub Release、没有证明、没有 npmmirror 请求），发布文件是这次运行的一个产物 | 相同 |
| npm 令牌 | `NPM_TOKEN_STAGE` | `NPM_TOKEN` |

```sh
# A rehearsal
gh workflow run release.yml -R KitionAI/kition-sdk -f scope=@kitionstage -f tessera=@kitionstage/tessera@0.2.0-stage.2
# The real release
gh workflow run release.yml -R KitionAI/kition-sdk -f scope=@kition -f version=0.2.2027010117 \
  -f tessera=@kition/tessera@0.2.0 -f kition_commit=<KitionAI/kition commit>
```

两者都在每个平台的运行器上构建 `kition`（以及 kit 的可执行文件和 SDK 捆绑包），构建 `@kition/sdk` 并对照给定的 Tessera 执行它的打包检查、冒烟检查以及它在 Chromium 中的编辑器 worker，并生成打包后各个包的副本（`tools/stage-package.mjs release`）：演练把它们重命名为它的 scope 和版本；真正发布保留它们的名字和版本，启动器依赖每个平台包。每个平台的副本与那里的启动器副本一起运行（`--version`，以及从该 scope 安装的 kit），在 macOS 和 Linux 上，插件的副本仅从这些副本按名字安装，就像 DeepSeek Harness 安装它那样（`tools/check-dsh-plugin-package.mjs`：它带来那个平台的 `kition`，逐字节相同，其中有 `gateway` 命令）。然后 `tools/stage-package.mjs order` 检查这些副本恰好是每个平台的 `<scope>/cli-<platform>`、`<scope>/cli`、`<scope>/sdk` 和 `<scope>/dsh-kits`，并向 npm 询问每一个（`base/tools/kit-npm-package.mjs state`）：npm 已有、字节相同的版本算作完成，字节不同的版本会在任何东西发布之前中止运行。它们按这个顺序发布，每个都带 `--tag latest` 和来源证明，运行会等到 npm 提供每一个及其字节为止。

只有真正发布才会创建 GitHub Release（先是草稿，在 npm 有了每个包之后再发布），带有它的发布说明（`node tools/sdk-release.mjs --notes`，列出 `@kition/cli`、它的安装脚本、`@kition/sdk` 和该 scope 的 kit 索引）、它的来源证明，并请求 npmmirror 复制这些包。演练在 GitHub 上不创建标签、发布或发布说明：它的发布文件是这次运行的一个产物，它的步骤摘要给出 kit 写进 `web/package.json` 的那几行（`"@kition/sdk": "npm:<scope>/sdk@<version>"`、`"@kition/tessera":
"npm:<tessera>"`）。

不发布的：`packages/` 下的 SDK 库（`kdm`、`kit-editor`……），它们是 `@kition/sdk` 作为其子路径携带的私有工作区包；`@kition/base`，它有自己的发布（见下文）；以及 kit 包和 kit 索引（见上文）。

## Kition Base 自己的发布

`@kition/base` 是 kit 的编辑器所依据的基础，不属于本仓库：[Kition Base](https://github.com/KitionPkg/kition-base) 用它自己的版本发布它（[它的发布](https://github.com/KitionPkg/kition-base/blob/main/docs/development.md#the-release)），两边的发布都不会启动对方。构建一个 SDK 所用的 Kition Base 提交，就是子模块 `base/` 的提交。

<!-- /site-cut -->
## 发布中途停止时

发布工作流在发布任何东西之前先构建并检查一切。然后它把 GitHub Release 创建为草稿（还没有标签；仍可以删除），发布 npm 包（npm 上发布过的版本永远不能再次发布，所以这是无法撤销的一步），最后发布草稿。在 npm 上，每个平台的 `@kition/cli-<platform>` 先发布，然后是依赖它们的 `@kition/cli`，然后是 `@kition/sdk`，然后是依赖 `@kition/cli` 的 `@kition/dsh-kits`。

- **它在 npm 之前、或在 npm 进行到一半时停止**（令牌被拒绝、仓库宕机）：从同一个提交再运行一次，最好用 "Re-run failed jobs"，它会保留已经构建好的可执行文件。草稿会被替换，npm 上已经以相同字节发布的每个版本都算作完成，其余的会被发布。来自另一个提交的草稿会中止运行：npm 可能持有从那个提交发布的包；从那个提交再运行，或者在 npm 没有该版本的任何包时删除草稿。
- **发布已经发布，而 npm 缺少该版本的一些包**（例如，一个无权发布新名字的 `NPM_TOKEN` 拒绝了首次发布）：给令牌这个权限，然后用相同的输入，从标签 `sdk-v<version>` 运行工作流（"Use workflow from"，选该标签）。这次运行会看到从那个提交发布的发布，只发布 npm 缺少的东西：没有草稿，没有捆绑包，没有新的发布。`@kition/cli-<platform>` 包携带的是该发布自己的 `kition-<version>-<platform>.tar.gz` 中的 `kition`，对照它的 `SHA256SUMS` 检查，而不是一次新的构建。从任何其他提交运行都会中止。
- **npm 已经有了该版本的某个包，但字节不同**：运行会在发布任何东西之前停止，因为 npm 从不替换一个版本。把每个版本来源都移到一个新版本，然后重新发布。每个平台的 `kition` 还必须在任何东西发布之前，在它的冒烟测试中应答 `kition gateway --help`。

## 发布之后

`.github/workflows/npm-smoke.yml` 带着版本号手动运行，在 macOS（arm64、x64）、Linux（x64、arm64）和 Windows 上从 npm 仓库安装 `@kition/cli`，安装一个 kit，并像 agent 那样启动 `kition agent add` 注册的命令（从全局安装，以及通过 `npx`），通过 MCP 向它询问它的工具。在 Alpine 上，它检查该命令是否把 musl 列为它无法运行的原因。它不发布任何东西。

`.github/workflows/npm-deprecate.yml` 带着包名和一条消息手动运行，在 npm 上把被某次发布取代的 `@kition` 包标记为已弃用。

## 在本地制作一份

`node packages/kition/scripts/platform-package.mjs` 从一个构建好的 `kition` 写出 `@kition/cli-<platform>`，`link --local` 让一个打包好的 `@kition/cli` 按文件依赖这些打包好的包，所以 `npm install -g --prefix <folder> kition.tgz` 会像 npm 从仓库安装它们那样安装两者，而不发布任何东西：

```sh
cargo build --release -p kition-cli
node packages/kition/scripts/platform-package.mjs platform --platform darwin-arm64 --kition target/release/kition --out target/kition/npm
mkdir -p target/kition/packed && npm pack target/kition/npm/darwin-arm64 --pack-destination target/kition/packed
node base/tools/pack-public-packages.mjs kition         # target/npm-pack/kition.tgz
node packages/kition/scripts/platform-package.mjs link --local --launcher target/npm-pack/kition.tgz --out target/kition/packed
npm install -g --prefix /tmp/kition-npm target/npm-pack/kition.tgz && /tmp/kition-npm/bin/kition --version
```

`node tools/sdk-bundle.mjs`（`pnpm sdk:bundle`）在开发者机器上用那里构建的可执行文件组装一个捆绑包；它不发布任何东西。`--out` 指定一个新的或空的文件夹，或者一个较早的捆绑包：新的捆绑包完整之后才替换它，给出 `--archive` 时连同它的归档一起替换。较早的捆绑包里如果有文件是后来加入或改动过的（按它的 `SHA256SUMS` 中的校验和判断），就会被拒绝，并指出那个文件；系统在被查看过的文件夹里写下的文件（`.DS_Store`、`Thumbs.db`、`desktop.ini`）不算改动，会被移到新的捆绑包里。当新的捆绑包无法就位时，较早的那个会放回去，它的归档只在有 `.sha256` 时才放回，放不回去的或不属于这次运行的东西会保留在错误所说的位置。`tools/release-archives.mjs` 从一个包含若干 `bin-<platform>/` 文件夹（每个都含有 `kition`）的文件夹制作 `kition` 归档；`--version` 指定一次演练自己的版本：

```sh
node tools/release-archives.mjs --bin <folder> --out <release folder> --version 0.2.2027010117
```

`install.sh` 可以从用 `KITION_NPM_REGISTRY` 指定的任何仓库安装（一个本地仓库，例如发布了 `@kition/cli-<platform>` 的 Verdaccio，或者以仓库布局提供的 `npm pack` 的 tarball，就像 `tools/install-script.test.mjs` 所做的那样）。`kition` 以同样的方式从这些仓库安装 kit，也可以从用 `KITION_INDEX` 或 `--index` 指定的任何索引安装：由 `tools/kits-index.mjs --out` 写出、其包在这些仓库上的索引。用 `--standard <folder>`（或 `KIT_STANDARD_DIR`；[kitharness/kitharness](https://github.com/kitharness/kitharness) 的一个克隆）提供一份 KHP 规范，用 `--lock <file>`（或 `KITION_KITS_LOCK`；Kition 的 `kits/kits.lock.json`，每个 kit 一个 npm 固定版本，按 `base/tools/kit-lock.mjs` 的读法）提供一个 kit 锁文件。编辑器包从 npm 仓库（`KITION_NPM_REGISTRY`、`.npmrc` 中的、npmjs.org、npmmirror.com）下载，并对照锁文件固定的完整性和大小检查。

```sh
pnpm sdk:bundle -- --archive                       # all kits in sdk.json, no executables
pnpm sdk:bundle -- --kits note --kit-assets <folder-with-tarballs>
KITION_KITS_MCP=<kition-sdk>/target/release/kition-kits-mcp \
KITION_KIT_NOTE_BINARY=<kition-note>/target/release/kition-note \
  pnpm sdk:bundle -- --kits note                   # with executables, for this machine's platform
```

kit 的 headless 可执行文件用 `cargo build --release -p
kition-<kit>` 从它的仓库构建；它嵌入的字体来自该 kit 的 `scripts/fetch-fonts.sh`（它的 `docs/development.md`，"Fonts"）。
