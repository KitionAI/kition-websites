// kition.ai/showcase, the section of kition.ai made from a kition-showcase checkout: this
// integration finds the checkout (KITION_SHOWCASE_DIR, else ../kition-showcase beside this
// repository) and gives its folder to the pages (__SHOWCASE_DIR__), and after the build writes the
// showcase's files besides its pages into dist/showcase/:
//
//   <kit>/<slug>/   each sample's thumbnail, animated preview, showcase.yaml and document, copied
//                   from the checkout byte for byte, and its replay (`replay/`, from the checkout's
//                   .trace/) when it has one; the build says how many samples have one and which
//                   kits' stages (home page frame, embed) have none, and why
//   assets/         the share images, under content-hashed names; the stages' pictures (each
//                   sample's thumb.png as WebP, `poster.<hash>.webp`); every replay again under its
//                   content's hash (`replay/<hash>/`), which the pages play: immutable, while the
//                   sample's own `replay/` keeps its address
//   embed/<kit>/    each embed page gains `modulepreload` links for its scripts and the replay
//                   player, so the frame fetches them at once instead of one after another
//   sitemap.xml     every indexable page; a sample with its thumbnail
//   llms.txt        every sample with its page and its showcase.yaml, by kit
//   404.html        the page for an unknown address under /showcase (Astro renders
//                   src/pages/showcase/404.astro as showcase/404/index.html; it is moved here)
//
// The pages come from src/pages/showcase; the fonts from public/showcase/fonts. kition.ai's own
// integration (packages/seo) then writes the Markdown copies and adds this sitemap's entries to
// kition.ai's sitemap.xml; it must come after this one in astro.config.mjs.
//
// `astro build` stops at once, saying what to do, when there is no checkout (or its PSD documents
// are Git LFS pointers). `astro dev` and `astro check` start without one: the showcase's pages then
// fail with the same message, and every other page works.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'
import { POSTER_WEBP, assertCheckout, loadShowcase, replayReport, replaySummary, samplesSource } from './showcase-data.mjs'
import { llmsTxt, newest, sampleFiles, sitemap } from './text.mjs'

function write(file, content) {
  fs.mkdirSync(path.dirname(file), { recursive: true })
  fs.writeFileSync(file, content)
}

/** Writes everything above into `out`, from the showcase `data` (loadShowcase). */
export async function writeShowcaseFiles(out, data) {
  const { u, kits, upcoming, samples, totals, assets, posters } = data
  for (const s of samples) {
    const dir = path.join(out, s.kit, s.slug)
    for (const name of sampleFiles(s.raw)) {
      fs.mkdirSync(dir, { recursive: true })
      fs.copyFileSync(path.join(s.raw.dir, name), path.join(dir, name))
    }
    if (s.replayUrl) {
      fs.cpSync(s.replayDir, path.join(dir, 'replay'), { recursive: true })
      fs.cpSync(s.replayDir, path.join(out, s.replayUrl.slice(u.prefix.length + 1)), { recursive: true })
    }
  }
  for (const file of assets.files) write(path.join(out, file.path), file.content)
  for (const p of posters) write(path.join(out, p.path), await sharp(p.png).webp(POSTER_WEBP).toBuffer())
  const homeUrl = u.abs(u.home)
  // The sitemap: every page; a kit or the home page dates from its newest sample.
  const entries = [
    { loc: homeUrl, lastmod: newest(kits.map((k) => k.since)) },
    ...kits.map((k) => ({ loc: u.abs(k.path), lastmod: k.since })),
    ...[...kits, ...upcoming].map((k) => ({ loc: u.abs(k.infoPath) })),
    ...samples.map((s) => ({ loc: u.abs(s.path), lastmod: s.since, images: [{ loc: u.abs(s.thumbUrl), title: s.title }] })),
  ]
  write(path.join(out, 'sitemap.xml'), sitemap(entries))
  write(path.join(out, 'llms.txt'), llmsTxt({ u, kits, upcoming, samples, totals }))
}

/** The showcase's folder in kition.ai's build. */
export const SHOWCASE_SECTION = 'showcase'

/**
 * The scripts an embed page runs, as `modulepreload` links for its head: its module scripts, every
 * module they import, and the modules they import later (the replay player), read from the built
 * files (`read(path)` gives a file of the build by its address, or null). Without them the frame
 * finds each script only after the one before it arrived.
 */
export function embedPreloads(html, read) {
  const seen = new Set()
  const visit = (url) => {
    if (seen.has(url)) return
    const code = read(url)
    if (code === null) return
    seen.add(url)
    const dir = url.slice(0, url.lastIndexOf('/') + 1)
    // `from"./a.js"`, `import"./a.js"` and `import("./a.js")`, in any quotes the bundler writes.
    for (const m of code.matchAll(/(?:\bimport\s*\(?|\bfrom)\s*["'`](\.{1,2}\/[^"'`]+\.js)["'`]/g)) visit(new URL(m[1], `https://x${dir}`).pathname)
  }
  for (const m of html.matchAll(/<script type="module" src="([^"]+)"/g)) visit(m[1])
  return [...seen]
}

/** Adds embedPreloads' links to every embed page under `out` (the showcase's folder of the build). */
export function preloadEmbedScripts(out, root) {
  const embeds = path.join(out, 'embed')
  if (!fs.existsSync(embeds)) return 0
  const read = (url) => {
    const file = path.join(root, url)
    return file.startsWith(root) && fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : null
  }
  let n = 0
  for (const kit of fs.readdirSync(embeds)) {
    const file = path.join(embeds, kit, 'index.html')
    if (!fs.existsSync(file)) continue
    const html = fs.readFileSync(file, 'utf8')
    const links = embedPreloads(html, read).map((href) => `<link rel="modulepreload" href="${href}">`).join('')
    if (!links) continue
    fs.writeFileSync(file, html.replace('</head>', `${links}</head>`))
    n++
  }
  return n
}

/** Moves the showcase's 404 page from where Astro renders it to `<section>/404.html`. */
export function placeNotFoundPage(out) {
  const rendered = path.join(out, '404', 'index.html')
  if (!fs.existsSync(rendered)) return false
  fs.renameSync(rendered, path.join(out, '404.html'))
  fs.rmdirSync(path.join(out, '404'))
  return true
}

/**
 * @param {{ showcaseDir: string, siteDir: string }} options
 * @returns {import('astro').AstroIntegration}
 */
export default function showcaseFiles({ showcaseDir, siteDir }) {
  return {
    name: 'showcase-files',
    hooks: {
      'astro:config:setup': ({ command, updateConfig, logger }) => {
        if (command === 'build') assertCheckout(showcaseDir)
        else if (!fs.existsSync(showcaseDir)) logger.warn(`no kition-showcase checkout at ${showcaseDir}: the pages under /showcase will say what to do; every other page works`)
        updateConfig({
          vite: {
            define: {
              __SHOWCASE_DIR__: JSON.stringify(showcaseDir),
              __SHOWCASE_SITE_DIR__: JSON.stringify(siteDir),
            },
          },
        })
      },
      'astro:build:done': async ({ dir, logger }) => {
        const root = fileURLToPath(dir)
        const out = path.join(root, SHOWCASE_SECTION)
        const data = await loadShowcase({ dir: showcaseDir, siteDir })
        await writeShowcaseFiles(out, data)
        placeNotFoundPage(out)
        const preloaded = preloadEmbedScripts(out, root)
        if (preloaded !== data.kits.length) throw new Error(`modulepreload links went into ${preloaded} of ${data.kits.length} embed pages`)
        logger.info(`${data.samples.length} samples' files (${data.totals.replays} with a replay), ${data.assets.files.length} assets, ${data.posters.length} stage pictures, sitemap.xml, llms.txt and 404.html`)
        // A kit whose stage has no replay shows a still picture on the home page and its embed:
        // said here, and deploy/cloudflare/prepare.mjs stops a deploy below the floor.
        const replays = replaySummary(data)
        if (replays.without.length) logger.warn(replayReport(replays))
        else logger.info(replayReport(replays))
        // The samples' commit goes into /version.json (packages/seo writes the rest of it), and
        // deploy/cloudflare/prepare.mjs stops a deploy of samples nobody committed.
        const { commit, uncommitted } = samplesSource(showcaseDir)
        write(path.join(root, 'version.json'), JSON.stringify({ samples: commit, ...(uncommitted.length ? { samplesUncommitted: uncommitted.length } : {}) }))
        if (uncommitted.length) logger.warn(`the samples have ${uncommitted.length} uncommitted files in ${showcaseDir}, ${uncommitted.slice(0, 3).join(', ')}${uncommitted.length > 3 ? ', ...' : ''}: this build is for a look only. To deploy, build from a clean checkout (docs/deploy.md, "The samples (kition.ai)")`)
      },
    },
  }
}
