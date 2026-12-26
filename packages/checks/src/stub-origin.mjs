#!/usr/bin/env node
/**
 * A stand-in for the origin server, for running a host's Worker on this machine (`wrangler dev
 * --local-upstream 127.0.0.1:<port>`) and the live checks against it (check-live.mjs). It answers
 * what the origin answers on the paths the Worker hands it: `/api/auth/me` 401 (not signed in), the
 * console's shell under `/app` with one hashed script under `/assets/`, that script, a JSON 404 for
 * any other `/assets/` file or `.data`, `/__manifest` 204, and a plain 200 for any other path.
 *
 *   node packages/checks/src/stub-origin.mjs [<port>]     # default 4410
 */
import { createServer } from 'node:http'
import { pathToFileURL } from 'node:url'

export const STUB_SCRIPT = '/assets/entry.client-STUB.js'
/** As React Router's SPA shell: a module preload of its entry, then an inline import of it. */
export const STUB_SHELL = `<!doctype html><html><head><link rel="modulepreload" href="${STUB_SCRIPT}"/></head><body><script type="module">import("${STUB_SCRIPT}")</script></body></html>`

/** The stand-in's answer to `method path`: [status, headers, body]. */
export function stubAnswer(method, path) {
  const json = { 'Content-Type': 'application/json; charset=utf-8', 'X-From': 'stub-origin' }
  if (path === '/api/auth/me') return [401, json, '{"error":"unauthorized"}']
  if (path === STUB_SCRIPT) return [200, { 'Content-Type': 'text/javascript; charset=utf-8', 'Cache-Control': 'public, max-age=31536000, immutable', 'X-From': 'stub-origin' }, 'export {}\n']
  if (path.startsWith('/assets/') || path.endsWith('.data')) return [404, json, '{"error":"not found"}']
  if (path === '/__manifest') return [204, { 'X-Remix-Reload-Document': 'true', 'Cache-Control': 'no-cache', 'X-From': 'stub-origin' }, '']
  if (path === '/app' || path.startsWith('/app/')) return [200, { 'Content-Type': 'text/html; charset=utf-8', 'X-From': 'stub-origin' }, STUB_SHELL]
  return [200, { 'Content-Type': 'text/plain; charset=utf-8', 'X-From': 'stub-origin' }, `origin ${method} ${path}\n`]
}

export function startStubOrigin(port = 4410, host = '127.0.0.1') {
  const server = createServer((req, res) => {
    const path = new URL(req.url, 'http://stub').pathname
    const [status, headers, body] = stubAnswer(req.method, path)
    res.writeHead(status, headers)
    res.end(req.method === 'HEAD' || status === 204 ? undefined : body)
  })
  return new Promise((resolve) => server.listen(port, host, () => resolve(server)))
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const port = Number(process.argv[2] ?? 4410)
  await startStubOrigin(port)
  console.log(`[stub-origin] http://127.0.0.1:${port}`)
}
