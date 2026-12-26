#!/usr/bin/env node
/**
 * The checks to run against a host right after its Worker goes live (docs/deploy.md, "Go live"):
 * a list of concrete addresses, each with the status it must answer and one header or string it
 * must carry. The same list runs against production and, before the deploy, against the Worker on
 * this machine (`wrangler dev` over the build, with the stand-in origin of stub-origin.mjs).
 *
 *   node packages/checks/src/check-live.mjs <host> [<base URL>]
 *
 * <host> is kition.ai, one.kition.ai or developer.kition.ai; <base URL> defaults to https://<host>
 * (for wrangler dev: http://127.0.0.1:<port>). Redirects are not followed. It prints one line a
 * check and exits 1 if any fails. Read-only: every request is a GET or HEAD.
 */
import { pathToFileURL } from 'node:url'

/**
 * One check. `expect.status` is the status; then at least one of `header` ([name, a string the value
 * must contain, or a RegExp]) and `body` (a string the body must contain). `then` names a check run
 * on an address read from this answer's body (the console's own script, loaded through the origin).
 */
const page = (path, title) => ({ name: `page ${path}`, path, expect: { status: 200, header: ['vary', 'Accept'], body: title } })
const markdown = (path, md) => ({ name: `Markdown copy ${md}`, path: md, expect: { status: 200, header: ['x-robots-tag', 'noindex, follow'] } })
const negotiated = (path, md) => ({ name: `Accept: text/markdown on ${path}`, path, headers: { Accept: 'text/markdown' }, expect: { status: 200, header: ['content-location', md] } })
const notFound = (path) => ({ name: `404 ${path}`, path, expect: { status: 404, header: ['x-robots-tag', 'noindex, nofollow'] } })
const file = (path, type, body) => ({ name: `file ${path}`, path, expect: { status: 200, header: ['content-type', type], ...(body ? { body } : {}) } })
const moved = (path, to) => ({ name: `301 ${path}`, path, method: 'HEAD', expect: { status: 301, header: ['location', to] } })
const apiMe = { name: '/api/auth/me reaches the origin (not signed in)', path: '/api/auth/me', expect: { status: 401, header: ['content-type', 'application/json'] } }
const shared = [
  file('/robots.txt', 'text/plain', 'Sitemap:'),
  file('/sitemap.xml', 'xml', '<urlset'),
  file('/llms.txt', 'text/plain', '# '),
  moved('/help', '/docs'),
  apiMe,
]

export const CHECKS = {
  'kition.ai': [
    page('/pricing', '<h1'),
    markdown('/pricing', '/pricing.md'),
    negotiated('/pricing', '/pricing.md'),
    notFound('/no-such-page'),
    moved('/sdk', 'https://developer.kition.ai/'),
    ...shared,
    file('/rss.xml', 'xml', '<rss'),
    page('/blog', '<h1'),
    page('/showcase', '<h1'),
    { name: 'showcase sample file', path: '/showcase/doc/academic-cv/showcase.yaml', expect: { status: 200, header: ['cache-control', 'must-revalidate'] } },
    { name: 'page /login (no Markdown copy)', path: '/login', expect: { status: 200, header: ['content-type', 'text/html'], body: 'href="/app/login"' } },
    {
      name: '/app loads: the origin shell',
      path: '/app',
      expect: { status: 200, header: ['content-type', 'text/html'], body: '/assets/' },
      then: { name: "the shell's first /assets/ script (the origin's, through the Worker)", from: /["'](\/assets\/[^"']+\.js)["']/, expect: { status: 200, header: ['content-type', 'javascript'] } },
    },
  ],
  'one.kition.ai': [
    page('/pricing', '<h1'),
    markdown('/pricing', '/pricing.md'),
    negotiated('/pricing', '/pricing.md'),
    notFound('/no-such-page'),
    ...shared,
    { name: '/app goes to kition.ai (302)', path: '/app', method: 'HEAD', expect: { status: 302, header: ['location', 'https://kition.ai/app'] } },
    moved('/blog', 'https://kition.ai/blog'),
  ],
  'developer.kition.ai': [
    page('/docs/kits/note', '<h1'),
    markdown('/docs/kits/note', '/docs/kits/note.md'),
    negotiated('/docs/kits/note', '/docs/kits/note.md'),
    notFound('/no-such-page'),
    ...shared,
    { name: 'commands.jsonl', path: '/commands.jsonl', method: 'HEAD', expect: { status: 200, header: ['content-type', 'application/jsonl'] } },
    file('/skills/note-editing/SKILL.md', 'text/markdown', 'name: note-editing'),
    { name: '/app goes to kition.ai (302)', path: '/app', method: 'HEAD', expect: { status: 302, header: ['location', 'https://kition.ai/app'] } },
  ],
}

/** What is wrong with one answer, or [] (status, then the header, then the body). */
export function problemsOf(check, status, headers, body) {
  const out = []
  const { expect } = check
  if (status !== expect.status) out.push(`status ${status}, want ${expect.status}`)
  if (expect.header) {
    const [name, want] = expect.header
    const value = headers.get(name)
    const ok = value !== null && (want instanceof RegExp ? want.test(value) : value.includes(want))
    if (!ok) out.push(`${name}: ${value ?? '(none)'}, want ${want}`)
  }
  if (expect.body !== undefined && !body.includes(expect.body)) out.push(`body has no ${JSON.stringify(expect.body)}`)
  return out
}

/** Runs one check against `base`; answers [{ name, url, problems }] (two when it has `then`). */
export async function runCheck(base, check, fetchImpl = fetch) {
  const url = new URL(check.path, base).href
  const method = check.method ?? 'GET'
  const res = await fetchImpl(url, { method, headers: check.headers ?? {}, redirect: 'manual' })
  const body = method === 'HEAD' ? '' : await res.text()
  const results = [{ name: check.name, url, problems: problemsOf(check, res.status, res.headers, body) }]
  if (check.then) {
    const found = check.then.from.exec(body)
    if (!found) results.push({ name: check.then.name, url, problems: [`no address matching ${check.then.from} in the body`] })
    else {
      const next = new URL(found[1], base).href
      const asset = await fetchImpl(next, { method: 'GET', redirect: 'manual' })
      const text = await asset.text()
      results.push({ name: check.then.name, url: next, problems: problemsOf(check.then, asset.status, asset.headers, text) })
    }
  }
  return results
}

/** Runs every check of `host` against `base`; answers the results and how many failed. */
export async function runChecks(host, base, fetchImpl = fetch) {
  const checks = CHECKS[host]
  if (!checks) throw new Error(`no checks for ${host}: one of ${Object.keys(CHECKS).join(', ')}`)
  const results = []
  for (const check of checks) {
    try {
      results.push(...(await runCheck(base, check, fetchImpl)))
    } catch (error) {
      results.push({ name: check.name, url: new URL(check.path, base).href, problems: [String(error?.message ?? error)] })
    }
  }
  return { results, failed: results.filter((r) => r.problems.length).length }
}

async function main() {
  const [host, base = host ? `https://${host}` : undefined] = process.argv.slice(2)
  if (!host) {
    console.error('usage: node packages/checks/src/check-live.mjs <host> [<base URL>]')
    process.exit(2)
  }
  const { results, failed } = await runChecks(host, base)
  for (const r of results) console.log(`${r.problems.length ? 'FAIL' : 'ok  '} ${r.name} (${r.url})${r.problems.length ? `: ${r.problems.join('; ')}` : ''}`)
  console.log(failed ? `# ${failed} of ${results.length} checks failed` : `# all ${results.length} checks passed`)
  process.exit(failed ? 1 : 0)
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main()
