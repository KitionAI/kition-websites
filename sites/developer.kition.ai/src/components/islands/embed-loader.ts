/**
 * `@kition/sdk/embed`, loaded at runtime from the kits origin (never bundled: the site has no build
 * dependency on it). The types are the subset of its public API (kition-sdk
 * packages/embed/src/types.ts) the live kits use.
 */

export type EmbedStoredFile = { bytes: ArrayBuffer | Uint8Array; version: string }

export type EmbedStorage = {
  read: (fileId: string) => Promise<EmbedStoredFile>
  stamp: (fileId: string) => Promise<string | null>
  write: (fileId: string, bytes: Uint8Array, options: { expectedVersion: string | null }) => Promise<{ version: string }>
  create: (name: string, bytes: Uint8Array) => Promise<{ fileId: string; name?: string; version?: string }>
}

export type EmbedMountOptions = {
  kit: { id: string; url: string }
  file: { id: string; name: string }
  storage: EmbedStorage
  locale?: string
  theme?: { colorScheme: 'light' | 'dark'; tokens?: Record<string, string> }
  /** `view` opens the document read-only (KitEmbed EM9). */
  permissions?: { mode: 'edit' | 'comment' | 'view' }
  /** `toolbar: 'none'` hides the kit's ribbon tabs (EM10). */
  ui?: { toolbar?: 'none' }
  /** What the person may take out, and the watermark the kit draws (Kit UI `document.permissions`, `document.watermark`). */
  display?: EmbedDisplay
  timeoutMs?: number
}

export type EmbedDisplay = { permissions?: { download: boolean; export: boolean; share: boolean }; watermark?: { text: string } | null }

/** One JSON-RPC message to or from the agent port (MCP). */
export type AgentPortMessage = { jsonrpc: '2.0'; id?: number | string; method?: string; params?: Record<string, unknown>; result?: unknown; error?: { code: number; message: string } }

/** `editor.agentPort()` (EM18): an MCP server over the open document; `handle` answers one message. */
export type EmbedAgentPort = {
  handle: (message: AgentPortMessage) => Promise<AgentPortMessage | null>
  close: () => void
}

export type EmbedEditorHandle = {
  ready: () => Promise<void>
  save: () => Promise<{ saved: boolean; version: string | null }>
  on: (event: 'saved' | 'changed' | 'error', listener: (value: unknown) => void) => () => void
  agentPort: (options?: { label?: string; principal?: string; draft?: boolean }) => EmbedAgentPort
  destroy: () => void
}

export type EmbedModule = {
  KitionEmbed: { mount: (element: HTMLElement, options: EmbedMountOptions) => Promise<EmbedEditorHandle> }
  EmbedConflictError: new (fileId: string, currentVersion: string) => Error
}

const loaded = new Map<string, Promise<EmbedModule>>()

/** Imports `@kition/sdk/embed` from `url` once per page. */
export function loadEmbed(url: string): Promise<EmbedModule> {
  let module = loaded.get(url)
  if (!module) {
    module = import(/* @vite-ignore */ url) as Promise<EmbedModule>
    module.catch(() => loaded.delete(url))
    loaded.set(url, module)
  }
  return module
}
