// The Astro integration every site uses: it tells the build which site it is (KITION_SITE, the
// origin as Astro's `site`, and the constants the shared code reads), and after the build writes
// what search engines and AI readers get, in this order:
//
//   1. the shared public files (icons, the web manifest, the default Open Graph image, the base
//      robots.txt) that the site's own public/ folder does not override, and the share cards the
//      pages stated while they rendered (og-build.mjs);
//   2. a Markdown copy of every indexable page (generate-markdown.mjs);
//   3. robots.txt for this site and its llms.txt (site-public.mjs; kition.ai's llms-full.txt is
//      made of the Markdown copies, so they come first);
//   4. sitemap.xml (generate-sitemap.mjs), with the entries of each section's own sitemap;
//   5. version.json: the commit and the released versions the pages state (site-version.mjs);
//   6. the icon copies and /.well-known/security.txt (install-static-icons.mjs).
//
// Before those, the site's 404 page (404.html) becomes __spa-fallback.html: the name under which
// the server looks for the page it answers unknown addresses with (status 404); a language
// directory's 404 page becomes /<locale>/404.html.
//
// A section of the site that another integration builds (kition.ai's showcase, SECTIONS in
// site.mjs) writes its own files first (sites/kition.ai/src/lib/showcase/integration.mjs: the
// samples' files, its sitemap, llms.txt and 404 page); this integration then writes its Markdown
// copies with the rest and takes its sitemap's entries into the site's.
//
// The static SEO audit (packages/checks) then reads the result.
import { cp, readFile, readdir, rename, rm, stat, writeFile } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

/** The file the server answers unknown addresses with. */
export const NOT_FOUND_SHELL = '__spa-fallback.html'
const SHARED_PUBLIC = fileURLToPath(new URL('../assets/public', import.meta.url))

/** Copies `from` into `to`, keeping every file that is already there (the site's own). */
async function copyMissing(from, to) {
  for (const name of await readdir(from)) {
    const source = join(from, name)
    const target = join(to, name)
    if ((await stat(source)).isDirectory()) await copyMissing(source, target)
    else await cp(source, target, { force: false, errorOnExist: false })
  }
}

/**
 * @param {{ site: 'ai' | 'one' | 'dev', sections?: string[] }} options `sections` must be the
 *   site's SECTIONS (site.mjs); naming them here keeps the order of the integrations in view.
 * @returns {import('astro').AstroIntegration}
 */
export default function kitionSite({ site, sections = [] }) {
  // Read by site.mjs when the build steps below import it, and by the shared code through `define`.
  process.env.KITION_SITE = site
  return {
    name: '@kition-websites/seo',
    hooks: {
      'astro:config:setup': async ({ updateConfig }) => {
        const { ORIGINS, SECTIONS, originOf } = await import('./site.mjs')
        if (JSON.stringify(sections) !== JSON.stringify(SECTIONS[site])) throw new Error(`kitionSite({ site: '${site}' }): sections must be ${JSON.stringify(SECTIONS[site])} (SECTIONS in site.mjs), got ${JSON.stringify(sections)}`)
        updateConfig({
          site: originOf(site),
          vite: {
            define: {
              'import.meta.env.VITE_KITION_SITE': JSON.stringify(site),
              // The One site's origin (KITION_ONE_ORIGIN, validated in site.mjs), for every bundle.
              __KITION_ONE_ORIGIN__: JSON.stringify(ORIGINS.one),
            },
          },
        })
      },
      'astro:build:done': async ({ dir, logger }) => {
        const dist = fileURLToPath(dir)
        const { ORIGINS } = await import('./site.mjs')
        const origin = ORIGINS[site]
        if (existsSync(join(dist, '404.html'))) await rename(join(dist, '404.html'), join(dist, NOT_FOUND_SHELL))
        // A language directory's 404 page (pages/[locale]/404.astro, built as /ja-JP/404/index.html)
        // becomes /ja-JP/404.html, the page the Worker answers unknown addresses there with
        // (content/site/edge.yaml `notFound`); /ja-JP/404 itself is then no page.
        for (const locale of (await readdir(dist)).filter((d) => /^[a-z]{2}-[A-Z]{2}$/.test(d))) {
          const page = join(dist, locale, '404', 'index.html')
          if (!existsSync(page)) continue
          await rename(page, join(dist, locale, '404.html'))
          await rm(join(dist, locale, '404'), { recursive: true })
        }
        await copyMissing(SHARED_PUBLIC, dist)
        const { markCodeInBuild } = await import('./translate-marks.mjs')
        logger.info(`translate: code kept as written on ${await markCodeInBuild({ dist })} pages`)
        const { markLatinNamesInBuild } = await import('./translate-marks.mjs')
        logger.info(`casing: Latin names marked as English on ${await markLatinNamesInBuild({ dist })} Turkish pages`)
        const { renderOgBuildCards } = await import('./og-build-render.mjs')
        const og = await renderOgBuildCards({ dist })
        if (og.cards) logger.info(`share cards: ${og.cards} (${og.rendered} rendered, the others from the cache) in ${(og.ms / 1000).toFixed(1)} s`)
        const { generateMarkdownPages } = await import('./generate-markdown.mjs')
        const pages = await generateMarkdownPages({ dist })
        logger.info(`markdown: wrote ${pages.length} agent-friendly pages`)
        const { writeSitePublic } = await import('./site-public.mjs')
        const rewritten = await writeSitePublic({ dist, site, origin })
        logger.info(`site-public: rewrote ${rewritten.length} files`)
        if (site === 'dev') {
          const { writeDevImages } = await import('./site-public.mjs')
          logger.info(`docs images: wrote ${(await writeDevImages({ dist })).length} figures`)
        }
        const { generateSitemap } = await import('./generate-sitemap.mjs')
        const sitemap = await generateSitemap({ dist, site, siteUrl: origin, outputPath: join(dist, 'sitemap.xml') })
        logger.info(`sitemap: ${sitemap.urls.length} urls${sitemap.sections ? ` (${sitemap.sections} from ${sections.join(', ')})` : ''}`)
        const { siteVersion } = await import('./site-version.mjs')
        // A section made from another repository has left its commit there (kition.ai's showcase: `samples`).
        const versionFile = join(dist, 'version.json')
        const section = existsSync(versionFile) ? JSON.parse(await readFile(versionFile, 'utf8')) : {}
        await writeFile(versionFile, `${JSON.stringify({ ...siteVersion(site), ...section }, null, 2)}\n`)
        const { installStaticIcons } = await import('./install-static-icons.mjs')
        const files = await installStaticIcons({ dist, site })
        logger.info(`static: installed ${files.length} stable static paths`)
      },
    },
  }
}
