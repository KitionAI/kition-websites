// The site a build is for (KITION_SITE=ai|one|dev); see packages/ui/src/site-ids.ts.
const raw = process.env.KITION_SITE
export const SITE = raw === 'one' || raw === 'dev' ? raw : 'ai'

/** The One site's public origin unless KITION_ONE_ORIGIN is set (packages/ui/src/site-ids.ts DEFAULT_ONE_ORIGIN). */
export const DEFAULT_ONE_ORIGIN = 'https://one.kition.ai'

/**
 * A build-time origin setting: blank means the fallback; anything else must be a bare https origin
 * or the build fails. Same rule as packages/ui/src/site-ids.ts originFromEnv (site.test.mjs checks both).
 */
export function originFromEnv(value, fallback, name = 'KITION_ONE_ORIGIN') {
  const raw = value?.trim()
  if (!raw) return fallback
  let url
  try { url = new URL(raw) } catch { url = undefined }
  if (!url || url.protocol !== 'https:' || url.origin !== raw) {
    throw new Error(`${name} must be a bare https origin such as https://one.kition.ai, got ${JSON.stringify(raw)}`)
  }
  return url.origin
}

export const ORIGINS = {
  ai: 'https://kition.ai',
  one: originFromEnv(process.env.KITION_ONE_ORIGIN, DEFAULT_ONE_ORIGIN),
  dev: 'https://developer.kition.ai',
}
/** A site's origin. */
export const originOf = (site) => ORIGINS[site]
export const ORIGIN = originOf(SITE)
/**
 * The sections of a site that another integration builds from data outside this repository:
 * kition.ai's showcase (/showcase, from a kition-showcase checkout). In a section, only `index.html`
 * files are pages (a sample's HTML document beside its page is a file); the section's home page has
 * its Markdown copy at `<section>/index.md` (not `<section>.md`); and the section writes its own
 * sitemap (`<section>/sitemap.xml`, which kition.ai's robots.txt names), whose entries the site's
 * sitemap.xml takes in as they are.
 */
export const SECTIONS = { ai: ['/showcase'], one: [], dev: [] }
/** The section `urlPath` is in (`/showcase` for `/showcase/doc`), or null. */
export const sectionOf = (urlPath, site = SITE) => (SECTIONS[site] ?? []).find((s) => urlPath === s || urlPath.startsWith(`${s}/`)) ?? null
/** The build output the scripts read when run on their own: KITION_DIST, else ./dist. */
export const DIST = process.env.KITION_DIST || 'dist'
/**
 * The fewest indexable pages a build of each site may have. kition.ai's is the sum of the builds it
 * joined: its own pages and the 397 of its showcase (the home page, 16 kit pages, 16 kit Info pages
 * and 364 samples). Its own were the earlier build's 243; with the Blog (owner 2026-12-04) they are
 * 246: the four indexable articles moved from /docs/articles to /blog one for one, and the Blog's
 * feed (/blog) and its two type pages (/blog/type/getting-started, /blog/type/data-tables) were added. developer.kition.ai's is the count of
 * its build with the docs of 0.2.12 (DOCS_LATEST at kition-sdk 6c78843, 2026-12-20): 19 guides (comments
 * and document-data added), kition-sdk's architecture map and its 5 pages (hosts, layers, kit-anatomy,
 * document-lifecycle, agent-path), 9 standards pages and 39 platform pages,
 * and 36 Chinese pages (all 19 guides, translated from the English of 0.2.12, and the command
 * reference's 17): 5,972 pages. Before: 5,967 at kition-sdk 0dc0234 (the architecture map alone); before the translations caught up (2026-12-20): 5,957, with 26 Chinese
 * pages (9 guides current or marked stale; 9 translations matched only the 0.2.6 English, which is
 * noindex). Before that: 5,945 at kition-sdk 81bdbeb (17 guides, no standards, 25 Chinese pages); 5,914 with the docs of 0.2.7 (17 guides, 34 Chinese pages). Before that:
 * its build from the published Kition SDK 0.2.6 and the kits @kition/kits 0.2.6 lists (5,876 pages,
 * 5,809 of them command pages: 1,283 an agent can call and 4,526 editor commands; the 0.2.5 build had
 * 5,868: Table 0.2.4 added seven comment commands, the docs added the architecture page, and nothing
 * was removed; the 0.2.4 build had 5,866, and Note 0.2.5 added two editor commands and removed none; the build of Kition SDK 0.2.1
 * and @kition/kits 0.2.0 had 5,834, and the 187 command pages it had that no kit has now go to their
 * kit's list with a 301). The build fails if a page of it goes missing.
 * Lower a floor only when the data has fewer pages.
 *
 * 2026-12-28: Vector and Layout left the sites (owner), and Mockup, the new Design and Music came
 * (content/kits/next-release.mjs). kition.ai's showcase is 376 pages: the home page, 14 kits' pages of
 * samples, 16 Info pages and 345 samples (Vector's 11 and Layout's 10 went); with the first samples of
 * Design (7) and Music (6) and their two pages of samples it is 391. developer.kition.ai is 4,836:
 * Vector's and Layout's two pages of the reference in each of its two languages, their two skills and
 * their commands' pages went. Every address that went is sent on with a 301 (content/site/edge.yaml).
 */
export const KITION_AI_PAGES = 246
export const SHOWCASE_PAGES = 391
export const PAGE_FLOORS = { ai: KITION_AI_PAGES + SHOWCASE_PAGES, one: 2, dev: 4836 }
/**
 * The fewest kits whose stage (kition.ai's home page frame and the showcase's embed of the kit)
 * plays a replay. A replay comes from a trace kition-showcase's tools/trace.mjs made from the
 * sample's current showcase.yaml; the build leaves out a stale one without failing, so a deploy
 * could ship still pictures unnoticed (2026-12-04: 2 of 16 kits, after the samples' command ids
 * were renamed). deploy/cloudflare/prepare.mjs fails below the floor unless run with
 * --allow-few-replays. kition.ai's is the count of the build of 2026-12-04 with every trace remade:
 * 15 of 16, every kit but layout, and later all 16. On 2026-12-28 it was 14: Vector and Layout left
 * the sites, and since Design and Music have samples it is 16 again: every kit (owner). The other
 * sites have no stages. Lower it only when a kit has no sample that can be traced.
 */
export const REPLAY_STAGE_FLOORS = { ai: 16, one: 0, dev: 0 }
/**
 * Indexable pages a site's sitemap leaves out: the second and later pages of kition.ai's Blog feeds
 * (/blog/2, /blog/type/<type>/2). They are pages of their own (canonical to themselves, indexable,
 * with a Markdown copy, S7) that a crawler reaches from the first page's rel="next" link; the sitemap
 * lists the feeds' first pages and every post.
 */
export const SITEMAP_EXCLUDE = { ai: [/^\/blog(?:\/type\/[^/]+)?\/\d+$/], one: [], dev: [] }
/** Whether an indexable page of `site` stays out of its sitemap. */
export const outOfSitemap = (urlPath, site = SITE) => (SITEMAP_EXCLUDE[site] ?? []).some((re) => re.test(urlPath))
/** Whether a site's build writes a Markdown copy of every indexable page (S7), which the audit then requires. */
export const MARKDOWN_COPIES = { ai: true, one: true, dev: true }
export const MINIMUM_PAGES = PAGE_FLOORS[SITE]

/** The locale directory an address is in (/ja-JP/pricing: ja-JP), else `en` (docs/i18n.md). */
export const localeOfUrlPath = (urlPath) => /^\/([a-z]{2}-[A-Z]{2})(?=\/|$)/.exec(urlPath)?.[1] ?? 'en'
/** The English address of a page in a locale directory (/ja-JP/pricing: /pricing; /ja-JP: /). */
export const englishPathOf = (urlPath) => (localeOfUrlPath(urlPath) === 'en' ? urlPath : urlPath.slice(6) || '/')
/**
 * The fewest indexable pages each language directory of a site may have (docs/i18n.md): the pages
 * translated in it. A language whose translation goes stale loses those pages from its build, and
 * the audit fails: update the translation, or lower the floor with the reason. kition.ai's include
 * the scenario docs of the languages that have them.
 */
export const LOCALE_PAGE_FLOORS = {
  // The seven translated pages (home, download, pricing, why-kition, features, use-cases, agents),
  // plus the scenario docs where the language has them (4) and, in Simplified Chinese, the blueprint
  // and the agents' setup pages: the counts of the build of 2026-12-16.
  ai: {
    'de-DE': 11, 'es-ES': 11, 'fr-FR': 11, 'ja-JP': 11, 'ko-KR': 7, 'zh-TW': 7, 'zh-CN': 25,
    'pt-BR': 7, 'ru-RU': 11, 'vi-VN': 11, 'th-TH': 7, 'tr-TR': 7,
  },
  // Home, pricing, self-hosting, security.
  one: {
    'de-DE': 4, 'es-ES': 4, 'fr-FR': 4, 'ja-JP': 4, 'ko-KR': 4, 'zh-TW': 4, 'zh-CN': 4,
    'pt-BR': 4, 'ru-RU': 4, 'vi-VN': 4, 'th-TH': 4, 'tr-TR': 4,
  },
  // The SDK guides with a Chinese page in the latest docs version and the command reference's index
  // and kit pages (17). 2026-12-17: 17 guides, 34. 2026-12-20, docs 0.2.12: all 19 guides (the 14
  // translations brought up to the English of 0.2.12, and the new comments guide), 36: the count of
  // that day's build (docs/i18n.md).
  // 2026-12-28: 34, the reference's pages of Vector and Layout went.
  dev: { 'zh-CN': 34 },
}
