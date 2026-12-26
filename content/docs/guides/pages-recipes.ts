import type { DocPage } from './types'
import { DOCS_SOURCE_SHORT, DOCS_VERIFIED_AGAINST, DOCS_VERIFIED_AT } from './guide'

const verified = {
  updatedAt: DOCS_VERIFIED_AT,
  owner: 'Kition Docs',
  verifiedAt: DOCS_VERIFIED_AT,
  verifiedAgainst: DOCS_VERIFIED_AGAINST,
} as const

export const DOCS_RECIPES: DocPage[] = [
  {
    path: 'recipes/custom-tool',
    group: 'recipes',
    order: 1,
    status: 'archived',
    title: 'Connect a custom tool through MCP',
    summary: 'Expose a focused capability through an MCP server and connect it to the Kition Agent.',
    body: [
      {
        heading: 'Use the supported extension boundary',
        paragraphs: [
          'The Kition Agent connects external tools through the Model Context Protocol. Keep the tool implementation in its own MCP server and describe a narrow input schema. Kition discovers the server’s tools when it connects, and the Agent’s tool calls show them as MCP followed by the server and tool name.',
        ],
      },
      {
        heading: 'Design the tool for reviewable execution',
        bullets: [
          'Use a specific tool name and describe the user-visible effect.',
          'Require explicit inputs instead of reading broad workspace state by default.',
          'Return concise text or structured data that the Agent can inspect.',
          'Treat network requests, writes, and external side effects as permission-sensitive actions.',
          'Test the MCP server independently before connecting it to a production workspace.',
        ],
      },
      {
        heading: 'Connect and verify',
        paragraphs: [
          'Kition reads MCP servers from mcp.toml in the .kition folder of your home directory, or in the folder named by the KITION_CONFIG_DIR environment variable, and connects to them when it starts. Add one [[server]] entry per server with a name (no spaces, slashes, colons, or double underscores), a transport of stdio (command, args, env) or streamable_http (url, headers), and enabled = true. A server without enabled = true is not connected.',
          'Restart Kition after editing the file, then run a harmless test call before allowing mutations. Kition waits up to 15 seconds for a server to connect and 60 seconds for a tool call.',
        ],
        code: {
          lang: 'toml',
          body: '[[server]]\nname = "notes"\ntransport = "stdio"\ncommand = "/usr/local/bin/notes-mcp"\nargs = ["--readonly"]\nenabled = true\n\n[[server]]\nname = "tracker"\ntransport = "streamable_http"\nurl = "https://tracker.example.com/mcp"\nenabled = true',
        },
      },
    ],
    related: ['agent/mcp-setup', 'agent/agent-permissions'],
    ...verified,
    sourceRefs: [`KitionAI/kition@${DOCS_SOURCE_SHORT}:crates/kition-agent/src/mcp.rs`, `KitionAI/kition@${DOCS_SOURCE_SHORT}:crates/kition-api/src/agent.rs`],
  },
]
