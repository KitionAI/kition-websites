<!--
The Chinese (zh-CN) of kition-sdk docs/sdk/cli.md.
Translated from English revision sha256 a093814d96e1c1a87549d869a618e095e2eae64500b18afabb6baba9d04aba00
When the English page changes, translate the change and update this hash (docs/i18n.md, "The docs in Chinese").
The title and the description below are the Chinese of what the site gives this page (tools/sync-sdk-docs.mjs PAGES).
description: kition 从 kit 索引把 kit 安装到本地存储，并在一个工作区文件夹上运行它们，就像 Docker 拉取并运行镜像：kit install、upgrade、add 和 pack，agent add，mcp，serve，gateway 和 doctor。免费，不需要密钥。
-->
# kition 命令行：按需获取 kit

`kition` 是一个小程序，里面不含任何 kit。kit 列在一个 kit 索引中，在你需要时（或在你的 agent 第一次打开某个 kit 的文件时）下载到 `~/.kition` 下的 kit 存储中，并就地升级。为 MCP 客户端运行 `kition mcp`，为带有编辑器和 agent 的工作区运行 `kition gateway`。两者都可以在首次使用时安装 kit。对于使用 Kits Service 的程序，在启动 `kition serve` 之前，先用 `kition kit install` 安装它需要的 kit。

它在任何机器上都免费，包括服务器，不需要许可密钥。

如果你了解 Docker，`kition` 为 kit 扮演同样的角色：

| Docker | `kition` |
| --- | --- |
| 镜像 | kit：它的引擎可执行文件、它的 `kit.json` 和它的编辑器包 |
| 镜像仓库 | [kit 索引](#the-kit-index)，其中的包来自 [npm 仓库](#the-registries) |
| `docker pull` | `kition kit install <kit>`（或者什么都不做：`kition mcp` 和 gateway 会在第一次打开某个 kit 的文件时安装该 kit） |
| 本地镜像存储 | [kit 存储](#the-store)，`~/.kition/kits` |
| `docker run` | `kition mcp`、`kition serve`、`kition gateway`：正在使用的 kit，为一个工作区运行 |
| 挂载的卷 | 工作区文件夹（`--workspace`），kit 读写的唯一文件夹 |
| 守护进程 | [`kition gateway`](#the-gateway)：持有一个工作区的 kit 和编辑器的唯一进程 |

相似之处到此为止：Kition Desktop 把 kit 的编辑器带在自己里面，只有它下载的程序在这个存储中（[见下文](#the-store)）；kit 作为你系统的一个进程运行，而不是在容器中（`--sandbox` 把它放进操作系统的沙箱），一个 gateway 服务一个工作区，而不是整台机器。

## 安装它

不需要编译任何东西，也不需要 Rust。任选一种：

```sh
# with Node.js 20 or later: npm installs kition for this platform and the `kition` command
npm install -g @kition/cli
kition --version
# or run it without installing; npx keeps it in npm's cache
npx -y @kition/cli kit install note
npx -y @kition/cli mcp --workspace <folder>
```

```sh
# without Node.js, macOS and Linux (glibc): the latest kition from npm, into ~/.kition/bin/kition
curl -fsSL https://unpkg.com/@kition/cli/dist/install.sh | sh
# To pin the installer and the command line to the same release, choose one source.
v=0.2.2026123007
curl -fsSL "https://unpkg.com/@kition/cli@$v/dist/install.sh" | sh -s -- "$v"
# Or extract the installer from that release's npm tarball on a mirror.
curl -fsSL "https://registry.npmmirror.com/@kition/cli/-/cli-$v.tgz" | tar -xzO package/dist/install.sh | sh -s -- "$v"
```

```powershell
# without Node.js, Windows (x64; Windows 11 on Arm runs it by emulation): into %USERPROFILE%\.kition\bin\kition.exe
irm https://unpkg.com/@kition/cli/dist/install.ps1 | iex
```

npm 包 `@kition/cli`（kition-sdk 中的 `packages/kition`）是一个小的 Node 启动器：它的 `kition` 命令启动可选包 `@kition/cli-<platform>` 中的 `kition`，npm 会在 `darwin-arm64`、`darwin-x64`、`linux-arm64` 和 `linux-x64`（glibc）以及 `win32-x64` 上把这个包装在它旁边；启动时使用相同的参数、标准输入、标准输出和标准错误，并以与它相同的方式退出。它和安装脚本安装的是同一个 `kition`。如果用 `--omit=optional`（或 `--no-optional`）安装、在其他平台上安装，或在使用 musl 的 Linux（Alpine）上安装，就没有对应的 `kition`，该命令会在标准错误上说明这一点，并给出 `install.sh`。再次执行 `npm install -g @kition/cli` 会升级它；存储中的 kit 保持不变。

安装脚本（kition-sdk 中的 `install/`，在 `@kition/cli` 中以 `dist/install.sh` 和 `dist/install.ps1` 发布）既不需要 Node.js 也不需要 npm，只需要 `curl`（或 `wget`）和 `tar`。它们按顺序依次尝试[各个仓库](#the-registries)：从第一个能提供的仓库中，读取本机对应的 `@kition/cli-<platform>` 的元数据（它的 `latest`，或给定的版本），下载它的 tarball，对照元数据给出的完整性（SHA-512）进行校验，检查它的 `bin/kition` 能够运行，再用一次重命名把它移到 `$KITION_HOME/bin`（`~/.kition/bin`）中。一个仓库如果 5 秒内没有应答、缺少该版本或提供了不同的字节，就转到下一个；当所有仓库都提供不了时，什么都不安装，消息会列出每个尝试过的仓库及原因。它们从不要求管理员权限，从不修改 shell 配置文件或 `PATH`：它们打印出需要添加的那一行。`install.sh` 拒绝使用 musl C 库的 Linux（Alpine）并说明这一点；`kition` 是为 glibc 2.17 或更高版本构建的。两者都读取 `KITION_HOME`、`KITION_VERSION`（作为参数）和 `KITION_NPM_REGISTRY`。手动安装：

```sh
v=0.2.2026123007 p=darwin-arm64 r=https://registry.npmjs.org/      # or https://registry.npmmirror.com/
curl -fsSL "$r@kition%2fcli-$p/$v" | grep -o '"integrity":"[^"]*"'
curl -fsSLO "$r@kition/cli-$p/-/cli-$p-$v.tgz"
printf 'sha512-%s\n' "$(openssl dgst -sha512 -binary "cli-$p-$v.tgz" | openssl base64 -A)"   # the same
mkdir -p ~/.kition/bin && tar -xzf "cli-$p-$v.tgz" -O package/bin/kition > ~/.kition/bin/kition && chmod 755 ~/.kition/bin/kition
```

再次运行 `install.sh` 会用最新版本替换 `kition`；存储中的 kit 保持不变。`kition --version` 给出它所属的 SDK 版本。`kition` 自己没有更新命令：再次运行安装脚本，或执行 `npm install -g @kition/cli`。

## 命令

```sh
# kits
kition kit list [--json]                  # the kits in the index and those installed
kition kit install <kit>[@<version>]...   # install kits; --all: every kit the index has for here
kition kit upgrade [<kit>]                # move a kit (and unpin it), or every kit not pinned, to the newest version for here
kition kit remove <kit>...                # remove every version of kits
kition kit info <kit> [--json]            # a kit's versions, files, folder, protocol and tools
kition kit add <path>                     # put a kit built or copied here into the store
kition kit pack <kit> [--out <folder>]    # write the kit in use as an archive for kit add
kition kit export <kit>... --out <folder> # write kits' editors for a web server of your own
# the fonts and other files the kits bring
kition resources list [--json]            # those the installed kits may use, and which are here
kition resources fetch <kit>...           # get all of a kit's now; --all: of every installed kit
kition resources clean                    # remove those no installed kit lists
# agents
kition agent add <claude|codex|cursor> [--workspace <folder>] [--scope user|project]
kition agent remove <agent> [--workspace <folder>] [--scope user|project]
kition agent list [--workspace <folder>]
# templates
kition template new <kit> <template> <file>   # a new document from a template, made by the kit
# media
kition media <operation> FILE             # inspect, encode or assemble local media
# servers
kition mcp [--workspace <folder>] [options]   # the kits' MCP server on stdio
kition serve --workspace <folder> [...]       # the Kits Service API on stdio (hosts.md)
kition gateway --workspace <folder> [...]     # one workspace's kits on loopback HTTP (below)
# troubleshooting
kition doctor [--json]
kition --version
kition --help
```

`kition <command> --help` 和 `kition kit <command> --help` 打印该命令自己的用法。输错的命令会给出最接近的命令以及它的用法在哪里，并以状态 2 退出：

```text
$ kition install note
kition: unknown command install; did you mean `kition kit install`?
run `kition --help` for the commands
```

`kit list` 显示每个 kit 正在使用的版本，以及这个 `kition` 能运行的最新版本：

```text
$ kition kit list
KIT    NAME   INSTALLED  EDITOR     LATEST  FILES
note   Note   0.2.0      installed  0.2.0   .md .markdown
table  Table  -          -          0.2.0   .ktable
html   HTML   -          -          0.2.0   .html .htm
```

它列出[这个存储](#the-store)中的 kit；如果 Kition Desktop 也把它的 kit 的程序保存在那里，也列出它的 kit：`INSTALLED` 下是 `available` 或 `downloaded`，版本是应用使用的版本，`EDITOR` 下是 `in Kition Desktop`，因为编辑器就在应用里面。`INSTALLED` 下的 `-` 表示存储中还没有这个 kit，`unavailable` 表示它没有任何版本能在本机用这个 `kition` 运行；一个都没有安装时，`kit list` 会在 stderr 上说明。

版本后面的 `(upgrade)` 表示索引中有更新的版本；`(pinned)` 表示该版本是按版本号指定的；`(newer than the index)` 表示索引只提供更旧的版本（见 [kit 索引](#the-kit-index)）。当索引无法读取时，`kit list` 会在 stderr 上说明，并仍然列出已安装的 kit。`--json` 以 JSON 打印同样的内容：`home`、`platform`、`index`（`location`、`read`、`stale` 或 `error`）、`host` 和 `kits`，每个 kit 带有 `name`、`id`、`displayName`、`extensions`、`state`、`wanted`、`installed`（现有的每个版本）、`inUse`、`pinned`、`latest`、`upgrade`、`inIndex` 以及正在使用的 `executable`。`state` 是 `downloaded`（它有一个版本正在使用）、`available`（可以通过安装得到）或 `unavailable`（它没有任何版本能在本机运行）。`host` 是把 kit 保存在这个主目录中的桌面应用的 `name` 和 `version`，没有时为 `null`；`wanted` 是该应用使用的 kit 版本，没有时为 `null`。使用 `--index` 时不考虑应用：有哪些 kit 只由那个索引决定。`location` 中的地址在显示时去掉可能带有的密码和查询参数。

`kit install <kit>` 安装这个 `kition` 能运行的最新版本，并从此使用它。`kit install <kit>@<version>` 安装该版本并固定它：安装了更新的版本时它仍然在用，不带 kit 的 `kit upgrade` 也不会动它，直到执行不带版本的 `kit install <kit>`。`kit install` 可以接收多个 kit（`kition kit install note table html`），`kit install --all` 安装索引中有本机构建的每个 kit，并在 stderr 上列出它跳过的 kit 及原因。一个 kit 失败不会中止其他 kit；只要有任何一个失败，退出状态就是 1。kit 下载期间，stderr 在一行上显示它的名字、已完成的字节数和总字节数以及百分比，并不断覆盖这一行；只有 stderr 是终端时才这样，所以脚本和 `kition mcp` 看不到这些内容。`--progress json`（用于 `kit install` 和 `kit upgrade`）改为把每次更新作为一行 JSON 写到 stderr，不论是否是终端，供自己显示下载的宿主使用：`{"kition":"progress","name":"note","done":4200000,"total":11000000}`（`name` 是 kit，或者对于它的编辑器包是 `<kit> editor`；一次下载的最后一行 `done` 等于 `total`）。`kit upgrade <kit>` 取消该 kit 的固定，安装它的最新版本，并删除旧版本；如果更新的程序或它的编辑器没有下载成功，或者索引没有为新版本列出编辑器、而本机有这个 kit 的编辑器，正在使用的版本就保持原样，程序和编辑器都保留。`kit remove` 和 `install` 一样可以接收多个 kit。它删除每个 kit 的所有版本、编辑器和版本固定。`<kit>` 是短名称（`note`）或 kit id（`kit.note`）。

`kit info <kit>` 说明一个 kit 在本机和在索引中的情况：

```text
$ kition kit info note
note (kit.note): Note
files:       .md .markdown
installed:   0.2.0 (in use)
in index:    0.2.0
newest here: 0.2.0
folder:      /Users/me/.kition/kits/note/0.2.0
executable:  /Users/me/.kition/kits/note/0.2.0/kition-note
protocol:    kition-kit/1
agent:       prefix note
tools:       note_inspect note_commands note_run note_query note_batch ...
```

这些工具是已安装的 `kit.json` 所声明的（它的 `agent` 前缀，以及决定某些工具是否存在的 `agent.drafts`、`agent.objectModel`、`agent.export`、`creates`）。`--json` 打印 `name`、`id`、`displayName`、`extensions`、`installed`、`inUse`、`pinned`、`available`（索引中的每个版本，带有它的 `protocol`、`platforms` 和 `runsHere`）、`latest`、`folder`、`executable`、`protocol`、`agent`（`prefix`、`tools`）和 `platform`。

### 不在索引中的 kit，以及没有网络的机器

`kit add <path>` 把一个在本机构建或从别处复制来的 kit 放进存储。它像从索引安装一样检查这个 kit（它的 `kit.json` 是 `kit.<name>`、版本为 semver 版本，使用这个 `kition` 的 Kit Process Protocol，并指明一个确实存在的可执行文件），并用同样的一次重命名把它移到 `kits/<kit>/<version>/` 中。使用其他协议的 kit 会被拒绝，消息与安装时给出的相同。`<path>` 是以下之一：

- 一个 kit 归档：一个 `.tar.gz`，顶层是 `kit.json` 和可执行文件（`kit pack` 写出的就是这种）；
- 一个文件夹，包含 `kit.json` 和它指明的可执行文件（`headless.executable`）；
- 一个 kit 可执行文件，它的 `kit.json` 是它上方最近的、指明了它的那一个，与 `--kit` 的查找方式相同（`kition kit add ../kition-board/target/release/kition-board`）。

已经安装的版本保持原样：要替换它，先删除这个 kit。

`kit pack <kit> [--out <folder>]` 把正在使用的 kit 版本写成 `kition-<kit>-<version>-<platform>.tar.gz`（默认在当前文件夹中）。把它复制到另一台相同平台的机器上，`kition kit add <that file>` 就能在那里安装它，不需要网络。

### 供你自己的 Web 服务器使用的 kit

`kit export <kit>[@<version>]... --out <folder>` 写出 kit 的编辑器，页面用 [`KitionEmbed`](embed.md)、[查看器](viewer.md)或[嵌入服务器](url.md)显示的就是这种形式，[`openKitPackage`](script.md) 在 Node 中读取的也是：

```text
$ npx -y @kition/cli kit export note --out kition
wrote kition/note-ui (note 0.2.2026122601)

kition/
  note-ui/          the kit's editor and its engine, what the npm package @kition/note holds
  resources/        the fonts and other files the kits bring, once for all of them
    fonts/          each named by its content, <sha256>.ttf
```

把这个文件夹原样上传到 kit 自己的源，`resources/` 放在 `note-ui/` 旁边，并把 `note-ui/` 的地址交给嵌入层；应该用什么策略提供它，见[嵌入参考](../platform/reference/embed.md#3-hosting-kit-packages)。多个 kit 可以放进同一个文件夹，用一条命令或多条命令都可以；它们共用其中的 `resources/`，没有这类文件的 kit（它的包中没有 `resources.lock.json`）不会写出它。不带版本（`note@<version>`）时，它写出 gateway 在本机会打开的那一个：开发构建，否则是正在使用的版本，否则是已安装的最新编辑器。本机一个都没有时，它写出索引中这个 `kition` 能运行、并且有编辑器的最新版本。[存储](#the-store)中没有的，它会下载到存储中。已经存在的 `<kit>-ui/` 保持原样，这个 kit 算作失败：先删除它，或者导出到一个新文件夹。只要有任何一个 kit 失败，退出状态就是 1。

## 本地媒体

有十二个操作直接在 CLI 中运行。它们使用 SDK 的媒体 crate，不需要已安装的编辑器或外部媒体可执行文件就能工作。其他媒体操作使用已安装的 Motion kit。完整列表见 `kition media --help`。

```sh
kition media wave bus.f64 --params '{"sampleRate":48000,"channels":2,"bits":32}' --output bus.wav
kition media dsp mono.f64 --params '{"operation":"filter","kind":"bandpass","frequency":[80,350],"order":2,"sampleRate":48000,"channels":1}' --output - > band.f64
kition media dsp band.f64 --params '{"operation":"rms","frame":2048,"hop":512}' --output - > rms.f64
kition media mix score.json --params '{"sampleRate":48000,"channels":2,"peakDbtp":-1.5}' --output score.wav
kition media levels mastered.wav
kition media cut first.mp4 --params '{"sections":[[60,24],[12,12]],"quality":15}' --output edit.mp4
kition media sheet edit.mp4 --params '{"frames":[0,12,24],"size":[320,180],"cols":3,"rows":1}' --output frames.jpg
kition media black cut.mp4 --params '{"seconds":0.1,"threshold":0.06}'
kition media master mix.f32 --params '{"sampleRate":48000,"channels":2,"targetLufs":-14,"peakDbtp":-1.5}' --output mastered.wav
kition media assemble first.mp4 --params '{"files":["last.mp4"],"audio":"mix.wav","audioBitrate":256000}' --output cut.mp4
kition media assemble cut.mp4 --params '{"audioFrom":"cut.mp4","size":[1280,720],"quality":18}' --output preview.mp4
kition media encode-frames frames.rgba --params '{"size":[1920,1080],"frames":90,"fps":30,"pixelFormat":"rgba"}' --output render.mp4
kition media samples cut.mp4 --params '{"hashes":true}'
kition media samples cut.mp4 --params '{"format":"png","startFrame":24,"count":1}' --output cover.png
kition media samples cut.mp4 --params '{"format":"f32le"}' --output mix.f32
kition media samples sound.mp3 --params '{"format":"f32le","sampleRate":48000,"channels":2}' --output sound.f32
```

- `wave` 存储来自文件或 stdin 的交错小端 float64 采样。提供 `sampleRate`（8000–192000）、`channels`（1 或 2）和 `bits`。选择 16 或 24 得到有符号 PCM，选择 32 得到浮点 WAV，在满刻度之上留有余量。这些采样绕过归一化、压缩和限幅。
- `dsp` 读取同样的输入格式。把 `operation` 设为下表中的一个信号操作。用 `--output -` 得到二进制 float64 结果。每次调用处理一个最多 67,108,864 个输入采样的缓冲区。
- `master` 从文件或 stdin 读取交错的、有限值的 float32 小端 PCM（最多 256 MiB）。提供 `sampleRate`（8000–192000）和 `channels`（1 或 2）。WAV 输出默认使用 24 位，也可以把 `bits` 设为 16。可选的 `tempo`（0.5–2）在保持音高的同时改变时长。可选的 `targetLufs` 在联动峰值限幅之前，根据综合响度设置一个恒定增益。`limit` 是线性幅度上限。`attackMs` 和 `releaseMs` 默认为 5 和 80。`peakDbtp` 在必要时通过降低增益来限制测得的真峰值。报告测量的是最终量化后的采样，包括任何增益衰减。对于语音，`highpass` 设置一个以 Hz 为单位的截止频率，`eq` 接收 [以 Hz 为单位的频率, 以倍频程为单位的带宽, 以 dB 为单位的增益]，`compressor: true` 应用联动压缩。这些处理在速度调整之后、在归一化和峰值限幅之前进行。
- `mix` 接收同样的母带处理参数，以及一个来自文件或 stdin（`-`）、最多 16 MiB 的 JSON 计划。例如，`{"duration":3,"cues":[{"file":"voice.wav","at":0.5,"fadeOut":0.2}]}` 把一段录音放在一个三秒 WAV 的第半秒处。路径从工作目录解析。来源可以是独立的录音，也可以是 MP4 中的 AAC-LC 音轨。输出时钟使用 `sampleRate` 和 `channels`。显式给出的空 cue 列表产生静音。未经母带处理的总线和每个解码后的来源都有 256 MiB float32 的上限。cue 的时间以秒为单位。用 `at` 表示时间线上的位置，`offset` 表示来源中的位置，`duration` 表示最长播放时长，`rate`（1/32–32）表示同时改变音高的变速。可选的 `dips` 从线性 `gain`（默认 1）中减去高斯脉冲 [center, width, depth]。由递增的 [time, multiplier] 对组成的 `envelope` 在 cue 时间中线性插值。`fadeIn` 和 `fadeOut` 在所请求的输出区间上应用线性渐变。
- `levels` 测量一段录音或一个 MP4 AAC 音轨。它返回采样帧数、综合 LUFS 和以 dBTP 为单位的真峰值。静音的电平为 null。
- `cut` 以源帧率重新编码一个只有画面的 AVC 影片。`sections` 中的每一项是一个从零开始的 [起始帧, 帧数] 对。各区间按列表顺序播放，可以重复。省略列表则使用整条轨道。可选的 `size` 给出输出尺寸。`intro` 和 `outro` 各接收一个 PNG 或 JPEG `file` 和一个正的 `frames` 帧数。每张卡片和剪辑后的轨道都接受以帧为单位的 `fadeIn` 和 `fadeOut`。用 `assemble` 附加最终的配乐。
- `sheet` 按列表顺序把视频 `frames` 排列在 `cols` 列、`rows` 行中。以像素为单位设置图块的 `size`，或者保持影片的尺寸。单个图块构成一张封面。对于原始 RGBA 输入，用 `source` 尺寸代替帧号。用 `padding` 设置图块之间的间距，用 `margin` 设置边缘留白。`background` 接收三个 8 位 RGB 值。输出按文件扩展名为 PNG 或 JPEG。
- `black` 报告恒定帧率 AVC 视频中以秒为单位的 [start, end) 区间。设置最小 `seconds`、最大归一化亮度 `threshold` 和可选的暗像素 `fraction`（默认 0.98）。最后一个区间可以结束在影片的边界上。
- `assemble` 先使用第一个文件，然后按顺序使用 `files`。提供完整的、未旋转的、恒定帧率的 H.264 镜头，它们的编解码器配置和显示属性要一致。它复制视频数据包，转换轨道时钟，并替换所有来源的音频。提供一个单声道或立体声、32、44.1 或 48 kHz 的 WAV，其长度与总长度一致，精确到最接近的采样。要从一个 MP4 复制一条完整且匹配的 AAC-LC 音轨，把 `audioFrom` 设为它的路径，代替 `audio`。CLI 保留已编码的数据包和预填充（priming）。只要视频时，把 `silent` 设为 true。可选的 `title` 和 `comment` 设置 MP4 元数据。设置 `size` 会重新编码一个有限范围的 BT.709 预览。两个尺寸都必须是偶数。在 0–51 范围内，`quality` 值越低，请求的质量越高。也可以用 `maxKbps` 选择可变码率，目标为最大值的 75%。用 `keyInterval` 设置最大 GOP 长度，用 `level` 设置 AVC 级别号（41 表示 4.1，需要时会提高）。`audioLanguage` 和 `captions.language` 是三个小写字母。`captions` 接收单条有序的 UTF-8 定时文本轨道，例如 `{"language":"eng","cues":[{"startMs":0,"endMs":500,"text":"Hello"}]}`。cue 不能重叠，也不能超出视频。`coverPng` 把一个最多 16 MiB 的 PNG 文件嵌入为封面图。`samples` 读取这些 cue 和封面的 SHA-256 摘要。
- `encode-frames` 从文件或 stdin（`-`）读取恰好 `frames` 张紧密排列的 `rgb24` 或 `rgba` 图片。MP4 要求 1–240 的整数帧率，并忽略 alpha。选择 `rgba-over` 使用一个可重复使用的背景。在 `frames` 张前景图片的流之前，先放一张背景 RGBA 图片。编码器在显示空间中合成每一对，然后再把结果转换为视频平面。对于 MP4，`pixelFormat` 也可以是 `image`。在每个 PNG 或 JPEG 前加上一个四字节大端字节数（最多 64 MiB）。编码器会按需把每张图片缩放到 `size`。对于 PNG，把 `frames` 设为 1，省略 `fps` 和 `quality`，并可选地把 `resize` 设为一个宽度和高度。PNG 保留 alpha。
- `composite - --output -` 从 stdin 接收两个大小相同的直通（straight）RGBA8 图层，背景在前，并写出一个直通 RGBA8 图层。两个图层尺寸相同，每个最多可以有 33,554,432 个像素。
- `samples` 报告 MP4 的时间信息。加上 `audio: true` 得到 AAC，或加上 `hashes: true` 得到按解码顺序的 SHA-256 哈希和呈现时间刻度（tick）。要得到解码后的帧，选择 `gray8`、`rgb24`、`rgba` 或单帧 `png`。使用从零开始的 `startFrame`、`count`，以 [x, y, width, height] 表示的 `crop`，以及以 [width, height] 表示的 `size`。对于缩放后的帧，选择 `filter`：`bilinear`、`bicubic`（Catmull–Rom）或 `lanczos3`。默认情况下灰度用 bilinear，彩色用 Lanczos3。输出按呈现顺序。`f32le` 输出去掉预填充之后的交错 AAC-LC 音频，并报告综合响度和真峰值。选择 `sampleRate` 和 `channels` 来转换输出的 PCM。数据包时间戳保留它们来源的时间刻度。对于独立的 WAV、MP3、FLAC 或 AIFF 录音，`f32le` 接受一个输出 `sampleRate`、一个或两个 `channels`，以及可选的最大采样帧数 `count`。PNG 和 JPEG 接受原始尺寸的 `rgba`。

使用一个新的输出路径。转换失败不会留下不完整的文件。报告以 JSON 写到 stdout。对于 `samples`、`dsp` 和 `composite`，`--output -` 把字节发送到 stdout，把 JSON 发送到 stderr。

### 信号操作

下表列出除 `operation` 之外必需的参数。除非列出了 `channels`，否则传入单声道信号。采样率和频率以 Hz 为单位。窗口长度和步长是采样数。`frame` 选择 64 到 8192 之间的 2 的幂，`hop` 在帧长的三十二分之一到完整帧长之间。

| 操作 | 参数 | 结果 |
| --- | --- | --- |
| `filter` | `sampleRate`、`channels`、`order`（1–12）、`kind`、`frequency` | 经过 Butterworth 滤波的采样。`lowpass` 或 `highpass` 在数组中用一个截止频率，`bandpass` 或 `bandstop` 用两个升序的截止频率。 |
| `convolve` | `kernel` | 完整线性卷积。在后面附上冲激响应，并指定它的采样数。 |
| `correlate` | `kernel`、`valid` | 在后面附上参考信号。对于完整相关，从峰值索引中减去 `kernel - 1` 得到延迟。把 `valid` 设为 true 则只计算完全重叠的部分。 |
| `rate` | `sampleRate`、`targetRate`、`channels` | 带限转换到新的采样率，小数的输出长度向上取整。 |
| `resample` | `frames`、`channels` | 对周期性素材进行傅里叶重采样到一个精确长度，两侧最多 4,194,304 帧。 |
| `window` | `width`、`maximum` | 滑动平均，或在为 true 时取滑动最大值，边缘做反射处理。 |
| `peaks` | `distance`、`prominence` | 局部最大值的索引。 |
| `rms` | `frame`、`hop` | 每个窗口居中的 RMS。 |
| `activeRms` | `frame`、`hop`、`gateDb` | 对高于门限（相对于最响窗口）的那些窗口给出一个以 dBFS 为单位的 RMS 电平。 |
| `centroid` | `frame`、`hop`、`sampleRate` | 每个窗口以 Hz 为单位的频谱质心。 |
| `pitch` | `frame`、`hop`、`sampleRate`、`low`、`high` | 每个窗口以 Hz 为单位的音高，清音窗口为零。最低周期必须能放进一帧。 |
| `bounds` | `thresholdDb` | 以 dBFS 绝对电平计的第一个有效采样和（不含的）结束位置。 |
| `trim` | `frame`、`hop`、`topDb` | 相对于最响窗口的第一个有效采样和（不含的）结束位置。 |
| `shortenPauses` | `threshold`、`minimum`、`keep` | 当低于线性幅度阈值的连续段达到指定的最小长度时，缩短它们。 |
| `beats` | `sampleRate` | 以 BPM 为单位的速度，后跟以秒为单位的节拍时间；没有找到稳定节拍时为单个零。 |
| `onsets` | `sampleRate` | 交替排列的以秒为单位的时间和归一化频谱通量。 |

## 你的 agent

```sh
kition agent add claude           # Claude Code, for this folder
kition agent add codex            # Codex (its MCP servers are the user's)
kition agent add cursor           # Cursor: .cursor/mcp.json in this folder
kition agent list                 # where kition is registered
kition agent remove cursor
```

`agent add` 把这个 `kition` 注册为名为 `kition` 的 MCP 服务器，运行 `kition mcp`。它会打印它确切执行了什么或写了什么。再次运行会更新这次注册：启动 `kition` 的命令，以及 `--workspace` 和 `--app` 指定的文件夹和应用；不带这两个选项时，保留注册中原有的文件夹和应用。它注册的命令，是以后仍能启动这个 `kition` 的那个命令：

| `kition` 的运行方式 | 注册中的 `<kition>` |
| --- | --- |
| 由 `install.sh` 或 `install.ps1` 安装，或自行构建 | 它的绝对路径，这样即使 `~/.kition/bin` 不在 agent 的 PATH 上，agent 也能找到它 |
| `npm install -g @kition/cli` | npm 的 `kition` 命令，用它的绝对路径（`<prefix>/bin/kition`；Windows 上是 `<prefix>\kition.cmd`，经由 `cmd /c`），而不是 `node_modules` 里面的可执行文件：每次升级时 npm 都会把这个命令放回同一个位置 |
| `npx -y @kition/cli agent add ...` | `npx -y @kition/cli`（Windows 上是 `cmd /c npx -y @kition/cli`）：npx 从 npm 的缓存运行 `kition`，而 npm 可能会清理这个缓存 |
| 项目中的 `npm install @kition/cli` | 项目的 `node_modules/.bin/kition` |

npm 包的启动器在环境变量 `KITION_LAUNCHER` 中告诉 `kition` 它是如何被启动的，这是一个 JSON 对象：`via`（`npx` 或 `npm`）、`command`（能再次启动这个 `kition` 的那几个词：`["npx", "-y", "@kition/cli"]`，或 npm 的 `kition` 命令的绝对路径）和 `executable`（它启动的那个 `kition`）。只有当 `executable` 是 `kition` 自己时，`kition` 才采用它，所以另一个程序继承来的值不会改变任何东西。启动器只在它能判断时才设置这个变量；以其他方式（pnpm、yarn）安装的启动器不设置它，`kition` 就注册它自己的路径。`KITION_BINARY` 为启动器指定另一个要启动的 `kition` 可执行文件（开发构建）。

| Agent | `--scope project`（默认，Codex 除外） | `--scope user` |
| --- | --- | --- |
| Claude Code | `claude mcp add -s local kition -- <kition> mcp --workspace <folder>`，在该文件夹中运行 | `claude mcp add -s user kition -- <kition> mcp` |
| Codex | 拒绝：Codex 只为用户保存 MCP 服务器 | `codex mcp add kition -- <kition> mcp`（默认） |
| Cursor | `<folder>/.cursor/mcp.json` | `~/.cursor/mcp.json`，带有 `--workspace ${workspaceFolder}` |

项目文件夹是 `--workspace`，否则是当前文件夹；它也是服务器编辑的文件夹。用户级的注册编辑 agent 所工作的文件夹，除非 `--workspace` 固定了一个。Claude Code 的 `local` 范围适用于只属于你自己的文件夹；它的 `project` 范围会写一个打算共享的 `.mcp.json`，而指向你的 `kition` 的绝对路径不适合放在那里。

已经注册了什么，从每个 agent 自己保存的文件中读取：`~/.claude.json` 和 `~/.codex/config.toml`，或者 `CLAUDE_CONFIG_DIR` 和 `CODEX_HOME` 指定的位置，以及 Cursor 的 `mcp.json`。无法读取的文件保持原样，并报错。

- Claude Code 和 Codex 通过它们自己的命令整体写入一次注册，这些命令在 PATH 上查找；某一个不在时，`agent add` 会说明。如果你在注册中添加过内容（`env` 中的一个变量、一个时间限制、`kition mcp` 的另一个选项），整体写入会丢掉它们，所以这次注册保持原样，`agent add` 打印出需要手动设置进去的命令和参数。当 Claude Code 不接受新的注册时，旧的会恢复；当 `agent add` 在中途被停止时，对同一个文件夹和范围再运行一次：它会用原来的应用和文件夹继续（在此之前，它们保存在 Claude Code 的文件旁边的一个文件 `.claude.json.kition-…` 中）。
- 在 Cursor 的文件中，`agent add` 只修改服务器 `kition` 的命令和参数：你在其中添加的内容保持不变，其他所有服务器和设置、键的顺序以及文件的权限也保持不变。它先写到旁边的一个临时文件，再重命名到位；如果这个文件是一个链接，修改的是它指向的文件。
- 名为 `kition`、但启动的不是 `kition mcp` 的服务器，不属于 `agent add`：它保持原样，错误会说明它在哪里。

`agent remove <agent>` 删除名为 `kition` 的服务器，连同你在其中添加的内容。不带 `--scope` 时，它在两处查找：Claude Code 的是该文件夹的 local 范围和 user 范围，Cursor 的是项目文件和用户文件。不属于 `agent add` 的服务器，或者属于另一个文件夹的服务器，会保留下来并被列出。`agent list` 和 `kition doctor` 给出你添加的内容的名称（`env TOKEN`），从不打印它的值。

手动进行的同样的注册是：

```sh
claude mcp add kition -- kition mcp --workspace "$PWD"
```

或者，在一个 `mcpServers` 文件中：

```json
{ "mcpServers": { "kition": { "command": "kition", "args": ["mcp", "--workspace", "/absolute/path/to/folder"] } } }
```

不带 `--workspace` 的 `kition mcp` 服务它启动时所在的文件夹，并在启动时在 stderr 上给出它服务的工作区（`kition mcp: workspace /path (the current folder; --workspace
names another)`）。

既没有 `--kit` 也没有 `--kits-dir` 时，服务器的 kit 是存储中的 kit：每个已安装 kit 正在使用的版本。环境变量指定的 kit（`KITION_KIT_<KIT>_BINARY`，一个开发构建）会代替存储中的那个。`--kit <path>` 和 `--kits-dir <folder>` 改为指定 kit，使用其中任一个时，不使用存储。其他所有选项见 [agent.md](agent.md#the-server)。

### 首次使用时安装的 kit

服务器启动时读取 kit 索引（如果有过去一小时内保存的副本，就用那份副本）。索引中列出、而存储中没有的 kit，会在 agent 第一次指定它的文件时被安装：

- 每个 kit 自己的工具（`note_inspect`、`note_run`……）为已安装的 kit 提供。在它们旁边，只要索引中还有某个 kit 没有安装，服务器就提供 `kit_inspect`：在一个未安装 kit 的文件上调用它时，它安装该 kit，然后检查这个文件。随后服务器发送 `notifications/tools/list_changed`（它声明了 `tools.listChanged`），该 kit 自己的工具会出现在下一次 `tools/list` 中。
- 使用 `--unified` 时，`kit_<action>` 工具覆盖已安装的 kit 和索引中列出的 kit；在一个未安装 kit 的文件上调用其中任何一个，都会先安装该 kit。
- 服务器的说明（instructions）会列出将会被安装的 kit。

当一个 kit 无法安装时，调用会作为工具错误（`isError: true`、`structuredContent.error`）应答原因以及该怎么做：

| 情况 | `error.code` | `retryable` | 消息说明 |
| --- | --- | --- | --- |
| 索引中没有 kit 能打开该扩展名 | `invalid-params` | 否 | 有哪些 kit，以及它们打开的文件类型 |
| 无法访问索引或归档 | `unavailable` | 是 | 什么失败了；稍后重试，或请用户运行 `kition kit install <kit>` |
| 该 kit 使用另一个 Kit Process Protocol | `not-allowed` | 否 | 各个协议，以及要升级 `kition`（或该 kit） |
| `--no-install` | `not-allowed` | 否 | 由用户用 `kition kit install <kit>` 安装它，并重启服务器 |

`--no-install` 关闭自动安装；`--index <address or file>` 读取另一个索引。

为什么未安装 kit 的各个专属工具在安装之前不列出：它们来自该 kit 的 `kit.json`（它的命令、它的对象模型、它是否保留草稿），而 `kit.json` 随 kit 一起到来。不跟随 `tools/list_changed` 的客户端会在它再次启动服务器时看到新工具；到那时该 kit 已经安装好了。

## gateway

`kition gateway --workspace <folder>` 在 `http://127.0.0.1:<port>` 上服务一个工作区的 kit，作为持有它们的唯一进程：一个在工作区文件所属 kit 自己的编辑器中打开该文件的编辑器页面（`/page/?path=<file>`）、各 kit 的编辑器包（`/kits-ui/`）、连接到它的编辑器的 Kit AI 桥、供这些编辑器使用的工作区文件、文件授权、供用户审阅的 agent 草稿（`/page/review?path=<file>`），以及各 kit 的 MCP 服务器。为同一个工作区启动的 `kition mcp` 会转发给它（[agent.md](agent.md#editors-attached-to-a-gateway)），所以 agent 对页面中已打开文件的编辑会实时发生在它的编辑器中。页面、它的地址、浏览器如何进入，以及宿主如何在代理后面以框架嵌入它：[gateway-page.md](gateway-page.md)。

```sh
kition gateway --workspace <folder> [--port <n>] [--stdin-lifetime] [--idle-timeout <seconds>]
               [--open [<file>]] [--kit-ui <folder>]... [--unified] [--kit <path>] [...]
kition gateway url --workspace <folder> [<file>] [--review]
```

- `--port <n>`：端口；默认为 0，由系统挑选一个空闲端口。它只监听 127.0.0.1。
- `--stdin-lifetime`：stdin 关闭时停止，这样启动它的进程会把它一起带走。
- `--idle-timeout <seconds>`：在这么长时间内没有请求、也没有连接的编辑器时停止。
- `--open [<file>]`：在 stderr 上打印一个在浏览器中打开页面（打开 `<file>`）的地址。它允许一个标签页在两分钟内进入，该标签页的会话持续十二小时；`kition gateway url --workspace <folder> [<file>] [--review]` 为已经在服务该文件夹的 gateway 打印另一个地址（在 stdout 上）。
- `--kit-ui <folder>`：服务这个 kit 编辑器的开发构建，而不是存储中的那个：一个编辑器包文件夹（`index.html` 和该 kit 的 `kit.json`，就像 Kition 的 `scripts/build-kit-ui.sh` 生成 `public/kits/<kit>-ui/` 那样），或者一个 kit 仓库的检出，其编辑器构建在 `web/dist/` 中（`pnpm --dir web build`），其 `kit.json` 是仓库的那个。它以其 `kit.json` 的版本、带 `Cache-Control: no-cache` 提供。对更多的 kit 重复使用这个选项。
- `kition mcp` 的 kit 选项（`--unified`、`--drafts`、`--guard`、`--require-basis`、`--kit`、`--kits-dir`、`--sandbox`、`--no-system-fonts`、`--index`、`--no-install`、`--call-timeout-secs`、`--idle-timeout-secs`、`--memory-limit-mib`）像在那里一样选择它的 kit 和它的 MCP 服务器。

启动时它在 stdout 上打印一行 JSON，然后开始服务：

```text
$ kition gateway --workspace ~/notes
{"apiPrefix":"/api/v1","kition":"gateway-ready","lockfile":"/Users/me/.kition/run/f35a82c17e3c034a0f3ea7e8bf34423c.json","pid":32783,"port":51512,"protocol":"kition-gateway/1","url":"http://127.0.0.1:51512","version":"0.2.2","workspace":"/Users/me/notes"}
```

每个请求都需要的令牌不在 stdout 上，因为监管程序和终端往往会保留 stdout：它在锁文件 `KITION_HOME/run/<key>.json` 中，只有本账户可读（`0600`，位于一个 `0700` 的文件夹中），字段与就绪行相同，但没有 `kition` 和 `lockfile`，另外还有 `format`（1）、`token`（64 个十六进制数字，每次启动都是新的）、`unified` 和 `started`（Unix 秒）。`<key>` 是规范化工作区路径的 SHA-256 的前 32 个十六进制数字。gateway 停止时会删除它的锁文件。

一个 gateway 服务一个工作区。为同一个文件夹（无论路径怎么写）启动的第二个 gateway 会通过锁文件找到第一个，打印带有第一个 gateway 字段的 `{"kition":"gateway-running", ...}`，在 stderr 上说明这一点，并以状态 3 退出。如果锁文件对应的 gateway 已经不在（在它的地址上，用它的令牌、进程 id 和工作区都没有应答），这个锁文件会被替换。gateway 在收到 SIGINT、SIGTERM 或 SIGHUP 时（以及上文所述的情况下）停止：完成正在应答的请求，保存并停止它的 kit，并删除它的锁文件。

除 `GET /health` 之外，每个请求都需要在 `Kition-Token` 头中带上令牌（在无法携带头的读取请求上，由一个签名 URL 代替）；`Host` 不是 `127.0.0.1`、`localhost` 或 `[::1]` 的请求，或来自另一个源（包括 `null`）的请求，在其他任何处理之前就得到 `403`。各路由如下，除非另有说明，都在 `/api/v1` 之下：

| 路由 | 内容 |
| --- | --- |
| `GET /health`（无需令牌） | `{"code":200,"message":"success","data":"healthy"}` |
| `GET /gateway` | 它的 `protocol`、`version`、`pid`、`workspace`、`unified` 和 `started` |
| `GET /kits` | 各个 kit、每个 kit 可编辑的扩展名（`extensions`）和只能查看的扩展名（`views`，以只读方式打开），以及每个 kit 是否已安装 |
| `GET /kits/editors` | 每个 kit 的编辑器包：页面加载的版本、是否已安装（`base`，来自哪里）、索引是否提供它、它的下载情况 |
| `GET /kits/fonts`、`POST /kits/fonts/match`、`GET /kits/fonts/<font>` | gateway 所在机器上安装的字体，借给它的编辑器页面，和借给它运行的 kit 的一样：所有字体族、一个文档指定的那些字体族的字形，以及单个字体文件。使用 `--no-system-fonts` 时为空 |
| `POST /kits/editors/install` | `{kit}`：安装该 kit 的编辑器包（`202`）；用 `GET /kits/editors` 跟踪下载 |
| `PUT /kits/files?path=[&document=][&expected=][&protects=true]` | 编辑器保存它的文档（只覆盖 `expected` 指定的版本，否则为 `409 file_conflict`；`protects`：这些字节只有用密码才能打开，而原来的文件可能不需要密码，所以不保留它原来内容的拷贝），或写入一个新文件；应答新的 `version` |
| `GET`/`PUT /kits/kdm-state?path=&kit=` | 编辑器为其文档保存的 KDM 状态，以及在同一次提交中与它一起写入的批注部件（放在请求体末尾，长度由 `Kition-Comments-Length` 给出；不带批注部件的写入会删除已保存的那一份，批注部件通不过检查时返回 `400 invalid`），存放在工作区的文档数据中（`.kition/data/<fileId>/state.bin` 和 `comments.json`）；这个 kit 没有保存任何东西时返回 `204`；保存的状态属于另一个 kit、或者只单独保存了批注部件时，返回 `200`，只带批注部件（快照为空）和 `Kition-Kdm-State: none`；保存的状态读不出来、而它的批注部件读得出来时，带 `Kition-Kdm-State: unreadable`；什么都读不出来时返回 `500 unreadable`；另一个 Kition（Kition Desktop）持有存储的锁时返回 `409 read-only`。读取在 `Kition-Data-Version` 中给出数据版本，即存储的提交代数（一个十进制字符串，任何写入者每次提交状态或批注部件都会产生新的值），什么都没保存时不带这个头。写入在 `Kition-Kdm-State-Version` 中给出它的快照的版本，在 `Kition-Expected-Data-Version` 中给出它读到的数据版本（之前什么都没保存时为 `none`；对其他调用者是可选的，页面总会发送）；存储在同一个临界区内比较并写入，当它不是已保存的版本时，写入被拒绝，返回 `409 conflict`，在 `data` 中带已保存的 `version`，什么都不写。写入应答 `200`，带 `data.version`，即新的代数（什么都没保存时为 `null`），当存储把这次写入视为已提交、而提交之后的某一步失败时还带 `warnings`；什么都没提交的写入是失败，它的 `data.version` 是仍然保存着的代数。gateway 启动时会删除被它取代的存储 `.kition/replicas/` 和 `.kition/drafts/`，并在 stderr 上说明 |
| `POST /gateway/sign` | `{path}`：一个 `/kits-ui/`、`/kit-files/` 或 `/resources/` 下的签名 URL，供不发送头的框架或 worker 使用 |
| `GET /gateway/page-session/<nonce>` | 只能通过一个签名的引导地址访问，并且只能一次：一个页面会话（[gateway-page.md](gateway-page.md)） |
| `/kits/grants/*` | 编辑器所属 kit 的文件授权（KitFiles）；用户在 `POST /kits/grants/choices` 中做选择 |
| `GET /kits/bridge`、`POST /kits/bridge?session=` | 通往已连接编辑器的 Kit AI 桥 |
| `GET /kits/drafts`、`GET /kits/drafts/compare`、`POST /kits/drafts/merge`、`POST /kits/drafts/discard` | 用户对 agent 草稿的审阅。列出的草稿和比较应答 `stale`、`changed`（`file`、`data` 中哪些变了）和 `versions: { file, data }`。合并的请求体是 `{ path, overwrite?, versions? }`：当文件或它的数据自分叉以来、或者自覆盖所指明的 `versions` 以来发生了变化时，返回 `409 stale`（`40905`，在 `data` 中带 `changed` 和 `versions`）；文件的 headless 文档还有未保存的修改或未保存下来的数据时，返回 `409 unsaved`（`40915`）；成功时应答 `sha256` 和 `versions: { file, data }`，即合并之后留下的版本（保留的草稿与它们的比较只包含合并自己的修改），并可能加上 `warnings` 和 `draftKept: true`；再次合并保留的草稿是一次普通的合并，会以 `stale` 被拒绝，然后要用一次指明所比较版本的覆盖来合并。文件 id 的清单读不出来时，`versions.data` 为 `null`。丢弃可能应答 `discarded: false` 并带 `warnings`（[草稿](agent.md#drafts)） |
| `POST /mcp/kits` | 各 kit 的 MCP 服务器（Streamable HTTP，每条消息一个 JSON 应答）；请求头见下文 |
| `GET /kit-files/<path>`（无前缀） | kit 读取到的工作区文件（`ETag` 是版本戳）：没有隐藏文件，不包含链接指向的外部内容 |
| `GET /kits-ui/<kit>@<version>/<file>`（无前缀） | 编辑器包的文件，`immutable`（开发构建为 `no-cache`），带有 `ETag` 和单一范围请求 |
| `GET /resources/<kind>/<sha256>.<extension>`（无前缀） | 各 kit 共用的一个字体或其他文件，按内容取：从 `~/.kition/resources/` 读取，否则从开发构建自己的 `resources/` 读取，否则先下载，在那里但已损坏的文件视为不在那里；本机没有、也没有 kit 列出它时返回 `404`，现在取不到时返回 `503` 并说明原因 |
| `GET /page/`、`/page/review`（无前缀） | 编辑器页面（[gateway-page.md](gateway-page.md)） |

`/api/v1/gateway` 和 `POST /api/v1/mcp/kits` 需要令牌本身；其他路由也接受 `Kition-Token` 中的页面会话，`/kit-files/`、`/kits-ui/`、`/page/` 下的读取以及桥的数据流接受签名 URL。

`POST /api/v1/mcp/kits` 还读取以下请求头，每个都是可选的：

| 请求头 | 内容 |
| --- | --- |
| `Kition-Mcp-Connection` | 客户端的连接：16 到 128 个字母、数字、`-` 或 `_`，每个连接随机生成一次，并随每条消息发送（其他任何值都是 `400`）。它正在进行的请求和取消都只属于它自己，它是一个独立的 agent，以它的 `initialize` 中的 `clientInfo.name` 命名。没有它时，每条消息都是一个单独的连接 |
| `Kition-Mcp-Options` | 一个 JSON 对象：`draft`（`--drafts`）、`guard`（`premise`、`epoch` 或 `off`，与 `--guard` 相同）、`requireBasis`（`--require-basis`），以及仅供宿主使用的 `origin`（`system`）和 `originLabel`（1 到 64 个字母、数字、`-`、`_` 或 `.`；缺省时为 `host`）。任何其他键或值都是 `400`。消息没有给出的选项，与启动 gateway 时的相同（`kition gateway --drafts`、`--guard`、`--require-basis`）；系统写入不采用 gateway 的任何选项 |
| `Kition-Host-Token` | 宿主自己的令牌，`origin: "system"` 需要它（没有时为 `403`） |

为自己启动 gateway 的宿主，可以在它的环境中设置 `KITION_GATEWAY_HOST_TOKEN`（32 到 256 个它随机生成的可见 ASCII 字符）。gateway 不把它写到任何地方，也不把它传给任何 kit；在 `Kition-Host-Token` 中出示它的消息可以在 `Kition-Mcp-Options` 中发送 `{"origin":"system"}`，这样它的 `<prefix>_run` 步骤就是应用自己的修改：不是任何撤销历史中的一步，在外部发生修改之后也绝不会被拒绝一次，打开的编辑器会说明是应用做出的（"Edited by the app (emailsync)"）。不论文件是打开还是关闭，步骤都按 `<prefix>_commands` 列出的写法来写。系统写入不使用草稿，没有撤销或重做步骤，也不能用 `<prefix>_batch`。每个转发的 `kition mcp` 读取的锁文件令牌不允许这样做。见 [hosts.md](hosts.md#a-desktop-app-on-the-gateway)。

### 编辑器包

一个 kit 的编辑器包是它自己的编辑器和引擎，以页面通过 Kit UI 协议在框架中加载它的形式存在；它使用的字体和其他文件来自[它们自己的包](distribution.md)（编辑器是该 kit 版本的 npm 包 `@kition/<kit>`，由 kit 仓库发布；索引把它列为该版本的 `ui`）。`kition kit install` 和 `kition kit upgrade` 从[各个仓库](#the-registries)把它随 kit 一起安装到 `kits/<kit>/ui/<version>/` 中，并对照索引给出的大小和完整性进行校验（任何不一致，或者它不是该 kit 版本的编辑器时，都会拒绝，并且什么都不安装）；升级会随旧版本一起删除旧的编辑器，`kition kit remove` 会把它们全部删除。gateway 在它的页面第一次打开某个 kit 的文件时安装该 kit 的编辑器（页面显示下载进度），版本为正在使用的 kit 版本，或者在没有安装时为索引提供的最新版本。`kition kit list` 会显示它（`EDITOR`：`installed`、`missing`，索引中没有时为 `none`，没有安装这个 kit 时为 `-`，只有应用里有它时为 `in Kition Desktop`），`kition kit info` 和 `kition doctor`（`editor <kit>`，仅供参考）也会显示。

## 出问题时

`kition doctor` 按顺序检查：

- `kition` 的版本、它的 Kit Process Protocol 和它读取的索引格式；
- Kition 主目录，以及能否在其中写入文件（或者，当它还没有创建时，能否在将要创建它的文件夹中写入）；
- 存放这个 `kition` 的文件夹是否在 `PATH` 上，不在时给出要添加的那一行。用 `npm install -g @kition/cli` 安装时，检查的文件夹是 npm 的命令文件夹，其中存放 npm 的 `kition` 命令，而不是 `node_modules` 中存放可执行文件的那个文件夹。通过 `npx` 运行，或从项目的 `node_modules` 运行时，`PATH` 上没有 `kition` 命令可供检查：该检查会说明这一点（仅供参考），并给出 `npm install -g @kition/cli` 作为获得它的方法；
- 现在能否读取 kit 索引；不能读取时，上次读取时保存的副本有多旧（警告），或者没有副本（失败）；
- 每个正在使用的已安装 kit，像宿主那样启动它并询问 `kit.initialize`：它应答的版本，或者它没能启动的原因（应答的 id 和版本与其 `kit.json` 不符也算失败）；
- 每个已安装 kit 的编辑器包（仅供参考：agent 的工具不需要它；gateway 会在它的页面第一次打开该 kit 时安装它）；
- 哪些 `kition gateway` 正在运行、各自对应哪个工作区，以及已停止的 gateway 留下了多少锁文件（该工作区的下一个 gateway 会替换它们），仅供参考；
- 哪些 agent 注册了 `kition`（Claude Code 和 Codex 通过 `claude mcp get kition` 和 `codex mcp get kition`；Cursor 检查它的两个文件），仅供参考。

```text
$ kition doctor
kition 0.2.2026123007 (kit protocol kition-kit/1, index format 1) on darwin-arm64
ok    home          /Users/me/.kition (writable)
fail  PATH          /Users/me/.kition/bin (this kition's folder) is not on the PATH
                    fix: export PATH="/Users/me/.kition/bin:$PATH"   (add the line to your shell's profile, ~/.zshrc or ~/.bashrc)
info  registries    kits and the index come from https://registry.npmjs.org/, https://registry.npmmirror.com/
ok    index         npm:@kition/kits: read now, 16 kits
ok    kit note      0.2.0 answers kit.initialize (/Users/me/.kition/kits/note/0.2.0/kition-note)
ok    agent claude  Claude Code: kition registered: ...
info  agent codex   Codex: not here (no `codex` on the PATH)
info  agent cursor  Cursor: kition is not registered (kition agent add cursor)
1 check failed
```

每个失败的检查都以修复它的命令结尾，只要有任何检查失败，退出状态就是 1。`--json` 打印 `version`、`protocol`、`platform`、`home`、`ok` 和 `checks`，每个检查带有 `name`、`status`（`ok`、`warn`、`fail` 或 `info`）、`detail` 和 `fix`。

## kit 存储

Kition 主目录在每个系统上都是 `~/.kition`（Windows 上是 `%USERPROFILE%\.kition`），或者是 `KITION_HOME` 指定的文件夹：

```text
~/.kition/
  bin/                        kition itself, when an installer put it there
  kits/<kit>/<version>/       an installed kit version: kit.json and kition-<kit> (.exe on Windows),
                              and agent/guide.md and agent/checks.json when the kit has them
  kits/<kit>/pinned           optional: the version to use instead of the newest (one line)
  resources/<kind>/           the fonts and other files the kits bring, once for all of them, each
                              named by its content (fonts/<sha256>.ttf)
  cache/kits-index-<id>.json  the kit index as last read from each address
  locks/<kit>.lock            held by the program that changes the kit; others wait
  kept/                       what was in the place of a version that is installed or removed; kition deletes
                              none of it
  tmp/                        downloads and unpacking in progress; never read as kits
```

- **已安装**是一个完整的文件夹：`kits/<kit>/<version>/`，其 `kit.json` 的 id 是 `kit.<kit>`、版本与文件夹名相同，并且旁边有它的 `headless.executable` 指明的可执行文件。其他任何东西都不是 kit，保持原样不动；安装该文件夹对应的版本，或者删除这个 kit 时，原来在那里的东西会移到 `kept/`，`kition` 会说明这一点。
- **正在使用**的是 `pinned` 指定的版本（如果该版本已安装）；否则是已安装的最新版本（semver）。
- **安装**从[各个仓库](#the-registries)把该 kit 针对本平台的 npm 包下载到 `tmp/` 中，对照索引检查它的大小和完整性，在那里解包，对照索引检查它的 `package.json`（索引指明的包和版本）以及解包后的 `kit.json`（id、版本、协议、可执行文件），然后用一次重命名把完成的文件夹移到 `kits/<kit>/<version>/`。如果归档中某个条目不是普通文件或文件夹（链接、设备），或者其路径离开了该文件夹（`..`、绝对路径），整个归档都会被拒绝。失败或中断的安装不会在 `kits/` 中留下任何东西；它在 `tmp/` 中留下的文件夹，由一天以后的某次安装删除。这样的文件夹里有一个 `.kition-work` 文件；那里的其他东西不会因为放得久而被删除。`tmp/` 如果是一个链接，就会被拒绝：安装 kit、它的编辑器、索引和各个 kit 共用的文件都一样，安装脚本也一样。两个程序同时安装同一个版本时，最后都会使用最先被重命名到位的那个文件夹。
- **删除**用一次重命名把 kit 的文件夹（或某个版本的文件夹）移出 `kits/`，然后删除它。那里如果有不属于这个存储的文件，它就是某个人的：`kit remove` 会指出它的名字，在它被移到别处之前什么都不删除。在 Windows 上，正在运行的程序使用的版本无法被移动：`kit remove` 会提示关闭它；`kit upgrade` 保留旧版本，下次再删除。
- 没有链接，所以存储在每个系统上的工作方式都相同。kit 的文件夹如果本身是一个链接，会照常读取，但它指向的文件夹里什么都不会改变：安装、固定版本、升级和删除都会被拒绝。

**Kition Desktop** 把它的 kit 的编辑器带在自己里面，不带 `kition` 运行的可执行文件。它把这些可执行文件下载到这个存储中（设置 › 套件），每个的版本都与应用中的编辑器相同。如果应用在 `kits/host.json` 中说明了它使用哪些版本，它的 kit 就会出现在 `kit list` 中，`kition` 也下载同样的版本；应用没有的 kit 不会出现在应用中。

**另一个程序添加 kit** 时，做的事情与 `kition` 相同：它在同一个卷上的某处构建完整的版本文件夹（主目录的 `tmp/` 就是为此准备的），并把它重命名为 `kits/<kit>/<version>/`。`kition` 会立即看到它：`kit list`，以及下一次的 `kition mcp`。

## kit 索引

索引是一个 JSON 文件，由 [`schemas/kits-index.schema.json`](../../schemas/kits-index.schema.json) 描述。这个示例使用示意性的大小，并省略了完整性哈希。

```json
{
  "schemaVersion": 1,
  "kits": {
    "note": {
      "id": "kit.note",
      "name": "Note",
      "extensions": ["md", "markdown"],
      "versions": {
        "0.2.0": {
          "protocol": "kition-kit/1",
          "platforms": {
            "darwin-arm64": { "package": "@kition/note-darwin-arm64", "size": 11534336, "integrity": "sha512-<88 base64 characters>" },
            "linux-x64": { "package": "@kition/note-linux-x64", "size": 12058624, "integrity": "sha512-<88 base64 characters>" }
          },
          "ui": { "package": "@kition/note", "size": 9437184, "integrity": "sha512-<88 base64 characters>" }
        }
      }
    }
  }
}
```

- `kits` 以短名称为键；`id` 是 `kit.` 加上这个名称。
- `extensions` 是该 kit 的 `edit` 格式，小写，不带点：它们决定为一个文件安装哪个 kit。
- `versions` 以 semver 为键。`protocol` 是可执行文件使用的 Kit Process Protocol，与它的 `kit.json` 所说的一致（`headless.protocol`）。`kition` 安装使用它自己的协议、并且有本平台包的最新版本，拒绝其他协议，并在 kit 的协议更新时提示升级 `kition`。
- 本机已安装的版本如果比索引提供的每个版本都新（索引退回到了一个更旧的版本号，或者该 kit 是通过 `kit add` 来的），会继续使用：`kit list` 把它标记为 `(newer than the index)`，`kit install <kit>` 和 `kit upgrade` 保持它不变并说明这一点，不下载任何东西。`kit install <kit>@<version>` 会安装并固定一个更旧的版本。
- 平台有 `darwin-arm64`、`darwin-x64`、`linux-arm64`、`linux-x64`（glibc）和 `win32-x64`，与 SDK 发布中的相同（[distribution.md](distribution.md)）。一个 kit 版本不必覆盖每个平台。
- 每个条目指明该版本的一个 npm 包：`@kition/<kit>-<platform>`（headless kit：包的顶层是 `kit.json` 和可执行文件 `kition-<kit>`，Windows 上是 `.exe`），或 `@kition/<kit>`（`ui`：编辑器，即文件夹 `<kit>-ui/`），以及它的 tarball 的大小和 npm 给出的完整性。除非字节同时符合这两者，否则会被拒绝，无论是哪个仓库提供的。
- `kition` 读取它被构建时所对应的 `schemaVersion`，遇到更新的版本时会要求升级。

默认的索引是 npm 包 `@kition/kits`：`kition` 从第一个应答的仓库读取它的 `latest` 的元数据，从该仓库下载那个版本，对照元数据给出的完整性进行校验，然后读取其中的 `kits-index.json`。kition-sdk 的 `kits-index` 工作流根据每个 kit 的包的仓库元数据发布它，而这些包由各个 kit 仓库发布到 npm：每个 kit 以及 kit 仓库发布过的每个版本都在其中，不论某次 SDK 发布是否捆绑了该 kit；一个新的 kit 版本在维护者运行该工作流之后才会出现在其中（[distribution.md](distribution.md#kit-packages-and-the-kit-index)）。`KITION_INDEX` 或 `--index` 指定另一个索引：一个地址，或本机上的一个文件（你自己制作的索引，共享驱动器上的镜像）；它的包仍然来自各个仓库。每次成功的读取都保存在 `cache/` 中，所以在没有网络时，已安装的 kit 和上次已知的索引仍然可见。

## npm 仓库

kit、它们的编辑器、kit 索引以及安装脚本所安装的 `kition`，都来自 npm 仓库，按以下顺序，每个尝试一次：

1. `KITION_NPM_REGISTRY`：一个地址，或用逗号分隔的多个地址；
2. npm 自己的设置，不经过 npm 读取：`.npmrc`（`npm_config_userconfig` 指定的文件，否则为 `~/.npmrc`）中的 `@kition:registry`（该 scope 的设置，配合 `KITION_NPM_SCOPE`），否则为 `npm_config_registry`，否则为该文件中的 `registry`（去掉引号，展开 `${VAR}`）；
3. `https://registry.npmjs.org/`；
4. `https://registry.npmmirror.com/`，npmjs.org 的镜像，可以从中国大陆访问。

一个仓库如果 5 秒内连接不上、应答错误，或者缺少该包，就转到下一个。中途中断的下载会从中断处恢复一次（HTTP 范围请求），否则转到下一个仓库。无论是哪个仓库提供的字节，都始终对照索引（对于索引本身和安装脚本，则对照仓库的元数据）给出的大小和完整性进行校验；提供了不同字节的仓库会被拒绝，并尝试下一个。当没有任何仓库能提供时，消息会列出每个尝试过的仓库及原因。安装哪些包由索引决定，而能证明索引可信的只有仓库自己的元数据：第一个应答索引的仓库会被信任，所以只指定你信任的仓库。`kition doctor` 列出它使用的仓库。代理来自 `HTTPS_PROXY` 以及下面列出的其他变量；不发送任何令牌，因为每个 `@kition` 包都是公开的。

## 环境变量

| 变量 | 含义 |
| --- | --- |
| `KITION_HOME` | Kition 主目录，代替 `~/.kition` |
| `KITION_INDEX` | kit 索引：一个 `https` 地址或一个文件，代替 npm 包 `@kition/kits` |
| `KITION_NPM_REGISTRY` | 优先尝试的 npm 仓库，用逗号分隔（[npm 仓库](#the-registries)） |
| `KITION_NPM_SCOPE` | kit 和 kit 索引的 npm scope，代替 `@kition`；它的包按 `@kition` 的方式命名，即 `<scope>/<kit>-<platform>`、`<scope>/<kit>` 和 `<scope>/kits`（索引），并且只接受它的包 |
| `npm_config_registry`、`npm_config_userconfig` | npm 自己的设置，按 npm 的方式读取（[npm 仓库](#the-registries)） |
| `KITION_KIT_<KIT>_BINARY` | 代替存储中那个的 kit 可执行文件（开发构建） |
| `KITION_DOCUMENT_PASSWORD` | `kition mcp` 和 `kition gateway` 用来打开加密文件的密码（[在 agent 中](agent.md)）：没有任何选项、调用或文件接收密码 |
| `HTTPS_PROXY`、`HTTP_PROXY`、`ALL_PROXY`、`NO_PROXY` | 读取索引以及下载 kit 和编辑器时使用的代理（小写形式也可以）。`ALL_PROXY` 优先，并且可以指定一个 SOCKS 代理（`socks5://127.0.0.1:1080`；`socks5h://` 让代理来解析域名） |

下载使用 HTTPS（rustls），并信任系统信任的证书，包括公司自己的、它的代理用来签名的证书：macOS 上是钥匙串，Windows 上是证书存储，Linux 上是系统的证书文件，或者 `SSL_CERT_FILE` 和 `SSL_CERT_DIR` 指定的证书。完全没有证书存储的 Linux 系统，例如一个小的容器镜像，使用内置在 `kition` 中的 Mozilla 证书。如果证书存储存在，或者由变量指定，却无法加载，内置的证书不会代替它：下载会失败并说明这一点。

## 构建它

```sh
cargo build --release -p kition-cli        # target/release/kition
cargo build --profile dist -p kition-cli   # target/dist/kition, as released: LTO, stripped
```

`kition --version` 是该 crate 的版本，也就是 SDK 的版本（`sdk.json`）：两者一起提升。

## 另一个程序中的 kit 存储

有自己编辑器的程序，可以把 kit 的程序保存在同一个存储中，这样它下载的东西 `kition` 可以用，反过来也一样。`kition_cli::shelf` 就是给这种宿主用的存储，不带 `kition` 的其余部分（`default-features = false`）：

```rust
let shelf = Shelf::new(Home::from_env()?, registry::configured(), kits);
let state = shelf.state();  // every kit of the host: absent, ready, outdated, downloading, failed
shelf.install("doc")?;      // starts the download; the state says how far it is
shelf.remove("doc")?;
```

`kits` 是宿主自带编辑器的那些 kit，每个都带有该编辑器的版本，以及它的程序在每个平台上的 npm 包、大小和完整性。一次下载只取得那个程序，不会是别的，所以不论一个文件的编辑器是否打开，得到的文件都相同，而且读取状态不需要网络。用户用 `kition kit install <kit>@<version>` 选择的版本，或者更新的版本，会保留下来。`Shelf::files` 列出各 kit 共用的文件，`Shelf::clean` 删除宿主和已安装的 kit 都没有列出的文件。
