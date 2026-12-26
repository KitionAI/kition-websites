# How this repository is organized

This repository holds the sources of Kition's public websites. Each site is a static
[Astro](https://astro.build) project. This page says where every kind of file goes, the rules
that keep it that way, and how to add a page or a site. Read it before your first change.

## The tree

```text
kition-websites/
├── README.md  LICENSE  NOTICE  .nvmrc  package.json  pnpm-workspace.yaml
├── .github/                    # issue forms, pull request template, community files
├── docs/
│   ├── structure.md            # this page
│   ├── development.md          # install, build, run the checks
│   ├── quality.md              # every check, how to run it, what it must say
│   ├── deploy.md               # the sites on Cloudflare: deploy, cut over, roll back
│   ├── i18n.md                 # the pages in other languages: how a language is added and kept current
│   └── edge-pageviews.md       # the page-view records the Workers send to the origin
├── sites/                      # one folder = one site = one Astro project; the folder is its address
│   ├── kition.ai/              # with its showcase, kition.ai/showcase
│   ├── developer.kition.ai/
│   └── one.kition.ai/
├── packages/                   # code that two or more sites use
│   ├── ui/                     # page shell, header, footer, styles, shared components
│   ├── seo/                    # <Seo>, the head rules, JSON-LD, sitemap, robots, llms.txt, Markdown copies, favicon.ico
│   └── checks/                 # the build audit and the page-by-page parity check
├── content/                    # content, not code
│   ├── claims/                 # the public claims register: id, text, status
│   ├── blueprint/  docs/  pages/  kits/
│   ├── showcase/kit-info/      # what each kit is, for the showcase's kit Info pages
│   ├── locales/                # translations: English per namespace (en/), each language's (<locale>/), the translated pages
│   ├── site/edge.yaml          # each host's edge rules: origin paths, redirects, headers
│   └── generated/              # synced from other repositories; never edited by hand
├── tools/                      # import and sync scripts, and the share images' generator (og-images.mjs)
└── tests/                      # tests that cover the whole repository
```

All three sites are here: `sites/kition.ai`, `sites/developer.kition.ai` and `sites/one.kition.ai`.
kition.ai's showcase (kition.ai/showcase) is a section of kition.ai's site; see
[its section](#the-showcase-kitionaishowcase).

Inside each site:

```text
sites/<site>/
├── astro.config.mjs            # trailingSlash: 'never', build.format: 'directory'
├── package.json                # the site's build (it ends with the audit)
├── src/pages/                  # the file path is the page's address
├── src/layouts/                # this site's layouts
├── src/components/             # components only this site uses
│   ├── pages/                  # a page's markup and copy, one component per page or group
│   └── islands/                # components that run in the browser (React)
├── src/lib/                    # this site's helpers and its plain browser scripts
├── src/styles/
└── public/                     # files published as they are
```

What the shared packages hold:

| Package | Holds |
| --- | --- |
| `packages/ui` | `layouts/SiteShell.astro` (the page shell every page shares: head icons, header, `<main>`, footer, cookie banner, analytics after consent; no stylesheet) and `layouts/MarketingLayout.astro` (the shell with `app.css`, for the sites' pages), `routed/` (what the ported page components run on, and their not-found page: see below), `components/docs/` (the docs layout and its table of contents, for kition.ai's docs and developer.kition.ai's), `components/Breadcrumbs.tsx` (a page's visible breadcrumb trail, the items of its BreadcrumbList), `chrome/DisplayFontPreload.astro` (the preload of the one font file a landing-style page's headline uses), `chrome/` (header, footer and cookie banner, as `.astro` with a few lines of plain browser script), `components/` (static React components), `islands/` (React components that run in the browser: forms, code tabs, the launch countdown), `lib/` (analytics, consent, the download buttons, the GitHub badge, navigation, theme; the browser scripts are plain TypeScript, no React), `styles/` (`app.css`, the stylesheet of the pages that use MarketingLayout; `chrome.css`, the shell's, header's, footer's and cookie banner's alone, for pages with their own stylesheet: the showcase), `site.ts` and `site-ids.ts` (which site a build is, its origin, and links between the sites) |
| `packages/seo` | `Seo.astro` (a page's head), `head.mjs` (what every page's head says the same way: the robots directive of an indexable page, the theme colour, each site's name for browsers), `jsonld.ts` (the JSON-LD blocks) and `jsonld-graph.mjs` (a page's blocks as one `@graph`, the site's Organization and WebSite by `@id`), `og.ts` and `og-image.mjs` (the Open Graph image: its size read from the file, its alt text), the share cards (`og-cards.mjs`, their design; `og-render.mjs`, Playwright's Chromium rendering them; `og-images.json`, the record of the committed cards; `og-build.mjs` and `og-build-render.mjs`, the cards a build makes; see [Share images](#share-images-open-graph)), `image-size.mjs` (the pixel size of a PNG, JPEG, WebP or GIF), `site.mjs` (the sites, their origins, page floors and sections), and `integration.mjs`, the Astro integration every site uses: after the build it writes robots.txt, llms.txt, the Markdown copies, sitemap.xml (a page's `lastmod` is the date its article JSON-LD states, else none), `/favicon.ico` (from the PNG icons) and security.txt |
| `packages/checks` | `audit-static-seo.mjs` (the build audit), `parity.mjs` (two builds compared page by page), the browser checks (`check-landing.mjs`, `check-overflow.mjs`, and `check-showcase.mjs`, kition.ai's showcase), and `measure-kit-windows.mjs` (how fast kition.ai's kit windows show their pictures and replays, per browser and network profile) |
| `packages/edge` | The sites' Cloudflare Workers, as pure TypeScript over a host's rules (no site content in the code): `handle.ts` (one request: probe, origin, redirect, the build), `redirects.ts`, `markdown.ts`, `headers.ts`, `probes.ts`, `pageviews.ts`, `rules.ts` (the rules' shape, read from `content/site/edge.yaml`), `worker.ts` (the Worker over the `ASSETS` binding), `prepare.mjs` (what `deploy/cloudflare/prepare.mjs` runs); its tests (`src/*.test.*`, and `test/workers.test.mjs`, the three Workers run locally over the builds) |

## Rules

### S1. A site's files stay in its folder

A file that only one site uses lives in that site's folder. It moves to `packages/` when a second
site needs it.

Example: the connection calculator is only on one.kition.ai, so it is
`sites/one.kition.ai/src/components/islands/ConnectionCalculator.tsx`. The newsletter form is on all
three sites, so it is `packages/ui/src/islands/NewsletterForm.tsx`.

### S2. Page files arrange; they do not hold text

A file under `src/pages/` picks the content, the layout and the components, and passes props.
The words on the page live in `content/`, or, until a page's copy has moved there, in the page's
component (see "Where page copy lives today" below).

Example: `sites/one.kition.ai/src/pages/pricing.astro` is a layout, the pricing page component
and the connection calculator island; the prices come from `content/pages/one/one-compare.ts`.

### S3. Content is Markdown or YAML; synced content is generated

Content people write is Markdown or YAML. Content that comes from another repository goes under
`content/generated/<group>/`, written only by its `tools/sync-*.mjs` script, with a `source.json`
beside it that names where the data comes from (`upstream`: the public packages, repositories and
commits it was read from), the tool that wrote it and the sha256 of every file. The sync scripts
read published npm packages and the public kition-sdk repository at a release tag (the docs: at a
pinned commit after it, `DOCS_LATEST`), never a local checkout; each one runs again with `--check` to say whether the group is what it would write
([development.md](development.md#synced-data-the-published-kits-and-the-kition-sdk-release)).

Example: `content/generated/commands/index.json` (every kit's agent and editor commands, 5,809) has
`content/generated/commands/source.json`, whose `upstream` names the npm packages the commands were
read from; to change it, re-run `node tools/sync-commands.mjs`, never edit it. The groups are
`commands/`, `sdk-docs/`, `sdk-docs-versions/`, `sdk-docs-zh/`, `sdk-release/`, `skills/` and
`viewer-formats/`. The Chinese docs pages are written by hand in `content/docs-zh/` and turned into
`sdk-docs-zh/` by `tools/sync-sdk-docs.mjs` ([i18n.md](i18n.md#the-docs-in-chinese)).

### S4. No script by default; islands say when they load

A page ships no JavaScript unless it has an island or a script. A behaviour that only touches the
page's markup (add a class as a section scrolls in, copy a command, open a menu, follow the
headings) is a few lines of plain TypeScript in a `lib/` folder, placed by a small `.astro`
component with a `<script>`, and the markup it works on is static. A component with real state
lives in an `islands/` folder and is placed on the page with the lightest `client:` directive that
works: `client:visible` (loads when it scrolls into view), `client:idle` (loads when the browser
is idle), `client:load` (only when the page is wrong without it). A page's own scripts go in the
layout's `scripts` slot, at the end of the body.

Example: on one.kition.ai's home page the newsletter form is `<NewsletterForm client:visible ... />`;
the demo page, whose heading follows the address's `?kind=`, is `client:load`. On kition.ai's home
page the hero's rolling verb is `client:load`, the animated sections below it `client:idle` (each
must be ready before it scrolls in), and every other section is static with the shared entrance
script (`sites/kition.ai/src/lib/reveal.ts`). The cookie banner, the download buttons and the copy
buttons are plain scripts in `packages/ui/src/lib/`. Static React components (a FAQ, a comparison
table) are rendered without a `client:` directive and send no script.

A site whose pages share many small behaviours may place one script in its layout instead of one per
page: each part wires the markup it finds and does nothing on a page without it, and a heavy part
is imported only when it is first used. developer.kition.ai does this (`src/lib/dev-page.ts`, placed
by `src/layouts/DevLayout.astro`): copy buttons, the Copy for AI menus, tabs, the proof band's
count-up, the docs layout, a kit's command filter and the docs search, whose palette and index load
on the first ⌘K. Its command reference pages load that script and the shared chrome's, and no React.
kition.ai's showcase does the same (`src/lib/showcase/showcase-page.ts`, placed by its layout and its
embed pages); its replay player loads only when a replay is about to play.
Copy buttons that an island renders work too: their scripts listen on the document, not on each
button.

### S5. Names

File and folder names are lowercase with hyphens. Astro and React components are PascalCase. A
file under `src/pages/` is named after the address segment it serves.

Example: `src/pages/self-hosting.astro` serves `/self-hosting`;
`src/components/islands/ModuleShowcase.tsx` is a component; `src/components/islands/module-pick.ts`
is a module.

### S6. Numbers are computed, not typed

Counts (commands, kits, samples) are computed from the data in `content/`, never written into a
sentence by hand.

Describe what people can do in product copy. Use the published command index in
`content/generated/commands/index.json` for catalog statistics and `commandFacts`
for examples of commands shared across kits. Keep counts out of handwritten kit descriptions.

### S7. Every indexable page has a Markdown copy; every site has llms.txt, sitemap.xml, robots.txt

The `packages/seo` integration writes `<path>.md` (and `/index.md` for the home page) for every
indexable page, and the site's `llms.txt`, `sitemap.xml`, `robots.txt` and
`.well-known/security.txt`. The audit fails a build that lacks one.

kition.ai's showcase is a section of the site (`SECTIONS` in `packages/seo/src/site.mjs`): its pages
have their Markdown copies like every page (its front page's is `/showcase/index.md`, not
`/showcase.md`), it has its own `/showcase/sitemap.xml` and `/showcase/llms.txt`, and kition.ai's
`sitemap.xml` takes in the showcase sitemap's entries as they are, while kition.ai's `robots.txt`
names both sitemaps. Its `llms.txt` lists every sample's page and `showcase.yaml`, not the copies;
kition.ai's `llms.txt` links it, and kition.ai's `llms-full.txt` stays its own main pages, the
blueprint and the docs index (the samples' pages are in the showcase's `llms.txt`).

Example: `/pricing` has `/pricing.md`; its HTML links it with
`<link rel="alternate" type="text/markdown" href=".../pricing.md">`.

### S8. No secrets, no private paths, no internal host names

Nothing in this repository is secret. Settings that differ per deployment come from build-time
environment variables, with the public value as the default. No file names a private repository
or a path inside one. `tests/private-strings.test.mjs` checks the repository on every test run, and
`pnpm check:private` every file of the three builds.

Example: the Google Analytics id is `VITE_GA4_MEASUREMENT_ID`, defaulting to the public id in
`packages/ui/src/lib/analytics.ts`; one.kition.ai's origin is `KITION_ONE_ORIGIN`, defaulting to
`https://one.kition.ai`.

### S9. Build output is not committed

`dist/`, `.astro/`, `node_modules/` and `seo-audit.json` are ignored by git, and so are what the
deploy step writes: each Worker's `.generated/` rules, a build's `_headers`, the redirect list a
site's build writes beside its `dist/` (`.edge/`) and Wrangler's `.wrangler/`. Commit sources only.

Example: after `pnpm --filter one.kition.ai build`, `git status` shows no change under
`sites/one.kition.ai/dist/`.

## Where page copy lives today

The sites were first built by another project. Their copy was moved here as it was: data modules
in TypeScript under `content/` (imported by `tools/import-portal.mjs`), and each page's own copy in
its page component (`src/components/pages/*.tsx`). Page copy moves into Markdown and YAML under
`content/`, one group of pages at a time; until then, edit it where it is.

## The ported page components

kition.ai's and developer.kition.ai's pages were moved here with their components as they were
(`src/components/pages/`), so each still states its head with `<Seo .../>` and reads its address
with the earlier router's hooks. The helpers in `packages/ui/src/routed/` keep that working on a
static site:

- `router.tsx`: `Routed` renders a page component with its route (its path, parameters and the data
  its page file computed at build time); `Link` is a plain anchor; `useParams`, `useLocation` and
  `useLoaderData` read the route. Its test helpers (`MemoryRouter`, `Routes`, `createRoutesStub`)
  let the components' tests render them as before.
- `page-seo.tsx`: `pageSeo(page, route)` renders the component once at build time and returns the
  props of its `<Seo>`, which the layout's `Seo.astro` writes into the head. In the body `<Seo>`
  (`seo.tsx`) renders nothing.
- `i18n.tsx`: the components' string table (English).
- `RoutePage.astro`: a page made of one component, in the site's layout.

A page file is usually one line:
`<RoutePage layout={AiLayout} page={About} route={{ pathname: '/about' }} />`. A page with islands
renders `<Routed>` itself and puts each island in the slot the component names (see kition.ai's
`src/pages/index.astro`). The addresses of a group of pages come from the content
(`getStaticPaths`), and each site's `src/lib/paths.ts` lists every address it builds.

## kition.ai's Blog (kition.ai/blog)

The Blog lists the articles of `content/docs/articles` (imported from the earlier site with the rest
of the content); since 2026-12-04 (owner: the Blog is restored) they are at `/blog/<slug>`, no
longer at `/docs/articles/<slug>`.

| What | Where |
| --- | --- |
| The articles | `content/docs/articles/posts-*.ts`, one `BlogPost` each: `slug`, `category` (its type), `date` (the day it was published, `YYYY-MM-DD`), `updated` (the day of its last real change, when there was one), `status`, `title`, `excerpt` (the summary the cards show), `body`, `related` |
| The types | `content/docs/articles/categories.ts` (`BLOG_CATEGORIES`: slug, label, description) |
| The Blog's own words | `content/pages/blog.ts` (its name, description, the feed's intro, the docs index's entry) |
| What it lists and in what order | `sites/kition.ai/src/lib/blog.ts`: `feedPosts()` (published by the day of the build and reviewed for search, `searchIndexable`, newest first: publish date, then last update, then address), `blogTypes()` (the categories that have a published article), `BLOG_PAGE_SIZE` (20), the addresses |
| Pages | `src/pages/blog/[...page].astro` (`/blog`, `/blog/2` ...), `src/pages/blog/type/[type]/[...page].astro` (`/blog/type/<type>` and its pages), `src/pages/blog/[slug].astro` (each article, published or archived), `src/pages/rss.xml.ts` (`/rss.xml`, `@astrojs/rss`) |
| Markup | `src/components/pages/blog/Feed.tsx` (a feed page: a card per post with its type, its date, its title as a link and its summary; links to the newer and older pages with `rel="prev"` and `rel="next"`), `src/components/pages/blog/Post.tsx` (a post) |

What the pages say to search engines: a feed page is a `CollectionPage` with its posts as an
`ItemList`, canonical to itself (`/blog/2` too), indexable, with a Markdown copy (S7 applies to every
indexable page); its second and later pages are left out of sitemap.xml (`SITEMAP_EXCLUDE` in
`packages/seo/src/site.mjs`), which lists the feeds' first pages and every post. A post is
`og:type=article` with `article:published_time` (and `article:modified_time` when it was updated), a
`BlogPosting` (its dates, Kition as publisher by `@id`, an image only when it has one) and a
`BreadcrumbList` (Kition › Kition Blog › the post), shown as a visible trail; its sitemap entry's
`lastmod` is its update date, else its publish date. An archived article keeps its notice (noindex,
not listed). Every kition.ai page (and its showcase's) names the feed in its head: `<link
rel="alternate" type="application/rss+xml" title="Kition Blog" href="https://kition.ai/rss.xml">`.
There is one sitemap: a separate blog sitemap would need a sitemap index at `/sitemap.xml`, the
address robots.txt and the search consoles know.

To add a post: add a `BlogPost` to the module of its category under `content/docs/articles/` with
`status: 'published'`, `date` the day it is published (never the day of the build), `searchIndexable:
true` once it is reviewed (the Blog lists only those), and a `slug` that is not a number (`/blog/2` is a feed page; a test checks
it). When you change a published post in substance, set `updated` to that day. Its type is its
`category`; a category gets a page (`/blog/type/<category>`) as soon as it has a published post. The
feed, the type pages, the RSS feed (latest 50) and the sitemap follow from the data; the build audit
checks them (feed pages link their neighbours, cards link posts, every post in the sitemap, the RSS
feed in the feed's order with canonical URLs).

The articles' old addresses: kition.ai's build lists, from the articles,
`/docs/articles/<slug>` (and the `.md` copy of an indexable one) to `/blog/<slug>`, the earlier
renamed slugs to their article, and `/blog/category/<slug>` to its type page (else `/blog`)
(`src/lib/legacy-redirect-table.ts`); the Worker answers each with a 301, the 404 page in the browser
as a fallback. one.kition.ai and developer.kition.ai send `/blog` and below to kition.ai's
(`content/site/edge.yaml`).

## developer.kition.ai

Its pages are ported page components as well (`src/components/pages/`), with the parts they share in
`src/components/dev/` (static) and `src/components/islands/` (the hero's agent replay and live
editors, the home page's path tabs, the playground, the live editors of /embed and /url, the viewer
demo). Where its content comes from:

| Pages | Addresses | Data |
| --- | --- | --- |
| Way-in pages | `/`, `/playground`, `/embed`, `/viewer`, `/url`, `/headless`, `/agents`, `/kiv`, `/collaboration`, `/pricing` | `content/pages/dev/`, `content/kits/` |
| SDK docs | `/docs`, `/docs/<guide>` (the latest docs version); `/docs/<version>`, `/docs/<version>/<guide>` (older versions, noindex) | `content/generated/sdk-docs/`, `sdk-docs-versions/` (Markdown, rendered at build time) |
| kition-sdk's layered docs (latest docs version only, English only) | `/docs/architecture/map` and `/docs/architecture/<page>`; `/docs/standards`, `/docs/standards/<page>`; `/docs/platform`, `/docs/platform/<page>`, `/docs/platform/{sets,reference,kits}/<page>` | `content/generated/sdk-docs/{architecture,standards,platform}/` (the same sync) |
| SDK docs in Chinese | `/zh-CN/docs`, `/zh-CN/docs/<guide>`, `/zh-CN/docs/<version>/<guide>`; `/zh-CN/docs/kits`, `/zh-CN/docs/kits/<kit>` | `content/generated/sdk-docs-zh/` (from `content/docs-zh/`) |
| Kit command reference | `/docs/kits`, `/docs/kits/<kit>`, `/docs/kits/<kit>/commands/<id>` | `content/generated/commands/` |
| Agent skills | `/skills`, `/skills/<name>` | `content/generated/skills/` |

`src/lib/paths.ts` lists every address; `src/pages.test.ts` checks that the page files build exactly
those, and that there are at least as many as the earlier build had.

The command reference is about 5,800 pages, one per command of every kit's catalogue. Its page file
(`src/pages/docs/kits/[kit]/commands/[command].astro`) gives each page only its kit and command id;
the command data (`content/kits/dev-commands-data.ts`, one JSON file per kit) is read once for the
whole build, and each page looks up its command and its neighbours. Its HTML has no script but the
site's layout script.

The build writes, besides the pages: the docs' and the reference's Markdown copies from their source
(the synced Markdown and the command data, `packages/seo/src/dev-content.mjs`), not from the HTML;
`llms.txt`, `llms-full.txt` (the docs, the way-in pages and every agent skill's text),
`commands.jsonl` and every skill's `SKILL.md` (`packages/seo/src/site-public.mjs`).

## The showcase (kition.ai/showcase)

The showcase's samples stay in [kition-showcase](https://github.com/KitionAI/kition-showcase): each
sample is a `showcase.yaml` with the files the kit made from it. kition.ai's build reads a checkout
of it and makes the showcase's pages; the samples' files are copied into the build beside their
pages and are never committed here. Since 2026-12-04 the showcase is a section of kition.ai's site
(owner: the showcase is part of kition.ai, one header and footer), not a build of its own.

| What | Where (under `sites/kition.ai/`) |
| --- | --- |
| The checkout | `KITION_SHOWCASE_DIR`, else `../kition-showcase` beside this repository; `astro build` stops, saying what to do, when there is none or its PSD documents are Git LFS pointers. `astro dev` and `astro check` start without one: the pages under /showcase then fail with the same message, every other page works |
| What is read from it | every `<kit>/<slug>/showcase.yaml` with its `build.json`, `thumb.png`, `preview.webp` and document; the kits' names and taglines (`tools/kits.mjs`); the replays (`.trace/`, made by its `tools/trace.mjs`, not committed there) and their format (`tools/trace-core.mjs`) |
| The data the pages use | `src/lib/showcase/showcase-data.mjs` (loads it once per build), `src/lib/showcase/text.mjs` (addresses, titles, JSON-LD, sitemap, llms.txt) |
| The kits' Info pages | `content/showcase/kit-info/<kit>.mjs` |
| Pages | `src/pages/showcase/index.astro` (`/showcase`), `[kit]/index.astro` (a kit's samples), `[kit]/info.astro` (what the kit is), `[kit]/[slug].astro` (a sample), `embed/[kit].astro` (a kit's stage alone, for kition.ai's home page to frame; not indexed), `404.astro` (`/showcase/404.html`, the page for an unknown address under /showcase) |
| kition.ai's kit windows | The home page's "Watch the kits work" (`src/components/landing/KitWindows.tsx`, `#live`) frames six embeds. Each window has in the built page its embed's first picture (`src/lib/showcase/kit-windows.ts`), laid out as the embed lays it out; the frames mount near the viewport two at a time, and each fades in over its picture when its embed says its stage shows (`embed-signal.ts`: a message to a page of the same origin), or after its `load` event and a grace when it never says; a frame that fails is removed and the picture, a link to the kit's samples, stays |
| Layout | `src/layouts/ShowcaseLayout.astro`: kition.ai's shell (`SiteShell`, the same header, footer, cookie banner and analytics after consent as every kition.ai page) with the showcase's head (`src/components/showcase/ShowcaseHead.astro`), its skip link, and between the page and the footer what the Showcase is (`ShowcaseAbout.astro`: the samples' repository, its contributing guide and licence, the fonts' licence). The embeds have no shell |
| Markup | `src/components/showcase/pages/` (one component per page type) and `src/components/showcase/` (cards, the kit row, the stage, the head) |
| Styles | `src/styles/showcase.css`, the showcase's dark look, with `packages/ui`'s `chrome.css` for the shared chrome (no `app.css`: the showcase brings its own reset). Fonts in `public/showcase/fonts/` |
| Files besides the pages | `src/lib/showcase/integration.mjs` (before kition.ai's own integration in `astro.config.mjs`): the samples' files and replays, the share images under the content-hashed names they always had (`/showcase/assets/og.<hash>.jpg`), the stages' pictures (each stage sample's thumbnail as WebP, `/showcase/assets/poster.<hash>.webp`, made with `sharp`), every replay again under its content's hash (`/showcase/assets/replay/<hash>/`, which the pages play; immutable), `showcase/sitemap.xml`, `showcase/llms.txt`, the 404 page moved to `showcase/404.html`, and `modulepreload` links in each embed page for its scripts and the replay player; the Markdown copies come from `packages/seo` |
| Browser script | `src/lib/showcase/showcase-page.ts`, placed by `src/components/showcase/ShowcaseScript.astro` (the layout's and the embeds' one script): search and filters (`filters.ts`), the stage and the headline (`hero.ts`), the replay effect setting (`fx.ts`), the numbers, the cards' entrance and previews (`motion.ts`), a sample page's preview, replay and copy button (`sample-page.ts`), the replay player (`stage.js`, loaded by `stage-loader.ts` when a replay plays), and what an embed tells the page that frames it (`embed-signal.ts`) |

kition.ai's build sets `compressHTML: true` (whitespace between elements collapses to one space,
not removed), which the showcase's pages were written for.

## The edge (Cloudflare Workers)

Each host is a Cloudflare Worker with Workers Static Assets: its build is the Worker's assets, and
`packages/edge` answers what the build does not answer alone (docs/deploy.md has the whole picture).
Where each part lives:

| What | Where |
| --- | --- |
| A host's rules: the paths the origin answers, redirects, the 404 pages, a section's Markdown copy, the files served without the Worker and their headers | `content/site/edge.yaml`, one file for the three hosts. A rule that only some site needs is data there, not code |
| The logic, the same for every host | `packages/edge/src/` (pure functions of a request and a host's rules; the build read through an `Assets` interface) |
| A host's Worker | `deploy/cloudflare/<host>/wrangler.jsonc` (routes on the kition.ai zone, the site's `dist/` as assets, `workers_dev: false`, no secrets) and `worker.ts` (`createWorker(rules)`) |
| What a deploy is made with | `deploy/cloudflare/prepare.mjs` writes `deploy/cloudflare/<host>/.generated/rules.json` and the build's `_headers`, after the build; nothing it writes is committed |
| Lists a site's build makes for its Worker | beside its `dist/` in `.edge/` (kition.ai: `not-found-redirects.json`, from `src/pages/edge/not-found-redirects.json.ts`) |
| Variables and secrets | on the Worker only (`ORIGIN_PATHS`, `PAGEVIEW_PATH`, `PAGEVIEW_SECRET`; docs/deploy.md). The admin console's path and the origin's host name are never in this repository |

## Share images (Open Graph)

Every indexable page's `og:image` is a card of 1200×630 in one design (`packages/seo/src/og-cards.mjs`:
the dark canvas with a violet glow, the Kition mark from `packages/ui/src/assets/kition-logo.svg`
with the site's name, the headline in Archivo, facts in JetBrains Mono, and the kits' own output on
the right). Its words and numbers come from the content; nothing on a card is typed by hand twice.
There are two kinds:

| Kind | Where | Made by |
| --- | --- | --- |
| Committed cards, one per page family: kition.ai's default (`packages/seo/assets/public/og/default.png`, the home page and every page without a card of its own), `/download`, `/blog` (and its feed pages), `/khp`, `/pricing`, the blueprint (`sites/kition.ai/public/og/<name>.png`), the showcase's home (`sites/kition.ai/src/assets/showcase/og/og.jpg`, a JPEG like its kits' cards, published under a hashed name); developer.kition.ai's `dev-home`, `dev-docs`, `dev-playground`, `dev-pricing`; one.kition.ai's `one-home`, `one-security`, `one-pricing` and a card per product page (`one-product-<slug>`) | the sites' `public/og/` | `node tools/og-images.mjs`: **generated, but committed** (as PNG, each under 200 KB; the showcase home as JPEG). It reads the kits' names and colours (`content/kits`), the release (`content/site/desktop-installers.mjs`), the pages' headlines and, for the kits' pictures, the thumbnail of each kit's home-stage sample in the kition-showcase checkout (`KITION_SHOWCASE_DIR`, else `../kition-showcase`). It records each card's file, pages, H1, subtitle, alt text and inputs (the pictures by sample id) in `packages/seo/src/og-images.json` |
| Cards a build makes, one per page: a Blog post's (`/og/blog/<slug>.jpg`), a showcase sample's (`/og/showcase/<kit>/<slug>.jpg`: its title, summary and kit beside the picture the kit rendered), a scenario's, an example's and a skill's (with its picture) | only in the build (`dist/og/`) | the page states its card while it renders (`ogCard` of `<Seo>`, or `ogBuildCard` in a showcase page); after the pages, `packages/seo`'s integration renders them as JPEG with the same design and browser, keeping each in `node_modules/.cache/kition-og` by its inputs. About 380 cards on kition.ai: 7 s from an empty cache, nothing to render when no page changed. Committing them would add about 29 MB to the repository |

When the content a committed card shows changes (a kit renamed, the command count moved, a
headline reworded, another home-stage sample), `tools/og-images.test.mjs` fails and says to run
`node tools/og-images.mjs` and commit the images with `og-images.json`; the build audit also fails a
page whose H1 or subtitle no longer matches its card. Both kinds need Playwright's Chromium on the
machine (`CHROME` names another Chrome or Chromium).

## Kition Desktop's release (kition.ai's downloads)

`content/site/desktop-installers.mjs` is the one place Kition Desktop's published release is
written: its version, its date and its four installers (Apple silicon and Intel `.dmg`, the Windows
`-setup.exe`, the Linux `.AppImage`). An installer is linked by its name without the version
(`https://github.com/KitionAI/kition/releases/latest/download/Kition-macos-arm64.dmg`): Kition's release
workflow attaches that copy to every release, and GitHub sends the link to the latest one, so the
buttons download a new release the day it is published. The version and date the pages say are the
latest release's too, without a build: on the pages `latestDesktop` names in `content/site/edge.yaml`
(`/download`, `/features`, the llms files and `/version.json`, in every language and as Markdown) the
Worker reads the release's `latest.json` and puts its version, its day and its release's address in
place of the built ones (`packages/edge/src/latest.ts`). It keeps what it read for five minutes, and
states the release last read when GitHub does not answer (the built version when there is none). A page that states the version must be on that
list; any other page names no version ("the latest release"). Everything that names the
release reads it: the download buttons (`packages/ui/src/lib/download.ts`, `releases.ts`: in the
browser they ask GitHub's API for the latest release and download its file, and fall back to these
links when the API fails or is rate-limited), `/download` and its installer list, `/download/thanks`,
the `SoftwareApplication` JSON-LD (`packages/seo/src/jsonld.ts`), the download section of llms.txt and
llms-full.txt (`packages/seo/src/site-public.mjs`, written when the built `/download` lists the
installers) and the install guide. `FLAGS.githubReleases` (`content/claims/flags.ts`) switches the
pages between the released state and the one before the first release ("Build from source"); the
tests of both states force the flag.

A new release needs no change here. `node tools/sync-desktop.mjs` moves the built version (what a page
says when GitHub does not answer), and then `content/pages/changelog.ts` needs that release's entry
(its test requires the newest entry to be that release). The guides
name the version they were checked against, `DOCS_DESKTOP_VERSION` in
`content/docs/guides/guide.ts`, with its source commit: move it only after checking the guides
against the new release's source. A guide checked against a later release before the others names that
one itself (`checked`, a `CheckedRelease`).

## Add a page

1. Create `src/pages/<address>.astro` in the site's folder (or `src/pages/<section>/[slug].astro`
   with `getStaticPaths()` for a group of pages).
2. Put the page's text in `content/` and its markup in a component under `src/components/`.
3. In the page file, choose the site's layout and pass it the page's head:

   ```astro
   ---
   import OneLayout from '../layouts/OneLayout.astro'
   import About, { seo } from '../components/pages/About'
   ---
   <OneLayout seo={seo()}>
     <About />
   </OneLayout>
   ```

   `seo()` returns the title, the description, the Open Graph image and the JSON-LD blocks
   (`packages/seo/src/seo-props.ts`). The canonical URL, the robots directive, the Markdown link,
   the Open Graph image's size and alt text and the Twitter tags follow from them; the blocks become
   one `@graph`. Give `alternates` only for a page that has translations (a page in one language
   has no hreflang), `displayFont` only when the page's headline is set in the display face of
   `styles/landing.css` (it preloads that font), and `article` dates only for an article. An image
   of the page has `width` and `height` from its file (kition.ai: `src/lib/media-size.ts`).
4. A part that needs the browser goes in `src/components/islands/` and is placed with a `client:`
   directive (S4). A React page component cannot hold an island itself; give it a named slot:
   `<About><ContactForm slot="form" client:visible kind="demo" /></About>`, and render
   `{form}` where the island goes.
5. Build the site. The audit at the end of the build checks the title, description, canonical,
   the single H1, JSON-LD, the Markdown copy, the sitemap entry and the internal links.

## Add a site

1. Create `sites/<address>/` with `package.json` (name it after the address; its `build` script is
   `astro build && KITION_SITE=<id> KITION_DIST=dist kition-audit`), `astro.config.mjs` and
   `tsconfig.json`, copied from `sites/one.kition.ai` and changed for the site.
2. In `astro.config.mjs`, add `kitionSite({ site: '<id>' })` from
   `@kition-websites/seo/integration.mjs`: it sets the site's origin, its id for the shared code,
   and writes the files of S7 after the build. Keep `trailingSlash: 'never'`,
   `build.format: 'directory'` and `build.assets: 'assets'`.
3. Give the site a layout in `src/layouts/` that wraps `MarketingLayout.astro` from `packages/ui`
   and puts `<Seo slot="head" ... />` in its head.
4. Add a `404.astro` page; the build ships it as `__spa-fallback.html`, the page the server
   answers unknown addresses with.
5. When the site replaces an existing build, compare the two with `parity.mjs`
   ([quality.md](quality.md)) until it reports no difference.
