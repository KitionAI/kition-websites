import { test } from 'vitest'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { tmpdir } from 'node:os'
import { auditSecurityTxt } from '@kition-websites/checks/audit-static-seo.mjs'
import {
  SECURITY_TXT_EXPIRES, SECURITY_TXT_ORIGINS, SECURITY_TXT_PATH, SECURITY_TXT_RENEW_DAYS,
  securityTxt, securityTxtProblems,
} from './security-txt.mjs'
import { ORIGINS } from './site.mjs'
import { installStaticIcons } from './install-static-icons.mjs'

const SITES = ['ai', 'one', 'dev']
// The sites this repository builds, and where each build lands.
const BUILDS = { one: fileURLToPath(new URL('../../../sites/one.kition.ai/dist', import.meta.url)) }

test('each site gets a valid security.txt naming itself', () => {
  assert.deepEqual(SECURITY_TXT_ORIGINS, ORIGINS)
  for (const site of SITES) {
    const text = securityTxt(site)
    assert.deepEqual(securityTxtProblems(text, site), [], site)
    assert.match(text, /^Contact: mailto:security@kition\.ai$/m)
    assert.match(text, /^Preferred-Languages: en, zh$/m)
    assert.match(text, /^Policy: https:\/\/one\.kition\.ai\/security#report$/m)
    assert.equal(text.match(/^Canonical: /gm).length, 1)
    assert.ok(text.includes(`Canonical: ${ORIGINS[site]}/.well-known/security.txt`))
  }
})

// Fails from 60 days before Expires: move SECURITY_TXT_EXPIRES a year on and rebuild.
test(`security.txt Expires is more than ${SECURITY_TXT_RENEW_DAYS} days away`, () => {
  const daysLeft = (Date.parse(SECURITY_TXT_EXPIRES) - Date.now()) / 86_400_000
  assert.ok(daysLeft > SECURITY_TXT_RENEW_DAYS, `security.txt expires in ${Math.floor(daysLeft)} days (${SECURITY_TXT_EXPIRES}); renew it`)
  assert.ok(daysLeft <= 366, 'RFC 9116 recommends Expires less than a year ahead')
})

test('the validator catches expiry, a wrong Canonical and a missing Contact', () => {
  const late = new Date(Date.parse(SECURITY_TXT_EXPIRES) - 30 * 86_400_000)
  assert.ok(securityTxtProblems(securityTxt('ai'), 'ai', late).some((p) => p.includes('within 60 days')))
  assert.ok(securityTxtProblems(securityTxt('ai'), 'one').some((p) => p.startsWith('Canonical')))
  assert.ok(securityTxtProblems(securityTxt('ai').replace(/^Contact:.*\n/gm, ''), 'ai').includes('missing Contact'))
})

test('every build writes each site its own security.txt', async () => {
  for (const site of SITES) {
    const dist = await mkdtemp(join(tmpdir(), `kition-sectxt-${site}-`))
    try {
      await installStaticIcons({ dist, site })
      assert.equal(await readFile(join(dist, SECURITY_TXT_PATH), 'utf8'), securityTxt(site))
      assert.deepEqual(await auditSecurityTxt({ dist, site }), [])
    } finally {
      await rm(dist, { recursive: true, force: true })
    }
  }
})

test('the build audit reports a missing security.txt', async () => {
  const dist = await mkdtemp(join(tmpdir(), 'kition-sectxt-none-'))
  try {
    assert.deepEqual(await auditSecurityTxt({ dist, site: 'ai' }), ['missing /.well-known/security.txt'])
  } finally {
    await rm(dist, { recursive: true, force: true })
  }
})

// When a site has been built, check what its build emitted.
test('each built site carries its own valid security.txt', async () => {
  for (const site of Object.keys(BUILDS)) {
    if (!existsSync(join(BUILDS[site], 'index.html'))) continue
    assert.deepEqual(await auditSecurityTxt({ dist: BUILDS[site], site }), [], site)
  }
})
