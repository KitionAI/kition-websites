import { useLocation } from '@kition-websites/ui/routed/router'
import { CheckIcon, ChevronDownIcon, CopyIcon, ExternalLinkIcon, FileTextIcon, MessageSquareIcon, SparklesIcon } from '@kition/tessera/icons/react'
import { DEV_ORIGIN } from '@kition-websites/content/kits/agent-setup'
import { PUBLISHED_LINE } from '@kition-websites/content/kits/published-kits'
import './dev-ai.css'

/**
 * "Copy for AI" on developer.kition.ai (after Tessera's site/src/shell/CopyForAI.tsx): the page as
 * Markdown (its prerendered `.md` twin), a prompt that points an assistant at it, and links to
 * the Markdown and llms.txt. A <details> disclosure of plain links, so it works without
 * JavaScript; with lib/copy-for-ai.ts, the two copy items copy instead of opening.
 */

export type CopyStatus = 'idle' | 'copied' | 'error'

/**
 * A small copy button for a code block. Static markup: lib/copy-buttons.ts copies the text of the
 * block's <pre>, says "Copied" (or "Select it") for 1.6 s and fires the site's `cta_click` on success.
 */
export function CopyButton({ placement, contentId = 'copy-code', label = 'Copy', className }: { placement: string; contentId?: string; label?: string; className?: string }) {
  return (
    <button
      type="button"
      className={['dva-copy', className].filter(Boolean).join(' ')}
      data-status="idle"
      data-copy-button={placement}
      data-content-id={contentId}
      data-label={label}
      aria-label={`${label}${label === 'Copy' ? ' to clipboard' : ''}`}
    >
      <CopyIcon size={13} aria-hidden="true" className="dva-copy-idle" />
      <CheckIcon size={13} aria-hidden="true" className="dva-copy-done" />
      <span aria-live="polite">{label}</span>
    </button>
  )
}

/** The Markdown twin of a prerendered page: `/docs/embed` → `/docs/embed.md`, `/` → `/index.md`. */
export function markdownPath(path: string): string {
  const clean = path.split(/[?#]/)[0].replace(/\/+$/, '')
  return clean === '' ? '/index.md' : `${clean}.md`
}

/** Where the editor comes from, in one sentence (claim D49), for every embed topic. */
const KIT_PACKAGE_MODEL = 'The kit package is static files (the editor and its WebAssembly engine) that you host on your own CDN, on an origin apart from your page; the browser downloads it from kit.url when someone opens a file, with no Kition server involved.'

/** What an assistant should keep in mind for each topic (kept to what the docs say). */
export const RULES: Record<string, string> = {
  overview: 'Pick the way in first (embed in your page, embed by link, script, headless, or an agent over MCP), then follow that guide.',
  'quick-start': 'Install @kition/sdk, import KitionEmbed from @kition/sdk/embed, put the kit package on your CDN, mount with KitionEmbed.mount on an element with kit.url pointing at it, and save through your own StorageProvider. ' + KIT_PACKAGE_MODEL,
  'embed-ways': 'There are two ways to embed: in the page with @kition/sdk/embed (KitionEmbed.mount over your own StorageProvider and IdentityProvider; events, agent port and draft review; single-user), or by link with @kition/sdk/embed/server (your server signs an open token, the page frames one iframe, files go through signed callbacks; single-user). Pick one first, then follow its guide. ' + KIT_PACKAGE_MODEL,
  embed: 'Mount with KitionEmbed.mount over your own StorageProvider and IdentityProvider; every save goes back through your storage, and a write carries the version it read. ' + KIT_PACKAGE_MODEL,
  script: 'Run scripts through @kition/sdk/script: edit the document inside model.run(...) and sync, then save; the same script runs in a page, in Node and headless.',
  headless: 'Run kits from Node with @kition/sdk/script/node (openHeadless or openKitPackage); save, then shut the file down.',
  cli: 'Install kition with npm install -g @kition/cli (or install.sh / install.ps1), install kits with kition kit install <kit>, then run them on one workspace folder: kition mcp for an agent, kition serve for a program, kition gateway for the editors in a browser. Run kition doctor when something is wrong.',
  hosts: 'Start kition serve --workspace <folder> after installing the kits it needs, and send it one JSON request per line on standard input; files are named by their path in the workspace.',
  agent: 'Use the kit tools over MCP: _inspect before editing, find real command ids with _commands, edit with _run, then _check and fix what it reports. Never merge a draft: a person does.',
  agents: 'Use the kit tools over MCP: _inspect before editing, find real command ids with _commands, edit with _run, then _check and fix what it reports. Never merge a draft: a person does.',
  collab: 'The SDK editors are single-user; real-time co-editing is part of Kition One. The sync protocol kition-sync/1 is open, with its client in @kition/sdk/sync.',
  collaboration: 'The SDK editors are single-user; real-time co-editing is part of Kition One. The sync protocol kition-sync/1 is open, with its client in @kition/sdk/sync.',
  distribution: 'Install kition from npm (@kition/cli) and the kits with kition kit install; every kit is on npm (@kition/<kit>, @kition/<kit>-<platform>) and the kit index is @kition/kits.',
  viewer: 'Kition Viewer opens a file read-only with no toolbar, the kit picked by the file name: KitionViewer.mount (or KitionEmbed.mount with permissions: { mode: \'view\' } and ui: { toolbar: \'none\' }) over a storage that only reads. Your assistant reads through the agent port (_inspect, _query, _check, and _run for commands that only read); every write is refused with read-only. The SDK ships no chat and no model. ' + KIT_PACKAGE_MODEL,
  url: 'Run @kition/sdk/embed/server on your server and frame one signed iframe link; it is single-user; real-time co-editing is part of Kition One.',
  kiv: 'kiv is not released yet: there is nothing to install. v0 handles slide files only (.pptx, .kslide); every command takes --json, and exit codes are 0 done, 1 conflicts, 2 a check failed, 4 usage or environment error.',
}

const BASE_RULE = `Use only the APIs, options and commands these docs show; do not guess names. ${PUBLISHED_LINE}`

/** The prompt "Copy a prompt for your assistant" copies. */
export function pagePrompt({ title, path, topic, origin = DEV_ORIGIN }: { title: string; path: string; topic?: string; origin?: string }): string {
  const rule = (topic && RULES[topic]) || RULES.overview
  return [
    `I'm building with the Kition SDK. Help me with what the page "${title}" on developer.kition.ai covers.`,
    `Read that page as Markdown first and follow it: ${origin}${markdownPath(path)}`,
    `All of the SDK docs in one file: ${origin}/llms-full.txt`,
    `Rule of thumb: ${rule}`,
    BASE_RULE,
  ].join('\n')
}

/**
 * The Copy for AI menu. `path` defaults to the current location; `title` names the page in the
 * prompt; `topic` picks the rule of thumb (a docs slug or way-in page). Static markup: a <details>
 * of plain links, so it works without JavaScript; lib/copy-for-ai.ts makes the two copy items copy
 * (the prompt is written into the page at build time), closes the menu on Escape or a click outside
 * and moves through it with the arrow keys.
 */
export function CopyForAI({ title, path, topic, placement = 'copy-for-ai', className }: { title: string; path?: string; topic?: string; placement?: string; className?: string }) {
  const location = useLocation()
  const page = path ?? location.pathname
  const md = markdownPath(page)
  return (
    // data-md-skip: page chrome, left out of the page's Markdown twin (packages/seo/src/generate-markdown.mjs).
    <details className={['dva-ai', className].filter(Boolean).join(' ')} data-md-skip="" data-copy-for-ai={placement} data-prompt={pagePrompt({ title, path: page, topic })}>
      <summary className="dva-ai-trigger" aria-label="Copy for AI: this page as Markdown, or a prompt for your assistant">
        <SparklesIcon size={14} aria-hidden="true" className="dva-ai-idle" />
        <CheckIcon size={14} aria-hidden="true" className="dva-ai-done" />
        <span data-ai-label="">Copy for AI</span>
        <ChevronDownIcon size={13} aria-hidden="true" className="dva-ai-chev" />
      </summary>
      <ul className="dva-menu">
        <li>
          <a className="dva-menu-item" href={md} data-ai-copy="markdown">
            <FileTextIcon size={15} aria-hidden="true" />
            <span><b>Copy page as Markdown</b><small>{md}</small></span>
          </a>
        </li>
        <li>
          <a className="dva-menu-item" href={md} data-ai-copy="prompt">
            <MessageSquareIcon size={15} aria-hidden="true" />
            <span><b>Copy a prompt for your assistant</b><small>names this page and llms-full.txt</small></span>
          </a>
        </li>
        <li className="dva-menu-sep" role="separator" />
        <li>
          <a className="dva-menu-item" href={md}>
            <ExternalLinkIcon size={15} aria-hidden="true" />
            <span><b>Open Markdown</b></span>
          </a>
        </li>
        <li>
          <a className="dva-menu-item" href="/llms.txt">
            <ExternalLinkIcon size={15} aria-hidden="true" />
            <span><b>Open llms.txt</b></span>
          </a>
        </li>
      </ul>
    </details>
  )
}
