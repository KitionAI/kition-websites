import type { DocPage } from './types'
import { guide } from './guide'

const src = {
  catalog: { label: 'Provider list and defaults', path: 'src/services/desktopSettings.ts' },
  pane: { label: 'Settings › Models & providers', path: 'src/features/settings/AiModelsPane.tsx' },
  secretRow: { label: 'The API key field', path: 'src/features/settings/ui/SecretRow.tsx' },
  options: { label: 'Custom provider options', path: 'src/features/settings/providerOptions.ts' },
  sync: { label: 'Sync now and model choice', path: 'src/services/providerModelCatalog.ts' },
  discover: { label: 'Model list request', path: 'crates/kition-desktop/src/discover.rs' },
  transport: { label: 'Provider request headers', path: 'crates/kition-ai/src/engine/transport.rs' },
  responses: { label: 'OpenAI Responses wire', path: 'crates/kition-ai/src/engine/responses.rs' },
  chat: { label: 'Chat Completions wire', path: 'crates/kition-ai/src/engine/chat_completions.rs' },
  anthropic: { label: 'Anthropic Messages wire', path: 'crates/kition-ai/src/engine/anthropic.rs' },
  hostedSearch: { label: 'Which providers search the web', path: 'crates/kition-ai/src/engine/types.rs' },
  secrets: { label: 'Where keys are stored', path: 'src-tauri/src/secure_store.rs' },
  strings: { label: 'Settings strings', path: 'src/i18n/locales/en-US/settings.json' },
  agentConfig: { label: 'Agent model options', path: 'src/features/agent/lib/agentConfig.ts' },
  modelMenu: { label: 'The agent and model menu', path: 'src/features/agent/components/AgentModelControl.tsx' },
  modelChange: { label: 'Choosing a model saves it', path: 'src/features/agent/hooks/useWorkspaceAgent.ts' },
  kitGenerate: { label: 'Model used for kit AI actions', path: 'src/features/kits/kition/kitGenerate.ts' },
}

const keyStorage = 'Kition saves the key as a plain-text file in the `secrets` folder of its data folder (for example `~/Library/Application Support/Kition/secrets` on macOS), not in the system keychain and not in the workspace. It sends the key only to the address of this provider and to the address it lists the models from. **Disconnect** asks first, then turns the provider off and deletes its saved key; while the provider is off, **Clear** beside **API key** deletes it. Revoke the key at the provider as well if it may have leaked.'

export const DOCS_PROVIDERS: DocPage[] = [
  guide({
    path: 'providers/openai-setup',
    group: 'providers',
    title: 'Connect OpenAI',
    summary: 'Add an OpenAI API key in Settings, fetch the models it can use, and run the agent on the OpenAI Responses API.',
    body: [
      {
        heading: 'Before you start',
        paragraphs: [
          'You need an OpenAI API key from the OpenAI platform. OpenAI bills that key and sets its rate limits; Kition credits are not used. A key for a separate project, with a spending limit set at OpenAI, is the safest choice.',
          'The key is used only for requests from this computer to OpenAI, and to the address you enter under **Models endpoint**, if you do. The **Base URL** is fixed: for a gateway, set up a Custom provider. Kition Cloud and your OpenAI key are separate: you can connect both and switch between their models in AI Chat.',
          'Kition talks to OpenAI through the Responses API at `https://api.openai.com/v1`, and asks OpenAI not to store the responses. With OpenAI models the agent can use OpenAI\'s hosted web search.',
        ],
      },
      {
        heading: 'Connect OpenAI',
        steps: [
          'Open **Settings** (Cmd/Ctrl+,) and choose **Models & providers**.',
          'Select **OpenAI** in the provider list.',
          'Paste the key into **API key** and choose **Save** beside it.',
          'Wait a moment. Kition asks OpenAI for the models the key can use. The first time that works, it turns the provider on and makes it the current provider. The row then shows "N models" and the time; **Sync now** there asks again.',
          'Open AI Chat and check the model in the message box. Kition keeps your earlier choice if OpenAI still lists it; otherwise it picks the first model in the list, which may not be a chat model. Pick the model you want.',
        ],
        note: {
          kind: 'info',
          body: 'The key is the only field with a **Save** button; the other fields are saved as you change them. Saving a key also asks the provider for its models; they appear in AI Chat once that has worked. If it fails, the row says why and has **Retry**. A new key for a provider that is already on does not change which provider is in use.',
        },
      },
      {
        heading: 'What is fixed and what you can change',
        table: {
          caption: 'OpenAI connection',
          headers: ['Setting', 'Value'],
          rows: [
            ['Base URL', '`https://api.openai.com/v1` (fixed; for a gateway use a Custom provider)'],
            ['Wire API', 'OpenAI Responses (fixed)'],
            ['Authentication', '`Authorization: Bearer <key>`'],
            ['Models endpoint', '`/models`, under **Advanced**'],
          ],
        },
      },
      {
        heading: 'Your key',
        paragraphs: [keyStorage],
      },
      {
        heading: 'If it does not work',
        bullets: [
          '"Sync failed · Please fill in the API Key first" — no key is saved. Paste it and choose **Save**; Kition then asks for the models by itself.',
          '"Sync failed · Model endpoint returned 401" — the key is wrong or revoked. Paste it again without spaces.',
          '"…returned 404" — restore **Models endpoint** to `/models`.',
          '"…returned 429" — check the key\'s quota, rate limits and billing at OpenAI.',
          'Models are listed but the agent fails — choose a chat model that supports the Responses API and tool calls.',
        ],
      },
    ],
    related: ['providers/switch-default-model', 'providers/custom-provider-setup', 'secure-api-key'],
    sources: [src.catalog, src.pane, src.secretRow, src.sync, src.discover, src.responses, src.secrets, src.strings],
  }, 1),

  guide({
    path: 'providers/anthropic-setup',
    group: 'providers',
    title: 'Connect Anthropic',
    summary: 'Add an Anthropic API key in Settings, fetch the Claude models it can use, and run the agent on the Messages API with the reasoning effort you choose.',
    body: [
      {
        heading: 'Before you start',
        paragraphs: [
          'You need an API key from the Anthropic Console. Anthropic bills that key and sets its rate limits; Kition credits are not used.',
          'If you have Claude Code on this computer, you can run it inside AI Chat with its own sign-in, without a key. See [Use Codex, Claude Code, Gemini or Grok in AI Chat](/docs/agent/local-agents).',
        ],
      },
      {
        heading: 'Connect Anthropic',
        steps: [
          'Open **Settings › Models & providers** and select **Anthropic**.',
          'Paste the key into **API key** and choose **Save** beside it.',
          'Wait a moment. Kition asks Anthropic for the models the key can use. The first time that works, it turns the provider on and makes it the current provider. **Sync now** asks again.',
          'Open AI Chat and check the model in the message box. Kition keeps your earlier choice if Anthropic still lists it; otherwise it picks `claude-opus-5` when the list has it, or else the first model in the list.',
        ],
      },
      {
        heading: 'How Kition talks to Anthropic',
        table: {
          caption: 'Anthropic connection',
          headers: ['Setting', 'Value'],
          rows: [
            ['Base URL', '`https://api.anthropic.com` (fixed)'],
            ['Wire API', 'Anthropic Messages (`/v1/messages`)'],
            ['Authentication', 'The key in the `X-API-Key` header'],
            ['Models endpoint', '`/v1/models`, under **Advanced**'],
            ['Web search', 'Anthropic\'s hosted web search tool, version `web_search_20260209`. There is no setting for it.'],
          ],
        },
      },
      {
        heading: 'Reasoning effort',
        paragraphs: [
          '**Advanced** holds **Reasoning effort**: Minimal, Low, Medium (the default), High, Extra high or Max. Higher effort lets the model think longer, which costs more tokens.',
          'Claude models can think before they answer. **Reasoning effort** controls how much. Kition sends the setting in the form each model accepts. Newer Claude models that decide their own thinking depth receive the effort level itself; on a model that does not accept Extra high, Kition sends High instead. Older Claude models receive a thinking budget instead: 1,024 tokens for Low, 4,096 for Medium, 16,384 for High, and 32,000 for Extra high and Max.',
          '**Minimal** turns thinking off on models that allow it. A model that always thinks runs at its lowest effort instead. Thinking tokens are billed, so a lower setting is cheaper and faster, and a higher one helps with long, multi-step edits.',
          'The same rules apply to a Custom provider on the Anthropic Messages wire.',
        ],
      },
      {
        heading: 'Your key',
        paragraphs: [keyStorage],
      },
    ],
    related: ['providers/openai-setup', 'providers/common-models-setup', 'agent/local-agents', 'providers/switch-default-model'],
    sources: [src.catalog, src.pane, src.secretRow, src.options, src.sync, src.discover, src.anthropic, src.hostedSearch, src.secrets],
  }, 2),

  guide({
    path: 'providers/custom-provider-setup',
    group: 'providers',
    title: 'Connect a custom provider',
    summary: 'Connect a gateway, self-hosted server or other service that speaks OpenAI Responses, OpenAI Chat Completions or Anthropic Messages.',
    body: [
      {
        heading: 'When to use Custom',
        paragraphs: [
          'Use **Custom** for any model service that is not in the list: a company gateway, a model server on your own machine, or another hosted service. It must implement one of three wire APIs. Kition has one Custom entry, so you can connect one such service at a time.',
          'The model list is read from the **Models endpoint** with the same key. Kition accepts a JSON answer that lists models under `data`, `models` or `result`, as most services do.',
          'A successful model list only shows that Kition can read the service\'s models. Whether the agent works also depends on the wire API, streaming and tool calls, so test with a small task first.',
        ],
      },
      {
        heading: 'Connect the service',
        steps: [
          'Open **Settings › Models & providers** and choose **Add custom** (or select **Custom** in the list).',
          'Enter the **Base URL** given by the service, for example `https://llm.example.com/v1`.',
          'Open **Advanced** and set **Wire API**, **Auth scheme**, **Models endpoint** and **Reasoning effort** as the table below explains. Do this before you save the key: a full address under **Models endpoint** receives the key too, also when it is another host. These fields are saved as you change them.',
          'Enter the key or token in **API key** and choose **Save** beside it. Kition then asks the service for its models. The first time that works, Custom is turned on and becomes the current provider.',
          'After you change a field, choose **Sync now** to ask again with the new settings.',
          'Pick a model in AI Chat and send a short test message with no private content.',
        ],
      },
      {
        heading: 'The fields',
        table: {
          caption: 'Custom provider fields',
          headers: ['Field', 'Choices', 'Notes'],
          rows: [
            ['**Wire API**', 'OpenAI Responses (Agent), OpenAI Chat Completions (Agent), Anthropic Messages (Agent)', 'Requests go to Base URL + `/responses`, + `/chat/completions`, or + `/v1/messages`.'],
            ['**Auth scheme**', 'Bearer, Raw, X-API-Key', 'Bearer sends `Authorization: Bearer <key>`; Raw sends `Authorization: <key>`; X-API-Key sends `X-API-Key: <key>`.'],
            ['**Base URL**', 'Any http or https address', 'An address that is only a host, such as `https://llm.example.com`, is saved with `/v1` added. An address with a path is kept as you typed it.'],
            ['**Models endpoint**', 'Default `/models`', 'Added to the Base URL. A full `https://` address is used as it is.'],
            ['**Reasoning effort**', 'Minimal, Low, Medium, High; Extra high and Max also for Anthropic Messages', 'Sent to the model when it supports it.'],
          ],
        },
        note: {
          kind: 'warn',
          body: 'Because `/v1` is added to a bare host, the Anthropic Messages wire works only with a Base URL that has a path (for example `https://gateway.example.com/anthropic`, which Kition calls as `…/anthropic/v1/messages`).',
        },
      },
      {
        heading: 'Limits',
        bullets: [
          'There is no field for extra headers or for another header name. A service that needs tenant headers, signed requests or several credentials needs a gateway in front of it.',
          'Hosted web search works only on the Responses and Anthropic Messages wires, not on Chat Completions.',
          'A local service over plain `http` is accepted. Use `https` for anything that leaves your machine.',
          'A service that needs no key still needs some text in **API key**: **Sync now** refuses an empty one.',
          'Everything the agent sends, including attached documents, goes to this service. Check its logging and retention before you use it with private work.',
        ],
      },
      {
        heading: 'Your key',
        paragraphs: [keyStorage],
      },
    ],
    related: ['providers/common-models-setup', 'configure-provider', 'secure-api-key'],
    sources: [src.pane, src.secretRow, src.options, src.catalog, src.discover, src.transport, src.responses, src.chat, src.anthropic, src.hostedSearch],
  }, 3),

  guide({
    path: 'providers/common-models-setup',
    group: 'providers',
    title: 'Connect DeepSeek or Kimi',
    summary: 'Add a DeepSeek or Kimi API key in Settings and fetch the models it can use: DeepSeek runs through its Anthropic-compatible endpoint, Kimi on Chat Completions.',
    body: [
      {
        heading: 'The two presets',
        paragraphs: [
          'Besides Kition Cloud, OpenAI and Anthropic, **Settings › Models & providers** lists two more presets. Each one fills in the address and the wire API for you; your account at that company decides which models you get, and that company bills the key.',
        ],
        table: {
          caption: 'DeepSeek and Kimi presets',
          headers: ['Preset', 'Base URL', 'Wire API', 'Key header'],
          rows: [
            ['DeepSeek', '`https://api.deepseek.com/anthropic`', 'Anthropic Messages (Anthropic-compatible)', '`X-API-Key`'],
            ['Kimi (Moonshot AI)', '`https://api.moonshot.cn/v1`', 'OpenAI Chat Completions', '`Authorization: Bearer`'],
          ],
        },
      },
      {
        heading: 'Connect DeepSeek',
        steps: [
          'Create an API key on the DeepSeek platform.',
          'Open **Settings › Models & providers** and select **DeepSeek**.',
          'Paste the key into **API key** and choose **Save** beside it.',
          'Wait a moment. Kition lists the models from `https://api.deepseek.com/v1/models`. The first time that works, it turns DeepSeek on and makes it the current provider. **Sync now** lists them again.',
          'Pick a DeepSeek model in AI Chat.',
        ],
        paragraphs: [
          'With DeepSeek the agent has no hosted web search; it can still read pages you name with Web Fetch.',
        ],
      },
      {
        heading: 'Connect Kimi',
        steps: [
          'Create an API key on the Moonshot AI platform.',
          'Open **Settings › Models & providers** and select **Kimi**.',
          'Paste the key into **API key** and choose **Save** beside it.',
          'Wait a moment. Kition lists the models from `https://api.moonshot.cn/v1/models`. The first time that works, it turns Kimi on and makes it the current provider. **Sync now** lists them again.',
          'Pick a Kimi model in AI Chat.',
        ],
        paragraphs: [
          'The Kimi preset always uses `https://api.moonshot.cn/v1`. If another Moonshot platform issued your key, connect it as a **Custom** provider with that platform’s address, **Wire API** OpenAI Chat Completions (Agent) and **Auth scheme** Bearer.',
          'On Chat Completions the agent has no hosted web search; Web Fetch still works.',
        ],
      },
      {
        heading: 'Other services',
        paragraphs: [
          'Kition has no other presets. Connect any other service through **Custom** if it offers OpenAI Responses, OpenAI Chat Completions or Anthropic Messages. See [Connect a custom provider](/docs/providers/custom-provider-setup).',
        ],
      },
      {
        heading: 'Your key',
        paragraphs: [keyStorage],
      },
    ],
    related: ['providers/custom-provider-setup', 'providers/switch-default-model', 'agent/web-research'],
    sources: [src.catalog, src.pane, src.secretRow, src.sync, src.discover, src.anthropic, src.chat, src.hostedSearch],
  }, 4),

  guide({
    path: 'providers/switch-default-model',
    group: 'providers',
    title: 'Switch the model',
    summary: 'How Kition decides which provider and model the agent uses, and how to change it in AI Chat or in Settings.',
    body: [
      {
        heading: 'One current model for the whole app',
        paragraphs: [
          'Kition keeps one current provider, and for each provider the model you last chose. They are saved in Kition\'s own settings on this computer, not in the workspace. On a new installation the current provider is Kition Cloud.',
          'The choice is not stored per chat or per workspace: when you pick a model, every chat with Kition Agent uses it from the next message on. Text actions of the kits that do not name a model of their own, such as a Table AI field without a model, use it too; for pictures they use the image model you prefer. If the current provider has no key, or is Kition Cloud before you sign in, they use one of your own providers that can answer. When Kition Cloud cannot be reached for the moment, Kition says so and does not switch. Agents installed on this computer use models of their own.',
          'In **Settings › Models & providers** each provider has the row **Provider for AI**. **Use this provider** there makes it the current provider, with the model you last chose for it. You change the model itself in one of the two ways below.',
        ],
      },
      {
        heading: 'Change the model in AI Chat',
        steps: [
          'Open **AI Chat**.',
          'Click the agent and model in the message box, or type `/model`. Under **Kition Agent** are the models of every provider that is on; a model that is not from Kition Cloud has its provider\'s name beside it.',
          'Type in **Search models** to filter by model or provider name.',
          'Choose a model. Kition saves it as the current provider and model at once.',
          'Send your next message. The menu is off while the agent works in this chat; wait for the turn to end, or choose **Stop**.',
        ],
      },
      {
        heading: 'Change it with Sync now',
        paragraphs: [
          'Choosing **Sync now** on a provider in **Settings › Models & providers** turns that provider on and makes it the current one, unless you put another one in use while it was asking. If the model you chose for it earlier is still listed, it stays; otherwise Kition picks the first model returned (for Anthropic, `claude-opus-5` when the list has it). Check the model in the message box after a sync. For **Kition Cloud** the list is kept up to date by itself, and a sync does not change the current provider.',
        ],
      },
      {
        heading: 'Which models appear in the menu',
        table: {
          caption: 'What the agent and model menu lists',
          headers: ['Provider', 'Listed when'],
          rows: [
            ['Kition Cloud', 'You are signed in to your Kition Account. Only text models are listed.'],
            ['OpenAI, Anthropic, DeepSeek, Kimi, Custom', 'The provider is on: Kition has listed its models and you have not chosen **Disconnect**. All returned models are listed, including ones that cannot chat.'],
          ],
        },
        bullets: [
          'Codex, Claude Code, Gemini and Grok, listed under **On this computer**, bring their own model. You choose it in the agent itself. See [Use Codex, Claude Code, Gemini or Grok in AI Chat](/docs/agent/local-agents).',
          'Switching does not delete the other providers\' keys.',
          'Not every model supports tools, images or web search. If the agent fails right after a switch, choose a chat model.',
          'A copy of the workspace on another computer does not carry the model choice or any keys.',
        ],
      },
    ],
    related: ['agent/agent-basics', 'agent/local-agents', 'agent/agent-cost-control', 'providers/openai-setup'],
    sources: [src.modelMenu, src.modelChange, src.agentConfig, src.sync, src.pane, src.strings, src.kitGenerate, src.catalog],
  }, 5),
]
