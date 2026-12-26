#!/usr/bin/env node
// Prepares the Workers of the given hosts (all three without arguments) for `wrangler deploy` or a
// local run, after the sites' builds: writes each Worker's .generated/rules.json and its build's
// _headers from content/site/edge.yaml, checks its wrangler.jsonc against the rules and its build
// against Workers Static Assets' limits, and prints what it found. It deploys nothing.
//
// kition.ai's build must also have at least REPLAY_STAGE_FLOORS.ai kits whose stage (the home
// page's frame, the showcase's embed) plays a replay; --allow-few-replays prepares a build with
// fewer, for a deliberate deploy without them, and still prints how many it has.
//
// Naming a host is preparing it for a deploy: a kition.ai built from uncommitted samples is refused.
// Without a host (pnpm check:edge) it is only checked, so someone editing the samples stops no one.
//
//   node deploy/cloudflare/prepare.mjs [kition.ai] [one.kition.ai] [developer.kition.ai] [--allow-few-replays]
import { fileURLToPath } from 'node:url'
import { LIMITS, prepareHost } from '../../packages/edge/src/prepare.mjs'
import { ORIGINS, REPLAY_STAGE_FLOORS } from '../../packages/seo/src/site.mjs'

const root = fileURLToPath(new URL('../..', import.meta.url))
const args = process.argv.slice(2)
const allowFewReplays = args.includes('--allow-few-replays')
const unknown = args.filter((a) => a.startsWith('--') && a !== '--allow-few-replays')
if (unknown.length) {
  console.error(`FAIL unknown option ${unknown.join(' ')}`)
  process.exit(1)
}
const named = args.filter((a) => !a.startsWith('--'))
const hosts = named.length ? named : ['kition.ai', 'one.kition.ai', 'developer.kition.ai']
/** The floor of kits' stages with a replay for `host` (REPLAY_STAGE_FLOORS of its site). */
const replayFloorOf = (host) => {
  const site = Object.keys(ORIGINS).find((s) => new URL(ORIGINS[s]).host === host)
  return site ? REPLAY_STAGE_FLOORS[site] ?? 0 : 0
}
let failed = false
for (const host of hosts) {
  try {
    const floor = replayFloorOf(host)
    const { limits, notFoundRedirects, replays } = prepareHost(root, host, { replayFloor: allowFewReplays ? 0 : floor, deploy: named.length > 0 })
    const mib = (limits.largest.bytes / 1048576).toFixed(1)
    console.log(`${host}: ${limits.files} files (${limits.fitsFree ? 'within' : 'over'} the Free plan's ${LIMITS.freeFiles}; a paid plan allows ${LIMITS.paidFiles}), largest ${limits.largest.path} ${mib} MiB (a file may have ${LIMITS.fileBytes / 1048576} MiB); ${notFoundRedirects} redirects from the build's 404 list`)
    if (floor) {
      const none = replays.without.length ? `; none on ${replays.without.join(', ')}` : ''
      console.log(`${host}: ${replays.replays} samples with a replay; ${replays.withReplay.length} of ${replays.kits.length} kits' stages play one (floor ${floor})${none}`)
      if (allowFewReplays && replays.withReplay.length < floor) console.warn(`WARN ${host}: below the replay floor, prepared because of --allow-few-replays`)
    }
  } catch (error) {
    failed = true
    console.error(`FAIL ${error.message}`)
  }
}
process.exit(failed ? 1 : 0)
