// After kition.ai's build: the file the site's Cloudflare Worker is prepared with
// (pages/edge/not-found-redirects.json.ts) moves from dist/edge/ to sites/kition.ai/.edge/, where
// deploy/cloudflare/prepare.mjs reads it. It is not published.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

/** Moves `<dist>/edge/*.json` to `<dist>/../.edge/` and removes `<dist>/edge`. Returns the names moved. */
export function moveEdgeFiles(dist) {
  const from = path.join(dist, 'edge')
  if (!fs.existsSync(from)) return []
  const to = path.join(dist, '..', '.edge')
  fs.mkdirSync(to, { recursive: true })
  const names = fs.readdirSync(from).filter((n) => n.endsWith('.json'))
  for (const name of names) fs.renameSync(path.join(from, name), path.join(to, name))
  fs.rmSync(from, { recursive: true, force: true })
  return names
}

/** @returns {import('astro').AstroIntegration} */
export default function edgeFiles() {
  return {
    name: 'edge-files',
    hooks: {
      'astro:build:done': ({ dir, logger }) => {
        const names = moveEdgeFiles(fileURLToPath(dir))
        logger.info(`moved ${names.join(', ') || 'nothing'} to .edge/ for the Cloudflare Worker`)
      },
    },
  }
}
