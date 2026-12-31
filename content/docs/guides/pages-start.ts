import { DESKTOP_LATEST_PAGE } from '../../site/desktop-installers.mjs'
import { guide } from './guide'
import type { DocPage } from './types'

const launcher = { label: 'Workspace launcher strings', path: 'src/i18n/locales/en-US/workspaceLauncher.json' }
const workspaceStrings = { label: 'Workspace strings', path: 'src/i18n/locales/en-US/workspace.json' }
const settingsStrings = { label: 'Settings strings', path: 'src/i18n/locales/en-US/settings.json' }
const readme = { label: 'Kition Desktop README', path: 'README.md' }

export const DOCS_START: DocPage[] = [
  guide({
    path: 'what-is-kition',
    group: 'start',
    title: 'What is Kition Desktop',
    summary: 'Kition Desktop is a free, open-source desktop app with sixteen editors, called kits, that you and an AI agent use on the same files in a folder you choose.',
    body: [
      {
        paragraphs: [
          'Kition Desktop is a free desktop app for macOS, Windows and Linux. It holds sixteen editors in one window. Each editor is called a **kit**: Note, Table, Board, Doc, Sheet, Slide, PDF, HTML, Photo, Design, Mockup, Film, Motion, Music, CAD and Scene (3D). The app and its kits are open source under the Apache-2.0 licence.',
          'Your work stays in ordinary files in a folder you choose, called a **workspace**. A `.docx` file opens in Doc, a `.pdf` in PDF, a `.md` note in Note, and so on. Kition does not move your files to a server.',
          'Kition Desktop is in beta, and the Linux build is experimental. Keep a copy of important work (see [Back up a workspace](/docs/back-up-a-workspace)).',
        ],
      },
      {
        heading: 'What you can do with it',
        bullets: [
          '**Edit files with kits.** Each kit has its own menus or ribbon, panels and canvas. The create menu groups them as Office, Design, Media and Engineering.',
          '**Work with an AI agent.** Open **AI Chat** beside your document. The agent edits kit documents through the same commands the menus run. You can undo what it did in one turn, or have it work in a draft that you review before anything changes. You can also chat with an agent installed on your computer, such as Codex or Claude Code (see [Use an agent installed on this computer](/docs/agent/local-agents)).',
          '**Keep versions.** Kition records versions of kit documents when you save, after the agent edits, and every few minutes while you edit, and lets you restore one.',
          '**Look at other files.** Pictures (PNG, JPEG, GIF, WebP), video, audio and plain text open read-only in the Viewer. An `.svg` drawing opens in a kit, which edits it.',
        ],
        table: {
          caption: 'The sixteen kits, as the create menu groups them',
          headers: ['Group', 'Kits'],
          rows: [
            ['Office', 'Note, Table, Board, Doc, Sheet, Slide, PDF, HTML'],
            ['Design', 'Photo, Design, Mockup'],
            ['Media', 'Film, Motion, Music'],
            ['Engineering', 'CAD, Scene (3D)'],
          ],
        },
      },
      {
        heading: 'AI is optional',
        paragraphs: [
          'Documents and tables work without an account or an AI provider. When you want AI, you have three choices: sign in to **Kition Cloud** and pay for hosted models with Kition credits; bring your own API key for OpenAI, Anthropic, DeepSeek, Kimi or another compatible endpoint, and pay your provider, not Kition; or use an agent that is installed on your computer, with its own sign-in.',
        ],
      },
      {
        heading: 'Get started in four steps',
        steps: [
          'Install Kition Desktop (see [Install Kition Desktop](/docs/install-kition)): download the installer for your system from [kition.ai/download](https://kition.ai/download).',
          'Start it. Kition opens a default workspace and adds a **Getting Started** folder with a welcome note and an **Examples** folder that holds one file for each kit.',
          'If you want AI, open **AI Chat**. It asks how you want to use AI: a Kition account, your own API key or an agent on this computer. **Not now** leaves it for later, and you can change it in Settings.',
          'Create a file with the **New page** (+) button in the sidebar, or open one of the samples, and try a small real task.',
        ],
      },
      {
        heading: 'What Kition Desktop is not',
        bullets: [
          'It is single-user. Real-time co-editing with other people is in **Kition One** (one.kition.ai), a separate product.',
          'It is not an ad business: the app shows no ads and sends no usage analytics, only an install ID that you can turn off (see [Privacy](/docs/privacy)).',
          'Developers who want the kits inside their own product use the **Kition SDK** (developer.kition.ai), not the desktop app.',
        ],
      },
    ],
    related: ['install-kition', 'open-workspace', 'ui-tour', 'kits/overview', 'agent/agent-basics'],
    sources: [
      readme,
      { label: 'Kits that ship with the app', path: 'kits/kits.lock.json' },
      { label: 'Create menu groups', path: 'kits/menu.json' },
      launcher,
      { label: 'Version history strings', path: 'src/i18n/locales/en-US/history.json' },
    ],
  }, 1),

  guide({
    path: 'install-kition',
    group: 'start',
    title: 'Install Kition Desktop',
    summary: 'Download the macOS, Windows or Linux installer of the latest release, install it, and know what the first launch sets up for you.',
    body: [
      {
        paragraphs: [
          `Kition Desktop is free. [kition.ai/download](https://kition.ai/download) offers the latest release's installer for your system and lists every installer, and the release is also on [GitHub](${DESKTOP_LATEST_PAGE}). Every kit is part of the app, so there is nothing else to install.`,
        ],
      },
      {
        heading: 'Builds',
        table: {
          caption: 'The installers of each release',
          headers: ['System', 'File', 'Notes'],
          rows: [
            ['macOS on Apple silicon (arm64)', '`.dmg`', 'macOS 13.3 or later'],
            ['macOS on Intel (x64)', '`.dmg`', 'macOS 13.3 or later'],
            ['Windows x64', '`-setup.exe`', 'Installs for your user account only'],
            ['Linux x64', '`.AppImage`', 'Experimental; built on Ubuntu 22.04'],
          ],
        },
      },
      {
        heading: 'Install',
        steps: [
          'Download the file for your system and processor from [kition.ai/download](https://kition.ai/download). On a Mac, Apple menu › About This Mac names the chip: Apple M1 or later takes the Apple silicon (arm64) file, an Intel processor the Intel (x64) one.',
          'macOS: open the `.dmg` and drag Kition into the Applications folder. Windows: run the `-setup.exe` file; the folder it proposes needs no permission. In a folder that only an administrator may change, Windows asks for permission when your account is an administrator’s; with another account, choose a folder you may write in. Linux: make the `.AppImage` file executable (for example `chmod +x Kition*.AppImage`) and run it.',
          'Start Kition. On the first launch it makes a default workspace, a folder named `workspace` inside its data folder, opens it and adds the **Getting Started** files.',
          'Nothing asks you to sign in or to set up AI. Kition may ask once whether you want to type `kition` commands in a terminal; **No thanks** changes nothing. When you want AI, open **AI Chat** and choose one of the answers below.',
        ],
      },
      {
        heading: 'Choose how to use AI',
        table: {
          caption: '“Choose how to use AI” in AI Chat',
          headers: ['Answer', 'Button', 'What happens'],
          rows: [
            ['**Kition account**', '**Sign in**', 'You sign in to a Kition Account in the browser and use Kition Cloud’s models'],
            ['**Your own API key**', '**Open Models & providers**', 'Settings opens on the page where you enter a key'],
            ['**An agent on this computer**', 'The agent’s name', 'The chat uses that agent, with its own sign-in'],
            ['**Not now**', '', 'AI Chat stops asking; the kits work without AI'],
          ],
        },
        note: { kind: 'tip', body: 'You can change your mind at any time in Settings. To be asked again, open Settings › Help & feedback and click **Open guide** in the **First-run guide** row: it opens the welcome note and a new chat.' },
      },
      {
        heading: 'What Getting Started holds',
        paragraphs: [
          'The `Getting Started` folder holds a note called "Welcome to Kition", a few pictures, and an `Examples` folder with one finished file for each kit, such as `Quarterly report.docx`, `Sales pipeline.ktable` and `Neon type.psd`. They are ordinary files: edit them, copy them or delete them. Kition adds them only to a workspace that is empty.',
          'The **Table templates**, ready-made tables such as a task tracker and a client CRM, are not added on the first launch. Add them from Settings › Files & data: click **Open** in the **Sample projects and guides** row, then **Import** beside **Table templates**.',
        ],
      },
      {
        heading: 'The default workspace',
        paragraphs: [
          'The default workspace is an ordinary folder: `~/Library/Application Support/Kition/workspace` on macOS, `%APPDATA%\\Kition\\workspace` on Windows and `~/.config/Kition/workspace` on Linux. You can keep working in it, or open any other folder on your computer as a workspace at any time; your files never have to move into Kition\'s own folder. See [Open a workspace](/docs/open-workspace).',
        ],
      },
      {
        heading: 'Updates',
        paragraphs: [
          'Kition checks for a new release about 30 seconds after it starts and then every six hours, and offers to download and install it. **Auto-check** in Settings › Updates turns this off. Kits update together with the app. See [Update Kition Desktop](/docs/desktop/app-update).',
        ],
      },
      {
        heading: 'If something goes wrong',
        bullets: [
          'If the Getting Started files could not be added, Kition says so and offers **Retry**. You can keep working without them.',
          'Kition keeps its settings, keys, chat history and logs in its own data folder. See [Where Kition keeps its data](/docs/desktop/log-and-config-locations).',
          'To remove the app and its data, see [Uninstall Kition](/docs/desktop/uninstall-and-data).',
        ],
      },
    ],
    related: ['what-is-kition', 'open-workspace', 'configure-provider', 'desktop/app-update', 'desktop/uninstall-and-data'],
    sources: [
      readme,
      { label: 'Installer configuration', path: 'src-tauri/tauri.conf.json' },
      { label: 'Desktop builds', path: '.github/workflows/desktop-build.yml' },
      { label: 'Getting Started files', path: 'public/onboarding/manifest.json' },
      { label: 'First-run seeding', path: 'src/features/onboarding/maybeSeedOnboardingPack.ts' },
      { label: 'First launch', path: 'src/app/Shell.tsx' },
      { label: 'The AI choice in AI Chat', path: 'src/features/agent/components/AgentAiChoice.tsx' },
      { label: 'Update schedule', path: 'src-tauri/src/updates.rs' },
      launcher,
      settingsStrings,
    ],
  }, 2),

  guide({
    path: 'open-workspace',
    group: 'start',
    title: 'Open a workspace',
    summary: 'A workspace is any folder on your computer: open one, switch between several, open one in a new window, or take one off the list without touching its files.',
    body: [
      {
        paragraphs: [
          'A Kition workspace is a folder on your computer. The sidebar shows its files that Kition can open, and each opens in the kit that edits its format. Hidden files and files of other kinds stay in the folder and are not listed. There is no special workspace format and no import step: Kition reads and writes the files where they are.',
          'Kition keeps its own data for the workspace in a hidden `.kition` folder inside it: version history, comments that a file cannot hold itself, agent chats and drafts, and the pictures and other attachments your documents use. The sidebar does not show this folder.',
        ],
      },
      {
        heading: 'Open a folder as a workspace',
        steps: [
          'Click **Switch workspace** at the bottom of the sidebar, or press Cmd+Shift+O (Ctrl+Shift+O on Windows and Linux).',
          'Click **Open folder…** and choose the folder in your system\'s folder dialog.',
          'If a workspace is already open, choose **Open here** to switch this window to the folder, or **Open new window** to keep the current workspace open and use the new one in its own window.',
        ],
        note: { kind: 'info', body: 'The first time you open an empty folder, Kition adds the Getting Started folder to it. A folder that already has files is left as it is.' },
      },
      {
        heading: 'Make a new workspace',
        steps: [
          'Click **Switch workspace**, then **New workspace…**.',
          'Type a **Name** and click **Choose…** to pick where the folder goes. The dialog shows the full path of the folder it will make.',
          'Click **Create workspace**. If a folder with that name is already there and is not empty, Kition asks for another name or location.',
        ],
        paragraphs: ['**Try the sample workspace** in the same window makes a folder named `Kition Samples` in your home folder, with the example files, and opens it. Use it to try things without touching your own files.'],
      },
      {
        heading: 'Manage the list of workspaces',
        paragraphs: [
          '**Recent workspaces** lists the folders you have opened on this computer, the latest first. Click an entry to open that workspace again. Kition keeps this list in its own data folder (`workspaces.json`), not in the workspaces, so moving a folder elsewhere on disk leaves a stale entry behind until you remove it.',
        ],
        table: {
          caption: 'What the workspace launcher offers',
          headers: ['Action', 'Where', 'What it does'],
          rows: [
            ['**Open folder…**', 'Start', 'Adds a folder you choose to the list and opens it'],
            ['**New workspace…**', 'Start', 'Makes a new folder and opens it'],
            ['**Try the sample workspace**', 'Start', 'Makes or opens `Kition Samples` in your home folder'],
            ['**Open here**', 'After you pick a workspace while one is open', 'Switches this window to the chosen workspace; if a document has unsaved edits, Kition asks first'],
            ['**Open new window**', 'After you pick a workspace while one is open', 'Keeps this window and opens the chosen workspace in its own window'],
            ['**Rename**', 'An entry\'s **More** menu', 'Changes the name shown in the list; the folder keeps its name'],
            ['**Remove from list**', 'An entry\'s **More** menu', 'Takes the entry off the list; "The folder on disk stays untouched"'],
          ],
        },
      },
      {
        heading: 'Good to know',
        bullets: [
          'When Kition starts, it opens the workspace you used last. If that folder is gone, or **Restore workspace on launch** is off in Settings › General, it shows the workspace launcher.',
          'On macOS, the **Window** menu ends with the open Kition windows, by workspace. Choose one to bring it to the front.',
          'All windows belong to one Kition, with the same settings, API keys and workspace list. Each window has a workspace of its own.',
          'A workspace is open in one window at a time. If you open it again, Kition brings its window to the front.',
          'Files and folders you drag in from your file manager are copied into the workspace.',
          'A file with unsaved edits cannot be renamed or moved until you save it.',
        ],
      },
    ],
    related: ['ui-tour', 'back-up-a-workspace', 'kits/overview', 'kits/version-history'],
    sources: [
      launcher,
      { label: 'Opening and switching workspaces', path: 'src/app/Shell.tsx' },
      { label: 'Workspace registry', path: 'src-tauri/src/workspace/registry.rs' },
      { label: 'First-run seeding', path: 'src/features/onboarding/maybeSeedOnboardingPack.ts' },
      { label: 'Version history strings', path: 'src/i18n/locales/en-US/history.json' },
      { label: 'Workspace windows', path: 'src-tauri/src/workspace_window.rs' },
      { label: 'Open windows in the Window menu', path: 'src-tauri/src/menu.rs' },
    ],
  }, 3),

  guide({
    path: 'ui-tour',
    group: 'start',
    title: 'A tour of the window',
    summary: 'Find your way around the Kition Desktop window: sidebar, create menu, home screen, tabs, kit editors, AI Chat, the command palette and Settings.',
    body: [
      {
        heading: 'Sidebar',
        bullets: [
          '**The file tree** lists the workspace folder. Right-click a file for **Add to chat**, **Add to new chat**, **Change icon**, **Rename**, **Duplicate** (notes only), **Move to...**, **Show in Finder** (**Show in File Explorer** on Windows, **Show in File Manager** on Linux) and **Delete**. A file the agent changed is marked "Modified by Agent".',
          '**New page** (+) opens the create menu: one item per kit, grouped as Office, Design, Media and Engineering, plus **Folder**. The kit makes the new file under an unused name, such as "Untitled doc.docx".',
          '**Refresh workspace** reads the folder again; **Expand all folders** opens the folders of the file tree, and the same button then reads **Collapse all folders**; **Collapse sidebar** hides the sidebar.',
          'At the top: **Star Kition on GitHub**, **Join the Discord**, **Kition on Reddit** and **Sponsor Kition** open those pages in your browser. While the sidebar is collapsed, they move to the top bar.',
          'At the bottom: **Switch workspace**, **Profile** and **Settings**. When you are signed in to Kition Cloud, **Profile** shows your credits; it opens Settings › Account & credits. When a new version of Kition is available, a **Download v…** button appears above them.',
        ],
      },
      {
        heading: 'Home screen',
        paragraphs: [
          'With no tab open, the home screen asks "What will you make?". **Start a chat** opens AI Chat. **Create a file** has one tile per kit. **Note from a template** lets you start a note from a blank page, a built-in template such as Meeting notes, or a Markdown template in your workspace\'s `Templates` folder.',
          'The home screen also has **Recent files**, up to five files you opened last in this workspace, and **Getting started**, a short list of first things to try that are checked off as you do them. **Hide checklist** puts the list away; **Show on the workspace home** in Settings › Help & feedback brings it back. When the workspace has the Getting Started folder, **Open the welcome guide** opens its first note. At the bottom are three keyboard shortcuts and **Change shortcuts**.',
        ],
      },
      {
        heading: 'Tabs and the editor area',
        paragraphs: [
          'Each open file has a tab. A kit document opens in its kit, with that kit\'s own menus or ribbon; other files open in the read-only Viewer. Right-click a tab for **Close**, **Close other tabs**, **Close all tabs**, **Close unmodified tabs**, **Close tabs to the left/right**, **Close all read-only tabs**, **Copy path/reference** and, for kit documents, **Version history**. **File before Kition…** shows the file as another program left it, if Kition kept it before it first wrote over it. Cmd/Ctrl+W closes the current tab. If it has unsaved changes, Kition asks **Save**, **Don\'t save** or **Cancel**.',
          'Doc, Sheet, Slide and PDF open in Classic mode, where the tools stay open under the tabs; the other kits open in Menus mode, with drop-down menus. To switch (every kit but Table), open **More** in the kit\'s top bar and choose under **Display mode**. A kit\'s **File** menu also has the workspace\'s own commands for the document, such as **Rename…**, **Move to…**, **Show in Finder** (**Show in File Explorer** on Windows and Linux), **Version History** and **Delete**. [**Send a Copy…**](/docs/kits/send-a-copy) saves a copy to send to someone, with the pictures Kition keeps for it and, in a Kition format, the media it links.',
        ],
      },
      {
        heading: 'AI Chat',
        paragraphs: [
          'Click **Open AI Chat** in the top bar to show the agent beside your document. While a kit document is in front, that button is hidden and the kit\'s own top bar has **Ask Agent**, which opens the same chat. The chat\'s bar has **New chat**, **View history** and **Close chat**. In the history you can search, pin, rename and delete chats.',
          'Under the message box one list has who answers: under **Kition Agent** the models of your providers, and under **On this computer** the agents installed here. **More options** (…) holds **How the agent writes**: **Edit directly** or **Draft first**. Type `@` to mention a document and `/` for commands. See [Agent basics](/docs/agent/agent-basics) and [Use an agent installed on this computer](/docs/agent/local-agents).',
        ],
      },
      {
        heading: 'Try it',
        steps: [
          'Click **New page** (+) in the sidebar and choose **Note**.',
          'Type a few lines, then save with Cmd/Ctrl+S.',
          'Right-click the note\'s tab and choose **Version history** to see the version your save recorded.',
          'Click in the sidebar and press Cmd/Ctrl+K to open the command palette, then Escape to close it.',
          'Press Cmd/Ctrl+, to open Settings, and **Back** or Escape to return.',
        ],
      },
      {
        heading: 'Settings',
        paragraphs: ['Settings fills the window. Its sidebar lists the pages, and **Search settings** finds one control by name.'],
        table: {
          caption: 'Settings pages',
          headers: ['Page', 'What it holds'],
          rows: [
            ['General', 'Language, and how Kition starts'],
            ['Appearance', 'Theme, zoom, density, reduced motion, code font'],
            ['Models & providers', 'AI providers, their API keys and their models'],
            ['Local agents', 'Agents installed on this computer, and how an agent edits documents'],
            ['AI apps', 'The `kition` command that other AI apps start to edit your documents, and the lines that connect Claude Code, Codex and Cursor'],
            ['Account & credits', 'Kition Account sign-in, credits and plan'],
            ['Files & data', 'Where Kition keeps its files, and sample data'],
            ['Notifications', 'What happens when an agent finishes or needs approval, and Kition\'s tips'],
            ['Keyboard shortcuts', 'Kition\'s shortcuts, and changing them'],
            ['Updates', 'Version, update checks, beta channel'],
            ['Privacy', 'Privacy switch, diagnostics, privacy policy'],
            ['Network (Advanced)', 'Proxy'],
            ['Kits (Advanced)', 'The file types and commands of each kit, the background programs that let other AI apps edit files not open in Kition, and the disk space they take'],
            ['Extensions (Advanced)', 'Install, turn on or off, and remove extensions'],
            ['Developer (Advanced)', 'Debug mode'],
            ['Help & feedback', 'First-run guide, checklist, documentation, changelog, support, feedback, community'],
            ['About', 'Version, source code, licences, terms'],
          ],
        },
      },
      {
        heading: 'Menu bar',
        paragraphs: [
          'Only macOS has a menu bar: **Kition**, **File**, **Edit**, **Window** and **Help**. **Kition** has **Settings…**. **File** has **Save As…** (Cmd+Shift+S) for the kit document in front. **Window** ends with the open Kition windows. **Help** has **Getting Started**, **Keyboard Shortcuts**, **Send Feedback…**, **Reopen Onboarding…**, **Documentation**, **Changelog**, Kition\'s community pages and **Check for Updates…**.',
          'On Windows and Linux there is no menu bar: the window\'s top bar and each kit\'s own menus are the menus there, and the command palette (Ctrl+K) lists what the **Help** menu has. See [Keyboard shortcuts](/docs/keybindings).',
        ],
      },
    ],
    related: ['open-workspace', 'kits/overview', 'agent/agent-basics', 'kits/command-palette', 'settings', 'keybindings'],
    sources: [
      workspaceStrings,
      { label: 'Create menu', path: 'src/features/workspace/components/WorkspaceCreateMenu.tsx' },
      { label: 'Home screen', path: 'src/features/workspace/components/WorkspaceEmptyState.tsx' },
      { label: 'Recent files', path: 'src/features/workspace/lib/recentFiles.ts' },
      { label: 'Getting Started checklist', path: 'src/features/checklist/GettingStartedChecklist.tsx' },
      { label: 'Chat history', path: 'src/features/workspace/components/WorkspaceAgentHistory.tsx' },
      { label: 'Tab menu', path: 'src/features/workspace/components/WorkspaceTabStrip.tsx' },
      { label: 'Shell and shortcuts', path: 'src/app/Shell.tsx' },
      { label: 'Native menu', path: 'src-tauri/src/menu.rs' },
      { label: 'Community links', path: 'src/features/community/TopbarCommunity.tsx' },
      { label: 'Open AI Chat beside a kit', path: 'src/features/workspace/components/WorkspaceAgentChrome.tsx' },
      { label: 'Message box', path: 'src/i18n/locales/en-US/agent.json' },
      { label: 'The mode a kit opens in', path: 'src/features/kits/kition/KitFrame.tsx' },
      { label: 'A kit\'s File menu: the workspace\'s commands', path: 'src/features/kits/kition/kitFileServices.ts' },
      { label: 'Send a Copy', path: 'src-tauri/src/workspace/package.rs' },
      { label: 'Settings pages', path: 'src/features/settings/sections/sectionRegistry.ts' },
      settingsStrings,
    ],
  }, 4),

  guide({
    path: 'configure-provider',
    group: 'start',
    title: 'Set up AI',
    summary: 'Turn on AI in a few minutes: sign in to Kition Cloud, paste an API key for OpenAI, Anthropic, DeepSeek, Kimi or a custom endpoint, or use an agent installed on your computer.',
    body: [
      {
        paragraphs: [
          'Kition works without AI. To use the agent, connect at least one model provider in Settings › **Models & providers**, or use an agent that is already installed on your computer. This page is the short version; each provider has its own page with the details.',
          'You can connect several providers at once. The model you pick in the message box of AI Chat is used by every chat with Kition Agent from the next message on.',
        ],
        table: {
          caption: 'The providers in Settings › Models & providers',
          headers: ['Provider', 'What you need', 'Address Kition uses'],
          rows: [
            ['Kition Cloud', 'A Kition Account and Kition credits; no API key', 'Kition\'s hosted service'],
            ['OpenAI', 'An OpenAI API key', '`https://api.openai.com/v1`'],
            ['Anthropic', 'An Anthropic API key', '`https://api.anthropic.com`'],
            ['DeepSeek', 'A DeepSeek API key', '`https://api.deepseek.com/anthropic`'],
            ['Kimi', 'A Moonshot AI API key', '`https://api.moonshot.cn/v1`'],
            ['Custom', 'The endpoint\'s address, wire API and key', 'The **Base URL** you enter'],
          ],
        },
      },
      {
        heading: 'Option 1: Kition Cloud',
        steps: [
          'Open Settings (Cmd/Ctrl+,) and choose **Models & providers**.',
          'Select **Kition Cloud** and click **Sign in**. Sign-in finishes in your browser and returns to Kition.',
          'Once it says **Connected**, pick a model in the message box of AI Chat.',
        ],
        paragraphs: ['Kition Cloud needs no API key. Its models are paid from Kition credits; Settings › Account & credits shows your credits and has **Top up credits**.'],
      },
      {
        heading: 'Option 2: your own API key',
        steps: [
          'Open Settings › **Models & providers** and select OpenAI or DeepSeek, or click **Add custom** for another endpoint, such as Kimi (see [DeepSeek and Kimi](/docs/providers/common-models-setup)). Anthropic and Kimi also have entries of their own in the list: select one and go on with the key.',
          'For a custom provider, fill in its **Base URL** first and, under **Advanced**, its **Wire API**, **Auth scheme** and **Models endpoint**. A full address under **Models endpoint** receives the key too, also when it is another host.',
          'Paste the key into **API key** and click **Save** beside it. Kition then asks the provider for its models by itself; once that works the first time, the provider is on and in use. A new key for a provider that is on already does not change which one is in use. **Sync now** asks again.',
          'Pick a model in the message box of AI Chat.',
        ],
        note: { kind: 'info', body: 'To work with Claude, use an Anthropic key (see [Anthropic](/docs/providers/anthropic-setup)), or Claude Code on your computer (option 3).' },
      },
      {
        heading: 'Option 3: an agent on your computer',
        paragraphs: [
          'If you already use Codex, Claude Code, Gemini or Grok on this computer, AI Chat can work with it. It brings its own model and sign-in, so no provider is needed. Settings › **Local agents** shows which ones Kition found and tests them. See [Use an agent installed on this computer](/docs/agent/local-agents).',
        ],
      },
      {
        heading: 'Where to go next',
        bullets: [
          '[OpenAI](/docs/providers/openai-setup), [Anthropic](/docs/providers/anthropic-setup), [DeepSeek and Kimi](/docs/providers/common-models-setup) and [custom endpoints](/docs/providers/custom-provider-setup).',
          '[Change the model](/docs/providers/switch-default-model) in the message box; the choice applies to every chat with Kition Agent.',
          '[How Kition stores your API key](/docs/secure-api-key).',
        ],
        note: { kind: 'tip', body: 'If **Sync now** reports "No usable models returned from the provider endpoint", check the key and, for a custom provider, the Base URL and **Models endpoint** (it defaults to `/models`).' },
      },
    ],
    related: ['secure-api-key', 'agent/local-agents', 'providers/openai-setup', 'providers/anthropic-setup', 'providers/custom-provider-setup', 'providers/switch-default-model'],
    sources: [
      settingsStrings,
      { label: 'Provider catalog', path: 'src/services/desktopSettings.ts' },
      { label: 'Models & providers page', path: 'src/features/settings/AiModelsPane.tsx' },
      { label: 'Which providers can list models', path: 'crates/kition-desktop/src/discover.rs' },
      { label: 'Local agents', path: 'src/features/settings/LocalAgentsSection.tsx' },
    ],
  }, 5),

  guide({
    path: 'secure-api-key',
    group: 'start',
    title: 'How your API keys are stored',
    summary: 'Kition Desktop keeps provider API keys as plain files in its data folder, not in the system keychain; here is where they are, who can read them, and how to remove them.',
    body: [
      {
        paragraphs: [
          'When you save an API key in Settings › Models & providers, Kition writes it to a file on your computer. The key is **not encrypted** and is **not kept in the macOS Keychain or another system keychain**. Kition chose files because a keychain would ask for permission again after every app update. The files are protected by your user account\'s file permissions, like your other documents.',
          'The settings page says the key is "Stored locally; never sent off-device except to this provider". Kition sends it with requests to that provider and to the address it lists the models from. For a custom provider that can be another host (**Models endpoint**): check both addresses before you save the key.',
        ],
      },
      {
        heading: 'Where the keys are',
        paragraphs: ['Each secret is one file in the `secrets` folder of Kition\'s data folder, for example `desktop.provider.openai.apiKey.v1.secret`. The sign-in tokens of a Kition Account are kept the same way.'],
        table: {
          caption: 'The secrets folder on each system',
          headers: ['System', 'Folder'],
          rows: [
            ['macOS', '`~/Library/Application Support/Kition/secrets`'],
            ['Windows', '`%APPDATA%\\Kition\\secrets`'],
            ['Linux', '`~/.config/Kition/secrets` (or `$XDG_CONFIG_HOME/Kition/secrets`)'],
          ],
        },
        note: { kind: 'warn', body: 'Anyone who can read your user account\'s files, and any backup that includes Kition\'s data folder, can read these keys. The proxy password in Settings › Network is also saved unencrypted in this folder.' },
      },
      {
        heading: 'Remove or replace a key',
        steps: [
          'Open Settings › **Models & providers** and select the provider.',
          'Click **Disconnect** and confirm. "This clears the saved credentials": Kition deletes the saved key file. The models it found stay listed until you click **Sync now** again. While the provider is off there is no **Disconnect**: click **Clear** beside **API key** instead.',
          'To use a new key, paste it into **API key** and click **Save** beside it. Saving a new key replaces the old file.',
          'If a key may have leaked, revoke it in your provider\'s console as well. Deleting it from Kition does not stop a copy someone else made: a leaked key is only contained once you revoke it at the provider.',
        ],
      },
      {
        heading: 'Keep keys safe',
        bullets: [
          'Use a key made only for Kition, with a spending limit at your provider where it offers one.',
          'Turn on your system\'s disk encryption, and lock your computer when you leave it.',
          'Leave the `secrets` folder out of backups you share, or protect those backups.',
          '**Copy diagnostics** (Settings › Privacy) and **Send feedback** (Settings › Help & feedback) do not include keys or tokens.',
          'The keys of agents installed on your computer, such as Codex or Claude Code, stay with those agents; Kition does not store them.',
        ],
      },
    ],
    related: ['configure-provider', 'desktop/log-and-config-locations', 'desktop/uninstall-and-data', 'privacy'],
    sources: [
      { label: 'Secret files', path: 'src-tauri/src/secure_store.rs' },
      { label: 'Provider secrets', path: 'src/services/desktopSettings.ts' },
      { label: 'Data folder locations', path: 'src-tauri/src/env.rs' },
      settingsStrings,
    ],
  }, 6),

  guide({
    path: 'back-up-a-workspace',
    group: 'start',
    title: 'Back up a workspace',
    summary: 'Back up or move a workspace by copying its folder, including the hidden .kition folder that holds attachments, comments, version history and agent chats.',
    body: [
      {
        paragraphs: [
          'Your documents are ordinary files in the workspace folder, so any backup tool that copies folders can back them up. Kition does not copy your workspace anywhere itself.',
          'Kition also keeps data about the workspace in a hidden `.kition` folder at its top. Copy it too: it holds the pictures and other attachments your documents show, besides comments, history and chats.',
        ],
        table: {
          caption: 'What to copy',
          headers: ['Folder', 'What it holds', 'If you lose it'],
          rows: [
            ['The workspace folder', 'Your documents, and `attachments` with the files you dropped into chats', 'Your work is gone'],
            ['`.kition/objects`', 'Pictures and other attachments of your documents, such as a picture pasted into a note', 'Documents show those pictures and attachments as missing'],
            ['`.kition/data`', 'What belongs to a document but is not in its file: version history, comments the file cannot hold (such as a note\'s comments), agents\' drafts, and files as they were before Kition first wrote over them', 'You lose that history, those comments, drafts not yet merged and those earlier files; the text in your files stays'],
            ['`.kition/agents`', 'The workspace\'s agent chats', 'Past chats are gone from this workspace'],
          ],
        },
      },
      {
        heading: 'Make a backup',
        steps: [
          'Save every open document. Unsaved edits live only in the open editor, not in the file.',
          'Find the workspace folder: right-click a file at the top of the file tree and choose **Show in Finder**. The default workspace is the `workspace` folder inside Kition\'s data folder (Settings › Files & data shows its path).',
          'Quit Kition, so nothing is being written while you copy.',
          'Copy the whole workspace folder, hidden files included. In the macOS Finder, Cmd+Shift+. shows hidden files.',
          'Check that the copy has the `.kition` folder with `objects`, `data` and `agents` in it.',
        ],
        note: { kind: 'warn', body: 'If you work in the default workspace, uninstalling Kition and deleting its data folder deletes your files too. Back up the `workspace` folder first, or move your files to a folder of your own.' },
      },
      {
        heading: 'Restore or move a workspace',
        paragraphs: [
          'A restored or moved workspace works like the original. When you open it, Kition reads the chats in `.kition/agents` into its chat history if they are not there yet, so they show under **View history** in AI Chat. Version history and comments work again for documents whose `.kition/data` came along.',
        ],
        steps: [
          'Copy the folder to where you want it.',
          'In Kition, click **Switch workspace**, then **Open folder…**, and choose the folder.',
          'If the old location is still under **Recent workspaces**, open its **More** menu and choose **Remove from list**. That does not delete any files.',
          'Open a document with pictures and one with version history, to check that both came along.',
        ],
      },
      {
        heading: 'What a workspace backup does not hold',
        paragraphs: [
          'Your settings, API keys, the chat database and the list of workspaces are in Kition\'s data folder, not in the workspace (see [Where Kition keeps its data](/docs/desktop/log-and-config-locations)). To keep them, copy the data folder while Kition is closed. API keys there are not encrypted, so protect that copy.',
          'A message you typed in AI Chat and did not send stays on this computer. The names and pins you gave chats are kept with the chats in `.kition/agents`, so a restored or moved workspace has them.',
        ],
      },
      {
        heading: 'Things to know',
        bullets: [
          '**Git**: `.kition/data` has its own `.gitignore`, so a Git repository of the workspace leaves version history, comments and drafts out. `.kition/objects` has none: commit it with your documents.',
          '**One document**: to give a single document to someone, use **Send a Copy…** in the kit\'s **File** menu instead of copying the file, so that its pictures go along. See [Send a copy](/docs/kits/send-a-copy). An exported PDF or PNG is not a backup: you cannot go on editing it.',
          '**Shared folders**: when the same folder is open on two computers, for example in a cloud drive, only one Kition records its version history. The other says "Version history is read-only in this window". Kition Desktop is made for one person at a time.',
        ],
      },
    ],
    related: ['open-workspace', 'kits/version-history', 'kits/send-a-copy', 'secure-api-key', 'desktop/log-and-config-locations'],
    sources: [
      { label: 'Version history store', path: 'src-tauri/src/workspace/docstore/mod.rs' },
      { label: 'Attachments store', path: 'src-tauri/src/workspace/assets.rs' },
      { label: 'Send a Copy', path: 'src-tauri/src/workspace/package.rs' },
      { label: 'Agent chats in the workspace', path: 'crates/kition-workspacestorage/src/state.rs' },
      { label: 'Names and pins of chats', path: 'crates/kition-workspacestorage/src/files.rs' },
      { label: 'Version history strings', path: 'src/i18n/locales/en-US/history.json' },
      { label: 'Data folder locations', path: 'src-tauri/src/env.rs' },
      launcher,
    ],
  }, 7),
]
