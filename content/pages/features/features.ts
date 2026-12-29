import type { DocSection } from '../../docs/guides/types'

export interface FeatureCopy {
  title: string
  tagline: string
  heroDescription: string
  sections: Array<{ title: string; body: string } & Pick<DocSection, 'steps' | 'table' | 'links'>>
  bullets: string[]
}

export interface Feature {
  slug: string
  /** Short label shown on the overview grid. */
  label: string
  /** One-line teaser on the overview grid. */
  teaser: string
  /** Tint applied to the overview card. */
  tint: string
  /** The kit the feature is (an id of content/kits/kits.ts); its page links to that kit's use cases. */
  kit?: string
  copy: FeatureCopy
}

// Every feature is a product capability, so they all share one accent (teal).
// Site-wide rule: teal = product features, sky = audiences, purple = compare/migrate.
export const FEATURES: Feature[] = [
  {
    slug: 'ai-agent',
    label: 'AI agent',
    teaser: 'An agent that reads your files, edits them with each kit’s own commands, and researches the web.',
    tint: 'bg-tint-mint',
    copy: {
      title: 'An AI agent that works on your files',
      tagline: 'You ask in chat. It edits the document itself.',
      heroDescription:
        'Kition’s agent works with workspace documents and files, the files your kits open, web search and fetch, images, saved results, connected MCP servers, and shell commands that pause for approval. Tool availability is decided per turn, and the timeline keeps the work inspectable.',
      sections: [
        {
          title: 'Tools tied to the active workspace',
          body: 'The runtime can expose document, workspace file, kit, web search and fetch, image, saved-result, MCP, and shell tools. The exact list changes with the model, provider, pane, attached context, and installed kits instead of being one universal catalog.',
        },
        {
          title: 'Visible plans and review points',
          body: 'The Agent can keep a plan card with pending, in-progress, and done steps. With **Draft first**, its edits to a document go to a draft that you merge or discard, and shell commands outside the execution policy pause for Allow once, Always allow for a suggested prefix, or Deny.',
        },
        {
          title: 'Context you can inspect',
          body: 'Attach the current document, another workspace document, or up to eight read-only local folders, or type @ to reference a document. The Context tray makes it clear what may be sent to the selected model provider.',
        },
        {
          title: 'Stop, compare, undo',
          body: 'Stop ends the active turn; what it already did stays. Each turn ends with a list of the documents it changed: go to a change, compare before and after, or undo the turn.',
        },
      ],
      bullets: [
        'Workspace-aware document, file, kit, and web search and fetch tools',
        'Per-turn capability and tool visibility',
        'Plan cards, kit drafts, and shell approvals',
        'Model picker and explicit context tray',
        'Changes in this turn, saved results, errors, and streamed run history',
      ],
    },
  },
  {
    slug: 'connected-workspace',
    label: 'Connected workspace',
    teaser: 'The open pro suite for AI: 16 kits for office, design, media, and engineering files, and an agent that edits them with your commands.',
    tint: 'bg-tint-mint',
    copy: {
      title: 'The open pro suite for AI',
      tagline: 'Sixteen editors and one agent, on the files in your folder.',
      heroDescription:
        'Kition is the open pro suite for AI: 16 kits for office, design, media, and engineering files, and an agent that edits them with the same commands you use. Your work stays in ordinary files in a folder you choose.',
      sections: [
        {
          title: 'Sixteen kits, one workspace',
          body: 'Note, Table, Board, Doc, Sheet, Slide, PDF, and HTML for office work; Photo, Design for posters and covers, and Mockup for websites and apps; Film, Motion, and Music for media; CAD for drawings and Scene for 3D. Each file opens in the kit that edits its format, such as `.docx` in Doc and `.psd` in Photo.',
        },
        {
          title: 'The agent uses your commands',
          body: 'The agent edits a kit document through the same commands the kit’s menus run. Undo a whole turn from its change card, or have the edits wait in a draft that you merge or discard.',
        },
        {
          title: 'The same kits in other agents',
          body: 'The kits also work in Claude Code, Codex, Cursor, and DeepSeek Harness through `kition mcp`, on the same files.',
          links: [{ label: 'Set up an agent', href: '/agents' }],
        },
      ],
      bullets: [
        '16 kits for office, design, media, and engineering files',
        'Ordinary files in a folder you choose',
        'An agent that edits with the kits’ own commands, directly or in a draft',
        'The kits also in Claude Code, Codex, Cursor, and DeepSeek Harness',
      ],
    },
  },
  {
    slug: 'byom',
    label: 'Bring your own model',
    teaser: 'Kition Cloud by default, or your own OpenAI, Anthropic, DeepSeek, Kimi, or custom provider key.',
    tint: 'bg-tint-mint',
    copy: {
      title: 'Bring your own AI model',
      tagline: 'No single-vendor lock-in.',
      heroDescription:
        'Kition uses Kition Cloud by default. To use your own key, connect OpenAI, Anthropic, DeepSeek, Kimi, or a custom endpoint that implements OpenAI Responses, OpenAI Chat Completions, or Anthropic Messages.',
      sections: [
        {
          title: 'Three supported wire APIs',
          body: 'Kition speaks three wire APIs: `responses`, `chat_completions`, and `anthropic_messages`. Hosted web search is available only on Responses and Messages, not on Chat Completions.',
        },
        {
          title: 'Claude, with a key or Claude Code',
          body: 'Connect an Anthropic key and sync the Claude models available to it, or run the Claude Code on your computer inside AI Chat, with its own sign-in.',
        },
        {
          title: 'First-class OpenAI Responses',
          body: 'Connect an OpenAI key, sync the models available to it, and use the built-in Responses configuration.',
        },
        {
          title: 'Custom means wire-compatible',
          body: 'A custom endpoint must implement one of the three wires plus a compatible model-list endpoint. A successful model list does not prove that streaming or tool calls work on the selected wire.',
        },
      ],
      bullets: [
        'Kition Cloud with your Kition credits, or your own key',
        'OpenAI Responses, OpenAI Chat Completions, and Anthropic Messages wires',
        'OpenAI, Anthropic, DeepSeek, and Kimi with model sync',
        'Custom endpoints on any supported wire',
        'Provider keys stored outside the workspace as local plaintext files',
        'Provider-side billing, limits, and usage records for bring-your-own keys',
      ],
    },
  },
  {
    slug: 'mcp',
    label: 'MCP integrations',
    teaser: 'The kits are served over MCP to Claude Code, Codex, Cursor, and DeepSeek Harness, and the Agent connects the MCP servers you list.',
    tint: 'bg-tint-mint',
    copy: {
      title: 'MCP: the kits in your agent, and servers for Kition’s Agent',
      tagline: 'The kits as MCP tools for other agents; other MCP tools for Kition’s Agent.',
      heroDescription:
        'MCP works both ways. `kition mcp` serves the kits’ tools to Claude Code, Codex, Cursor, DeepSeek Harness, and any other MCP client, on one workspace folder; set it up at kition.ai/agents. Inside Kition Desktop, the Agent connects the MCP servers listed in `mcp.toml`, in the `.kition` folder of your home directory, when it starts; Settings has no MCP pane.',
      sections: [
        {
          title: 'The kits in your agent',
          body: '`kition mcp` is an MCP server on one workspace folder. It starts each kit’s headless engine and hands your agent the kit’s tools (inspect, commands, run, check, export, create, and drafts). Paths outside the folder are refused, and the Kition app does not have to run.',
          links: [{ label: 'Set up Claude Code, Codex, Cursor, or DeepSeek Harness', href: '/agents' }],
        },
        {
          title: 'One configuration file',
          body: 'Add servers to `~/.kition/mcp.toml` (on Windows, `%USERPROFILE%\\.kition\\mcp.toml`), or to the folder named by `KITION_CONFIG_DIR`. Kition reads the file when it starts, so restart after editing it. There is no per-workspace `.kition/mcp.json`.',
        },
        {
          title: 'Two transports',
          body: 'A `stdio` server needs a `command`, with optional `args` and `env`; a `streamable_http` server needs a `url`, with optional `headers`. Each entry needs a `name` and `enabled = true` to be connected.',
        },
        {
          title: 'Tools in the timeline',
          body: 'Each server tool is offered as `server__tool`, for example `files__read_file`, and the timeline labels the call as `MCP server: tool`. Kition waits up to 15 seconds to connect a server and up to 60 seconds for a tool call; a server that fails to connect is skipped.',
        },
        {
          title: 'Connect only servers you trust',
          body: 'MCP tool calls run without a confirmation step, and a stdio server runs as a local program with your account’s permissions. Values in `env` and `headers` are stored in plain text, so keep tokens out of shared folders and rotate them if the file may have been exposed.',
        },
      ],
      bullets: [
        '`kition mcp` serves the kits to Claude Code, Codex, Cursor, and DeepSeek Harness',
        '`mcp.toml` in your home directory’s `.kition` folder, read at startup',
        '`stdio` and `streamable_http` transports',
        '`server__tool` naming in the Agent timeline',
        'Servers that fail to connect are skipped',
        'No MCP pane in Settings',
      ],
    },
  },
  {
    slug: 'hooks',
    label: 'Hooks',
    teaser: 'Hooks run in the agent’s runtime; Kition Desktop does not set them up from the app yet.',
    tint: 'bg-tint-mint',
    copy: {
      title: 'Hooks in Kition',
      tagline: 'Not set up from the app yet.',
      heroDescription:
        'Hooks run in the agent’s runtime, not in Kition Desktop, and the app has no screen or file to set them up yet. To review what the agent does, use drafts for kit edits and the approval prompt for shell commands.',
      sections: [
        {
          title: 'What to use instead',
          body: 'Choose **Draft first** to review the agent’s changes before they reach a file, and keep shell commands behind the approval prompt.',
          links: [{ label: 'Agent permissions', href: '/docs/agent/agent-permissions' }],
        },
      ],
      bullets: [
        'Hooks run in the agent’s runtime',
        'No setup in Kition Desktop yet',
        'Drafts and shell approvals for review',
      ],
    },
  },
]

export function getFeature(slug: string): Feature | undefined {
  return FEATURES.find((f) => f.slug === slug)
}

export function featuresForLocale() {
  return FEATURES.map((f) => ({
    slug: f.slug,
    label: f.label,
    teaser: f.teaser,
    tint: f.tint,
  }))
}
