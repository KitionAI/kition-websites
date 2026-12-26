import { fireEvent, render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { AgentPrompt, AgentSetup, AiAgentsStrip } from './AgentSetup'
import { wireTabs } from '../../lib/tabs'
import { CLI_INSTALL_PS1, CLI_INSTALL_SH, CLI_RUNS_ON } from '@kition-websites/content/kits/sdk-release'

describe('AgentSetup', () => {
  it('leads with the quick start: npm install -g @kition/cli, then kition agent add', () => {
    render(<AgentSetup />)
    const setup = screen.getByRole('group', { name: 'Connect your agent' })
    const first = setup.querySelector('.dva-term-code')!
    expect(first.textContent).toContain('npm install -g @kition/cli')
    expect(first.textContent).toContain('kition agent add claude')
    expect(screen.getByText('Without installing (npx)', { selector: 'li:first-child summary' })).toBeInTheDocument()
    expect(screen.getByText('Without Node.js')).toBeInTheDocument()
    // The install scripts @kition/cli itself gives (its dist/install.sh and dist/install.ps1), for
    // every system it has a build for, and the systems stated as the release ships them.
    expect(setup).toHaveTextContent(CLI_INSTALL_SH)
    expect(setup).toHaveTextContent(CLI_INSTALL_PS1)
    expect(CLI_INSTALL_SH).toBe('curl -fsSL https://unpkg.com/@kition/cli/dist/install.sh | sh')
    expect(CLI_INSTALL_PS1).toBe('irm https://unpkg.com/@kition/cli/dist/install.ps1 | iex')
    expect(setup).toHaveTextContent(CLI_RUNS_ON)
    expect(setup).not.toHaveTextContent('kits-mcp')
    expect(setup).not.toHaveTextContent('cargo build')
  })

  it('switches clients with the tabs and the arrow keys', () => {
    const { container } = render(<AgentSetup />)
    // The tabs are static markup; lib/tabs.ts switches them.
    wireTabs(container)
    const tabs = screen.getAllByRole('tab')
    expect(tabs.map((t) => t.textContent)).toEqual(['Claude Code', 'Claude Desktop · .mcp.json', 'Cursor', 'Codex', 'Any MCP client'])
    expect(tabs[0]).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByRole('tabpanel')).toHaveTextContent('kition agent add claude')
    expect(screen.getByRole('tabpanel')).toHaveTextContent('claude mcp add kition -- kition mcp --workspace "$PWD"')
    fireEvent.click(tabs[2])
    expect(screen.getByRole('tabpanel')).toHaveTextContent('kition agent add cursor')
    expect(screen.getByRole('tabpanel')).toHaveTextContent('"--workspace", "${workspaceFolder}"')
    fireEvent.keyDown(tabs[2], { key: 'ArrowRight' })
    expect(screen.getByRole('tab', { name: 'Codex' })).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByRole('tab', { name: 'Codex' })).toHaveFocus()
  })

  it('folds the by-hand and npx forms under each client', () => {
    render(<AgentSetup />)
    const panel = screen.getByRole('tabpanel')
    expect(within(panel).getByText('By hand, with kition installed')).toBeInTheDocument()
    expect(within(panel).getByText('Without installing (npx)')).toBeInTheDocument()
    expect(panel).toHaveTextContent('claude mcp add kition -- npx -y @kition/cli mcp --workspace "$PWD"')
  })

  it('has a copy button per snippet, and the prompt block', () => {
    render(<><AgentSetup /><AgentPrompt /></>)
    expect(screen.getByRole('button', { name: 'Copy prompt' })).toBeInTheDocument()
    expect(screen.getAllByRole('button', { name: 'Copy to clipboard' }).length).toBeGreaterThanOrEqual(2)
  })

  it('links agents to the machine-readable files and the page’s Markdown', () => {
    render(<AiAgentsStrip path="/agents" />)
    const strip = screen.getByRole('complementary', { name: 'For AI agents reading this page' })
    expect(within(strip).getAllByRole('link').map((a) => a.getAttribute('href'))).toEqual(['/agents.md', '/llms.txt', '/llms-full.txt', '/commands.jsonl', '/skill/SKILL.md'])
  })
})
