import { guide } from './guide'

const env = { label: 'Data, cache and log folders', path: 'src-tauri/src/env.rs' }
const dataPane = { label: 'Settings › Files & data', path: 'src/features/settings/sections/FilesSettings.tsx' }
const settingsStrings = { label: 'Settings strings', path: 'src/i18n/locales/en-US/settings.json' }

export const DOCS_DESKTOP = [
  guide({
    path: 'desktop/log-and-config-locations', group: 'desktop', title: 'Where Kition keeps its data, cache and logs',
    summary: 'Kition Desktop keeps settings, keys and chats in a data folder, logs and cache in system folders, agent rules in ~/.kition, and each workspace’s history in that workspace’s own .kition folder.',
    body: [
      {
        heading: 'Open the folders from Settings',
        paragraphs: [
          'The quickest way to find Kition’s folders is to ask the running app. Settings › **Files & data** shows the folders this copy of Kition uses, with their full paths. These are the ones to trust: they already take the `--user-data-dir` flag and your system’s environment into account.',
        ],
        steps: [
          'Open Settings: click **Settings** in the sidebar footer, or press Cmd+, (Ctrl+, on Windows and Linux).',
          'Choose **Files & data**.',
          'Read the rows **Local data directory**, **Cache directory**, **Logs directory** and **Exports directory**.',
          'Click **Open** on a row to open that folder in Finder or your file manager.',
        ],
      },
      {
        heading: 'Default locations',
        paragraphs: ['Without the `--user-data-dir` flag, Kition uses these folders. The folder name is always `Kition`.'],
        table: {
          caption: 'Default folders of Kition Desktop',
          headers: ['Folder', 'macOS', 'Windows', 'Linux'],
          rows: [
            ['Data', '`~/Library/Application Support/Kition`', '`%APPDATA%\\Kition`', '`$XDG_CONFIG_HOME/Kition` (usually `~/.config/Kition`)'],
            ['Cache', '`~/Library/Caches/Kition`', '`%LOCALAPPDATA%\\Kition\\Cache`', '`$XDG_CACHE_HOME/Kition` (usually `~/.cache/Kition`)'],
            ['Logs', '`~/Library/Logs/Kition`', '`logs` inside the data folder', '`logs` inside the data folder'],
            ['Agent configuration', '`~/.kition`', '`.kition` in your user folder', '`~/.kition`'],
          ],
        },
      },
      {
        heading: 'What is in the data folder',
        table: {
          caption: 'The parts of the data folder you may need',
          headers: ['Name', 'What it holds'],
          rows: [
            ['`secrets/`', 'Your settings, provider API keys, the Kition Account sign-in and the proxy password, one `.secret` file each. They are plain text, protected only by your user account’s file permissions, not by the system keychain'],
            ['`proxy.json`', 'The proxy settings, without the password'],
            ['`data/desktop.db`', 'The chat database'],
            ['`workspaces.json`', 'The list of recent workspaces. Removing a workspace from the list does not touch its folder'],
            ['`kition.desktop.state.v1.json`', 'How much you have used Kition on this computer, the Getting Started checklist, and the tips already shown. Kition sends it nowhere'],
            ['`workspace/`', 'The default workspace Kition makes on its first launch. If you work in it, your own files are here'],
            ['`view-state/`', 'Where you were in each document: page, zoom and open panels'],
            ['`workspace-window-profiles/`', 'The chat database and working folders of workspaces you opened with **Open new window**'],
            ['`uploads/` and `exports/`', 'Working folders of the app. A kit’s export goes into your workspace, not here'],
            ['`originals/`', 'Files from outside a workspace, as they were before Kition first wrote over them'],
            ['`logs/`', 'The logs, on Windows and Linux'],
          ],
        },
        paragraphs: ['The main log file is `desktop-api.log` in the logs folder.'],
      },
      {
        heading: 'Agent configuration in ~/.kition',
        paragraphs: [
          'The Kition Agent reads two files from the `.kition` folder in your home folder: `mcp.toml`, the MCP servers you added by hand, and `execpolicy.toml`, the shell commands you chose to always allow. If the `KITION_CONFIG_DIR` environment variable is set, Kition reads both files from that folder instead.',
          'The same folder also holds the `kition` command that Kition puts there for other AI apps (`desktop/`), the background programs of kits you downloaded in Settings › Kits (`kits/`), and fonts and other files the kits share (`resources/`). If you installed the `kition` command line tool yourself, it uses this folder too. Agents installed on your computer, such as Codex or Claude Code, keep their own settings in their own places.',
        ],
      },
      {
        heading: 'Inside each workspace',
        paragraphs: ['A workspace is a normal folder, and Kition stores its per-workspace data inside it, in a hidden `.kition` folder that the file tree does not show.'],
        bullets: [
          '`.kition/objects/`: the pictures and other attachments your documents use, such as a picture pasted into a note. Without it those documents show missing pictures.',
          '`.kition/data/`: what belongs to a document but is not in its file: version history, comments the file cannot hold, agents’ drafts, and files as they were before Kition first wrote over them. Deleting it loses those, never the text in your files. It can hold words you have since removed or redacted: think of that before you share a workspace with this folder.',
          '`.kition/agents/`: the agent chats of that workspace.',
          '`attachments/`, a visible folder: the files you dropped into the chat’s message box.',
        ],
      },
      {
        heading: 'Run Kition with a separate data folder',
        paragraphs: [
          'Start Kition with `--user-data-dir=<folder>` to use another data folder, for example to test a clean setup without touching your own. Kition creates the folder if it is missing. The cache stays in the default cache folder, and on macOS the logs stay in `~/Library/Logs/Kition`; on Windows and Linux the logs move with the data folder.',
        ],
        code: { lang: 'sh', body: '# macOS: open a second, separate copy of Kition\nopen -n -a Kition --args --user-data-dir="$HOME/KitionTest"\n\n# Linux: pass the flag to the AppImage\n./Kition.AppImage --user-data-dir="$HOME/KitionTest"' },
        note: { kind: 'warn', body: 'Logs can contain file names and paths. Read a log before you share it. For support, **Copy diagnostics** in Settings › Privacy copies a summary without documents, prompts, paths, keys, tokens or logs.' },
      },
    ],
    related: ['desktop/uninstall-and-data', 'back-up-a-workspace', 'settings', 'agent/mcp-setup'],
    sources: [env, dataPane, { label: 'Keys and settings stored as files', path: 'src-tauri/src/secure_store.rs' }, { label: 'Proxy settings', path: 'src-tauri/src/proxy.rs' }, { label: 'Workspace list', path: 'src-tauri/src/workspace/registry.rs' }, { label: 'Usage state', path: 'src-tauri/src/desktop_state.rs' }, { label: 'Workspace windows', path: 'src-tauri/src/workspace_window.rs' }, { label: 'Where you were in a document', path: 'src-tauri/src/workspace/viewstate.rs' }, { label: 'MCP configuration file', path: 'crates/kition-agent/src/mcp.rs' }, { label: 'Remembered shell rules', path: 'crates/kition-agent/src/execpolicy.rs' }, { label: 'Version history store', path: 'src-tauri/src/workspace/docstore/mod.rs' }, { label: 'Attachments store', path: 'src-tauri/src/workspace/assets.rs' }],
  }, 1),

  guide({
    path: 'desktop/app-update', group: 'desktop', title: 'Update Kition Desktop',
    summary: 'Kition Desktop looks for a new version shortly after launch and every six hours, shows a download button in the sidebar, and installs the update when you restart.',
    body: [
      {
        heading: 'How updates arrive',
        paragraphs: [
          'About 30 seconds after launch, and then every six hours while it runs, Kition Desktop checks whether a newer version exists. It asks kition.ai first, and GitHub Releases if kition.ai does not answer. The kits are part of the app, so an app update is also how the kits get updated: you cannot update one kit’s editor on its own. Only a kit’s background program, which you download in Settings › Kits for other AI apps to use, is updated there.',
          'Kition checks by itself only while **Auto-check** in Settings › Updates is on, which is the default. Builds made from source for development and unsigned builds do not update themselves; Settings › Updates then says that auto-update is unavailable.',
        ],
      },
      {
        heading: 'Install an update from the sidebar',
        steps: [
          'When a new version is found, a **Download v…** button appears above the bottom row of the sidebar.',
          'The icons beside it are **View release notes**, which opens what changed in your browser, and **Later**, which hides this version.',
          'Click **Download v…**. The progress shows in its place, in percent and in bytes.',
          'When it says **Restart to update**, save your open documents and click it. Kition installs the update and starts again; if a document still has unsaved edits, it asks first.',
          'If it says **Update failed**, rest the pointer on it to read why, then click **Retry**.',
        ],
        note: { kind: 'info', body: '**Later** hides only that version. You can still download it from Settings › Updates, and the button comes back when a newer version appears.' },
      },
      {
        heading: 'Check by hand in Settings › Updates',
        paragraphs: [
          'Open Settings › **Updates**. **Version** is the version you have. The **Updates** row says whether it is the latest and when Kition last checked. Its button follows the state: **Check for updates**, then **Download v…** when a version is available, then **Restart and install** after the download. After a failure the button reads **Retry**. The commit and build date are in Settings › About.',
          'You can also check from the **Help** menu on macOS (**Check for Updates…**) or, on every system, from the command palette (**Check for updates**).',
        ],
      },
      {
        heading: 'Beta channel',
        paragraphs: [
          'Turn on **Beta channel** in Settings › Updates to receive pre-release builds. Kition checks again at once and reads the beta release instead of the latest stable one. Pre-release builds may contain bugs, so keep a copy of important workspaces before you try one (see the backup guide). Turn the switch off to go back to stable releases; Kition offers the next stable version that is newer than the one you have.',
        ],
      },
      {
        heading: 'When an update fails',
        table: {
          caption: 'Update messages and what to do',
          headers: ['Message', 'What it means', 'What to do'],
          rows: [
            ['Network unavailable, will retry automatically', 'Kition could not reach kition.ai or GitHub.', 'Check your connection or proxy (Settings › Network), then click **Retry** in Settings › Updates.'],
            ['Update file failed verification. Reinstall from Releases.', 'The downloaded file did not pass the signature check, so Kition did not install it.', 'Download the installer from kition.ai/download or GitHub Releases and install it over your copy.'],
            ['Not enough disk space to download the update.', 'The disk is full.', 'Free some space, then retry.'],
            ['GitHub rate limit reached. Will retry later.', 'GitHub refused more requests from your network for now.', 'Wait and check again later.'],
          ],
        },
      },
      {
        heading: 'Update by reinstalling',
        paragraphs: [
          'You can always install a newer version by hand: download it from kition.ai/download or the GitHub Releases page and install it over the existing app. Your settings, keys, chats and workspaces stay where they are, because Kition keeps them outside the app.',
          'If a document says “This document was edited with a newer …. Update to keep editing.”, it was saved by a newer kit than the one in your Kition. Click **Check for updates** in that notice, then **Install update**. Until you update, the parts your version does not know stay as they are and cannot be edited.',
        ],
      },
    ],
    related: ['install-kition', 'desktop/log-and-config-locations', 'file-wont-open', 'back-up-a-workspace'],
    sources: [{ label: 'Updater: schedule, channels and errors', path: 'src-tauri/src/updates.rs' }, { label: 'Update banner', path: 'src/features/updates/UpdateBanner.tsx' }, { label: 'Settings › Updates', path: 'src/features/settings/sections/UpdatesSettings.tsx' }, settingsStrings, { label: 'Newer document notice', path: 'src/i18n/locales/en-US/workspace.json' }],
  }, 2),

  guide({
    path: 'desktop/free-vs-pro', group: 'desktop', title: 'Free app, compute by the month',
    summary: 'Kition Desktop and all sixteen kits are free and open source; what costs money is AI, if you use it: compute rented by the month on Kition Cloud, or your own provider’s bill.',
    body: [
      {
        heading: 'What is free',
        paragraphs: [
          'Kition Desktop is free and open source under the Apache-2.0 license. Every kit is included in the app: Note, Table, Board, Doc, Sheet, Slide, PDF, HTML, Photo, Design, Mockup, Film, Motion, Music, CAD and Scene (3D). You need no account to install it, open a workspace, or create and edit files. Documents and tables work without an account or an AI provider.',
          'Your files stay in folders on your computer. Kition does not move them to a server, and the app sends no usage analytics, only an install ID that you can turn off (see [Privacy](/docs/privacy)).',
        ],
      },
      {
        heading: 'Ways to use AI',
        paragraphs: ['The agent, AI fields in tables and the other AI features need a model. You choose where it comes from, and you can change your choice at any time in Settings.'],
        table: {
          caption: 'AI options and who you pay',
          headers: ['Option', 'What you need', 'Who you pay'],
          rows: [
            ['Kition Cloud', 'A Kition Account. Sign in from Settings › Account & credits; no API key.', 'Kition: compute you rent by the month, in credits, with credit packs to top it up.'],
            ['Your own provider', 'An API key for OpenAI, Anthropic, DeepSeek or Kimi, or for a compatible endpoint you set up as Custom (Settings › Models & providers).', 'The provider, directly. You pay nothing to Kition.'],
            ['An agent on your computer', 'Codex, Claude Code, Gemini or Grok, installed and signed in (Settings › Local agents).', 'Whoever provides that agent, under the plan you have with them. You pay nothing to Kition.'],
            ['No AI', 'Nothing.', 'Nobody. The kits work without AI.'],
          ],
        },
      },
      {
        heading: 'Start with Kition Cloud',
        steps: [
          'Open Settings › **Account & credits** and click **Sign in to Kition**.',
          'Sign in or create an account in the browser window that opens. Kition waits for the browser sign-in and connects when it finishes.',
          'Back in Settings › Account & credits, check **Plan credits** and **Purchased credits**, and the state of your plan.',
          'To rent compute by the month, or to cancel the rental, click **Manage plan**. When your credits are low or used up, **Top up credits** is there too, for a one-time credit pack. Both open your account on kition.ai in the browser.',
          'Open AI Chat (in a kit, click **Ask Agent**) and choose a Kition Cloud model in the model picker.',
        ],
        note: { kind: 'info', body: 'Current prices and plans are on kition.ai/pricing. When credits run out, AI Chat says “Kition credits are used up” and offers **Top up** and **Use your own API key**. Your files and the app keep working; only Kition Cloud models stop until you top up or switch to another provider.' },
      },
      {
        heading: 'Use your own provider instead',
        paragraphs: [
          'With your own API key, model calls go straight from your computer to that provider, and the provider bills you under its own prices. Add the key in Settings › **Models & providers**, click **Save** beside it, wait until Kition has listed the provider’s models, and pick a model in the message box of AI Chat. You can mix both options: the picker lists the Kition Cloud models and your own providers’ models, and the model you pick is used by every chat with Kition Agent.',
        ],
      },
      {
        heading: 'What Desktop does not include',
        paragraphs: [
          'Kition Desktop is a single-user app. Working on the same files with other people in real time is part of Kition One, a separate product at one.kition.ai. To move work between computers, copy the workspace folder (see the backup guide).',
        ],
      },
    ],
    related: ['configure-provider', 'agent/local-agents', 'agent/agent-cost-control', 'providers/switch-default-model', 'privacy'],
    sources: [{ label: 'Free app and paid-by-use AI', path: 'README.md' }, { label: 'Kition Account panel', path: 'src/features/account/components/KitionAccountPanel.tsx' }, { label: 'Credits in AI Chat', path: 'src/i18n/locales/en-US/agent.json' }, { label: 'Local agents', path: 'src/features/settings/LocalAgentsSection.tsx' }, { label: 'Provider list', path: 'src/services/desktopSettings.ts' }, settingsStrings],
  }, 3),

  guide({
    path: 'desktop/uninstall-and-data', group: 'desktop', title: 'Uninstall Kition and remove its data',
    summary: 'Removing Kition Desktop leaves your settings, keys, chats and workspaces in place; delete the data, cache and log folders, ~/.kition and each workspace’s .kition folder to remove everything.',
    body: [
      {
        heading: 'What uninstalling removes',
        paragraphs: [
          'Uninstalling removes the application and, on Windows, the `kition` command it put on the computer for other AI apps. On macOS and Linux you turn that command off first, as the table below says. Kition does not delete your data when you remove it, so reinstalling later picks up your settings, provider keys, chats and workspace list again. Your workspaces are ordinary folders that you chose; uninstalling does not delete them.',
          'Decide first what you want to keep. If you plan to come back, uninstalling the app is enough. If you want no trace of Kition, also delete the folders below. Provider API keys are saved as files in the data folder, so delete that folder before you give the computer away, and revoke the keys at the provider.',
        ],
      },
      {
        heading: 'Remove the app',
        table: {
          caption: 'Remove the application',
          headers: ['System', 'How'],
          rows: [
            ['macOS', 'In Settings › **AI apps**, turn off **Use kition in a terminal** if it is on, and then **Kition command on this computer**; otherwise the command stays. Quit Kition, then move **Kition** from the Applications folder to the Trash.'],
            ['Windows', 'Kition is installed for your user account. In Windows Settings, open Apps, find **Kition** and choose Uninstall.'],
            ['Linux', 'Kition is an AppImage. In Settings › **AI apps**, turn off **Use kition in a terminal** if it is on, and then **Kition command on this computer**; otherwise the command stays. Then delete the AppImage file, and any launcher you created for it.'],
          ],
        },
      },
      {
        heading: 'Delete Kition’s data',
        steps: [
          'Before you uninstall, open Settings › **Files & data** in Kition and note the paths of the data, cache and logs folders. They may differ from the defaults if you started Kition with `--user-data-dir`.',
          'If you connected other AI apps in Settings › **AI apps**, take Kition out of each while the `kition` command is still there: turn on **Use kition in a terminal** on that page and run `kition agent remove claude --scope user` (or `codex`, `cursor`) in a new terminal. Then close those apps.',
          'Quit Kition so that no file is in use.',
          'Delete the data folder: `~/Library/Application Support/Kition` on macOS, `%APPDATA%\\Kition` on Windows, `~/.config/Kition` on Linux. This removes settings, keys, chats, the workspace list and **the default workspace in its `workspace` subfolder**. If you worked in that workspace, move your files out first.',
          'Delete the cache folder: `~/Library/Caches/Kition`, `%LOCALAPPDATA%\\Kition\\Cache` or `~/.cache/Kition`.',
          'On macOS, delete the logs folder `~/Library/Logs/Kition`. On Windows and Linux the logs were inside the data folder.',
          'Delete the `.kition` folder in your home folder. It holds `mcp.toml`, `execpolicy.toml`, the `kition` command, and the background programs and fonts of kits. Look into its `kept` folder first, if there is one: a file of your own that Kition moved aside is there. Keep the `.kition` folder if you installed the `kition` command line tool yourself and still use it.',
        ],
      },
      {
        heading: 'Clean up workspaces',
        paragraphs: [
          'Each workspace you opened has a hidden `.kition` folder with the pictures and other attachments of its documents, version history, files as they were before Kition first wrote over them, comments the files cannot hold, agent chats and agent drafts. Deleting it does not change your document files, but you lose their history, those earlier files, those comments and those chats, and documents that use attachments, such as a note with pasted pictures, show them as missing. Delete it only together with the documents, or after you have sent the ones you keep out with **Send a Copy…**. Files you dropped into the chat are in the workspace’s `attachments` folder, and the Getting Started folder holds the sample files Kition added; delete those too if you do not want them.',
          'If a folder named `com.kition.desktop` exists in your user’s application data (for example under `~/Library/WebKit` on macOS or `%LOCALAPPDATA%` on Windows), it holds the app window’s browser storage: your recent files, chat messages you have not sent or have replaced, a feedback message you have not sent, and the like. You can delete it as well.',
        ],
        note: { kind: 'tip', body: 'To start over without uninstalling, quit Kition and rename the data folder. Kition starts as if new; rename the folder back to return to your old setup.' },
      },
    ],
    related: ['desktop/log-and-config-locations', 'back-up-a-workspace', 'secure-api-key', 'privacy'],
    sources: [env, { label: 'Keys stored as files', path: 'src-tauri/src/secure_store.rs' }, { label: 'Installer settings', path: 'src-tauri/tauri.conf.json' }, { label: 'Agent chats in the workspace', path: 'crates/kition-workspacestorage/src/lib.rs' }, { label: 'Version history store', path: 'src-tauri/src/workspace/docstore/mod.rs' }, { label: 'Attachments store', path: 'src-tauri/src/workspace/assets.rs' }, dataPane],
  }, 4),
]
