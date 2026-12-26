// RFC 9116 security.txt for the three sites (O61). install-static-icons.mjs writes it to
// each build's /.well-known/security.txt; the server redirects /security.txt there.
// Renew SECURITY_TXT_EXPIRES before it lapses: security-txt.test.mjs fails within 60 days of it.
// No import of site.mjs: the Security page imports this module into the browser bundle,
// and site.mjs reads process.env. security-txt.test.mjs checks these match site.mjs ORIGINS.
export const SECURITY_TXT_ORIGINS = { ai: 'https://kition.ai', one: 'https://one.kition.ai', dev: 'https://developer.kition.ai' }

/** security@kition.ai: kition.ai mail is Cloudflare Email Routing (MX route{1,2,3}.mx.cloudflare.net). */
export const SECURITY_CONTACT = 'mailto:security@kition.ai'
/** The desktop repo's SECURITY.md and the app's support link use support@kition.ai; list it too. */
export const SECURITY_CONTACT_ALT = 'mailto:support@kition.ai'
export const SECURITY_TXT_EXPIRES = '2027-11-06T00:00:00Z'
export const SECURITY_POLICY = `${SECURITY_TXT_ORIGINS.one}/security#report`
export const SECURITY_LANGUAGES = 'en, zh'
export const SECURITY_TXT_PATH = '.well-known/security.txt'

/**
 * The security.txt body for one site ('ai' | 'one' | 'dev'). Build scripts pass the site's origin
 * from site.mjs ORIGINS (KITION_ONE_ORIGIN can move the One site); the default is the table above.
 */
export function securityTxt(site, origin = SECURITY_TXT_ORIGINS[site]) {
  if (!SECURITY_TXT_ORIGINS[site] || !origin) throw new Error(`unknown site ${site}`)
  return [
    '# Kition security contact (RFC 9116). We reply within two working days.',
    `Contact: ${SECURITY_CONTACT}`,
    `Contact: ${SECURITY_CONTACT_ALT}`,
    `Expires: ${SECURITY_TXT_EXPIRES}`,
    `Preferred-Languages: ${SECURITY_LANGUAGES}`,
    `Canonical: ${origin}/${SECURITY_TXT_PATH}`,
    `Policy: ${SECURITY_POLICY}`,
    '',
  ].join('\n')
}

const DAY_MS = 24 * 60 * 60 * 1000
/** Fail this many days before Expires so the file is renewed while still valid. */
export const SECURITY_TXT_RENEW_DAYS = 60

/**
 * Problems with a site's security.txt (RFC 9116 §2.5): Contact at least once; Expires exactly
 * once, ISO 8601 and more than SECURITY_TXT_RENEW_DAYS away; Preferred-Languages at most once;
 * Canonical naming this site's URL; Policy present. Pure (no fs), so the page bundle can import it.
 */
export function securityTxtProblems(text, site, now = new Date(), origin = SECURITY_TXT_ORIGINS[site]) {
  const problems = []
  const fields = new Map()
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim()
    if (!line || line.startsWith('#')) continue
    const m = /^([A-Za-z-]+):\s*(.+)$/.exec(line)
    if (!m) { problems.push(`unparseable line: ${line}`); continue }
    const name = m[1].toLowerCase()
    fields.set(name, [...(fields.get(name) ?? []), m[2].trim()])
  }
  const one = (name) => fields.get(name) ?? []
  const contacts = one('contact')
  if (!contacts.length) problems.push('missing Contact')
  for (const c of contacts) if (!/^(mailto:|https:\/\/|tel:)/.test(c)) problems.push(`Contact must be mailto:, https:// or tel: (${c})`)
  const expires = one('expires')
  if (expires.length !== 1) problems.push('Expires must appear exactly once')
  else {
    const at = Date.parse(expires[0])
    if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})$/.test(expires[0]) || Number.isNaN(at)) problems.push(`Expires is not an RFC 3339 date: ${expires[0]}`)
    else if (at - now.getTime() < SECURITY_TXT_RENEW_DAYS * DAY_MS) problems.push(`Expires ${expires[0]} is within ${SECURITY_TXT_RENEW_DAYS} days: renew SECURITY_TXT_EXPIRES in packages/seo/src/security-txt.mjs`)
  }
  if (one('preferred-languages').length > 1) problems.push('Preferred-Languages must appear at most once')
  const canonical = `${origin}/${SECURITY_TXT_PATH}`
  if (!one('canonical').includes(canonical)) problems.push(`Canonical must include ${canonical}`)
  if (!one('policy').length) problems.push('missing Policy')
  return problems
}
