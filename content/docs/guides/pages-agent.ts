import type { DocPage } from './types'
import { guide } from './guide'
import { CLI_INSTALL_PS1, CLI_INSTALL_SH, CLI_NODE, CLI_SYSTEMS_TEXT, CLI_MISSING_TEXT, CLI_VERSION, SDK_COMMIT, SDK_VERSION } from '../../kits/sdk-release'

// The published Kition SDK release (its tag's commit), the one the published @kition/cli was made from.
const SDK = `kition-sdk@${SDK_COMMIT}`

const src = {
  agentStrings: { label: 'Agent strings', path: 'src/i18n/locales/en-US/agent.json' },
  workspaceStrings: { label: 'Workspace strings (chat bar, drafts)', path: 'src/i18n/locales/en-US/workspace.json' },
  composer: { label: 'The message box of AI Chat', path: 'src/features/agent/components/AgentAiComposer.tsx' },
  contextMenu: { label: 'Add context menu', path: 'src/features/agent/components/AgentContextAddMenu.tsx' },
  slash: { label: 'Commands of the message box', path: 'src/features/agent/lib/agentSlashCommands.ts' },
  modelControl: { label: 'Agent and model menu', path: 'src/features/agent/components/AgentModelControl.tsx' },
  messageActions: { label: 'Actions on a message', path: 'src/features/agent/components/AgentMessageActions.tsx' },
  queue: { label: 'Queued messages', path: 'src/features/agent/lib/agentMessageQueue.ts' },
  queueList: { label: 'The queue above the message box', path: 'src/features/agent/components/AgentComposerQueue.tsx' },
  chatBar: { label: 'Chat bar and history', path: 'src/features/workspace/components/WorkspaceAgentTabBar.tsx' },
  chatHistory: { label: 'Search, pin, rename and delete chats', path: 'src/features/workspace/components/WorkspaceAgentHistory.tsx' },
  aiChoice: { label: 'Choose how to use AI', path: 'src/features/agent/components/AgentAiChoice.tsx' },
  modelPicker: { label: 'Chats, agents and models of a workspace', path: 'src/features/agent/hooks/useWorkspaceAgent.ts' },
  attachments: { label: 'Attachment limits', path: 'crates/kition-agent/src/attachments.rs' },
  sources: { label: 'Read-only local folders', path: 'crates/kition-agent/src/sources.rs' },
  composerFiles: { label: 'Files dropped into the message box', path: 'src/features/workspace/components/WorkspaceAgentPane.tsx' },
  agentLauncher: { label: 'Open AI Chat beside a kit\'s Ask Agent', path: 'src/features/workspace/components/WorkspaceAgentChrome.tsx' },
  accountAction: { label: 'What the message box offers for the Kition Account', path: 'src/features/agent/lib/hostedAccountAction.ts' },
  sidebarFooter: { label: 'Sidebar footer and the credit balance', path: 'src/features/workspace/components/WorkspaceScreenSidebar.tsx' },
  turn: { label: 'Turn step limit', path: 'crates/kition-agent/src/turn.rs' },
  conversation: { label: 'Agent timeline', path: 'src/features/agent/components/AgentConversation.tsx' },
  turnLog: { label: 'The steps of a turn', path: 'src/features/agent/components/AgentTurnLog.tsx' },
  turnSummary: { label: 'The line that sums up a turn', path: 'src/features/agent/lib/agentTurnSummary.ts' },
  turnError: { label: 'The card of a failed turn', path: 'src/features/agent/components/AgentTurnErrorCard.tsx' },
  turnChanges: { label: 'The change card', path: 'src/features/agent/components/AgentTurnChanges.tsx' },
  turnUndo: { label: 'Undo this turn', path: 'src/features/agent/lib/agentTurnUndo.ts' },
  planCard: { label: 'Plan card', path: 'src/features/agent/components/PlanCard.tsx' },
  kitTools: { label: 'Kit tools for the agent', path: 'crates/kition-agent/src/tools/kits.rs' },
  sharedKitTools: { label: 'Shared kit tools', path: 'crates/kition-kits/src/tools.rs' },
  catalog: { label: 'Agent tool catalog', path: 'crates/kition-agent/src/catalog.json' },
  editMode: { label: 'How the agent writes', path: 'src/features/agent/lib/agentKitEditMode.ts' },
  draftReview: { label: 'Draft review', path: 'src/features/kits/kition/KitDraftReview.tsx' },
  headlessDraft: { label: 'Review of an outside agent\'s draft', path: 'src/features/kits/kition/HeadlessDraftReview.tsx' },
  kitsDoc: { label: 'Kits in Kition Desktop', path: 'docs/kits.md' },
  historyStrings: { label: 'Version history strings', path: 'src/i18n/locales/en-US/history.json' },
  localAgents: { label: 'Settings › Local agents', path: 'src/features/settings/LocalAgentsSection.tsx' },
  localAgentList: { label: 'The agents Kition can start', path: 'crates/kition-agent/src/external/mod.rs' },
  localAgentLocate: { label: 'Where Kition looks for an agent', path: 'crates/kition-agent/src/external/locate.rs' },
  localAgentGuide: { label: 'What Kition tells an agent on this computer', path: 'crates/kition-agent/src/external/guide.rs' },
  localAgentCodex: { label: 'Codex in AI Chat', path: 'crates/kition-agent/src/external/codex.rs' },
  localAgentTerminal: { label: 'An agent in a terminal', path: 'crates/kition-agent/src/external/terminal.rs' },
  terminalPanel: { label: 'The terminal panel', path: 'src/features/agent/components/AgentTerminalPanel.tsx' },
  permissionCard: { label: 'The permission card', path: 'src/features/agent/components/AgentPermissionCard.tsx' },
  mcp: { label: 'MCP servers', path: 'crates/kition-agent/src/mcp.rs' },
  mcpStartup: { label: 'MCP servers load at startup', path: 'crates/kition-api/src/agent.rs' },
  settingsSections: { label: 'Settings sections', path: 'src/features/settings/sections/sectionRegistry.ts' },
  web: { label: 'Web fetch and article save', path: 'crates/kition-agent/src/tools/web.rs' },
  fetchPolicy: { label: 'Web fetch approvals', path: 'crates/kition-agent/src/tools/fetch_policy.rs' },
  hostedSearch: { label: 'Which providers search the web', path: 'crates/kition-ai/src/engine/types.rs' },
  execPolicy: { label: 'Shell command policy', path: 'crates/kition-agent/src/execpolicy.rs' },
  approvalCard: { label: 'Approval card', path: 'src/features/agent/components/AgentShellApprovalCard.tsx' },
  commonStrings: { label: 'Credits banner strings', path: 'src/i18n/locales/en-US/common.json' },
  creditsBanner: { label: 'Credits banner', path: 'src/app/ConsoleCreditsExhaustedBanner.tsx' },
  chatCreditsBanner: { label: 'Credits notice in the chat', path: 'src/features/agent/components/AgentCreditsBanner.tsx' },
  settingsStrings: { label: 'Settings strings', path: 'src/i18n/locales/en-US/settings.json' },
  cli: { label: 'The kition command line', path: `${SDK}:docs/sdk/cli.md` },
  sdkAgent: { label: 'kition mcp and drafts', path: `${SDK}:docs/sdk/agent.md` },
  claudePlugin: { label: 'The Claude Code plug-in', path: `${SDK}:plugins/claude-code/kition-kits/README.md` },
  dshPlugin: { label: 'The DeepSeek Harness plug-in', path: `${SDK}:plugins/deepseek-harness/kition-kits/README.md` },
}

export const DOCS_AGENT: DocPage[] = [
  guide({
    path: 'agent/agent-basics',
    group: 'agent',
    title: 'Chat with the agent',
    summary: 'Open AI Chat, start and find chats, point the agent at documents, folders and files, pick a model, and stop a run.',
    body: [
      {
        heading: 'What the agent is',
        paragraphs: [
          'Kition Desktop has an AI agent built in, **Kition Agent**. It works on the files of the workspace you have open, and it edits kit documents with the same commands the kit menus run. You see each step it takes, and you can stop it at any time.',
          'Kition Agent needs a model. Use **Kition Cloud** (sign in with a Kition Account and pay with Kition credits) or connect your own provider in **Settings › Models & providers**. Until one is set up, AI Chat asks you to **Choose how to use AI**: a Kition account, your own API key, or an agent on this computer. After **Not now**, the message box shows **Configure a model** or **Sign in to use Kition Cloud**.',
          'AI Chat can also run an agent that is installed on this computer, such as Codex or Claude Code, with its own model and sign-in. See [Use Codex, Claude Code, Gemini or Grok in AI Chat](/docs/agent/local-agents). The rest of this page is about Kition Agent.',
        ],
      },
      {
        heading: 'Start a chat',
        steps: [
          'Choose **Open AI Chat** in the top bar. While a kit document is in front, choose **Ask Agent** in the kit\'s own top bar instead; it opens the same chat. With no document open, the home screen has **Ask the agent**. The chat opens beside your documents; **Collapse AI Chat** hides it again.',
          'Check the agent and model shown in the message box. Click them to open the menu, type in **Search models** if the list is long, and pick one.',
          'Type your request in the box that reads "Ask anything, @ to reference a document, / for commands". An empty chat also offers a few ways to start; choosing one fills the box and sends nothing.',
          'Press Enter to send.',
          'Watch the steps appear in the chat. While the agent works, the send button becomes **Stop**.',
          'Read what changed on the card under the reply. See [Review what the agent changed](/docs/agent/review-changes).',
        ],
      },
      {
        heading: 'Keys and commands of the message box',
        table: {
          caption: 'Keys and commands; type `/help` to see them in the app',
          headers: ['Key or command', 'What it does'],
          rows: [
            ['Enter', 'Sends the message. While the agent works, it queues the message.'],
            ['Shift+Enter', 'Starts a new line.'],
            ['⌘Enter on macOS, Ctrl+Enter on Windows and Linux', 'While the agent works, puts the message first in the queue.'],
            ['Esc', 'Stops the agent.'],
            ['↑ in an empty box', 'Brings back your last message.'],
            ['`@`', 'Finds a document to reference.'],
            ['`/new`, `/history`', 'Starts a new chat; opens the earlier ones.'],
            ['`/model`, `/draft`', 'Opens the agent and model menu; switches how the agent writes to documents.'],
            ['`/compare`', 'Compares the latest changes with the version before.'],
          ],
        },
      },
      {
        heading: 'Give the agent context',
        paragraphs: [
          'The agent can search and read the workspace by itself, but it works faster and more accurately when you point it at what matters. The document in front is attached to your message by itself, and changes when you switch tabs. If the task is about something else, remove it from the message box; it stays out until you switch to another document. Documents you add yourself stay, whichever tab is in front.',
        ],
        table: {
          caption: 'Ways to add context to a message',
          headers: ['How', 'What it adds'],
          rows: [
            ['Type `@` in the message box', 'A reference to a document of the workspace. The menu lists what is selected, open and recent, and searches every document as you type.'],
            ['**Add context** (the plus sign) › **Add current document**', 'The document in the active tab.'],
            ['**Add context** › **Workspace document**', 'Another document from this workspace.'],
            ['**Add context** › **Local folder**', 'A folder outside the workspace, marked "Read only". The agent can list, read and search it (and read its Git history) but never changes it. Up to 8 folders per chat.'],
            ['Drop or paste files into the message box', 'The files are copied into the workspace\'s `attachments` folder and attached to the message.'],
            ['**Add to chat** or **Add to new chat** on a file-tree item', 'A reference to that file in the current chat or in a new one.'],
          ],
        },
      },
      {
        heading: 'Limits on attached files',
        bullets: [
          'At most 4 attached files are read per message.',
          'Images (PNG, JPEG, GIF, WebP, BMP, SVG) go to the model as images, up to 5 MB each.',
          'PDF, DOCX and PPTX files go to the model as extracted text. Text longer than 256 KB is cut, and the model is told so.',
          'Other files, XLSX included, go by name only: their content is not extracted.',
          'A source file larger than 50 MB is not read.',
        ],
        note: {
          kind: 'warn',
          body: 'Whatever you attach, and whatever the agent reads, is sent to the model provider you chose. Attach only what the task needs.',
        },
      },
      {
        heading: 'Manage chats',
        bullets: [
          '**New chat** starts a separate conversation in a new chat tab. Several chats can run at the same time.',
          '**View history** opens **Agent history**, the chats of this workspace: pinned ones first, then Today, Previous 7 days and Older. "Search chats..." looks in their titles and messages. Click a chat to open it again.',
          'Each chat in the history has **Pin**, **Rename** and **Delete**. For a few seconds after **Delete** you can choose **Undo**. Deleting a chat does not change the documents it worked on.',
          '**Close chat** removes a tab from the chat bar. The chat stays in history.',
          'Under a reply, **Branch into a new chat from here** continues from that point in a second chat, and **Regenerate** asks for the reply again. **Edit and resend** on your own message replaces it and the replies after it; files the agent already changed stay changed.',
          'Chats are kept in Kition\'s data folder and copied into the workspace\'s hidden `.kition/agents/` folder, so a copy of the workspace carries its chats, their names and their pins with it. Deleting a chat removes its messages from both places; only a mark without a title or text stays. Another computer removes them when Kition opens the workspace there with that mark. A separate copy of the workspace, or a chat that branched from this one, can still hold the messages. Chats can contain document text and tool output, so treat workspace copies as sensitive.',
        ],
      },
      {
        heading: 'Stop a run',
        paragraphs: [
          'Choose **Stop** to end the current run. Stop does not undo what already happened: a saved edit, a written file or a finished command stays. Use **Undo this turn** on the change card, or **Version history** on the document, to take an edit back.',
          'The model choice is not stored per chat. Picking a model in the message box saves it as your current model, and every chat with Kition Agent uses it from the next message on. See [Switch the model](/docs/providers/switch-default-model).',
        ],
      },
    ],
    related: ['agent/review-changes', 'agent/agent-tool-calls', 'agent/local-agents', 'agent/agent-permissions', 'providers/switch-default-model'],
    sources: [src.workspaceStrings, src.agentStrings, src.composer, src.modelControl, src.slash, src.contextMenu, src.messageActions, src.chatBar, src.chatHistory, src.aiChoice, src.agentLauncher, src.attachments, src.sources, src.composerFiles, src.modelPicker],
  }, 1),

  guide({
    path: 'agent/agent-tool-calls',
    group: 'agent',
    title: 'Read the agent\'s steps',
    summary: 'How the agent works through kit commands, how to read its plan, its steps and an error, and the 40-step limit of a turn.',
    body: [
      {
        heading: 'The agent uses the kits\' own commands',
        paragraphs: [
          'Every kit has a list of commands: the actions behind its menus and buttons. The agent edits a kit document by running those same commands on the same engine. For each kit it has tools to inspect a file (with a rendered preview where the kit draws one), to search the kit\'s commands, to run a list of commands in order, and to check the document for problems such as broken references or overflowing text. A few commands only work from the editor, because they need your pointer or a window.',
          'If one step of a run fails, Kition tries to take back the steps before it. Now and then a step cannot be taken back, for example when you were editing at the same time; the agent is then told which steps stayed, or that it is not known.',
          'The agent edits a kit document in its editor, and you watch the change happen. A document that it only reads opens out of your sight. One that it changes or makes gets a tab, which comes to the front only when no other tab is open. A document you closed stays closed, also when the agent edits it, unless you ask to see it. It changes notes the same way, through the Note kit\'s commands.',
        ],
      },
      {
        heading: 'Read a run step by step',
        steps: [
          'Send a request. The chat shows "Thinking…", and then one line that says what the agent is doing, for example "Editing Launch.kslide…".',
          'If the agent makes a plan, a **Plan** card shows the count, for example "5 steps · 2 done · 1 in progress · 2 pending". The plan is for your information; it does not wait for your approval.',
          'When the turn ends, the line sums it up, for example "Looked at 2 files and ran 6 Slide commands", with the time it took and how many steps failed. Click the line to see every step.',
          'Open a step to see its **Input**, its **Output** and, if it failed, its **Error**. **Raw data** shows exactly what was sent and received.',
          'When the turn changed documents, a card under the reply lists them. See [Review what the agent changed](/docs/agent/review-changes).',
          'Check the result in the document itself, and in **Version history**, where an agent edit is recorded as "Edited by the agent".',
        ],
      },
      {
        heading: 'Messages you may see',
        table: {
          caption: 'Timeline messages and what they mean',
          headers: ['Message', 'Meaning'],
          rows: [
            ['Used MCP server: tool (for example "Used MCP tracker: list_issues")', 'A tool from an MCP server you configured. See [Connect MCP servers](/docs/agent/mcp-setup).'],
            ['Retrying in 8s (2/5)', 'A network or provider error; the agent tries again by itself. The reason is shown, for example "Connection timed out" or "AI backend is temporarily busy".'],
            ['Failed after …', 'The turn ended with an error. The card says why, what was already done (those changes stay) and what did not run. **Retry** sends the same request again; **Copy error** copies the message.'],
            ['Completion not confirmed', 'The connection ended before the run reported it finished. Check what was saved, then choose **Continue** to go on from there.'],
            ['Stopped after the most model steps a turn may take', 'The turn used its 40 model steps. Narrow the task or say what to do next.'],
            ['Task stopped', 'You chose **Stop**.'],
          ],
        },
      },
      {
        heading: 'A turn has at most 40 model steps',
        paragraphs: [
          'One message from you starts a turn. In a turn, the model may ask for tools and read their results up to 40 times. When it reaches that limit, the turn stops with the message above. Large jobs work better split into several messages: first an inventory, then the edits, then a check.',
        ],
      },
      {
        heading: 'What the timeline does not do',
        paragraphs: [
          'You cannot retry, edit or skip a single step from the timeline. To correct a step, send a new message, or stop the run and start again. A step marked complete means the tool reported success; look at the document before you rely on it.',
        ],
      },
    ],
    related: ['agent/agent-basics', 'agent/review-changes', 'agent/agent-permissions', 'kits/version-history'],
    sources: [src.agentStrings, src.conversation, src.turnLog, src.turnSummary, src.turnError, src.planCard, src.kitTools, src.sharedKitTools, src.turn, src.kitsDoc],
  }, 2),

  guide({
    path: 'agent/review-changes',
    group: 'agent',
    title: 'Review what the agent changed',
    summary: 'Read the change card under a reply, compare or undo one turn, merge or discard a draft, and queue your next messages while the agent works.',
    body: [
      {
        heading: 'The change card',
        paragraphs: [
          'When a turn ends and the agent changed documents, a card appears under the reply with one row per document. A row names the document, the places that changed (for example "Slide 1 · 3 changes") and what was done to it.',
        ],
        table: {
          caption: 'Buttons on a row of the change card',
          headers: ['Button', 'What it does'],
          rows: [
            ['**Locate**', 'Opens the document and shows where the agent changed it.'],
            ['**Compare**', 'Opens the document\'s version history on this turn, with the document before and after it.'],
            ['**Undo this turn**', 'Puts this document back to how it was before the turn.'],
            ['**Review**, **Discard draft**', 'In place of the two above when the agent worked in a draft. See “When the agent writes a draft”.'],
          ],
        },
      },
      {
        heading: 'See everything this chat changed',
        bullets: [
          'Above the message box, a line such as "3 documents changed in this chat" opens a list of all of them, each with **Locate**.',
          'Type `/compare` in the message box to compare the latest change with the version before it.',
          'In the document, **Version history** marks the agent\'s versions "Edited by the agent". They stay there after you close the chat. See [Version history](/docs/kits/version-history).',
        ],
      },
      {
        heading: 'Undo one turn',
        steps: [
          'On the change card, find the document you want to take back.',
          'Choose **Undo this turn**. Kition restores the version from before the turn as one new change.',
          'If you want the agent\'s work back after all, undo once in the document.',
          'A turn that changed several documents has one row for each. Undo each of them on its own row.',
        ],
        note: {
          kind: 'info',
          body: 'It works only while the document is exactly as the turn left it, so it never removes your own work.',
        },
      },
      {
        heading: 'When a turn cannot be undone',
        table: {
          caption: 'What the change card says instead',
          headers: ['Message', 'What to do'],
          rows: [
            ['You edited this document after the AI; compare instead.', 'Choose **Compare**, and take back by hand what you do not want.'],
            ['The AI changed this document again later; compare instead.', 'Choose **Compare**, or restore a version from before both turns in **Version history**.'],
            ['Another agent changed this document between this session\'s edits; compare instead.', 'Choose **Compare**, and take back by hand what you do not want.'],
            ['No version from before this turn was kept, so it cannot be undone here.', 'Ask the agent to undo its last steps while the document is open, or change it back by hand.'],
            ['This document could not be opened, so this turn cannot be undone here.', 'Check whether the file was moved, renamed or deleted.'],
          ],
        },
      },
      {
        heading: 'When the agent writes a draft',
        paragraphs: [
          'By default the agent changes the open document (**Edit directly**). With **Draft first**, it works in a draft and the document stays as it is. You choose under **How the agent writes** in **More options** of the message box, with `/draft`, or in **Settings › Local agents**.',
          'For a draft, the change card says "In a draft: the document stays as it was until you merge it." **Review** compares the document with the draft, and there you choose **Merge** or **Discard**. **Discard draft** on the card drops the draft as it is now. If the document is not open and the agent has changed its draft since Kition last listed it, the draft stays and opens for you to review. Only a person merges a draft: the agent has no tool for it. See [Edit directly or draft first](/docs/agent/plan-mode).',
        ],
      },
      {
        heading: 'Queue messages while the agent works',
        paragraphs: [
          'You do not have to wait for a turn to end. A message you send while the agent works goes into a queue above the message box ("2 queued"). It does not reach the turn that is running; it starts the next one. To change direction at once, choose **Stop** and send a new message.',
        ],
        bullets: [
          'Press Enter to add the message to the queue. ⌘Enter on macOS, or Ctrl+Enter on Windows and Linux, puts it first.',
          'Each time a turn ends, the first message in the queue is sent.',
          'Edit or remove a waiting message with the buttons beside it.',
          'After **Stop** or an error, the queue waits: "Waiting for you: send one to go on". Choose **Send now** on the message you want.',
          'The queue is not saved. Closing Kition Desktop empties it. If you open another workspace in the window, the waiting messages go back into the message box of their chat.',
        ],
      },
      {
        heading: 'Changes by an agent on this computer',
        paragraphs: [
          'Codex, Gemini and Grok edit the open document directly, and their turns end with the same change card. For Claude Code and Codex (terminal), a card such as "What Claude Code changed in this session" appears when the session in the terminal ends.',
          'The cards list what the agent changed with Kition\'s tools, not files it wrote by other means. **Version history** also has these edits, marked "Edited by the agent".',
        ],
      },
    ],
    related: ['agent/plan-mode', 'agent/agent-tool-calls', 'agent/local-agents', 'kits/version-history'],
    sources: [src.turnChanges, src.turnUndo, src.terminalPanel, src.agentStrings, src.queue, src.queueList, src.slash, src.editMode, src.historyStrings, src.kitsDoc],
  }, 3),

  guide({
    path: 'agent/plan-mode',
    group: 'agent',
    title: 'Edit directly or draft first',
    summary: 'Choose whether the agent edits open kit documents directly or in a draft, and review, merge or discard the draft it leaves for you.',
    body: [
      {
        heading: 'Two ways the agent edits kit documents',
        paragraphs: [
          'Open **More options** in the message box and find **How the agent writes**. It has two settings, and Kition remembers your choice on this computer. The same setting is in **Settings › Local agents**, and typing `/draft` in the message box switches it. Your choice counts from the next message you send.',
        ],
        table: {
          caption: 'How the agent writes: Edit directly and Draft first',
          headers: ['Setting', 'What happens', 'How you take it back'],
          rows: [
            ['**Edit directly** (the default)', '"The agent edits open kit documents directly; you can undo its edits." You see each change as it happens.', '**Undo this turn** on the change card, or a version from **Version history**. Your own Undo (Cmd/Ctrl+Z) takes back your edits, not the agent’s.'],
            ['**Draft first**', '"The agent edits a draft of open kit documents; you review it and merge or discard it." The document stays as it is.', 'Choose **Discard**, or undo the merge.'],
          ],
        },
      },
      {
        heading: 'Review a draft',
        steps: [
          'Set **How the agent writes** to **Draft first**, then send your request.',
          'While the agent works, the document shows "The agent is editing a draft of this document" and its tab is marked **Draft**. The document itself does not change. Keep it open: the draft lives in its editor.',
          'When the agent is done, the banner reads "The agent\'s draft is ready for review". Choose **Review**.',
          'Compare **Document now** with **With the draft merged**. The review counts the objects added, changed and removed, lists them, and shows text changes.',
          'Choose **Merge** to apply the draft, or **Discard** to drop it.',
          'If you change your mind after merging, undo once: it takes the whole merge back.',
        ],
      },
      {
        heading: 'Rules that always apply',
        bullets: [
          'Only you can merge or discard a draft. The agent can say a draft is ready, or take it back to keep working, but it has no tool that merges.',
          'Only you see the draft until you merge it.',
          'In a document of a kit, the agent does not write over your change: if you edit it while the agent is working, its write is refused instead of replacing your edit.',
          'The setting is for Kition Agent. Codex, Claude Code, Gemini and Grok in AI Chat are told to edit the document itself. See [Use Codex, Claude Code, Gemini or Grok in AI Chat](/docs/agent/local-agents).',
          'The plan card in the chat is information only. It never pauses the run; drafts and command approvals are what hold changes back.',
        ],
      },
      {
        heading: 'When to use which',
        paragraphs: [
          'Whichever setting you use, Kition records the result in **Version history**. A direct edit appears there as "Edited by the agent", so you can restore the version from before it even after you have closed and reopened the document. A file that needs a password to open has no versions: make a copy of it before the agent edits it.',
          'Use **Edit directly** for small, visible changes that you will check at once: fixing a table, renaming headings, filling cells. Use **Draft first** for large or risky changes, such as restyling a whole deck or restructuring a long document, where you want to compare before and after first.',
          'Drafts made by agents outside Kition Desktop are reviewed in a similar panel. See [Use Kition\'s files from Claude Code, Codex or Cursor](/docs/agent/external-agents).',
        ],
      },
    ],
    related: ['agent/review-changes', 'agent/agent-basics', 'agent/external-agents', 'kits/version-history'],
    sources: [src.agentStrings, src.settingsStrings, src.editMode, src.workspaceStrings, src.draftReview, src.sharedKitTools, src.kitsDoc],
  }, 4),

  guide({
    path: 'agent/local-agents',
    group: 'agent',
    title: 'Use Codex, Claude Code, Gemini or Grok in AI Chat',
    summary: 'Run an agent that is installed on this computer inside AI Chat: what to install, how to choose it, sign-in, models and permissions, and what to do when Kition does not find it.',
    body: [
      {
        heading: 'What it does',
        paragraphs: [
          'If you already use Codex, Claude Code, Gemini or Grok on this computer, AI Chat can run it in place of Kition Agent. It works in your workspace folder, and Kition gives it the tools of the kits, so it edits your documents with the kits\' own commands while you watch.',
          'The agent keeps its own sign-in, its own model and its own bill. It uses no Kition credits and none of the keys in **Settings › Models & providers**. You do not need to install the `kition` command line for it.',
        ],
      },
      {
        heading: 'What must be installed',
        table: {
          caption: 'Agents Kition can run in AI Chat',
          headers: ['Agent', 'Runs as', 'Program Kition looks for', 'Sign in from a terminal'],
          rows: [
            ['Codex', 'Chat, or its own command line as **Codex (terminal)**', '`codex`', '`codex login`'],
            ['Claude Code', 'Its own command line in a terminal', '`claude`', 'Start `claude` and follow it'],
            ['Gemini', 'Chat, through Antigravity\'s command line', '`agy`', 'Start `agy` and follow it'],
            ['Grok', 'Chat', '`grok`', '`grok login`'],
          ],
        },
        paragraphs: [
          'An agent that runs as a chat shows its steps in AI Chat, like Kition Agent. An agent that runs in a terminal opens its own command line in the chat panel, and you type to it there.',
        ],
      },
      {
        heading: 'Choose an agent',
        steps: [
          'Install the agent and sign in to it in a terminal, as its maker describes.',
          'Open Kition Desktop. If it was already open when you installed the agent, quit it and open it again.',
          'Open **AI Chat** and click the agent and model in the message box. Under **On this computer**, choose the agent. One that is not installed has an **Install** link in its place, which opens the maker\'s install page.',
          'Send your message, or type in the terminal.',
        ],
        note: {
          kind: 'info',
          body: 'A chat stays with its agent once it has a message. If you choose another agent, AI Chat says that this starts a new chat: **Start** opens it, with your unsent message, folders and documents, and **Cancel** keeps you in this one. New chats then start with the agent you chose last.',
        },
      },
      {
        heading: 'Settings › Local agents',
        bullets: [
          '**Default agent**: the agent new chats start with.',
          '**How the agent writes**: **Edit directly** or **Draft first**. It is a setting of Kition Agent; an agent on this computer is told to edit the document itself.',
          '**Agents**: every agent Kition can run, with the place of its program, or "Not installed" and **Install**.',
          '**Test connection** starts the agent without asking its model anything, and says "Ready" or what went wrong. For an agent in a terminal it only asks the program for its version, so it does not check the sign-in.',
          'The copy button beside an agent copies its sign-in command for you to run in a terminal.',
        ],
      },
      {
        heading: 'Work in the terminal panel',
        paragraphs: [
          'For Claude Code and Codex (terminal), the panel shows whether the agent is **Working**, **Waiting** for you or **Exited**. **Document path** types the path of the open document for you, **Copy** copies text, **Stop** sends Ctrl-C, and **Restart** starts the agent again. When you say "this document", the agent can ask Kition which one is open.',
          'What you type there stays in that agent\'s own history. Kition does not keep it as a chat.',
        ],
      },
      {
        heading: 'Permissions',
        bullets: [
          'The agent follows its own rules for commands and files. Kition\'s approval rules in [Approve the agent\'s commands and fetches](/docs/agent/agent-permissions) do not apply to it.',
          'In a chat, a card reads "Codex asks for permission" (or the agent\'s name) and waits for you. Codex offers **Allow once**, **Allow for this conversation** and **Reject**; Gemini and Grok show their own choices. A request you do not answer within 10 minutes is rejected.',
          'In a terminal, the agent asks in the terminal.',
          'An agent runs as a program with your account\'s permissions, and sends what it reads to its own provider.',
        ],
      },
      {
        heading: 'What differs from Kition Agent',
        table: {
          caption: 'Kition Agent and an agent on this computer',
          headers: ['What', 'Kition Agent', 'Agent on this computer'],
          rows: [
            ['Model', 'Chosen in the message box', 'Chosen in the agent\'s own settings'],
            ['Pays', 'Kition credits or your provider key', 'Your account with the agent\'s maker'],
            ['Draft first', 'Yes', 'No, it edits the open document'],
            ['Change card and **Undo this turn**', 'Yes', 'Yes, for edits made with Kition\'s tools. For an agent in a terminal, when its session ends'],
            ['Attached files', 'Images, and the text of PDF, DOCX and PPTX', 'Images only. Mention a document with `@` and the agent opens it itself'],
            ['**Local folder**', 'Read only', 'In a chat, the agent gets the folder\'s path and is told to write nothing in it. In a terminal, give it the path yourself'],
          ],
        },
      },
      {
        heading: 'When Kition does not find the agent',
        paragraphs: [
          'Kition looks for the program on your `PATH`, including the one your terminal sets up, and then in the usual install folders, such as `~/.local/bin`, `/opt/homebrew/bin`, `/usr/local/bin` and the folders of the common Node.js version managers. An alias in your shell does not count, and there is no setting for the path.',
        ],
        steps: [
          'In a terminal, run the program with `--version`, for example `codex --version`. If that fails, the agent is not installed, or its folder is not on your `PATH`.',
          'Quit Kition Desktop and open it again. It reads your terminal\'s `PATH` once each time it runs.',
          'Open **Settings › Local agents**. The row shows the place of the program Kition found.',
          'Choose **Test connection**. If the answer is about signing in, run the sign-in command in a terminal, then try again.',
        ],
      },
    ],
    related: ['agent/agent-basics', 'agent/review-changes', 'agent/external-agents', 'agent/agent-permissions'],
    sources: [src.localAgents, src.sources, src.localAgentList, src.localAgentLocate, src.localAgentGuide, src.localAgentCodex, src.localAgentTerminal, src.terminalPanel, src.permissionCard, src.modelControl, src.agentStrings, src.settingsStrings],
  }, 5),

  guide({
    path: 'agent/external-agents',
    group: 'agent',
    title: 'Use Kition\'s files from Claude Code, Codex or Cursor',
    summary: 'Give an agent outside the app Kition\'s tools for documents, sheets, decks and the other kits, with one command or a plug-in, and review its drafts.',
    body: [
      {
        heading: 'How it works',
        paragraphs: [
          'An agent you use outside Kition Desktop can open, edit and check the same files with the same kits. The `kition` command line runs the kits without a window and offers their tools to your agent as an MCP server for one folder. Kition Desktop does not have to be running, and the agent cannot reach files outside that folder with these tools.',
          'The first time the agent opens a file of a kit that is not installed yet, `kition` downloads that kit from npm into `~/.kition/kits`. Every agent on the computer shares it from then on.',
          `The released \`kition\` (\`@kition/cli\` ${CLI_VERSION}, from Kition SDK ${SDK_VERSION}) runs on ${CLI_SYSTEMS_TEXT}${CLI_MISSING_TEXT ? `; ${CLI_MISSING_TEXT}` : ''}. The npm install needs Node.js ${CLI_NODE} or later. Without Node.js, its install script puts \`kition\` in the \`.kition/bin\` folder of your home folder: \`${CLI_INSTALL_SH}\` on macOS and Linux, \`${CLI_INSTALL_PS1}\` in PowerShell on Windows.`,
          'To run Codex or Claude Code inside Kition Desktop instead, you need none of this. See [Use Codex, Claude Code, Gemini or Grok in AI Chat](/docs/agent/local-agents).',
        ],
      },
      {
        heading: 'Set it up',
        paragraphs: [
          'With Kition Desktop, open **Settings › AI apps**, run the line it shows for Claude Code, Codex or Cursor once in a terminal, restart that app and open the folder it should work in. This registers Kition for your user account, in every folder, and you need neither npm nor the steps below. **Use kition in a terminal** on that page lets you type the `kition` commands of this guide.',
          'Without Kition Desktop:',
        ],
        steps: [
          'Install the command line: `npm install -g @kition/cli`.',
          'Open a terminal in the folder you want the agent to work in. It can be the folder you open as a workspace in Kition Desktop.',
          'Register `kition` with your agent: `kition agent add claude`, `kition agent add codex` or `kition agent add cursor`. The command prints exactly what it ran or wrote.',
          'Start your agent in that folder and ask it to open or edit a file, for example "Make a five-slide deck from notes.md as deck.pptx".',
          'Check what is registered with `kition agent list`. In Claude Code, `/mcp` shows whether the server started. If something does not work, run `kition doctor`. `kition agent remove` with the agent\'s name takes it out again.',
        ],
        code: {
          lang: 'sh',
          body: 'npm install -g @kition/cli\ncd "$HOME/Documents/My workspace"\nkition agent add claude    # or: codex, cursor\nkition agent list',
        },
      },
      {
        heading: 'Where each agent is registered',
        table: {
          caption: 'What kition agent add does',
          headers: ['Agent', 'Registration when you run it without --scope'],
          rows: [
            ['Claude Code', 'For this folder only (Claude Code\'s `local` scope). `--scope user` registers it for every folder.'],
            ['Codex', 'For the user: Codex keeps MCP servers per user only. It then edits the folder you start Codex in.'],
            ['Cursor', '`.cursor/mcp.json` in this folder; other servers in the file are kept. `--scope user` writes `~/.cursor/mcp.json`.'],
            ['Any other MCP client', 'Not covered by `kition agent add`. Set `kition mcp --workspace <folder>` as the command of a stdio server in the client\'s own settings.'],
          ],
        },
        links: [
          { label: 'Kition in Claude Code', href: '/agents/claude-code' },
          { label: 'Kition in Codex', href: '/agents/codex' },
          { label: 'Kition in Cursor', href: '/agents/cursor' },
          { label: 'Kition in any MCP client', href: '/agents/mcp' },
        ],
      },
      {
        heading: 'The plug-ins',
        bullets: [
          '**Claude Code**: the plug-in `kition-kits` starts the same server with one set of tools for every kit, adds an editing skill for each kit, and adds commands for your drafts, such as `/kition-kits:drafts-list` and `/kition-kits:drafts-merge`. You install it from a copy of the kition-sdk repository. It runs on macOS and Linux; on Windows, use `kition agent add claude`.',
          '**DeepSeek Harness**: the plug-in `@kition/dsh-kits` brings its own `kition` and opens the kits\' editors in the sidebar. See [Kition in DeepSeek Harness](/agents/deepseek-harness).',
        ],
        code: {
          lang: 'sh',
          body: '# The Claude Code plug-in, in a copy of kition-sdk\nclaude plugin marketplace add ./plugins/claude-code\nclaude plugin install kition-kits@kition',
        },
      },
      {
        heading: 'Let the agent work in drafts',
        paragraphs: [
          'The agent changes files directly unless it asks for a draft. Tell it to work in a draft, or make drafts the rule: register the server by hand with the `--drafts` option, for example `claude mcp add kition -- kition mcp --drafts --workspace "$PWD"`.',
          'A draft is kept in the folder\'s hidden `.kition/data/` folder. The file itself does not change until you merge, and merging is not a tool the agent has.',
        ],
      },
      {
        heading: 'Review the draft',
        steps: [
          'Open the same folder as a workspace in Kition Desktop.',
          'In the file tree, a file with a waiting draft has a **Draft** badge: "An agent\'s draft of this file is waiting for your review". Click it.',
          'The panel "Review the agent\'s draft of …" compares **Document now** with **With the draft merged**. Some kits compare by summary and preview only, not object by object. If Kition says that it needs the kit\'s program to compare, download it in **Settings › Kits**, then choose **Compare again**.',
          'Choose **Merge** to write the draft into the file, or **Discard** to drop it.',
          'If the file changed after the agent started its draft, Kition warns you, and the button becomes **Merge and replace**: merging replaces those changes with the draft.',
          'If the file has unsaved edits in an open tab, the merge is refused. Save or discard those edits first.',
        ],
      },
      {
        heading: 'Review the draft in a terminal',
        paragraphs: [
          'You can also list, compare, merge and discard drafts without Kition Desktop. Run the commands in the folder the agent worked in.',
        ],
        code: {
          lang: 'sh',
          body: 'kition mcp drafts list --workspace .\nkition mcp drafts compare Launch.pptx --workspace .\nkition mcp drafts merge Launch.pptx --workspace .    # or: discard',
        },
      },
      {
        heading: 'When the file is also open in Kition Desktop',
        paragraphs: [
          'An outside agent writes to the file on disk, not to your open tab. Kition Desktop notices the new version of the file. Save your own edits before you let the agent work, and do not edit the same file in both places at once.',
        ],
      },
    ],
    related: ['agent/local-agents', 'agent/plan-mode', 'agent/mcp-setup', 'agent/agent-permissions'],
    sources: [src.cli, src.sdkAgent, src.claudePlugin, src.dshPlugin, src.headlessDraft, src.workspaceStrings, src.settingsStrings, src.kitsDoc],
  }, 6),

  guide({
    path: 'agent/mcp-setup',
    group: 'agent',
    title: 'Connect MCP servers',
    summary: 'Give the built-in agent extra tools by listing MCP servers in ~/.kition/mcp.toml; Kition Desktop has no settings pane for them.',
    body: [
      {
        heading: 'Where MCP servers are configured',
        paragraphs: [
          'The built-in agent can use tools from MCP servers you run or subscribe to. Settings does not include an MCP pane. You list the servers in a text file, `mcp.toml`, in the `.kition` folder of your home folder: `~/.kition/mcp.toml` (on Windows, `%USERPROFILE%\\.kition\\mcp.toml`). If the environment variable `KITION_CONFIG_DIR` is set, Kition reads `mcp.toml` from that folder instead.',
          'Kition reads the file when it starts and connects every enabled server. After you edit the file, quit Kition Desktop and open it again.',
        ],
      },
      {
        heading: 'Add a server',
        steps: [
          'Create the folder `~/.kition` if it does not exist, and create or open `mcp.toml` in a text editor.',
          'Add one `[[server]]` block per server, as in the example below. Set `enabled = true`; a server without it is not connected.',
          'Save the file, then quit and reopen Kition Desktop.',
          'Ask the agent to use the server, for example "List the open issues in the tracker". Open the line that sums up the turn to see its calls, for example "Used MCP tracker: list_issues".',
        ],
        code: {
          lang: 'toml',
          body: '# A server Kition starts as a local program (stdio)\n[[server]]\nname = "files"\ntransport = "stdio"\nenabled = true\ncommand = "/usr/local/bin/my-mcp-server"\nargs = ["--root", "/Users/me/Projects"]\nenv = { LOG_LEVEL = "warn" }\n\n# A server Kition reaches over HTTP (Streamable HTTP)\n[[server]]\nname = "tracker"\ntransport = "streamable_http"\nenabled = true\nurl = "https://mcp.example.com/mcp"\nheaders = { Authorization = "Bearer YOUR_TOKEN" }',
        },
      },
      {
        heading: 'The fields of a server',
        table: {
          caption: 'Fields of a [[server]] entry in mcp.toml',
          headers: ['Field', 'Used with', 'Meaning'],
          rows: [
            ['`name`', 'both', 'Required. No spaces, `/`, `\\`, `:` or `__`. Tool names start with it.'],
            ['`transport`', 'both', '`stdio` or `streamable_http`.'],
            ['`enabled`', 'both', '`true` to connect the server. Leaving it out means `false`.'],
            ['`command`', 'stdio', 'Required. The program to start: its full path, or its name, such as `npx`. Kition looks for a name on the `PATH` of your terminal and in the usual install folders.'],
            ['`args`', 'stdio', 'A list of arguments for the program.'],
            ['`env`', 'stdio', 'Environment variables for the program.'],
            ['`url`', 'streamable_http', 'Required. The server\'s MCP address.'],
            ['`headers`', 'streamable_http', 'HTTP headers sent with each request, for example a token.'],
          ],
        },
      },
      {
        heading: 'How MCP tools behave',
        bullets: [
          'Each tool is offered to the agent as `server__tool`, for example `tracker__list_issues`, and shown in the chat as "Used MCP tracker: list_issues".',
          'Kition waits up to 15 seconds for a server to connect and up to 60 seconds for one tool call.',
          'A server that fails to connect in time is skipped, and its tools are not offered. The other servers still connect. A server that ends later is started again when you send your next message.',
          'Kition does not ask before an MCP tool call. A stdio server runs as a program with your account\'s permissions.',
        ],
        note: {
          kind: 'warn',
          body: 'Values in `env` and `headers` are stored as plain text in `mcp.toml`. Connect only servers you trust, give them tokens with the least access that works, and keep the file out of shared folders.',
        },
      },
      {
        heading: 'When a server\'s tools do not appear',
        paragraphs: [
          'Kition does not show the state of MCP servers anywhere in the app. If the agent says it has no such tool, work through the checks below. Remember that the whole file is read at once: a TOML syntax error anywhere in `mcp.toml`, such as a missing quote, means no server from the file is connected. Kition then writes the warning "failed to load MCP servers" to its log, `desktop-api.log` in the logs folder (on macOS `~/Library/Logs/Kition`).',
          'Kition throws away what a stdio server prints as errors, so a server that crashes on start fails silently. Run the same command with the same arguments in a terminal first; if it exits at once there, it will not work in Kition either.',
        ],
        steps: [
          'Open `mcp.toml` and check that each block starts with `[[server]]`, that every text value is in double quotes, and that `enabled = true` is present.',
          'Check that `transport` is exactly `stdio` or `streamable_http`, and that a stdio server has `command` and an HTTP server has `url`.',
          'Run the stdio command in a terminal, or open the HTTP address with its token, to make sure the server itself works.',
          'Quit Kition Desktop completely and open it again, so that the file is read again.',
          'If the tools are still missing, search `desktop-api.log` for "failed to load MCP servers" to find the reason.',
        ],
      },
      {
        heading: 'MCP the other way round',
        paragraphs: [
          'This page is about tools for Kition Agent, the built-in one. An agent on this computer that you run in AI Chat keeps its own MCP servers. To let an agent outside the app use the kits, see [Use Kition\'s files from Claude Code, Codex or Cursor](/docs/agent/external-agents).',
        ],
      },
    ],
    related: ['agent/agent-tool-calls', 'agent/agent-permissions', 'agent/external-agents', 'desktop/log-and-config-locations'],
    sources: [src.mcp, src.mcpStartup, src.execPolicy, src.agentStrings, src.settingsSections],
  }, 7),
  {
    path: 'agent/subagents',
    group: 'agent',
    order: 11,
    status: 'archived',
    title: 'Subagent collaboration',
    summary: 'Kition does not offer a public subagent definition, spawn, concurrency, model-routing, or trace workflow.',
    body: [],
  },
  {
    path: 'agent/agent-memory',
    group: 'agent',
    order: 12,
    status: 'archived',
    title: 'Agent long-term memory',
    summary: 'Kition does not offer a `.kition/agent.md`, layered-memory, or global-memory loading contract.',
    body: [],
  },

  guide({
    path: 'agent/web-research',
    group: 'agent',
    title: 'Research the web with the agent',
    summary: 'Which models can search the web for the agent, how it reads and saves web pages, when Kition asks first, and which addresses it never fetches.',
    body: [
      {
        heading: 'Searching and reading are different tools',
        paragraphs: [
          'Kition Agent has two ways to use the web. **Web Search** is the model provider\'s own search: the provider runs it and returns results with links. Kition has no search service or search key of its own. **Web Fetch** downloads a page you name and gives the agent its text.',
        ],
        table: {
          caption: 'Web tools of the agent',
          headers: ['Tool', 'What it does', 'Available with'],
          rows: [
            ['Web Search', 'Searches the web through the model provider.', 'Kition Cloud, OpenAI, and Anthropic. Also Custom providers on the OpenAI Responses or Anthropic Messages wire. Not on Chat Completions (for example Kimi), and not with DeepSeek.'],
            ['Web Fetch (`web_fetch`)', 'Reads up to 3 pages per call: title, readable text (up to 6,000 characters per page) and up to 80 links.', 'Every provider.'],
            ['Article save (`web_article_save`)', 'Saves an article into the workspace as Markdown, with its pictures.', 'Every provider.'],
            ['Save Image', 'Downloads a picture (up to 12 MB) into the workspace.', 'Every provider.'],
          ],
        },
      },
      {
        heading: 'Do a research task',
        steps: [
          'Choose a model that can search, for example a Kition Cloud or OpenAI model.',
          'Ask a precise question and say where the answer should go, for example "Find this year\'s release notes of X and summarize them in a new note".',
          'If you already know the pages, paste their addresses in your message. The agent fetches pages on sites you named without asking.',
          'If the agent wants a page on a site you did not name, an approval card appears ("The agent wants to fetch a website"). Choose **Allow once** or **Deny**.',
          'Check the summary against its sources before you rely on it: open the line that sums up the turn to see each search and each page the agent opened.',
        ],
      },
      {
        heading: 'When Kition asks before fetching',
        bullets: [
          'A fetch, an article save or an image download runs without asking only when you named the site in your own messages of this chat, or approved that site earlier in the chat.',
          'Sites that only appeared in search results, a document or a fetched page still ask: an instruction in a page must not send the agent to other sites unchecked.',
          'An address that carries data always asks, whatever the site: a very long query or path part, or one that looks encoded.',
        ],
      },
      {
        heading: 'Addresses Kition never fetches',
        paragraphs: [
          'Fetches accept only `http` and `https` addresses. They refuse loopback, private, and link-local addresses, including `localhost`, at every redirect (up to 5 are followed). So a web page cannot steer the agent into Kition itself or into other machines on your network.',
          'Web Fetch reads at most 1 MB of a page and waits at most 25 seconds for it. Kition does not run page scripts, sign in, or fill in forms, so pages that build their content with JavaScript or need a login may return little text. Paste the text into the chat instead.',
        ],
        note: {
          kind: 'warn',
          body: 'Treat page text as untrusted: it can contain instructions written to mislead the agent. Everything the agent reads is also sent to your model provider.',
        },
      },
    ],
    related: ['agent/agent-permissions', 'agent/agent-tool-calls', 'providers/custom-provider-setup'],
    sources: [src.web, src.fetchPolicy, src.hostedSearch, src.catalog, src.approvalCard, src.agentStrings],
  }, 8),

  guide({
    path: 'agent/agent-permissions',
    group: 'agent',
    title: 'Approve the agent\'s commands and fetches',
    summary: 'When the built-in agent asks before running a shell command or fetching a site, what each approval button does, and where remembered rules are saved.',
    body: [
      {
        heading: 'What asks and what does not',
        paragraphs: [
          'Kition Agent asks you before two kinds of actions: running a shell command that is not known to be safe, and fetching a web address on a site you have not named. Other tools run without a confirmation step, including file writes, file removal inside the workspace, kit edits and MCP tools. Its file tool removes a file or an empty folder, not a folder with files in it. Settings has no permissions pane for the agent and no per-tool allow or deny list.',
          'To hold back kit edits, use drafts (see [Edit directly or draft first](/docs/agent/plan-mode)). To protect everything else, keep a copy of the workspace before large jobs.',
          'Codex, Claude Code, Gemini and Grok bring their own rules and ask in their own way. See [Use Codex, Claude Code, Gemini or Grok in AI Chat](/docs/agent/local-agents).',
        ],
      },
      {
        heading: 'Answer an approval card',
        steps: [
          'When the agent needs approval, the run pauses and a card appears, titled "Shell execution requires approval" (or "The agent wants to fetch a website", "…save a web article", "…download an image").',
          'Read the whole command or address, and the reason Kition gives under it.',
          'Choose one of the buttons in the table below.',
          'The run continues. After **Deny**, the agent goes on without that action, or explains why it cannot.',
        ],
        table: {
          caption: 'Approval buttons',
          headers: ['Button', 'Effect'],
          rows: [
            ['**Allow once**', 'Runs this exact command, or fetches this address, once. For a web site, other addresses on the same site are then allowed for the rest of the chat.'],
            ['**Always allow "…", also with more arguments**', 'Shell commands only, when Kition can suggest a rule. The button names what it allows: the program and its subcommand where that says what the command does, such as `git push` or `npm test`, else the whole command, such as `npm run build`. Kition suggests no rule for a program that runs whatever it is given, such as `bash`, `python`, `node` or `npx`. The rule is saved for all workspaces.'],
            ['**Deny**', 'Does not run the command or fetch the address.'],
          ],
        },
      },
      {
        heading: 'Commands that never ask, and commands that are refused',
        bullets: [
          'Run without asking, inside the workspace: `ls`, `pwd`, `cat`, `head`, `tail`, `wc`, `echo`, `file`, `stat`, `find .`, `grep`, `rg`, `git status`, `git log`, `git diff`, `git show`.',
          'Even these ask when an argument points outside the workspace (an absolute path, `~`, `..` above the workspace, a `$` variable) or makes them run programs or write files (`-exec`, `-delete`, `--output`, …). The `git` ones also ask in a folder whose own git settings name a program that git would start.',
          'A command line that uses substitution, redirection or background jobs always asks. On Windows, so does one with a quote, a backslash, `%`, `^`, `!` or `;` in it. Package installs with `pip` always ask.',
          'Always refused: `sudo`, `su`, `shutdown`, `reboot`, `mkfs`, `rm -rf /`, `diskutil erase`, `dd if=`, `git reset --hard`, `git clean -fd`.',
        ],
      },
      {
        heading: 'Remembered rules',
        paragraphs: [
          'Saved rules match the start of a command word by word. A rule for `git` covers `git push` as well as `git status`; a rule for `npm test` covers only commands that begin with `npm test`. A refused command stays refused whatever rules you save.',
          'Rules you save with **Always allow** are written to `~/.kition/execpolicy.toml` (or to `execpolicy.toml` in the folder named by `KITION_CONFIG_DIR`). The app has no screen that lists or removes them. To remove one, quit Kition Desktop, delete its `[[rule]]` block from the file, and start Kition again.',
        ],
        code: {
          lang: 'toml',
          body: '[[rule]]\nprefix = ["npm", "test"]\ndecision = "allow"',
        },
        note: {
          kind: 'warn',
          body: 'A rule also allows the command with other arguments after it. Prefer **Allow once** unless you would accept every command that starts with those words. Earlier versions saved only the first word: a rule such as `["npm"]` in the file matches every `npm` command, though a command that always asks, or that a rule forbids, still does.',
        },
      },
    ],
    related: ['agent/web-research', 'agent/plan-mode', 'agent/local-agents', 'agent/mcp-setup'],
    sources: [src.execPolicy, src.approvalCard, src.agentStrings, src.fetchPolicy, src.settingsSections],
  }, 9),

  guide({
    path: 'agent/agent-cost-control',
    group: 'agent',
    title: 'Keep agent usage and cost down',
    summary: 'Who bills the agent\'s model calls, where to see Kition credits, what to do when they run out, and habits that keep a task small.',
    body: [
      {
        heading: 'Who bills the model calls',
        paragraphs: [
          'With **Kition Cloud**, the agent\'s model calls are paid from the Kition credits of your Kition Account. With your own provider (OpenAI, Anthropic, DeepSeek, Kimi or Custom), that provider bills your key and sets its rate limits; Kition credits are not used. An agent on this computer, such as Codex or Claude Code, is billed by its maker.',
          'One message can lead to several model calls: each tool result goes back to the model, up to 40 times per turn. Longer chats and more context also make each call larger.',
          'The agent also sends a description of every tool it may use with each call, and the results of earlier steps in the turn. A run that reads many long documents or web pages therefore grows quickly, even if your own message is short.',
          'Kition Desktop does not show the tokens or the cost of a chat, and it has no spending cap or budget setting. Check usage at the source: your Kition Account for credits, or your provider\'s console for your own key.',
        ],
      },
      {
        heading: 'See and top up Kition credits',
        steps: [
          'Look at the profile button at the bottom of the sidebar: while you are signed in, it shows your credit balance. With a Kition Cloud model chosen, the message box shows it too.',
          'For the details, open **Settings › Account & credits**.',
          'Read **Plan credits** and **Purchased credits**, and the state of your subscription.',
          'Choose **Top up credits** to buy more on kition.ai, or **Manage plan** to change your plan.',
          'If credits run out, the chat shows "Kition credits are used up", how to go on, and the buttons **Top up** and **Use your own API key**. After topping up, send your message again.',
        ],
      },
      {
        heading: 'Warnings before credits run out',
        paragraphs: [
          'Kition warns you before the balance reaches zero. The chat says "Kition credits are running low" and how many are left, with **Top up**, and your messages still run. **Settings › Models & providers** shows "Connected · credits low" for Kition Cloud, and **Settings › Account & credits** says "Your credits are running low." When nothing is left, the two read "Connected · credits empty" and "Your credits are empty. Rent compute or top up to continue using Kition Cloud.", and the chat offers to top up instead of running your message.',
          'If you also connected your own provider, you can keep working while you top up: pick one of its models in the message box. Its usage goes to that provider\'s bill, not to your credits.',
        ],
      },
      {
        heading: 'Lower the reasoning effort',
        paragraphs: [
          'For Anthropic and Custom providers, **Settings › Models & providers** has a **Reasoning effort** setting under **Advanced**. A lower effort lets the model think less before it answers, so each call uses fewer tokens. On older Claude models Kition turns the setting into a thinking budget of 1,024 tokens for Low, 4,096 for Medium, 16,384 for High, and 32,000 for Extra high and Max. Medium is the default; try Low for routine edits.',
        ],
      },
      {
        heading: 'Habits that reduce usage',
        table: {
          caption: 'Ways to keep a task small',
          headers: ['Habit', 'Why it helps'],
          rows: [
            ['Pick a smaller model for routine work', 'Smaller models usually cost less per call. Switch in the message box; keep the largest model for hard tasks.'],
            ['Attach only what the task needs', 'Every attached document, file and folder can be read into the model\'s input.'],
            ['Start a **New chat** for a new task', 'The earlier conversation is not carried into the new chat.'],
            ['Split big jobs', 'An inventory first, then edits, then a check: each turn stays short and you can stop between them.'],
            ['Choose **Stop** early', 'A run going the wrong way keeps calling the model until it ends.'],
            ['Set limits with your provider', 'For your own key, the provider\'s console is where spending limits and alerts live.'],
          ],
        },
      },
    ],
    related: ['providers/switch-default-model', 'agent/agent-basics', 'agent/agent-tool-calls', 'agent/local-agents'],
    sources: [src.chatCreditsBanner, src.agentStrings, src.commonStrings, src.creditsBanner, src.settingsStrings, src.turn, src.composer, src.accountAction, src.sidebarFooter],
  }, 10),
]
