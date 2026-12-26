import { useId } from 'react'
import { BotIcon, TerminalIcon } from '@kition/tessera/icons/react'
import { MACHINE_DOCS, agentClients, agentPrompt, serverSource, type SetupAlternative, type SetupSnippet } from '@kition-websites/content/kits/agent-setup'
import { CopyButton, markdownPath } from './CopyForAI'
import './dev-ai.css'

/** A terminal-like block: a title bar naming where it goes, a copy button, the code. */
export function TermBlock({ snippet, placement, contentId, className }: { snippet: SetupSnippet; placement: string; contentId: string; className?: string }) {
  return (
    <div className={['dva-term', className].filter(Boolean).join(' ')}>
      <div className="dva-term-bar">
        <span className="dva-dots" aria-hidden="true"><i /><i /><i /></span>
        <span className="dva-term-where">{snippet.where}</span>
        <span className="dva-term-lang" aria-hidden="true">{snippet.lang}</span>
        <CopyButton placement={placement} contentId={contentId} />
      </div>
      <pre className="dva-term-code"><code>{snippet.code}</code></pre>
    </div>
  )
}

/** Other forms, each folded under its label. */
function Alternatives({ items, contentId }: { items: SetupAlternative[]; contentId: string }) {
  return (
    <>
      {items.map((a, i) => (
        <details key={a.label} className="dva-alt">
          <summary>{a.label}</summary>
          <TermBlock snippet={a.snippet} placement="dev-agents-setup" contentId={`${contentId}-alt${i ? `-${i + 1}` : ''}`} />
        </details>
      ))}
    </>
  )
}

/**
 * The /agents hero's setup: step 1 is the quick start (npm install -g @kition/cli, kition agent
 * add), with npx and the install script folded under it; step 2 is each client's registration
 * (tabs: Claude Code, Claude Desktop / .mcp.json, Cursor, Codex, any MCP client). Driven by
 * content/kits/agent-setup.ts. Static markup: lib/tabs.ts switches the tabs.
 */
export function AgentSetup() {
  const clients = agentClients()
  const source = serverSource()
  // The first client is open; lib/tabs.ts switches them (a click, the arrow keys, Home and End).
  const active = 0
  const base = useId()

  return (
    <div className="dva-setup" role="group" aria-label="Connect your agent">
      <div className="dva-setup-head">
        <span className="dva-hud"><TerminalIcon size={13} aria-hidden="true" /> Connect your agent</span>
        <span className="dva-hud dva-hud-dim">stdio · kition mcp</span>
      </div>

      <ol className="dva-setup-steps">
        <li>
          <p className="dva-step-h"><b>Install kition and add it to your agent</b><span>{source.title}</span></p>
          <TermBlock snippet={{ where: 'terminal · in your project folder', lang: 'sh', code: source.code }} placement="dev-agents-setup" contentId="agent-setup-server" />
          <p className="dva-note">{source.note}</p>
          <Alternatives items={source.alternatives} contentId="agent-setup-server" />
        </li>
        <li>
          <p className="dva-step-h"><b>Each client, or by hand</b><span>one server, every kit</span></p>
          <div className="dva-tabs" role="tablist" aria-label="Agent clients" data-tabs="">
            {clients.map((c, i) => (
              <button
                key={c.id}
                id={`${base}-tab-${c.id}`}
                type="button"
                role="tab"
                aria-selected={i === active}
                aria-controls={`${base}-panel-${c.id}`}
                tabIndex={i === active ? 0 : -1}
              >
                {c.label}
              </button>
            ))}
          </div>
          {clients.map((c, i) => (
            <div key={c.id} id={`${base}-panel-${c.id}`} role="tabpanel" aria-labelledby={`${base}-tab-${c.id}`} hidden={i !== active} className="dva-tabpanel">
              <TermBlock snippet={c.primary} placement="dev-agents-setup" contentId={`agent-setup-${c.id}`} />
              <p className="dva-note">{c.note}</p>
              <Alternatives items={c.alternatives} contentId={`agent-setup-${c.id}`} />
            </div>
          ))}
        </li>
      </ol>
    </div>
  )
}

/** "Paste this into your agent": one prompt that has the agent set itself up. */
export function AgentPrompt() {
  const prompt = agentPrompt()
  return (
    <div className="dva-prompt">
      <div className="dva-term-bar">
        <span className="dva-hud"><BotIcon size={13} aria-hidden="true" /> prompt · any coding agent</span>
        <CopyButton placement="dev-agents-prompt" contentId="agent-setup-prompt" label="Copy prompt" />
      </div>
      <pre className="dva-prompt-text">{prompt}</pre>
    </div>
  )
}

/** "For AI agents reading this page": the machine-readable files and this page's Markdown. */
export function AiAgentsStrip({ path, className }: { path: string; className?: string }) {
  const md = markdownPath(path)
  return (
    <aside className={['dva-strip', className].filter(Boolean).join(' ')} aria-label="For AI agents reading this page">
      <span className="dva-hud"><span className="dva-pulse" aria-hidden="true" />For AI agents reading this page</span>
      <ul>
        <li><a href={md}>{md.slice(1)}</a></li>
        {MACHINE_DOCS.map((f) => (
          <li key={f.path}><a href={f.path} title={f.text}>{f.label}</a></li>
        ))}
      </ul>
    </aside>
  )
}
