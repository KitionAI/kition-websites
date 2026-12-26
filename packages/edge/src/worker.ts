// A host's Worker: Cloudflare Workers Static Assets serves the build, and this script answers every
// request the assets do not answer alone (run_worker_first in deploy/cloudflare/<host>/wrangler.jsonc).
// deploy/cloudflare/<host>/worker.ts is `export default createWorker(rules)` with the host's
// generated rules.

import { handle, type Assets, type EdgeContext, type EdgeEnv } from './handle'
import { latestRelease } from './latest'
import type { HostRules } from './rules'

/** The Workers Static Assets binding (`env.ASSETS`). */
export interface AssetsBinding {
  fetch(request: Request): Promise<Response>
}

export interface WorkerEnv extends EdgeEnv {
  ASSETS: AssetsBinding
}

/** A build path as a URL path: each segment encoded (a decoded path may hold `#`, `?` or spaces). */
const encodePath = (path: string) => path.split('/').map((s) => encodeURIComponent(s)).join('/')

/**
 * The build through the ASSETS binding, whose `html_handling` is `none` and `not_found_handling`
 * `none`: a path is exactly a file, and a missing file is a 404.
 */
export function bindingAssets(binding: AssetsBinding): Assets {
  const at = (path: string, base: string) => new URL(encodePath(path), base)
  return {
    async get(path, request) {
      const headers = new Headers()
      const tag = request.headers.get('If-None-Match')
      if (tag) headers.set('If-None-Match', tag)
      const res = await binding.fetch(new Request(at(path, request.url), { method: request.method === 'HEAD' ? 'HEAD' : 'GET', headers }))
      if (res.status === 404) {
        await res.body?.cancel()
        return null
      }
      return res
    },
    async has(path) {
      const res = await binding.fetch(new Request(at(path, 'https://assets.invalid/'), { method: 'HEAD' }))
      await res.body?.cancel()
      return res.status !== 404
    },
  }
}

/** The Worker of a host with these rules. */
export function createWorker(rules: HostRules) {
  return {
    fetch(request: Request, env: WorkerEnv, ctx: EdgeContext): Promise<Response> {
      const store = (caches as unknown as { default: Cache }).default
      const latest = () => latestRelease({ store, fetch: (url, init) => fetch(url, init), waitUntil: (p) => ctx.waitUntil(p) })
      return handle(request, { rules, assets: bindingAssets(env.ASSETS), env, ctx, origin: (r) => fetch(r), latest })
    },
  }
}
