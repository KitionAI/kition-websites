// What the edge tests run on: a host's rules from content/site/edge.yaml, a build as a map of files
// (as the Go tests wrote a fake build into a folder), an origin that records what reaches it, and
// a context that keeps what the Worker sends after answering.

import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import YAML from 'yaml'
import { handle, type Assets, type EdgeEnv } from './handle'
import type { DesktopRelease } from './latest'
import { rulesFor, type HostRules } from './rules'

export const EDGE_YAML = fileURLToPath(new URL('../../../content/site/edge.yaml', import.meta.url))

/** The parsed content/site/edge.yaml. */
export const edgeFile = () => YAML.parse(readFileSync(EDGE_YAML, 'utf8'))

/** A host's rules, as the Worker gets them. */
export const hostRules = (host: string, notFoundRedirects: Record<string, string> = {}): HostRules => rulesFor(edgeFile(), host, { notFoundRedirects })

const TYPES: Record<string, string> = {
  '.html': 'text/html',
  '.md': 'text/markdown',
  '.txt': 'text/plain',
  '.js': 'text/javascript',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.xml': 'application/xml',
  '.webmanifest': 'application/manifest+json',
}

/** A build as a map of files, read the way the ASSETS binding reads it (a path is exactly a file). */
export function mapAssets(files: Record<string, string>): Assets & { reads: string[] } {
  const reads: string[] = []
  const type = (path: string) => TYPES[path.slice(path.lastIndexOf('.'))] ?? 'application/octet-stream'
  return {
    reads,
    async get(path, request) {
      reads.push(path)
      if (!Object.hasOwn(files, path)) return null
      // As Workers Static Assets answers: its own Cache-Control, which the Worker replaces.
      return new Response(request.method === 'HEAD' ? null : files[path], { headers: { 'Content-Type': type(path), ETag: `"${path.length}"`, 'Cache-Control': 'public, max-age=0, must-revalidate' } })
    },
    async has(path) {
      return Object.hasOwn(files, path)
    },
  }
}

/**
 * The fake build of the Go tests (writePortalDist): the home page, /pricing with their Markdown
 * copies, the 404 shell, security.txt and the web manifest.
 */
export const portalDist = (more: Record<string, string> = {}): Record<string, string> => ({
  '/index.html': 'portal-index',
  '/index.md': '# Kition',
  '/__spa-fallback.html': 'spa-fallback',
  '/pricing/index.html': 'pricing',
  '/pricing.md': '# Pricing',
  '/.well-known/security.txt': 'Contact: https://kition.ai/contact',
  '/site.webmanifest': '{"name":"Kition"}',
  ...more,
})

export interface Run {
  response: Response
  body: string
  /** What reached the origin. */
  origin: Request[]
  /** What the Worker sent after answering (page-view records). */
  after: Request[]
}

export interface RunOptions {
  method?: string
  headers?: Record<string, string>
  body?: string
  env?: EdgeEnv
  rules?: HostRules
  /** Kition Desktop's latest release, as the Worker reads it (default: not read). */
  latest?: () => Promise<DesktopRelease | null>
  /** The origin's answer (default: a 200 naming the path, with `X-From: origin`). */
  originAnswer?: (request: Request) => Response
}

/** One request to `host`'s Worker over `files`. */
export async function run(host: string, files: Record<string, string>, target: string, options: RunOptions = {}): Promise<Run> {
  const rules = options.rules ?? hostRules(host)
  const origin: Request[] = []
  const after: Request[] = []
  const waits: Promise<unknown>[] = []
  const request = new Request(`https://${host}${target}`, { method: options.method ?? 'GET', headers: options.headers, body: options.body })
  const response = await handle(request, {
    rules,
    assets: mapAssets(files),
    env: options.env ?? {},
    ctx: { waitUntil: (p) => waits.push(p) },
    origin: async (r) => {
      if (r.url.includes('/edge-pageviews')) after.push(r)
      else origin.push(r)
      if (options.originAnswer && !r.url.includes('/edge-pageviews')) return options.originAnswer(r)
      return new Response(`origin: ${new URL(r.url).pathname}`, { status: 200, headers: { 'X-From': 'origin' } })
    },
    latest: options.latest,
    now: () => 1733300000000,
  })
  await Promise.all(waits)
  const body = request.method === 'HEAD' ? '' : await response.text()
  return { response, body, origin, after }
}
