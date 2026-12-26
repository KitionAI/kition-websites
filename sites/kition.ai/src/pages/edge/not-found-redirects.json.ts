// The addresses kition.ai's 404 page sends on in the browser (lib/legacy-redirect-table.ts), as a
// JSON object, old address to new: the site's Cloudflare Worker answers them with a 301 instead
// (packages/edge, deploy/cloudflare/prepare.mjs). The build moves this file out of dist to
// sites/kition.ai/.edge/ (lib/edge-files.mjs): it is not a page of the site.
import type { APIRoute } from 'astro'
import { legacyRedirectTable } from '../../lib/legacy-redirect-table'

export const GET: APIRoute = () =>
  new Response(`${JSON.stringify(legacyRedirectTable(), null, 2)}\n`, { headers: { 'Content-Type': 'application/json' } })
