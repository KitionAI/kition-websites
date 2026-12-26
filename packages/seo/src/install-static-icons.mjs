#!/usr/bin/env node

import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { SECURITY_TXT_PATH, securityTxt } from './security-txt.mjs'
import { DIST as SITE_DIST, ORIGINS, SITE } from './site.mjs'
import { imageSize } from './image-size.mjs'

const DIST = SITE_DIST
/** The icon sources: favicon-32.png and apple-touch-icon.png (and favicon-16.png and favicon-48.png under public/). */
const ASSETS = fileURLToPath(new URL('../assets', import.meta.url))

/** The PNG icons /favicon.ico holds, smallest first. */
export const ICO_SOURCES = ['public/favicon-16.png', 'favicon-32.png', 'public/favicon-48.png']

/**
 * An ICO file holding PNG images as they are (each entry: its size from the PNG's header, 32 bits per
 * pixel). Browsers and crawlers that ask for /favicon.ico by convention get the same icon as the PNGs.
 */
export function icoFromPngs(pngs) {
  const header = Buffer.alloc(6 + 16 * pngs.length)
  header.writeUInt16LE(0, 0)
  header.writeUInt16LE(1, 2)
  header.writeUInt16LE(pngs.length, 4)
  let offset = header.length
  pngs.forEach((png, i) => {
    const size = imageSize(png)
    if (size?.type !== 'image/png' || size.width > 256 || size.height > 256) throw new Error('favicon.ico: every entry must be a PNG of at most 256 x 256')
    const at = 6 + 16 * i
    header.writeUInt8(size.width === 256 ? 0 : size.width, at)
    header.writeUInt8(size.height === 256 ? 0 : size.height, at + 1)
    header.writeUInt8(0, at + 2)
    header.writeUInt8(0, at + 3)
    header.writeUInt16LE(1, at + 4)
    header.writeUInt16LE(32, at + 6)
    header.writeUInt32LE(png.length, at + 8)
    header.writeUInt32LE(offset, at + 12)
    offset += png.length
  })
  return Buffer.concat([header, ...pngs])
}

// security.txt (O61) is written per site so each names its own Canonical.
export async function installStaticIcons({ dist = DIST, assets = ASSETS, site = SITE } = {}) {
  const copies = [
    [join(assets, 'favicon-32.png'), join(dist, 'favicon.png')],
    [join(assets, 'apple-touch-icon.png'), join(dist, 'apple-touch-icon.png')],
    [join(assets, 'apple-touch-icon.png'), join(dist, 'apple-touch-icon-precomposed.png')],
  ]
  await mkdir(join(dist, '.well-known'), { recursive: true })
  await Promise.all(copies.map(([source, target]) => copyFile(source, target)))
  const icoPath = join(dist, 'favicon.ico')
  await writeFile(icoPath, icoFromPngs(await Promise.all(ICO_SOURCES.map((name) => readFile(join(assets, name))))))
  const securityPath = join(dist, SECURITY_TXT_PATH)
  await writeFile(securityPath, securityTxt(site, ORIGINS[site]), 'utf8')
  return [...copies.map(([, target]) => target), icoPath, securityPath]
}

async function main() {
  const files = await installStaticIcons()
  console.log(`[static] installed ${files.length} stable static paths`)
}

const invokedPath = process.argv[1] ? resolve(process.argv[1]) : ''
if (invokedPath === fileURLToPath(import.meta.url)) {
  main().catch((err) => {
    console.error(err)
    process.exit(1)
  })
}
