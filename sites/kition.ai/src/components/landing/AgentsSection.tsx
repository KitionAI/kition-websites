import { memo } from 'react'
import { DSH_PLUGIN, MCP_BY_HAND, agentClients, type AgentClientId } from '@kition-websites/content/kits/agent-setup'
import { CopyCommand } from '@kition-websites/ui/components/sites/CopyCommand'
import { Link } from '@kition-websites/ui/routed/router'
import { useCopy } from '@kition-websites/ui/i18n/server'
import { rich } from '@kition-websites/ui/i18n/rich'

/** The `kition agent add <name>` line of a client, as developer.kition.ai/agents shows it (content/kits/agent-setup.ts). */
const addLine = (id: AgentClientId) => agentClients().find((c) => c.id === id)!.primary.code


/** In your agent: how each agent gets the kits, with the exact commands of developer.kition.ai/agents. */
export const AgentsSection = memo(function AgentsSection() {
  const c = useCopy('home').inAgent
  /** One entry per agent (claim D67): its name, one sentence, and the command it takes. */
  const AGENTS = [
    { name: 'Claude Code', line: c.lines.claude, command: addLine('claude-code') },
    { name: 'Codex', line: c.lines.codex, command: addLine('codex') },
    { name: 'Cursor', line: c.lines.cursor, command: addLine('cursor') },
    { name: 'DeepSeek Harness', line: c.lines.dsh, command: DSH_PLUGIN },
    { name: c.anyName, line: c.lines.any, command: MCP_BY_HAND },
  ]
  return (
    <section id="in-your-agent" className="pad-y wrap" aria-labelledby="in-agent-title">
      <div className="grid sec-head" data-rv="">
        <div className="label">{c.label}</div>
        <h2 className="d" id="in-agent-title">{rich(c.title)}</h2>
        <p className="lede">{c.lede}</p>
      </div>
      <ul className="kit-facts sec-facts agent-facts" data-claim="D67">
        {AGENTS.map((a) => (
          <li key={a.name} className="kit-fact" data-rv="">
            <h3>{a.name}</h3>
            <p>{a.line}</p>
            <CopyCommand command={a.command} placement="home-agents" />
          </li>
        ))}
      </ul>
      <div className="khp-foot" data-rv="">
        <p>{rich(c.foot, { span: (x) => <span>{x}</span> })}</p>
        <Link to="/agents" className="btn btn-ghost">{c.setup} <span className="arr" aria-hidden="true">→</span></Link>
        <Link to="/agents/kition" className="btn btn-ghost">{c.command} <span className="arr" aria-hidden="true">→</span></Link>
      </div>
    </section>
  )
})
