#!/usr/bin/env node
/**
 * Whether the live sites are behind what is published. It reads each site's /version.json (written by
 * the build, packages/seo/src/site-version.mjs) and compares it with the latest Kition Desktop release
 * on GitHub and the latest @kition/cli and @kition/kits on npm. It also compares the kits a visitor
 * tries on developer.kition.ai, served from kits.kition.ai, with the latest of each on npm. Run it
 * after a release and after a deploy:
 *
 *   node packages/checks/src/check-fresh.mjs [<base URL> ...]
 *
 * It prints one line a fact and exits 1 if any is behind. Given base URLs, it checks those sites and
 * leaves the kits out. It needs no install and no build; every request is a GET. one.kition.ai is
 * left out until Kition One is published.
 */
import { pathToFileURL } from 'node:url'

export const LIVE = ['https://kition.ai', 'https://developer.kition.ai']
export const KITS = 'https://kits.kition.ai'
/** The kits served there: LIVE_KIT_IDS of content/kits/kits-origin.ts (check-fresh.test.mjs keeps them equal). */
export const LIVE_KITS = ['sheet', 'slide', 'doc', 'photo', 'note']

/** The facts a site states that differ from what is published: `{ name, live, published }`. */
export function behind(site, published) {
  return Object.keys(published).filter((name) => site[name] !== published[name]).map((name) => ({ name, live: site[name] ?? null, published: published[name] }))
}

async function json(url) {
  const response = await fetch(url, { cache: 'no-store', headers: { 'User-Agent': 'website-check' }, signal: AbortSignal.timeout(20_000) })
  if (!response.ok) throw new Error(`${url}: ${response.status}`)
  return response.json()
}

const npm = async (name) => (await json(`https://registry.npmjs.org/${name}/latest`)).version

/** Each live kit's version, as `read(kit)` answers it: `{ sheet: '0.2.6', … }`. */
export async function kitVersions(read) {
  return Object.fromEntries(await Promise.all(LIVE_KITS.map(async (kit) => [kit, await read(kit)])))
}

export async function publishedVersions() {
  const [release, sdk, kits] = await Promise.all([json('https://api.github.com/repos/KitionAI/kition/releases/latest'), npm('@kition/cli'), npm('@kition/kits')])
  return { desktop: release.tag_name.replace(/^v/, ''), sdk, kits }
}

async function main() {
  const sites = process.argv.slice(2).length ? process.argv.slice(2) : LIVE
  const published = await publishedVersions()
  let failed = 0
  for (const base of sites) {
    try {
      const site = await json(`${base}/version.json`)
      const late = behind(site, published)
      for (const { name, live, published: want } of late) console.log(`FAIL ${base}: ${name} is ${live}, published ${want}`)
      if (!late.length) console.log(`ok   ${base}: Desktop ${site.desktop}, SDK ${site.sdk}, kits ${site.kits}, commit ${String(site.commit).slice(0, 7)}`)
      failed += late.length
    } catch (err) {
      console.log(`FAIL ${err.message}`)
      failed += 1
    }
  }
  if (sites === LIVE) {
    try {
      const [served, latest] = await Promise.all([kitVersions(async (kit) => (await json(`${KITS}/${kit}-ui/kit.json`)).version), kitVersions((kit) => npm(`@kition/${kit}`))])
      const late = behind(served, latest)
      for (const { name, live, published: want } of late) console.log(`FAIL ${KITS}: ${name} is ${live}, published ${want}`)
      if (!late.length) console.log(`ok   ${KITS}: ${LIVE_KITS.map((kit) => `${kit} ${served[kit]}`).join(', ')}`)
      failed += late.length
    } catch (err) {
      console.log(`FAIL ${err.message}`)
      failed += 1
    }
  }
  if (failed) console.log('Behind: run the sync tools (docs/development.md), pnpm check, then deploy (docs/deploy.md). The kits host is updated on its own (docs/deploy.md).')
  process.exitCode = failed ? 1 : 0
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main()
