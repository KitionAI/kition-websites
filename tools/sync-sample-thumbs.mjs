#!/usr/bin/env node
/**
 * Writes the pixel size of every sample thumbnail of developer.kition.ai's live kits
 * (content/kits/kits-origin.ts LIVE_KITS) to sites/developer.kition.ai/src/lib/sample-thumbs.json,
 * read from the PNG files of a kition-showcase checkout: the same files the kits origin serves under
 * /samples/<kit>/<slug>/thumb.png. The site's `<img width height>` of a sample's thumbnail come from it.
 *
 *   node tools/sync-sample-thumbs.mjs [--showcase <checkout>] [--check]
 *
 * --showcase  the checkout (default: $KITION_SHOWCASE_DIR, else ../kition-showcase)
 * --check     exit 1 if the file differs from what it would write (nothing is written)
 */
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { imageSize } from '../packages/seo/src/image-size.mjs'

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
export const OUT = 'sites/developer.kition.ai/src/lib/sample-thumbs.json'

/** The live kits' ids, from LIVE_KITS in content/kits/kits-origin.ts. */
export function liveKits(source = readFileSync(join(ROOT, 'content/kits/kits-origin.ts'), 'utf8')) {
  const block = source.slice(source.indexOf('LIVE_KITS'), source.indexOf('\n}', source.indexOf('LIVE_KITS')))
  return [...block.matchAll(/^\s+(\w+): \{ id: 'kit\.\w+'/gm)].map((m) => m[1])
}

/** `{ "<kit>/<slug>": { width, height } }` for every thumbnail of the live kits in a checkout, sorted. */
export function thumbSizes(showcase, kits = liveKits()) {
  const out = {}
  for (const kit of kits) {
    const dir = join(showcase, kit)
    if (!existsSync(dir)) throw new Error(`${dir}: no such kit folder in the kition-showcase checkout`)
    for (const slug of readdirSync(dir).sort()) {
      const file = join(dir, slug, 'thumb.png')
      if (!existsSync(file)) continue
      const size = imageSize(readFileSync(file))
      if (!size) throw new Error(`${file}: not a PNG`)
      out[`${kit}/${slug}`] = { width: size.width, height: size.height }
    }
  }
  return out
}

function main() {
  const args = process.argv.slice(2)
  const at = args.indexOf('--showcase')
  const showcase = at >= 0 ? resolve(args[at + 1]) : process.env.KITION_SHOWCASE_DIR || resolve(ROOT, '..', 'kition-showcase')
  const text = `${JSON.stringify(thumbSizes(showcase), null, 2)}\n`
  if (args.includes('--check')) {
    const here = existsSync(join(ROOT, OUT)) ? readFileSync(join(ROOT, OUT), 'utf8') : ''
    if (here !== text) { console.error(`[thumbs] ${OUT} is not up to date with ${showcase}`); process.exitCode = 1 }
    else console.log(`[thumbs] ${OUT} up to date`)
    return
  }
  writeFileSync(join(ROOT, OUT), text)
  console.log(`[thumbs] wrote ${Object.keys(JSON.parse(text)).length} thumbnails to ${OUT}`)
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main()
