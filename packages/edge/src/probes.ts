// Requests that try to read credentials, local files, debug pages or cloud metadata: answered with
// a JSON 404 before anything else, as the Go server answered them (the same lists and rules).

import { cleanPath } from './paths'

const PREFIXES = [
  '/@fs/', '/.anthropic/', '/.aws/', '/.azure/', '/.claude/', '/.codex/', '/.continue/', '/.config/anthropic/',
  '/.config/gcloud/', '/.config/openai/', '/.cursor/', '/.docker/', '/.gcloud/', '/.git/', '/.github/workflows/',
  '/.gitlab/', '/.gradle/', '/.hermes/', '/.kube/', '/.openai/', '/.openclaw/', '/.ssh/', '/.svn/', '/.streamlit/',
  '/.terraform/', '/.vscode/', '/__/firebase/', '/@vite/', '/___proxy_subdomain_cpanel', '/___proxy_subdomain_whm',
  '/_ignition/', '/actuator/', '/cgi-bin/fetch', '/cgi-bin/test', '/debug/default/', '/ecp/', '/horizon/',
  '/latest/meta-data/', '/proc/self/', '/rails/info/', '/storage/logs/', '/telescope/', '/web-inf/', '/wordpress/',
  '/wp/', '/wp1/',
]

const FRAGMENTS = [
  '/.aws/', '/.azure/', '/.gcloud/', '/.git/', '/.kube/', '/.ssh/', '/.svn/', '/.terraform/', '/credentials',
  '/etc/passwd', '/iam/security-credentials', '/iam/temp-creds', '/iam/temporary-credentials', '/metadata/iam/',
  '/meta-inf/', '/actuator/', '/service-account', '/service_account', '/serviceaccount', '/secrets/',
  '/task-credentials', '/terraform.tfstate', '/wp-includes/',
]

const BASENAMES = new Set([
  '.aider.conf.yml', '.bash_history', '.aws_creds.json', '.claude.json', '.dockerconfigjson', '.dev.vars', '.ds_store',
  '.env', '.gitlab-ci.yml', '.mcp.json', '.netrc', '.npmrc', '.openai.json', '.pypirc', '.s3cfg', '.zsh_history',
  'amplifyconfiguration.json', 'anthropic.json', 'application.env', 'application-prod.properties',
  'application-prod.yml', 'application.properties', 'application.yml', 'application.yaml',
  'application_default_credentials.json', 'app-config.json', 'appsettings.json', 'appsettings.development.json',
  'appsettings.production.json', 'adminer.php', 'api-keys.json', 'auth.json', 'aws-credentials',
  'aws-credentials.json', 'aws.env', 'aws.json', 'aws_credentials', 'aws_credentials.txt', 'backup.sql',
  'bootstrap.yml', 'claude.json', 'client_secret.json', 'config.env', 'config.json', 'config.php', 'config.php.bak',
  'config.py', 'config.toml', 'config.yaml', 'config.yml', 'configuration.php.bak', 'creds.json', 'credentials.ini',
  'credentials.json', 'database.sql', 'database.php', 'database.yml', 'db.sql', 'docker-compose.yml',
  'docker-compose.yaml', 'dump.sql', 'env', 'env.json', 'firebase-admin.json', 'firebase-adminsdk.json',
  'firebase-config.json', 'firebase-credentials.json', 'firebase-service-account.json', 'firebase.json',
  'gcp-credentials.json', 'gcp-key.json', 'gcp-service.json', 'gc-service.json', 'google-cloud-key.json',
  'google-credentials.json', 'google-service-account.json', 'gradle.properties', 'id_dsa', 'id_ecdsa', 'id_ed25519',
  'id_rsa', 'kubernetes.yml', 'kubernetes.yaml', 'key.json', 'key.pem', 'keyfile.json', 'local.settings.json',
  'localhost.key', 'openai.json', 'openai_key.json', 'openapi.json', 'environ', 'passwd', 'phpinfo.php',
  'privatekey.key', 'rclone.conf', 'rootkey.csv', 'sa.json', 'secret.json', 'secrets.env', 'secrets.json',
  'secrets.yaml', 'secrets.yml', 'sendgrid.env', 'server.key', 'serverless.yaml', 'serverless.yml',
  'service-account.json', 'service-principal.json', 'serviceaccountkey.json', 'settings.json', 'settings.local.py',
  'settings.py', 'stripe.env', 'stripe.json', 'terraform.tfstate', 'terraform.tfstate.backup', 'terraform.tfvars',
  'trace.axd', 'web.config', 'web.xml', 'wlwmanifest.xml', 'wp-config.php', 'xmlrpc.php',
])

const ENDPOINTS = new Set([
  '/__debug__', '/_debugbar/open', '/console', '/debug', '/graphql', '/graphql/console', '/info.php', '/index.php',
  '/login.action', '/log-viewer', '/phpmyadmin', '/server', '/server-status', '/set_captcha_validated.php',
  '/tracking.php', '/v2/_catalog', '/v1/graphql', '/wp-json', '/wp-login.php', '/config/azure.json',
  '/config/prod.exs', '/public/admin.json',
])

const FETCH_PATHS = new Set(['/fetch', '/load', '/out', '/proxy', '/redirect', '/request', '/url', '/webhook'])

/** The cleaned path the probe rules read: backslashes as slashes, rooted, Go's path.Clean. */
function probePath(value: string): string {
  const cleaned = cleanPath(`/${value.replaceAll('\\', '/').replace(/^\/+/, '')}`)
  return cleaned === '.' || cleaned === '' ? '/' : cleaned
}

/**
 * A command's page (`/docs/kits/scene/commands/modal.key`) and its earlier address, without `/docs`: its
 * name may end as a key file does. Not in the Go server's rules, which answered these pages with a 404.
 */
const COMMAND_PAGE = /^(?:\/docs)?\/kits\/[^/]+\/commands\/[^/]+$/

/** Go's `url.QueryUnescape` (`+` is a space); the raw text when it does not decode. */
function queryUnescape(value: string): string {
  try {
    return decodeURIComponent(value.replaceAll('+', ' '))
  } catch {
    return ''
  }
}

/**
 * Whether a request is a high-confidence attempt to read credentials, local files, debug pages or
 * cloud instance metadata. `rawQuery` is the query without its `?`.
 */
export function isSecurityProbe(requestPath: string, rawQuery: string): boolean {
  const normalized = probePath(requestPath).toLowerCase()
  if (PREFIXES.some((p) => normalized.startsWith(p))) return true
  if (FRAGMENTS.some((f) => normalized.includes(f))) return true
  if (ENDPOINTS.has(normalized)) return true
  const base = normalized.slice(normalized.lastIndexOf('/') + 1) || '/'
  if (BASENAMES.has(base) || base.startsWith('.env') || base.startsWith('env.')) return true
  if (base.includes('credential') || base.includes('service-account') || base.includes('service_account') || base.includes('private-key')) return true
  if (base.endsWith('.sql') || base.endsWith('.tfstate') || base.endsWith('.tfvars')) return true
  if (base === 'pom.properties' || base.endsWith('.application')) return true
  if (base.endsWith('.key') && base !== 'public.key' && !COMMAND_PAGE.test(normalized)) return true
  const query = queryUnescape(rawQuery.toLowerCase())
  if (query.includes('169.254.169.254') || query.includes('metadata.google.internal')) return true
  return FETCH_PATHS.has(normalized) && query !== ''
}
