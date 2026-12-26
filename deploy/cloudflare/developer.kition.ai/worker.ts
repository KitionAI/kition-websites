// developer.kition.ai's Worker: the shared edge logic (packages/edge) over this host's rules, which
// deploy/cloudflare/prepare.mjs writes to .generated/rules.json from content/site/edge.yaml.
import { createWorker } from '../../../packages/edge/src/worker'
import type { HostRules } from '../../../packages/edge/src/rules'
import rules from './.generated/rules.json'

export default createWorker(rules as HostRules)
