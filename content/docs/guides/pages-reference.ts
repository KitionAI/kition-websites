import { guide } from './guide'

const settingsStrings = { label: 'Settings strings', path: 'src/i18n/locales/en-US/settings.json' }
const workspaceStrings = { label: 'Workspace and kit editor strings', path: 'src/i18n/locales/en-US/workspace.json' }
const agentStrings = { label: 'Agent strings', path: 'src/i18n/locales/en-US/agent.json' }
const kitFrame = { label: 'Kit frame', path: 'src/features/kits/kition/KitFrame.tsx' }
const kitFailures = { label: 'Open and save failure messages', path: 'src/features/kits/kition/kitFailures.ts' }
const common = { label: 'Shared kit frame rules (KitCommon)', path: 'docs/kits.md' }
const NOTE = 'kition-note@1386bb40'
const TABLE = 'kition-table@b62b35b2'

export const DOCS_REFERENCE = [
  guide({
    path: 'settings', group: 'reference', title: 'Settings reference',
    summary: 'Every page of Kition Desktop’s Settings, in the order of its sidebar: what each control does, its default, and the few that need a Save or a restart.',
    body: [
      {
        heading: 'Open Settings and find a control',
        paragraphs: [
          'Settings fills the window. Its sidebar lists **General** and **Appearance**; **Models & providers**, **Local agents** and **AI apps** under AI; **Account & credits**; **Files & data**, **Notifications**, **Keyboard shortcuts**, **Updates** and **Privacy** under App; **Network**, **Kits**, **Extensions** and **Developer** under **Advanced**; then **Help & feedback** and **About**.',
          'A change applies and is saved as you make it. Only an API key and the proxy password have their own **Save** button; if you leave a page with one unsaved, Kition asks before it drops it. A control you changed shows its default and a button that puts it back.',
        ],
        steps: [
          'Press Cmd+, (Ctrl+, on Windows and Linux), or click **Settings** in the sidebar footer. On macOS, Kition › **Settings…** in the menu bar opens it too.',
          'Choose a page, or type in **Search settings** (Cmd/Ctrl+F) and press Enter to go to the control it found.',
          'Change the control.',
          'Click **Back** or press Escape to return to your document.',
        ],
      },
      {
        heading: 'General',
        bullets: [
          '**Language**: English, 简体中文, Español, Français, Português (Brasil) or Русский. Until you choose, Kition follows your system’s language when it has it.',
          '**Translation language**: the language that the Translate menu starts with. **Follow app language** is the default.',
          '**Restore workspace on launch** (on): Kition opens the last workspace when it starts. With it off, Kition starts with the list of workspaces.',
        ],
      },
      {
        heading: 'Appearance',
        table: {
          caption: 'Settings › Appearance',
          headers: ['Control', 'What it does', 'Default'],
          rows: [
            ['**Theme**', 'Light, Dark or System. System follows your computer', 'System'],
            ['**UI zoom**', 'Scales Kition’s interface, from 0.85 to 1.50 in steps of 0.05', '1.00'],
            ['**UI density**', 'Comfortable or Compact: how much room the sidebar, the tabs and AI Chat give each item', 'Comfortable'],
            ['**Reduce motion**', 'Turns off transitions and animations', 'Off'],
            ['**Code font**, **Code font size**', 'The font and size (12 to 18 px) of code and terminal output in Kition’s own interface, such as in AI Chat', 'JetBrains Mono, 13 px'],
          ],
        },
        paragraphs: ['**Restore defaults** puts this page back, except for the theme.'],
      },
      {
        heading: 'Models & providers',
        bullets: [
          'The providers are Kition Cloud, OpenAI, Anthropic, DeepSeek, Kimi and Custom (**Add custom**). **Search AI providers** finds one in the list.',
          '**Kition Cloud** has **Sign in**, its models, and **Web search version**.',
          'The others have an **API key** with its own **Save**. Custom also has a **Base URL**. **Advanced** holds the **Models endpoint**, and for some providers **Auth scheme**, **Wire API** and **Reasoning effort**.',
          'Saving the key asks the provider for its models; the first time that works, the provider is turned on and put in use. For Custom, enter the **Base URL** and check the **Models endpoint** first: the key is sent there too. **Sync now** asks for the models again. **Disconnect** deletes the saved key; while the provider is off, **Clear** beside the key does. See [Set up AI](/docs/configure-provider).',
          '**Provider for AI** says **In use** at the provider AI uses now. **Use this provider** at another one makes AI Chat start with that one, and text actions in documents use it too.',
          'There is no default model here: you pick the model in the AI Chat message box, and every chat with Kition Agent uses it.',
        ],
      },
      {
        heading: 'Local agents',
        bullets: [
          '**Default agent**: who answers in a new chat. It starts as Kition Agent, which uses the providers above.',
          '**How the agent writes**: **Edit directly** (the default) changes the open document; **Draft first** lets you review the edits, then merge or discard them. The same choice is in the message box under **More options**.',
          '**Agents**: the agents Kition looks for on this computer. For each one it shows where it is, a button that copies its sign-in command, and **Test connection**; for one that is missing, **Install** opens its web page. They bring their own model and sign-in. See [Use an agent installed on this computer](/docs/agent/local-agents).',
        ],
      },
      {
        heading: 'AI apps',
        bullets: [
          '**Kition command on this computer** (on): Kition brings the `kition` command, which AI apps start to edit your documents. On macOS and Linux, turn it off before you delete Kition, or the command stays on the computer.',
          '**AI apps on this computer**: for each of Claude Code, Codex and Cursor that Kition finds, a line that connects it. Run the line once in a terminal, then restart that app. See [Use Kition’s files from Claude Code, Codex or Cursor](/docs/agent/external-agents).',
          '**Use kition in a terminal**: with it on, you can type `kition` in the terminals you open from then on.',
        ],
      },
      {
        heading: 'Account & credits',
        paragraphs: ['Sign in to your Kition Account in the browser (**Sign in to Kition**). When you are signed in, the page shows **Plan credits**, **Purchased credits** and the state of your plan, with **Top up credits**, **Manage plan** and **Sign out**. You need an account only for Kition Cloud.'],
      },
      {
        heading: 'Files & data',
        bullets: [
          '**Local data directory**, **Cache directory**, **Logs directory** and **Exports directory** show where Kition keeps its files; **Open** opens the folder. See [Where Kition keeps its data](/docs/desktop/log-and-config-locations).',
          '**Sample projects and guides** › **Open** opens the **Sample data** panel. **Import** adds the **Examples** (one file for each kit), the **Table templates** or a guide to the Getting Started folder of the open workspace. If some of the files are already there, the button is **Add missing files**. Importing never replaces a file of yours.',
        ],
      },
      {
        heading: 'Notifications',
        bullets: [
          '**Show a system notification** (on) and **Play a sound** (off) when an agent finishes or needs your approval. If no notification appears, allow notifications for Kition Desktop in your system’s settings.',
          '**Show tips** (on): short tips about Kition at quiet moments, one at a time.',
        ],
      },
      {
        heading: 'Keyboard shortcuts',
        paragraphs: ['Lists Kition’s own shortcuts. Click **Change** and press the new keys; the change applies at once. See [Keyboard shortcuts](/docs/keybindings) for the list and the rules.'],
      },
      {
        heading: 'Updates',
        paragraphs: ['Shows your version and whether it is the latest, with **Check for updates**. **Auto-check** (on) looks for updates at launch and every 6 hours. **Beta channel** (off) gives you pre-release builds. See [Update Kition Desktop](/docs/desktop/app-update).'],
      },
      {
        heading: 'Privacy',
        bullets: [
          '**Include an anonymous install ID**: on by default. Update checks and sign-in carry the ID, so that Kition can count active installs; you can turn it off here. [Privacy](/docs/privacy) says what is kept with it.',
          '**Copy diagnostics** copies a summary of the app’s state for a support request, without documents, prompts, paths, keys, tokens or logs.',
          '**Open Privacy Policy** opens the policy in your browser.',
        ],
      },
      {
        heading: 'Network',
        paragraphs: [
          'Use a proxy when your network allows internet access only through one. It covers models, sign-in and update checks. If one address must go direct, add it to the **Bypass list** instead of turning the proxy off.',
        ],
        steps: [
          'Turn on **Use proxy**.',
          'Choose the **Scheme**: HTTP CONNECT, HTTPS CONNECT, SOCKS5 or SOCKS5 (remote DNS). Take the last one if names must be looked up by the proxy rather than by your computer.',
          'Enter the **Host** and **Port**, and a **Username** if the proxy needs one. For a password, type it and click **Save** beside it.',
          'Click **Test**. It reports “Proxy reachable” with the latency, or the error.',
          'When “Takes effect after restart” shows at the top, click **Restart now**. That closes and reopens Kition: save your documents first, and do it when no agent is working.',
        ],
        note: { kind: 'warn', body: 'The proxy password is saved unencrypted in Kition’s data folder. **Clear stored password** deletes it.' },
      },
      {
        heading: 'Kits',
        paragraphs: ['Every kit’s editor is built in. A font or an instrument that is not on this computer yet is downloaded when a document needs it. A kit’s **background program** is for other AI apps and commands, which use it to edit files that are not open in Kition; Kition can need it too, to compare a draft. Download, update or remove it here. Click a kit to see its file types and commands. **Shared files** lists the fonts and instruments that several kits use, and **Disk space** says how much room they and the programs take.'],
      },
      {
        heading: 'Extensions',
        paragraphs: ['**Install from the workspace** takes the workspace path of an extension folder, its `extension.json` or a `.zip` of it. Each installed extension has a switch, **Remove**, and a list of its commands and permissions: Read the document, Change the document, Run kit commands, or Connect to a named site. See [Extensions and scripts](/docs/kits/extensions-and-scripts).'],
      },
      {
        heading: 'Developer',
        paragraphs: ['**Debug mode** (off) adds each model request and reply to the steps that AI Chat lists under an answer. With it off, the list shows only the tool calls and their results.'],
      },
      {
        heading: 'Help & feedback',
        bullets: [
          '**First-run guide** › **Open guide** opens the welcome note and a new chat that asks how you want to use AI: a Kition account, your own API key, or an agent on this computer.',
          '**Documentation** opens the project’s page on GitHub, **Changelog** its releases.',
          '**Checklist**: the first things to try, each done or with **Show me**. **Show on the workspace home** (on) lists what is left on the home while no document is open.',
          '**Contact support** starts an email to support@kition.ai. **Send feedback** sends a message of 10 to 500 characters and, if you give one, an email address.',
          '**Discord** and **Reddit** open Kition’s community pages.',
        ],
      },
      {
        heading: 'About',
        bullets: [
          'The version, commit and build date of your copy.',
          '**Source code**, **Star on GitHub**, **Report an issue** and **License** (Apache-2.0) open on GitHub.',
          '**Open source licenses** shows the licences of Kition, of the third-party software in it, and of each kit.',
          '**Terms of Service** opens the terms in your browser.',
        ],
      },
      {
        heading: 'Where settings are saved',
        paragraphs: [
          'Settings belong to this computer, not to a workspace, so they apply to every workspace you open. Kition saves them, together with the API keys, as files under `secrets/` in its data folder; the proxy is in `proxy.json` beside it. These files are plain text, protected only by your user account’s permissions. Starting Kition with `--user-data-dir` gives it a separate set of settings.',
          'To go back to a fresh start, quit Kition and rename the data folder. Rename it back to restore your setup. The default workspace is inside that folder too.',
        ],
        note: { kind: 'info', body: 'MCP servers for the agent have no settings page. They are set in `~/.kition/mcp.toml`; see [MCP servers](/docs/agent/mcp-setup).' },
      },
    ],
    related: ['configure-provider', 'desktop/log-and-config-locations', 'desktop/app-update', 'privacy', 'keybindings'],
    sources: [{ label: 'Settings pages and their order', path: 'src/features/settings/sections/sectionRegistry.ts' }, settingsStrings, { label: 'General', path: 'src/features/settings/sections/GeneralSettings.tsx' }, { label: 'Appearance', path: 'src/features/settings/sections/DisplaySettings.tsx' }, { label: 'Models & providers', path: 'src/features/settings/AiModelsPane.tsx' }, { label: 'Local agents', path: 'src/features/settings/LocalAgentsSection.tsx' }, { label: 'AI apps', path: 'src/features/settings/sections/AiAppsSettings.tsx' }, { label: 'Files & data', path: 'src/features/settings/sections/FilesSettings.tsx' }, { label: 'Notifications', path: 'src/features/settings/sections/NotificationsSettings.tsx' }, { label: 'Keyboard shortcuts', path: 'src/features/settings/sections/ShortcutsSettings.tsx' }, { label: 'Updates', path: 'src/features/settings/sections/UpdatesSettings.tsx' }, { label: 'Privacy', path: 'src/features/settings/sections/PrivacySettings.tsx' }, { label: 'Network', path: 'src/features/settings/NetworkSettings.tsx' }, { label: 'Kits', path: 'src/features/settings/sections/kits/KitsSettings.tsx' }, { label: 'Extensions', path: 'src/features/settings/sections/ExtensionsSettings.tsx' }, { label: 'Developer', path: 'src/features/settings/sections/DeveloperSettings.tsx' }, { label: 'Help & feedback', path: 'src/features/settings/sections/HelpSettings.tsx' }, { label: 'About', path: 'src/features/settings/sections/AboutSettings.tsx' }, { label: 'Defaults', path: 'src/services/desktopSettings.ts' }],
  }, 1),

  guide({
    path: 'keybindings', group: 'reference', title: 'Keyboard shortcuts',
    summary: 'Kition Desktop’s keyboard shortcuts and how to change them, the keys that work inside a kit editor, and the keys all kits share.',
    body: [
      {
        heading: 'Kition’s shortcuts',
        paragraphs: ['In the tables below, **Mod** means Cmd on macOS and Ctrl on Windows and Linux. These are the defaults; you can change the first group in Settings › **Keyboard shortcuts**.'],
        table: {
          caption: 'Shortcuts of the Kition window',
          headers: ['Default keys', 'Action', 'Can be changed'],
          rows: [
            ['Mod+K', 'Command palette', 'Yes'],
            ['Mod+N', 'New document: opens the sidebar’s New menu', 'Yes'],
            ['Mod+Shift+O', 'Open workspace: choose another workspace folder', 'Yes'],
            ['Mod+W', 'Close the tab in front', 'Yes'],
            ['Mod+/', 'Help: opens Help & feedback', 'Yes'],
            ['F11', 'Full screen', 'Yes'],
            ['Mod+R', 'Reload the window; Kition asks first when a document has unsaved edits', 'Yes'],
            ['Mod+,', 'Settings', 'No'],
            ['Mod+.', 'Command palette, from inside a document editor', 'No'],
          ],
        },
      },
      {
        heading: 'Change a shortcut',
        steps: [
          'Open Settings › **Keyboard shortcuts**.',
          'Click **Change** beside the shortcut. It says “Press keys…”.',
          'Press the new keys, or Escape to keep the old ones. The change applies at once.',
          'To go back, use the row’s reset button, which puts the default keys back.',
        ],
        bullets: [
          'A shortcut needs Cmd, Ctrl or Alt with a key, or a function key on its own; otherwise it would fire while you type.',
          'Keys that edit text or belong to the system are refused, such as Mod+C, Mod+Z, Mod+S, Mod+F, Mod+P and Mod+Q.',
          'Keys that another of Kition’s shortcuts has are refused too. Change that one first.',
        ],
      },
      {
        heading: 'Inside a kit editor',
        paragraphs: [
          'A key acts on what has focus. While you work in a document, the kit’s own shortcuts come first, and they differ from kit to kit: Mod+K inserts a link in Doc, for example. The kit’s menus show the key next to each command that has one. Mod+S saves the document in every kit.',
          'Kition’s own shortcuts work inside a document too, with the keys you chose for them, unless a command of the kit has the same keys. The kit keeps such a key also while its command cannot run: in Slide and Sheet, for example, Mod+R never reloads the window. The command palette’s Mod+K always stays with the kit; press Mod+. there instead.',
        ],
        table: {
          caption: 'Keys that kits share, when the kit has the command',
          headers: ['Keys', 'Action'],
          rows: [
            ['Mod+Shift+P', 'The kit’s command palette'],
            ['Mod+Shift+E', 'Export'],
            ['Mod+P', 'Print'],
            ['Mod+Alt+M', 'New comment'],
            ['Mod+F', 'Find'],
            ['Mod+Alt+F (also Ctrl+H on Windows and Linux)', 'Replace'],
            ['Mod+G or F3', 'Find next'],
            ['Mod+Shift+G or Shift+F3', 'Find previous'],
            ['Mod+0, Mod+=, Mod+-', 'Fit, zoom in, zoom out'],
          ],
        },
        note: { kind: 'info', body: 'When a kit’s own command already uses one of these keys, the kit keeps it, and you reach the shared action from the menu.' },
      },
      {
        heading: 'Menu keys on macOS, and developer tools',
        table: {
          caption: 'Fixed keys',
          headers: ['Keys', 'Action', 'Where'],
          rows: [
            ['Cmd+Shift+S', 'File › **Save As…** for the kit document in front', 'macOS'],
            ['Cmd+Q', 'Quit Kition Desktop', 'macOS'],
            ['Cmd+M', 'Minimize the window', 'macOS'],
            ['Alt+Cmd+I', 'Window › **Toggle Developer Tools**', 'macOS'],
            ['F12', 'Developer tools', 'All systems'],
          ],
        },
      },
      {
        heading: 'In the AI Chat message box',
        paragraphs: ['Enter sends, and Shift+Enter starts a new line. While the agent works, Enter puts your message in a queue and Escape stops the agent. Type `/help` in the message box for the full list.'],
      },
      {
        heading: 'When a shortcut does nothing',
        steps: [
          'Click inside the area you want to act on, so that it has focus. Inside a document, a kit’s command with the same keys runs in place of Kition’s: for Kition’s, click in the sidebar first, or choose other keys for it.',
          'Look in Settings › **Keyboard shortcuts**, or in the kit’s menus, for the key next to the command.',
          'Run the command from a menu or the command palette. If that works but the key does not, another app or your system may be using the key.',
          'On macOS, open System Settings, choose Keyboard and then Keyboard Shortcuts, and look for a system shortcut with the same keys.',
          'If the key still fails in Kition alone, report it with **Report an issue** in Settings › About.',
        ],
      },
    ],
    related: ['kits/command-palette', 'settings', 'kits/find-zoom-comments', 'agent/review-changes'],
    sources: [{ label: 'Shortcuts and their defaults', path: 'src/services/appShortcuts.ts' }, { label: 'Settings › Keyboard shortcuts', path: 'src/features/settings/sections/ShortcutsSettings.tsx' }, { label: 'Native menu', path: 'src-tauri/src/menu.rs' }, { label: 'Keys a kit passes on to Kition', path: 'src/features/kits/kition/KitFrame.tsx' }, { label: 'Kition’s shortcuts inside a document', path: 'src/features/kits/kition/kitAppShortcuts.ts' }, { label: 'Keys the kits share', path: 'kition-base@9bf253dc:packages/kit-editor/src/sharedKeys.ts' }, { label: 'Message box keys', path: 'src/i18n/locales/en-US/agent.json' }, common],
  }, 2),

  guide({
    path: 'privacy', group: 'reference', title: 'Privacy: what leaves your computer',
    summary: 'Kition Desktop sends no usage analytics, only an install ID you can turn off. This page says when the app uses the internet, what for, and how to keep more on your computer.',
    body: [
      {
        heading: 'No analytics, and files in your folders',
        paragraphs: [
          'Kition Desktop sends no usage analytics: it does not report what you do in it. There are no ads in the app or in the kits. Your files are ordinary files in folders you choose; Kition does not copy them to a server.',
          'The app talks to the internet for the features you use, and goes through your proxy when one is set in Settings › Network. Settings › **Privacy** has the app’s privacy switch, **Copy diagnostics** and **Open Privacy Policy**. The policy is the full text on how Kition handles data.',
        ],
      },
      {
        heading: 'The install ID',
        paragraphs: [
          'With update checks and with requests to your Kition account, such as signing in, the app sends kition.ai an install ID, so that Kition can count active installs. It is made from your computer’s machine ID with a one-way function: it stays the same when you reinstall Kition, and cannot be turned back into the machine ID. Kition keeps it with the days it was seen, and with the app version, operating system, processor type and update channel that an update check names. When you are signed in, the ID is linked to your account.',
          'It is on by default. To turn it off, open Settings › **Privacy** and turn off **Include an anonymous install ID**.',
        ],
      },
      {
        heading: 'When Kition uses the internet',
        table: {
          caption: 'What makes Kition Desktop go online',
          headers: ['When', 'Goes to', 'What for'],
          rows: [
            ['Update checks, at launch and every 6 hours while **Auto-check** is on', 'kition.ai first, GitHub if that fails', 'To learn whether there is a newer version for your system, and to download it when you say so. The install ID goes to kition.ai only, never to GitHub'],
            ['Kition Account: sign-in, credits and plan', 'kition.ai', 'To sign you in and show your credits, with the install ID'],
            ['AI Chat, AI features of kits, AI fields in tables', 'The model provider you chose: Kition Cloud or your own', 'Sends your message, the context you added, and what the agent reads to answer'],
            ['You save a provider’s key, or choose **Sync now**', 'The address the provider lists its models at', 'Sends the key, to ask which models it can use'],
            ['AI Chat with an agent installed on this computer', 'That agent’s own service', 'The agent connects with its own sign-in and under its own terms'],
            ['The agent fetches a web page, saves an article or downloads a picture', 'The site named', 'Loads that page or file. The agent asks first unless you named the site yourself'],
            ['You click **Show “…” from …** on a picture from the web in a reply of AI Chat', 'The site in the picture’s address', 'Loads the picture. Until you click, nothing is loaded'],
            ['A document needs a font or an instrument of the kits that is not on this computer yet', 'The npm registry, or a mirror of it', 'Downloads the file once and keeps it for all kits'],
            ['You download a kit’s background program in Settings › Kits, or an AI app’s `kition` command first needs one', 'The npm registry, or a mirror of it', 'Downloads the program, which edits files that are not open in Kition'],
            ['A picture you paste into a kit by its web address', 'That address, public addresses only', 'Downloads the picture into your workspace'],
            ['**Send feedback**', 'kition.ai', 'Sends your message and the email address you give; when you are signed in, it goes with your account'],
            ['MCP servers you added', 'Those servers', 'The agent calls their tools'],
            ['Extensions you installed', 'The sites named in their permissions', 'Whatever the extension does there; read its permissions before you turn it on'],
          ],
        },
      },
      {
        heading: 'What a model provider receives',
        paragraphs: [
          'The agent sends your message, the documents you mention with `@` or add to the chat, and the files you drop into the message box. Pictures up to 5 MB go as pictures; PDF, Word and PowerPoint files go as their extracted text; other files, Excel workbooks included, go by name only. While it works, the agent also sends what it reads with its tools, such as the contents of a document it inspects. Web search, where the model offers it, runs at the provider.',
          'AI features inside kits work the same way: an AI field in a table sends the values it uses, and File › **New Table from Files** sends the names and contents of the files you choose. Your provider’s own terms decide how it keeps that data.',
        ],
      },
      {
        heading: 'Keep more on your computer',
        steps: [
          'Choose your provider in Settings › Models & providers. With your own key, requests go straight to that provider; with Kition Cloud they go through Kition.',
          'Before you send, look at the documents and files attached to the message and remove any you do not need.',
          'Read each approval before you allow it. **Always allow** remembers the answer.',
          'Turn off **Auto-check** in Settings › Updates if the app should not look for updates by itself. Then check by hand.',
          'Turn off **Include an anonymous install ID** in Settings › Privacy if Kition should not count your install.',
          'Prefer **Copy diagnostics** to sending log files: it leaves out documents, prompts, paths, keys, tokens and logs, while log files are not filtered.',
          'If you use no AI at all, connect no provider. The kits work without one.',
        ],
      },
      {
        heading: 'What is stored on your computer',
        bullets: [
          'Settings, API keys, the account sign-in and the proxy password: plain text files in Kition’s data folder, protected by your user account. See [How your API keys are stored](/docs/secure-api-key).',
          'Chats, with the names and pins you gave them: in Kition’s data folder and in each workspace’s `.kition/agents/` folder.',
          'Version history, comments a file cannot hold, agents’ drafts, and normally a file made by another program as it was before Kition first wrote over it: in each workspace’s `.kition/data/` folder. For a file outside the workspace, that earlier copy is in Kition’s data folder.',
          'Pictures and attachments of your documents: in each workspace’s `.kition/objects/` folder.',
          'Files you dropped into a chat: in the workspace’s `attachments` folder.',
          'Your recent files, and what you typed but have not sent, in a chat or as feedback: in the app window’s browser storage.',
          'How much you have used Kition, the Getting Started checklist and the tips shown: in `kition.desktop.state.v1.json` in the data folder. Kition sends it nowhere.',
        ],
        paragraphs: ['A copy you make with **Send a Copy…** holds the document, its pictures and its comments, but never its version history or your chats.'],
      },
    ],
    related: ['secure-api-key', 'agent/agent-permissions', 'desktop/log-and-config-locations', 'desktop/uninstall-and-data'],
    sources: [{ label: 'No analytics, no ads', path: 'README.md' }, settingsStrings, { label: 'Update checks', path: 'src-tauri/src/updates.rs' }, { label: 'The install ID', path: 'crates/kition-desktop/src/instance.rs' }, { label: 'What the app remembers about its use', path: 'src/services/desktopState.ts' }, { label: 'Feedback', path: 'src-tauri/src/feedback.rs' }, { label: 'Files in a chat', path: 'crates/kition-agent/src/attachments.rs' }, { label: 'Web fetch approvals', path: 'crates/kition-agent/src/tools/fetch_policy.rs' }, { label: 'Pictures pasted by address', path: 'crates/kition-api/src/kit_images.rs' }, { label: 'Attachments store', path: 'src-tauri/src/workspace/assets.rs' }, { label: 'What Send a Copy packs', path: 'src-tauri/src/workspace/package.rs' }],
  }, 3),

  guide({
    path: 'agent-not-responding', group: 'reference', title: 'The agent does not respond',
    summary: 'When AI Chat stays silent, stops or shows an error, the cause is usually the model choice, the account or key, the network, or the turn’s step limit; this page goes through each.',
    body: [
      {
        heading: 'Read what the chat says',
        paragraphs: [
          'When a turn fails, the chat shows a card with the cause in one sentence and what the agent had already done; a change that landed in a document stays there. The card offers **Retry**, **Copy error** and, when a setting is the cause, **Open settings**. After a broken connection it also offers **Continue**.',
          'For the details, open the line that sums up the turn. It lists every step, and a failed step opens to show its error. “Retrying” means that Kition is already trying again.',
        ],
      },
      {
        heading: 'Messages and fixes',
        table: {
          caption: 'Agent messages',
          headers: ['You see', 'Cause', 'Fix'],
          rows: [
            ['**Choose how to use AI**', 'No AI is set up yet.', 'Choose a Kition account, your own API key, or an agent on this computer.'],
            ['**Configure a model**, or “No text model is set up for the agent.”', 'No model is set.', 'Open Settings › Models & providers and save the API key of a provider, or sign in to Kition Cloud. Then pick a model in the message box.'],
            ['**Sign in to use Kition Cloud** / **Sign in again**', 'The chat uses a Kition Cloud model and you are signed out, or the sign-in expired.', 'Sign in; the browser opens.'],
            ['Kition credits are used up', 'Your Kition Cloud credits ran out.', '**Top up**, or **Use your own API key** and pick a model of that provider.'],
            ['Kition credits are running low', 'Your Kition Cloud credits are low, not empty.', 'Nothing is wrong yet. Top up before they run out.'],
            ['Retrying in … (1/5)', 'A network error or a busy provider.', 'Wait: Kition tries again by itself, up to five times.'],
            ['The connection to the AI service failed.', 'The retries did not help.', 'Check your connection, and Settings › Network if you use a proxy. Then **Retry**.'],
            ['Your account at the AI provider has no balance left.', 'The provider of your own API key does not answer until it is paid.', 'Top up at that provider, or choose another model.'],
            ['The model refused this request.', 'The provider answered, but declined.', 'Change the request, or pick another model.'],
            ['Completion not confirmed', 'The connection ended before the turn finished.', 'Check the files the agent was changing before you ask again.'],
            ['Stopped after the most model steps a turn may take', 'A turn may take at most 40 model steps.', 'Ask for a smaller part of the task, or say what to do next.'],
            ['Sync failed / No usable models returned from the provider endpoint', 'The provider’s model list could not be read.', 'Check the API key, Base URL and Models endpoint, then **Sync now**.'],
          ],
        },
      },
      {
        heading: 'Work through it',
        steps: [
          'Click **Stop** if the agent is still working, then start a **New chat** with a one-line request such as “Reply with OK”.',
          'If that also fails, open Settings › Models & providers, check the provider of the chosen model, and click **Sync now**.',
          'Open the model picker in the message box and choose another model, or another provider, to see whether the problem follows the model.',
          'Check Settings › Network: if a proxy is on, click **Test**.',
          'If the chat uses an agent installed on this computer, such as Codex or Claude Code, open Settings › Local agents and click **Test connection** beside it. That agent has its own sign-in and model.',
          'Try the original request again. If it fails at the same step, open that step and read its error.',
          'For support, click **Copy error** on the card and **Copy diagnostics** in Settings › Privacy, and send both with a short description.',
        ],
      },
      {
        heading: 'When the agent waits for you',
        paragraphs: [
          'Sometimes the agent has not stopped: it is waiting for an approval. A shell command shows **Allow once**, **Always allow "…"** (when Kition can suggest a rule) and **Deny**. Fetching a site you did not name in your message also asks first. Scroll to the end of the chat and answer.',
          'A message you send while the agent works goes into a queue and is sent when the turn ends. If the queue says “Waiting for you: send one to go on”, send one of the messages yourself.',
          'With **How the agent writes** set to **Draft first**, the agent’s edits to open kit documents wait in a draft. The banner “The agent’s draft is ready for review” offers **Review** and **Discard**, and the review offers **Merge**; nothing changes in the document until you merge.',
        ],
      },
      {
        heading: 'If a panel stops',
        paragraphs: [
          'If the chat panel itself breaks, it says that the panel “stopped responding” and that the rest of Kition keeps working. Click **Retry**; if it happens again, click **Reload Kition**. Your chats are saved, so a reload does not lose them.',
        ],
      },
    ],
    related: ['agent/agent-basics', 'configure-provider', 'agent/agent-permissions', 'agent/local-agents'],
    sources: [agentStrings, { label: 'Kition Account actions', path: 'src/features/agent/lib/hostedAccountAction.ts' }, { label: 'Approval card', path: 'src/features/agent/components/AgentShellApprovalCard.tsx' }, { label: 'Draft banner', path: 'src/features/kits/kition/KitDraftReview.tsx' }, { label: 'Step limit', path: 'crates/kition-agent/src/turn.rs' }, { label: 'Retry limit', path: 'crates/kition-ai/src/engine/retry.rs' }, { label: 'Panel error messages', path: 'src/i18n/locales/en-US/common.json' }, settingsStrings],
  }, 4),

  guide({
    path: 'file-wont-open', group: 'reference', title: 'A file won’t open or save',
    summary: 'What Kition’s “Could not open”, “Save failed” and “edited with a newer” messages mean, why the file is still safe, and what to try for each cause.',
    body: [
      {
        heading: 'Your file has not been changed',
        paragraphs: [
          'When a kit cannot open a file, Kition shows “Could not open” with the file’s name, one sentence on the cause, and **Try again**. Every one of these messages ends with the same promise: the file has not been changed. Kition does not repair, convert or overwrite a file it could not open.',
          'A file that no kit edits does not fail: it opens read only in the Viewer, with **Open in system** to view it in another app. Files that an earlier Kition opened and no kit opens now (`.kvector`, `.klayout`, `.ai`, `.eps` and `.idml`) stay as they are: Kition says so and shows you where the file is. A `.kdesign` file made with the earlier Design opens as a Mockup copy beside it, and the file itself does not change.',
        ],
      },
      {
        heading: 'Why a file does not open',
        table: {
          caption: 'Open failures',
          headers: ['Message', 'Cause', 'What to try'],
          rows: [
            ['The file may be damaged or not a valid … file.', 'The file’s contents are not what its extension says, or it is incomplete.', 'Open a backup copy, or open it in the app that made it and save it again.'],
            ['Kition can’t reach its file service right now.', 'Kition’s background service did not answer.', 'Wait a moment and click **Try again**. If it persists, quit and restart Kition.'],
            ['The editor for … files couldn’t start.', 'The kit itself failed to load.', 'Click **Try again**, then restart Kition. If it still fails, reinstall the app.'],
            ['This file is larger than … MB, the most the … editor opens.', 'The kit has a size limit and the file is over it.', 'Split the file or reduce it in the app that made it.'],
          ],
        },
      },
      {
        heading: 'Work through an open failure',
        steps: [
          'Read the cause in the message, then click **Try again** once.',
          'Open a different file of the same type. If that one opens, the problem is the first file; if none opens, it is Kition or the kit.',
          'Restart Kition. Restarting fixes most file service problems.',
          'Check for updates in Settings › Updates; a newer kit may read the file.',
          'If the file still fails, report it with **Report an issue** in Settings › About, attaching the file only if it holds nothing private.',
        ],
      },
      {
        heading: 'When a save fails',
        paragraphs: [
          'If Kition cannot write a file, it says why and keeps your changes in the open editor. “There is no space left on this disk” means you should free some space and save again. “Kition is not allowed to write this file” means the file or its folder is read-only or protected: check its permissions. “Kition can’t reach its file service right now” asks you to save again in a moment. If another program changed the file in the meantime, Kition does not write over that change and keeps yours in the open editor. In every case, do not close the tab until a save succeeds. On macOS you can also use **Save As…** (Cmd+Shift+S) to save a copy elsewhere in the workspace. In Doc, **File › Save a Copy…** writes a `.docx` beside the document on every system, if Kition may write in that folder.',
          '“Your comments on this document were not saved” means that its comments or history were changed in another editor since you opened it. **Reload** shows them, but your unsaved comments, and edits not saved to the file, are lost: copy what you need first.',
          'Kition also refuses to rename or move a file that is open with unsaved changes. Save it first, then rename or move it.',
        ],
      },
      {
        heading: 'Edited with a newer kit',
        paragraphs: [
          'A notice “This document was edited with a newer … Update to keep editing.” means another copy of Kition, with a newer kit, saved this file. Your Kition shows the document, but the parts it does not know stay as they are and cannot be edited here. Click **Check for updates**, then **Install update**. If the notice says Kition is up to date, the newer kit is not released for your version yet.',
        ],
      },
    ],
    related: ['kits/viewer', 'kits/version-history', 'desktop/app-update', 'editor-laggy'],
    sources: [workspaceStrings, kitFailures, kitFrame, { label: 'Comments changed in another editor', path: 'src/features/kits/kition/documentDataConflict.tsx' }, { label: 'File viewer', path: 'src/features/workspace/components/WorkspaceFileViewerPane.tsx' }],
  }, 5),

  guide({
    path: 'editor-laggy', group: 'reference', title: 'A kit feels slow',
    summary: 'Find out why typing, scrolling or drawing in a kit lags by comparing one file, one window and one task at a time, then fix the cause or report it with the right details.',
    body: [
      {
        heading: 'Narrow it down first',
        paragraphs: [
          'Slowness has different causes: one large or complex file, many documents open at once, the agent editing the same document, or the computer being busy with something else. Change one thing at a time and repeat the same short action, such as typing a sentence or scrolling one page, so that you can tell which change helped.',
        ],
        steps: [
          'Save your work and note the file, the kit and the action that feels slow.',
          'Create a new, small file in the same kit and repeat the action there.',
          'If the small file is fast, the size or content of the first file is the cause. Try a copy of it with large parts removed.',
          'If every file is slow, close other tabs (the tab menu has **Close unmodified tabs**) and stop any agent run, then try again.',
          'Restart Kition and try once more before reporting.',
        ],
      },
      {
        heading: 'What each comparison tells you',
        table: {
          caption: 'Checks and what they point to',
          headers: ['Check', 'If it helps, the cause is'],
          rows: [
            ['A small new file is fast', 'The file’s size or content: many pages, layers, images, formulas or embedded objects'],
            ['Closing other tabs helps', 'Many open documents at once'],
            ['Stopping the agent helps', 'The agent editing the same document while you work'],
            ['Restarting Kition helps', 'A state that built up during a long session'],
            ['Nothing helps, other apps are slow too', 'The computer is busy or short of memory'],
          ],
        },
      },
      {
        heading: 'Settings that can help',
        bullets: [
          'Settings › Appearance › **Reduce motion** turns off transitions and animations.',
          'Set **How the agent writes** to **Draft first** (in the AI Chat message box, **More options**) while you edit: the agent’s changes then wait in a draft instead of changing the open document under you.',
        ],
      },
      {
        heading: 'When a view stops responding',
        paragraphs: [
          'If one part of Kition breaks, it shows “… stopped responding” and that the rest of Kition keeps working. Click **Retry**, or **Reload Kition** if it happens again. On macOS, Window › **Reload Current Page** reloads the window too. Save first when you can.',
          'To report slowness, include the kit, the action, how large the file is, whether a small file is fast, and **Copy diagnostics** from Settings › Privacy. Leave the file itself out unless it holds nothing private.',
        ],
      },
    ],
    related: ['file-wont-open', 'kits/overview', 'settings', 'agent/plan-mode'],
    sources: [{ label: 'Panel error messages', path: 'src/i18n/locales/en-US/common.json' }, settingsStrings, { label: 'Tab menu', path: 'src/features/workspace/components/WorkspaceTabStrip.tsx' }, { label: 'Window menu', path: 'src-tauri/src/menu.rs' }],
  }, 6),

  guide({
    path: 'wikilink-broken', group: 'reference', title: 'A wikilink opens the wrong note, or none',
    summary: 'How the Note kit finds the note a [[wikilink]] names in your workspace, why a link can fail after a rename or point at the wrong file, and how to fix it.',
    body: [
      {
        heading: 'How Kition finds a linked note',
        paragraphs: [
          'A wikilink in a note, such as `[[Plan]]`, names another file. When you follow it, Kition looks the name up in the workspace. A bare name like `[[Plan]]` matches any file called `Plan` in any folder of the workspace, regardless of upper or lower case. If several match, Kition takes the one in the note’s own folder; if there is none, the one inside the fewest folders; and if that is still a tie, the first by alphabet.',
          'A link with a slash or an extension is a path instead: `[[ideas/Plan]]` and `[[Plan.md]]` are looked up beside the note first and then from the workspace root, and a leading slash, `[[/ideas/Plan]]`, starts only from the workspace root. When the last part has no extension, `.md` is added, so `[[ideas/Plan]]` opens `ideas/Plan.md`. Files in hidden folders, whose names start with a dot, are never found.',
          'A part after `#` opens the note at a heading (`[[Plan#Goals]]`) or a block (`[[Plan#^id]]`); `[[#Goals]]` jumps to a heading of the same note.',
        ],
      },
      {
        heading: 'Follow and insert links',
        bullets: [
          'Click a link where it is drawn as a link. When the caret is inside it and its Markdown shows, Cmd+click (Ctrl+click on Windows and Linux) follows it, and Alt+Enter follows the link at the caret.',
          'To insert one, type `[[` and the name, or type `/` and choose **Wikilink**.',
          'The linked note opens in a tab.',
        ],
      },
      {
        heading: 'Fix a link that does not open',
        steps: [
          'Follow the link. If the target does not exist, the Note kit shows “Note not found” and offers **Create note**; choose **Cancel** if the note should exist.',
          'Find the note in the file tree and compare its name with the link. Check spelling, spaces and the extension.',
          'If the link has a slash or an extension, check that the path is right from the note’s own folder or from the workspace root, and that a path without an extension names a `.md` file.',
          'If the note is inside a folder whose name starts with a dot, move it out.',
          'Correct the link text, save, and follow it again.',
        ],
        note: { kind: 'warn', body: 'Kition Desktop does not update links when you rename or move a file. After renaming a note, change the links that name it. A bare-name link keeps working after a move to another folder, as long as the name stays the same and no other file has it.' },
      },
      {
        heading: 'Common causes',
        table: {
          caption: 'Wikilink problems',
          headers: ['Symptom', 'Likely cause', 'Fix'],
          rows: [
            ['“Note not found” for a note you can see', 'A path link (with `/` or an extension) that matches neither from the note’s folder nor from the workspace root, or a path without an extension to a file that is not `.md`', 'Use the bare name, or a path from the note’s folder or from `/` with the file’s extension'],
            ['The wrong note opens', 'Two files share the name', 'Rename one, or write a path to the one you want'],
            ['Link broke after a rename', 'Links are not updated on rename', 'Edit the link to the new name'],
            ['Create note makes a file in the wrong place', 'A bare name is created beside the current note', 'Move the new note, or write a path in the link first'],
            ['Nothing happens on click', 'The caret is inside the link, so it shows as Markdown', 'Cmd+click or Ctrl+click, or Alt+Enter'],
          ],
        },
        paragraphs: ['Kition has no backlinks panel or graph view. To find the notes that link to one, ask the agent to search the workspace for `[[` followed by its name, or use Find in each note.'],
      },
    ],
    related: ['editor/wikilinks-basics', 'editor/markdown-basics', 'file-wont-open', 'kits/find-zoom-comments'],
    sources: [{ label: 'Link targets in the workspace', path: 'src/features/workspace/components/kits/kitLinks.ts' }, { label: 'Note link handling', path: `${NOTE}:web/src/links.ts` }, { label: 'Note editor', path: `${NOTE}:web/src/App.tsx` }, { label: 'Note strings', path: `${NOTE}:web/src/strings.ts` }, { label: 'Note features', path: `${NOTE}:features.yaml` }],
  }, 7),

  guide({
    path: 'csv-import-fail', group: 'reference', title: 'A CSV or spreadsheet import fails',
    summary: 'The Table kit imports CSV, TSV, Excel and ODS files, from its File menu or by dropping one on a table; this page explains its preview, the limits it checks, and the fix for each import error.',
    body: [
      {
        heading: 'How the Table kit imports',
        paragraphs: [
          'File › **Import…** takes `.csv`, `.tsv`, `.xlsx`, `.xlsm`, `.xls` and `.ods` files and adds the one you choose to the open table file as a new table. Dropping such a file on a table opens the same dialog with **Write mode**: **Append to current table** or **Replace current table**. The first row is read as the field names, and every other row becomes a record. For CSV it detects whether values are separated by commas, tabs or semicolons. For a workbook with several sheets you choose one. Before anything is written, the dialog shows a preview where you can change the type of each field. To rename a field, change the header in the file, or rename it in the table afterwards.',
          'Opening a `.csv` or `.tsv` file from the file tree is different: it opens read-only in the Viewer as text. To get records into a table, use the import.',
        ],
        steps: [
          'Open a `.ktable` file, or create one from **New page** (+) › **Table**.',
          'Choose File › **Import…** and choose the file.',
          'Wait for “Preparing import preview…”. The **Import spreadsheet** dialog shows the format, the number of rows and fields, and any **Import warnings**.',
          'If the workbook has several sheets, pick the **Sheet to import**. Enter a **New table name**.',
          'Under **Field mapping**, check each **Field type** against the **Sample values**.',
          'Click **Import**. Kition reports how many records and fields it imported.',
        ],
      },
      {
        heading: 'Errors and fixes',
        table: {
          caption: 'Import errors',
          headers: ['Error', 'Fix'],
          rows: [
            ['The file is not UTF-8. It was read as … (a warning)', 'Look at the **Sample values**. If the text looks wrong, save the file as CSV UTF-8 in the app that made it, then import it again.'],
            ['CSV and TSV imports must use UTF-8 encoding', 'Kition could not tell how the text is written. Save the file again as CSV UTF-8 in the app that made it, then import it.'],
            ['Only CSV, TSV, XLSX, XLSM, XLS, and ODS files can be imported', 'The file’s extension is none the import reads. Save the file as `.csv` or `.xlsx`, or check that its extension is right.'],
            ['import file exceeds 100 MB', 'Split the file into smaller parts and import them one at a time.'],
            ['The sheet “…” is too large to import', 'Its cells reach too many rows and columns, often because of a cell far from the data. Delete the cells far from the data and import the file again, or choose another sheet.'],
            ['Import source does not contain a header row', 'Add a first row with a name for each column.'],
            ['invalid XLSX workbook (or XLSM, XLS, ODS) / workbook does not contain any sheets', 'Open the workbook in a spreadsheet app, check that it has a sheet with data, and save it again.'],
            ['invalid delimited file', 'The file has no rows Kition can read. Open it in a text editor and check its contents.'],
          ],
        },
      },
      {
        heading: 'Before you import',
        paragraphs: [
          'Prepare the file in the app that made it. Give every column a short, unique name in the first row, because those names become the field names. Keep one kind of value in each column: a column that mixes dates and notes is imported as text. Remove totals, merged title rows and empty rows above the header, which would otherwise be read as records or as the header itself.',
          'File › **Import…** always makes a new table inside the open table file and never changes the tables already there. A dropped file changes the table you drop it on: **Append to current table** adds its rows; **Replace current table** first deletes every record in the table, as the dialog warns. If a new table is not what you wanted, delete it, fix the file and import it again.',
        ],
        note: { kind: 'info', body: 'Undo (Cmd/Ctrl+Z) takes a whole import back in one step, also the records that **Replace current table** deleted. To go back later, save the file before you import (Cmd/Ctrl+S); then open the tab’s menu, choose **Version history** and restore the version you saved.' },
      },
      {
        heading: 'When the result looks wrong',
        bullets: [
          'Everything in one column: the separator was not detected. Use commas, tabs or semicolons consistently, and quote values that contain the separator.',
          'Wrong field types: the type is guessed from the values. Choose another type in **Field mapping** before importing. The types offered are Text, Long text, Number, Date, Date and time, Single select, Multi select, Checkbox and URL.',
          'Digits read as Text: a column with leading zeros, a leading plus sign or very long numbers, such as postal codes, phone numbers and card numbers, is imported as Text, so that no digit is lost. To calculate with such a column, choose **Number** in **Field mapping**.',
          'Spaces lost at the start or end of values: values are trimmed on import.',
        ],
        note: { kind: 'tip', body: 'Test with a copy of the first twenty rows. If that imports correctly, the problem is in a later row of the full file.' },
      },
    ],
    related: ['tables/csv-import', 'tables/csv-export', 'tables/field-types', 'kits/version-history'],
    sources: [{ label: 'File › Import…', path: `${TABLE}:web/src/TableTabs.tsx` }, { label: 'Import dialog', path: `${TABLE}:web/src/editor/table/components/TableFileImportDialog.tsx` }, { label: 'File parsing', path: `${TABLE}:crates/formats/import/src/parse.rs` }, { label: 'Import limits, and an import as one undo step', path: `${TABLE}:crates/formats/import/src/lib.rs` }, { label: 'Table strings', path: `${TABLE}:web/locales/en-US/table.json` }],
  }, 8),

  guide({
    path: 'pdf-export-fails', group: 'reference', title: 'Export fails',
    summary: 'What to check when exporting from a kit fails or gives an unexpected result: the kit’s export settings, where Kition writes the file, and the reasons an export can be refused.',
    body: [
      {
        heading: 'How export works',
        paragraphs: [
          'A kit exports from its **File** menu (in Doc, Sheet and Slide, the **File** tab). When a kit writes several formats, File › **Export** lists one row per format, such as **PDF…** or **PNG…**, and **More Export Options…**. Each row opens the export dialog. The formats and options (such as resolution, page range or quality) are the kit’s own; the kit’s Export page in these docs lists them.',
          'Read the message the kit shows when an export finishes or fails: it names the file it wrote, or the reason it could not.',
          'In Note, choose File › Export › **HTML…** or **PDF…**; by default the new file goes beside the note. In Table, choose File › Export › **CSV…** or **MD…** (Markdown), then **This table** or **All tables** under **Range**.',
        ],
      },
      {
        heading: 'Where the file goes',
        paragraphs: [
          'An export goes into the workspace, by default beside the document. An export never replaces an existing file: if the name is taken, Kition writes the new file under a free name, so look for the name the kit reports.',
        ],
      },
      {
        heading: 'Fix a failed export',
        steps: [
          'Read the reason the kit shows.',
          'If it says there is no space left on the disk, free some space and export again.',
          'If it says Kition is not allowed to write the file, check that you can write to the workspace folder.',
          'If it says Kition can’t reach its file service, wait a moment and export again.',
          'For a large export, reduce the range, the resolution or the number of pages, then export again.',
          'Save the document, restart Kition and try once more. If it still fails, report the kit, the format and the reason with **Report an issue** in Settings › About.',
        ],
      },
      {
        heading: 'When the exported file looks wrong',
        table: {
          caption: 'Unexpected export results',
          headers: ['Result', 'Check'],
          rows: [
            ['Wrong size or blurry', 'The resolution, size or quality options of the kit’s export'],
            ['Only part of the document', 'The page range or selection the kit exported'],
            ['Note PDF shows boxes instead of characters', 'The dialog warns that some characters have no glyph in the PDF fonts yet'],
            ['Note PDF shows formulas or Mermaid code', 'The dialog lists formulas, Mermaid diagrams and HTML blocks that the pages show as their source'],
            ['Note PDF shows labels instead of images', 'Images and embeds appear as labels in Note’s PDF'],
            ['Cannot find the file', 'The file name the kit reported, in the document’s folder'],
          ],
        },
      },
    ],
    related: ['kits/save-and-export', 'editor/export-document', 'tables/csv-export', 'file-wont-open'],
    sources: [kitFrame, { label: 'Export file handling', path: 'src/features/kits/kition/kitionFiles.ts' }, kitFailures, { label: 'Workspace picker', path: 'src/features/kits/kition/WorkspaceFilePicker.tsx' }, { label: 'Note export warnings', path: `${NOTE}:web/src/ExportPages.tsx` }, { label: 'Note export formats', path: `${NOTE}:kit.json` }, { label: 'Table export scopes', path: `${TABLE}:web/src/App.tsx` }],
  }, 9),
]
