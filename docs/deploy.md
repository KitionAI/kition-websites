# Deploying the sites on Cloudflare

Each of the three hosts (kition.ai with its showcase, one.kition.ai, developer.kition.ai) is a
Cloudflare Worker with Workers Static Assets: the site's build is the Worker's assets, and a small
script (`packages/edge`, the same for the three, over each host's rules in `content/site/edge.yaml`)
answers what the build cannot answer alone. The origin server keeps the sign-in, the console, the
admin console and the API. This page is how a maintainer deploys them.

## What runs where

| Request | Answered by |
| --- | --- |
| A page, its Markdown copy, a file of the build | The Worker, from the build (`env.ASSETS`), with the headers below |
| one.kition.ai's and developer.kition.ai's `/assets/*`, kition.ai's `/site/assets/*` (its build's hashed files), `/showcase/assets/*` and `/showcase/fonts/*` | Cloudflare from the build without the Worker (`run_worker_first` leaves them out; their headers come from `_headers`). A missing one never reaches the Worker: Cloudflare's asset router answers an excluded path alone, with an empty 404 that carries the `_headers` of its pattern (seen in Wrangler's local runtime, which runs the same router) |
| kition.ai's `/assets/*`, for now | The Worker (kept in `run_worker_first` while `originWhenMissing` names it): the console's files, from the origin (below); kition.ai's build puts its own files under `/site/assets/` instead |
| kition.ai, interim: a GET or HEAD of `/assets/*` or `*.data` that the build has neither as a file nor as a page | The origin, unchanged, and its answer (a 404 too) returned untouched (`originWhenMissing` in edge.yaml; below) |
| `/api`, `/api/*`, `/mxdp`, `/mxdp/*`, `/forms`, `/forms/*`, `/healthz`, `/__manifest`, `POST /newsletter/unsubscribe`; kition.ai's `/app`, `/app/*`; one.kition.ai's `/install.sh`, `/install.sh.json`, `/install/*`; every path in `ORIGIN_PATHS` | The origin: the Worker hands it the request as it is (`fetch(request)`: the same URL, method, headers, cookies and streamed body) and returns its answer untouched |
| A redirect, a 404, a security probe | The Worker |

`fetch(request)` from a Worker on a route goes to the origin, not to a Worker (Cloudflare: "Routes
cannot be the target of a same-zone fetch() call"), through the zone's proxied DNS record, which
already points at the origin. No origin host name is in this repository.

### Interim: the console's files fall back to the origin (kition.ai)

Today the console (`/app/*`) and the public pages are one build on the origin and share `/assets/*`.
After kition.ai's Worker takes `kition.ai/*`, the origin still answers `/app` and below with its
shell, and that shell loads the origin build's hashed `/assets/...` files (and React Router in it
fetches `<page>.data` when it moves to a page with data, such as `/blueprint.data`). This build has
none of them. So, on kition.ai only, the Worker passes a GET or HEAD of `/assets/*` or `*.data` that
this build has neither as a file nor as a page to the origin as it is (`originWhenMissing` in
`content/site/edge.yaml`, `originWhenMissing()` in `handle.ts`), and returns the origin's answer
untouched, its 404 included. A file this build has is always this build's; any other method, a
security probe, `/showcase/assets/*`, and one.kition.ai and developer.kition.ai are not affected.
The cutover therefore does not wait for the origin to change.

So that the Worker sees these requests, kition.ai's `/assets/*` is not left out of
`run_worker_first` while the rule names it (`runWorkerFirst` in `packages/edge/src/prepare.mjs`;
`deploy/cloudflare/kition.ai/wrangler.jsonc`): a path left out is answered by Cloudflare's asset
router alone, which gives a missing file an empty 404. Each kition.ai `/assets/` request is a Worker
request (billed as one). So that this is only the console's files, kition.ai's build writes its own
hashed files under `/site/assets/` (`build.assets` in `sites/kition.ai/astro.config.mjs`), which
`direct` leaves to Cloudflare: until 2026-12-07 they were under `/assets/` too, and more than half of
kition.ai's Worker requests were its own scripts and stylesheets.
Wrangler's test harness (`check:edge`) runs the Worker for every path whatever `run_worker_first`
says; the run under `wrangler dev` (the live checks, below) is the one that shows the routing.

The rule is removed (delete `originWhenMissing` from edge.yaml, leave `/assets/*` out of
kition.ai's `run_worker_first`, and drop the fallback tests) once the origin serves its console under its own asset prefix (`/app/assets/`, which `/app/*` already
sends to the origin) and its in-app links to public pages load the page (no `.data` request).

Pinned by: edge.test "the interim origin fallback" (an asset the build lacks, the origin's 404, an
asset the build has, `.data` and `/app.data`, other methods, a probe, `/showcase/assets/*`, the other
two hosts, sign-in from `/login` to `/app`); go-cases TestRegisterStaticDoesNotServeShellForSubresources
(the Worker's own 404 on one.kition.ai and developer.kition.ai, the origin's on kition.ai);
workers.test "interim: ..." and "signs in: ..." over the real build with the stand-in origin;
prepare.test (no pattern of `originWhenMissing` is left out of `run_worker_first`); and the live
checks under `wrangler dev` (kition.ai's `/app` and the origin's script through the Worker).

### Which requests reach the origin after the cutover

On every host, the Worker hands these to the origin unchanged (`fetch(request)`) and returns its
answer untouched:

- `/api`, `/api/*` (sign-in and session: `/api/auth/*`, `/api/auth/me`; the contact form, ...),
  `/mxdp`, `/mxdp/*`, `/forms`, `/forms/*`, `/healthz`, `/__manifest`, `POST /newsletter/unsubscribe`;
- every path in `ORIGIN_PATHS` (the admin console's base path and below);
- one.kition.ai: `/install.sh`, `/install.sh.json`, `/install/*`;
- kition.ai: `/app`, `/app/*` (the console, `/app/login`, `/app/<x>.data`);
- kition.ai, interim: a GET or HEAD of `/assets/*` or `*.data` that the build does not have (above);
- the page-view records: `POST <PAGEVIEW_PATH>` (docs/edge-pageviews.md), sent by the Worker after answering.

A security probe never reaches the origin, even under these paths. Nothing else does: every page,
Markdown copy, redirect, 404 and file of the build is the Worker's (or Cloudflare's, for
`/assets/*` it has). one.kition.ai and developer.kition.ai send `/app` and below to kition.ai with a
302. Sign-in: `/login` is a page of kition.ai's build, with this build's scripts; its button opens
`/app/login`, the origin's shell, which loads the origin's assets through the interim rule, signs in
through `/api/auth/...` and goes on to `/app`.

### What the Worker does (the origin's behaviour, ported)

| The origin did (its static.go, static_cache.go, security_probes.go, public_request_analytics.go) | Now | Pinned by |
| --- | --- | --- |
| Passed the API, MXDP, forms, `/healthz`, `/__manifest`, the newsletter's unsubscribe POST to its handlers | `origin` in `content/site/edge.yaml`; `goesToOrigin` in `handle.ts` | go-cases: TestStaticDeliveryLeavesAPIUntouched, TestSitesOnlyKeepsHealthzOnEveryHost, TestSitesOnlyRefusesTheAPIOutsideTheAllowlist, TestRegisterStaticDoesNotServeShellForSubresources; edge.test "the origin"; workers.test "passes the API ..." |
| Served the admin console under its configured path | `ORIGIN_PATHS` (a Worker secret, not in this repository) | TestRegisterStaticServesAdminLoginThroughSPA, TestRegisterStaticStillServesAccessDenied, TestRegisterStaticServesRootAssetsUnderBasePath (admin), TestPublicRequestAnalyticsSkipTheAdminConsole |
| kition.ai: `/app` and below from the console's build | origin (`/app`, `/app/*` on kition.ai) | TestRegisterStaticServesAppShellThroughSPA, TestRegisterStaticServesAppThroughSPAOnFormerSiteDomain, TestServeIndexFromEmbeddedFSDoesNotRedirectToCurrentDirectory, TestSecurityProbeGuardAllowsNormalAppRoutes |
| one.kition.ai, developer.kition.ai: 302 of `/app*` and the unsubscribe page to kition.ai | `consoleOn` in edge.yaml; `consoleRedirect` in `redirects.ts` (at the edge, same 302) | TestProductHostsSendTheConsoleToKitionAI, TestProductHostsSendNewsletterUnsubscribeToKitionAI, TestSitesOnlyServesTheListedSites; workers.test |
| One's install script and files | origin (one.kition.ai's `origin`) | edge.test "send the Kition One install files ..."; workers.test |
| Markdown negotiation: `Vary: Accept` on a page with a copy; `Accept: text/markdown` (q > 0) gets the copy with `Content-Location` and `Link: rel=canonical`; `/<page>.md` adds `X-Robots-Tag: noindex, follow`; another `.md` is a plain file | `markdown.ts`, `page()` and `markdownResponse()` in `handle.ts`; a section's home page copy (`/showcase/index.md`) from `markdown` in edge.yaml | TestRegisterStaticNegotiatesAgentMarkdownForMarketingPages (4), TestDevCommandPageWithADotIsServedAndNegotiated, TestSkillFileIsNotTreatedAsAPageAlternate; edge.test "Markdown copies"; workers.test |
| The fixed redirects (`/help*`, `/zh*`, `/manifest.webmanifest`, `/security.txt`, a guide's move), on every host; the origin's `/favicon.ico` redirect is gone, and its `/blog*` and article redirects changed with the Blog (below) | `redirects` in edge.yaml (every host; kition.ai's article rename, one.kition.ai's and developer.kition.ai's `/blog`) | TestHelpRedirectsToDocs, TestPortalWellKnownRedirects, TestLegacyBlogRedirectsIntoDocs, TestPortalServesEachHostItsOwnSecurityTxt |
| kition.ai: `/sdk`, `/templates*` (query kept), `/kits`, `/kits/<kit>`, the 29 retired pages (prefix and locale rules) | kition.ai's `redirects` in edge.yaml | TestSdkMovesToDevSite, TestTemplatesMoveToSkillsOnTheMainSite, TestKitPagesMoveToTheShowcase, TestRetiredPagesMoveToTheirSuccessors |
| one.kition.ai: `/product/drive` | one.kition.ai's `redirects` | TestOneDrivePageMovesToDocs |
| `/llms-full.txt` to `/llms.txt` where a site has none | `whenMissing` | TestLlmsFullRedirectsWhereTheSiteHasNone; workers.test (one.kition.ai) |
| A path with an extension: the file, else `<path>/index.html` (a page whose name has a dot), else a JSON 404 that is not the page shell, never cached as immutable | `serveBuild` in `handle.ts` | TestRegisterStaticDoesNotServeShellForSubresources, TestDevCommandPageWithADotIsServedAndNegotiated; workers.test (`chart.data`) |
| An unknown address: the 404 page, status 404, `no-cache`, `X-Robots-Tag: noindex, nofollow` | `notFound` in edge.yaml (kition.ai's /showcase has its own 404 page) | TestRegisterStaticReturnsReal404ForUnknownMarketingPath; edge.test "404 pages"; workers.test |
| Security probes: a JSON 404, `no-store`, noindex, before anything else | `probes.ts` (the same lists; a command page whose name ends in `.key` is not one) | TestSecurityProbeGuardReturnsUniform404BeforeAppFallback; edge.test "security probes", "never gets a security probe ..." |
| Cache-Control by path (immutable under `/assets/`; `no-cache` for pages, `.md`, robots, sitemap, llms, `commands.jsonl`, security.txt; a day for other files) | `cacheControlFor` in `headers.ts`; `_headers` for the files served without the Worker; kition.ai's showcase sample files `public, max-age=0, must-revalidate` (`revalidate` in edge.yaml, below) | the static_cache tests (Cache-Control parts); edge.test "headers"; prepare.test "_headers"; workers.test |
| Content types of `.md`, `.txt`, `.jsonl`, `.webmanifest` (and `.html` with its charset) | `contentTypeFor` | TestRegisterStaticServesWellKnownAndManifestFiles, TestDevSiteServesAgentFilesWithTheirContentTypes; workers.test |
| Each host its own build and its own `/assets` | one Worker per host | TestPortalServesEachHostItsOwnSite, TestPortalAssetsComeFromTheHostsBuild, TestSitesOnlyServesTheListedSites, TestPortalWithoutServeOnlyServesEverySiteAndTheAPI |
| A page-view record per public request | `pageviews.ts`; sent after answering (docs/edge-pageviews.md) | TestShouldTrackPublicRequestOnlyKeepsPublicContentTraffic, TestNormalizePublicRequestPathNeverStoresQueryAndCapsLength, TestSiteHostsMapRequestHostToSite, TestPublicRequestAnalyticsSkipTheAdminConsole; edge.test "page-view records"; workers.test |
| gzip of text responses | Cloudflare (gzip and Brotli) | not ported |

`packages/edge/src/go-cases.test.ts` ports the origin's tests case for case (each test is named after
the Go test). Not ported, because they test what the edge does not do:

- TestLoadConfigDefaultsUseProductionDomains, TestParseServeOnlySites, TestLoadConfigReadsSiteServeOnly,
  TestServeOnlyOverrideOverTheConfigFile: the origin's configuration.
- TestRegisterStaticServesPlaceholderAtPlatformRoot, TestRegisterStaticServesUnavailablePlaceholderWhenPortalIsMissing:
  the 503 page the origin showed without a build; a Worker always has its build.
- The gzip parts of TestStaticDeliveryGzipsHashedAssets and TestStaticDeliverySkipsGzipWithoutAcceptEncoding
  (`Content-Encoding`, `Vary: Accept-Encoding`): Cloudflare compresses. Their Cache-Control parts are ported.
- TestSitesOnlyRefusesEveryOtherHost, TestSitesOnlyGuardPassesOnlyTheAllowlist: a Worker's routes bind it to
  its host; no other host reaches it.
- TestSitesOnlyRefusesTheAdminBasePath: the Worker passes the admin console's path to the origin on every host,
  and the origin refuses it on one.kition.ai and developer.kition.ai, as it does today.

### Where the Worker differs from the origin on purpose

- **One address per page.** `/pricing/` (and `//pricing`, `/./pricing`) get a 301 to `/pricing`, the
  address every page's canonical names; the origin answered the page itself with 200. One URL per
  page is what search engines index, and Cloudflare's own `html_handling` would answer a 307, which
  does not pass the address on as firmly. An unknown address with a slash is a 404, not a redirect.
- **HEAD gets the redirects.** The origin's fixed redirects were GET routes, so a HEAD got the
  404 page; the Worker answers HEAD like GET.
- **kition.ai's in-browser redirects are 301s.** kition.ai's 404 page sends 142 earlier addresses (an
  article's address under the docs and its Markdown copy, an article's, a guide's or a use case's old
  name, an old Blog category, a removed Skill or example, a removed feature page) on in the browser. kition.ai's build lists them (`src/pages/edge/not-found-redirects.json.ts`,
  moved to `sites/kition.ai/.edge/`), and the Worker answers each with a 301, where the build has no
  page there. Nothing in that table needed the browser. The 404 page keeps its script as a fallback
  while the origin still serves kition.ai (rollback); remove it once the Worker is settled.
- **The fixed redirects go straight to the end.** A redirect's target is never redirected again
  (`packages/edge/src/edge.test.ts` "no redirect chains", and `workers.test.mjs` over kition.ai's list),
  and a file or page of the build is never redirected.
- **The Blog is restored (owner 2026-12-04).** The origin sent `/blog` to `/docs#articles`,
  `/blog/category/<slug>` to `/docs#articles` and `/blog/<slug>` to `/docs/articles/<slug>`, on every
  host. Now `/blog`, `/blog/<slug>` and `/blog/type/<type>` are kition.ai's pages; the articles'
  addresses under the docs (`/docs/articles/<slug>`, and `<slug>.md` of an indexable one) are in
  kition.ai's list and answered with a 301 to `/blog/<slug>` (the Worker also answers a file address
  of the list, such as an article's `.md`, where the build has no such file); `/blog/category/<slug>`
  goes to its type page, else `/blog`; `/docs/articles/local-rag-pdf` (kition.ai's `exact`) goes to
  `/blog/pdf-retrieval-pipeline`; one.kition.ai and developer.kition.ai send `/blog` and below to
  `https://kition.ai/blog` and below (`move`).
- **`/favicon.ico` is a file.** Every build has a real `/favicon.ico` (the 16, 32 and 48 pixel PNG
  icons in one ICO file, written by `packages/seo/src/install-static-icons.mjs`; owner 2026-12-04, the
  SEO standard), so the Worker serves it; the origin redirected it to `/favicon.png`. A file the build
  has is never also redirected (`packages/edge/test/workers.test.mjs`).
- **Other methods on the build.** A `POST`, `PUT` or `DELETE` to an address of the build (not an
  origin path) is a 404 with no body, as in the origin's sites-only mode; the origin's full mode
  answered the page.
- **Security headers.** Every response of the Worker (not the origin's) carries
  `X-Content-Type-Options: nosniff` and `Referrer-Policy: strict-origin-when-cross-origin`; the origin
  set none. kition.ai's `/showcase/embed/*` keeps `Content-Security-Policy: frame-ancestors 'self'`
  and `X-Frame-Options: SAMEORIGIN` (the showcase's Cloudflare setup today): kition.ai's home page
  frames them from the same origin, and no other site frames them.
- **Showcase cache times.** The showcase's sample files under `/showcase/` (thumbnails, previews,
  documents, `showcase.yaml`, replays, its `llms.txt` and `sitemap.xml`) keep their names when a
  sample is regenerated, so they get `public, max-age=0, must-revalidate` (revalidated with their
  ETag on every use), as the showcase's own Cloudflare Worker served them, not the origin's day. Its
  hashed assets and share images (`/showcase/assets/*`) and its fonts (`/showcase/fonts/*`) stay
  immutable and are served without the Worker, as its Cloudflare setup has them today. Since
  2026-12-05 the stages (the home page's kit windows, the embeds, the showcase's stage and a sample's
  replay) play from `/showcase/assets/` too: each stage's picture is the sample's thumbnail as WebP,
  `poster.<hash>.webp`, and each replay is copied to `replay/<hash>/`, the hash taken over its
  `trace.json` and every frame (`replayHash` in `sites/kition.ai/src/lib/showcase/showcase-data.mjs`).
  A trace made again changes the hash, so the pages name the new folder and a browser never keeps an
  old frame; a frame is fetched once and then read from the cache, with no revalidation. The sample's
  own `replay/` (`/showcase/<kit>/<slug>/replay/`) is still in the build, at its address, revalidated.

| Showcase path | Cache-Control | Served by |
| --- | --- | --- |
| `/showcase/assets/*` (hashed: share images, the stages' pictures `poster.<hash>.webp`, the replays the pages play `replay/<hash>/`) | `public, max-age=31536000, immutable` | Cloudflare (`_headers`) |
| `/showcase/fonts/*` | `public, max-age=31536000, immutable` | Cloudflare (`_headers`) |
| A page, a Markdown copy | `no-cache` | the Worker |
| Every other file (a sample's files, `showcase.yaml`, its `replay/`, `llms.txt`, `sitemap.xml`) | `public, max-age=0, must-revalidate` | the Worker (`revalidate: [/showcase/]` in edge.yaml) |

A `direct` file that reaches the Worker anyway (Wrangler's local runtime sends it there) gets the same
Cache-Control from its `direct` rule.

Recommended, not set (each needs a decision or an inventory first):

- `Strict-Transport-Security` (HSTS): set it in the zone's SSL/TLS settings, starting with a short
  `max-age` and without `includeSubDomains` until every subdomain is known to be HTTPS-only.
- A `Content-Security-Policy`: the pages have inline scripts (the theme, the showcase's boot script,
  JSON-LD) and Google Analytics after consent; a policy needs their hashes or a nonce scheme and the
  analytics hosts. Start with `Content-Security-Policy-Report-Only`.
- `X-Frame-Options: DENY` / `frame-ancestors 'none'` on every page but the showcase's embeds:
  nothing frames the sites' pages today, but check first (kits are embedded from other hosts, not
  these).
- `Permissions-Policy` and `Cross-Origin-Opener-Policy: same-origin` once the console's sign-in
  pop-ups (OAuth) are checked against it.

## Workers Static Assets limits (read 2026-12-04)

From Cloudflare's platform limits page: 20,000 files per Worker version on the Free plan, 100,000 on
a paid plan; 25 MiB per file on both. `deploy/cloudflare/prepare.mjs` checks every build against
them and fails one that does not fit.

| Host | Files | Largest file |
| --- | --- | --- |
| kition.ai (with the showcase's samples) | 5,482 (2026-12-05: 4,086 before the replays' hashed copies and the stages' pictures) | a showcase PSD, 15.5 MiB |
| one.kition.ai | 325 | a stylesheet, 0.3 MiB |
| developer.kition.ai | 11,808 | `commands.jsonl`, 6.1 MiB |

All three fit the Free plan. Requests that reach a Worker are billed as Worker requests: every page,
Markdown copy, redirect and 404 (`run_worker_first`), and for now kition.ai's `/assets/*` (the interim
rule, the console's files only), but not one.kition.ai's and developer.kition.ai's `/assets/*`,
kition.ai's `/site/assets/*` and its showcase assets and fonts, which Cloudflare serves without the Worker for free. (Wrangler's "Read N files from the
assets directory" counts folders too: 3,587, 344 and 17,658 for the builds above; the uploaded files
are the table's.) The Free plan's 10 ms of CPU per request is ample for the script (reading files
through the binding is not CPU time). Range requests to the assets get the whole file (a Workers
Static Assets limitation; the origin did not answer ranges either), but for an `.mp3`, whose parts the Worker cuts itself:
some browsers play a sound only from a server that answers ranges. The Workers bundle is 26 to 38
KiB (7 to 10 KiB gzipped; kition.ai's holds its 142 redirects).

## Variables and secrets (names only)

Set on each Worker, never in this repository:

| Name | Kind | What |
| --- | --- | --- |
| `ORIGIN_PATHS` | secret | More paths for the origin, comma-separated: the admin console's base path (it and below), and any other the origin serves on these hosts |
| `PAGEVIEW_PATH` | secret | The page-view endpoint's path on the origin (docs/edge-pageviews.md), under `/api/` |
| `PAGEVIEW_SECRET` | secret | The endpoint's shared secret |

When the origin answers a request for an `ORIGIN_PATHS` address with a 404 (it gives the admin
console to a signed-in administrator only), the Worker answers with the host's own 404, as for any
unknown address, whatever the method.

Without `PAGEVIEW_PATH` or `PAGEVIEW_SECRET` the Worker sends no records; without `ORIGIN_PATHS`
the admin console's path gets the site's 404 page, so set it before a host takes traffic.

## Go live (runbook)

### Preconditions

1. Wrangler logged in to the Cloudflare account that has the kition.ai zone: `CLOUDFLARE_API_TOKEN`
   (Workers Scripts: Edit, Workers Routes: Edit on the zone) and `CLOUDFLARE_ACCOUNT_ID` in the
   environment, never committed.
2. A secrets file per host, JSON, outside the repository: `{"ORIGIN_PATHS": "...", "PAGEVIEW_PATH":
   "...", "PAGEVIEW_SECRET": "..."}` (names above). `ORIGIN_PATHS` must name the admin console's
   base path. Leave out `PAGEVIEW_PATH` and `PAGEVIEW_SECRET` until the origin has the page-view
   endpoint (docs/edge-pageviews.md); until then the Worker sends no records and the origin's
   dashboards lose the public pages' views.
3. Nothing of the origin: it has no public pages (the rollback is the previous Worker, below), and
   kition.ai's interim rule (above) passes the console's own `/assets/*` and `.data` to it.
4. Node and pnpm as in development.md, a kition-showcase checkout beside this repository (for
   kition.ai), and a clean `main` at the commit to release.
5. The zone's Workers Routes (dashboard) list no route for these hosts but kition-showcase's
   `kition.ai/showcase` and `kition.ai/showcase/*`; a route of another Worker would keep its paths.
6. The full check on that commit, from the repository's root: `pnpm install`, then `pnpm check`
   (exit 0: tests, types, the three builds with their audits, `check:edge`, the private strings).
7. For kition.ai: a clean kition-showcase checkout (below, "The samples") with fresh traces (below,
   "Replays"), made before `pnpm build:ai`.

### The samples (kition.ai)

The build copies the samples from the files of the kition-showcase checkout, committed or not. Its
`/version.json` names their commit (`samples`) and, when files differ from it, how many
(`samplesUncommitted`); `prepare.mjs kition.ai` then refuses the build. When someone is working in
the checkout beside this repository, build from a clone of what is committed, with the same traces:

```sh
git clone https://github.com/KitionAI/kition-showcase.git "$SAMPLES"     # with Git LFS
(cd "$SAMPLES" && pnpm install)
cp -R <kition-showcase checkout>/.trace "$SAMPLES/.trace"
KITION_SHOWCASE_DIR="$SAMPLES" pnpm build:ai
```

### Replays (kition.ai)

The home page frames six kits' stages and the showcase shows every kit's stage: a replay plays on a
stage (agent cursors over a sample while its commands run) only when kition-showcase's `.trace/`
holds a trace made from that sample's current `showcase.yaml`. `.trace/` is not committed: it is
made on the machine that builds, by kition-showcase's `tools/trace.mjs`, which runs each kit's
`showcase` example. The build leaves out a trace made from an earlier `showcase.yaml` (it would show
other steps than the page lists), so after the samples change (their command ids were renamed on
2026-12-01, for one) every trace must be made again, or the stages show still pictures.

Make them in a folder of their own, with fresh clones of the 16 kit repositories, at `origin/main`, so
the release builds of the kits' examples run outside any checkout someone is working in. The tools
read the kits and `kition-fonts/fonts` under `KITION_ROOT`; Cargo reads kition-base through git.

```sh
mkdir -p "$TRACE_ROOT" && cd "$TRACE_ROOT"
ln -s <path of a kition-fonts checkout> kition-fonts
ln -s <path of a kition-resources checkout> kition-resources   # Design
for kit in note table board doc sheet slide pdf html photo design mockup film motion music cad scene; do
  git clone --depth 1 https://github.com/KitionAI/kition-$kit.git
done
cd <kition-showcase checkout>
KITION_ROOT="$TRACE_ROOT" node tools/trace.mjs     # each kit's hero sample and every featured one
```

`trace.mjs` builds each kit's runner (`cargo build --release -p kition-<kit>-kit --example
showcase`) when it is missing, then traces the default set; it writes only `.trace/`, and a sample
that fails to run is left out (no replay) without stopping the others. Then `pnpm build:ai` prints
`replays: <n> of <m> samples; <k> of 16 kits' stages play one`, naming each kit whose stage has none
and why (`no trace`, `a trace made from an earlier showcase.yaml`, ...).
`node deploy/cloudflare/prepare.mjs kition.ai` counts the stages in the build (an embed page,
`showcase/embed/<kit>/index.html`, that names a replay) and fails below `REPLAY_STAGE_FLOORS.ai` in
`packages/seo/src/site.mjs`; `--allow-few-replays` prepares such a build anyway, for a deliberate
deploy without them.

### Deploy from GitHub

`.github/workflows/sites.yml` runs the full check (`pnpm check`: tests, types, the three builds with
their audits) and, when it is given hosts, deploys them in that order, each followed by its live
checks. It is started by hand only, from `main`:

```sh
gh workflow run sites.yml -R KitionAI/kition-websites                                      # check and build
gh workflow run sites.yml -R KitionAI/kition-websites -f deploy="developer.kition.ai kition.ai"
```

It needs the repository's secret `CLOUDFLARE_API_TOKEN` (the rights under Preconditions, 1) and its
variable `CLOUDFLARE_ACCOUNT_ID`, only for a deploy. The Workers keep the secrets they have. The
samples are kition-showcase's `main`; the traces of the replays are the branch `showcase-traces` of
this repository, one commit that holds a `.trace/` folder made as above. After new traces, replace it:

```sh
git init -q "$T" && cp -R <kition-showcase checkout>/.trace "$T"/ && cd "$T"
git add -f .trace && git commit -qm "Traces of the showcase's replays"
git push -f git@github.com:KitionAI/kition-websites.git HEAD:showcase-traces
```

The steps below do the same by hand.

### Per host, in this order: one.kition.ai, developer.kition.ai, kition.ai

`<host>` is `one.kition.ai`, `developer.kition.ai`, then `kition.ai`; `<build>` is `build:one`,
`build:dev`, `build:ai`. From the repository's root:

```sh
pnpm <build>                                       # the build and its audit: 0 errors
node deploy/cloudflare/prepare.mjs <host>          # rules.json, _headers, the limits, wrangler.jsonc checked; kition.ai: its replay floor
cd packages/edge
npx wrangler deploy --config ../../deploy/cloudflare/<host>/wrangler.jsonc --dry-run --outdir /tmp/kition-<host>
npx wrangler deploy --config ../../deploy/cloudflare/<host>/wrangler.jsonc --secrets-file <secrets file of <host>>
cd ../..
pnpm check:live <host>                             # the checks below against https://<host>: "# all N checks passed"
pnpm check:fresh                                   # after the last host: the live sites state the released versions
```

`check:fresh` also compares the kits the live demos of developer.kition.ai load from
`https://kits.kition.ai` with the latest of each on npm. That host is not part of this repository or
of a Worker deploy: after a kit release the owner runs `make kits-sync` where that host is kept, and
its server takes the released packages from npm; then `sizeMb` in `content/kits/kits-origin.ts` is
measured again. `pnpm check:demos` opens each of those editors on developer.kition.ai in a headless
browser and says whether it opens; run it after that host changes and after a deploy of
developer.kition.ai.

`wrangler deploy` uploads the build and the script, with the secrets, and attaches the route
`<host>/*` (zone kition.ai); from then on the Worker answers the host. Go on to the next host only
when `check-live.mjs` passes and a browser shows the home page and one docs page.

**kition.ai and the showcase, together.** The showcase's own Worker (`kition-showcase`, its routes
`kition.ai/showcase` and `kition.ai/showcase/*`) keeps answering `/showcase` after kition.ai's Worker
is live: a more specific route wins over `kition.ai/*`. Right after kition.ai's `check-live.mjs`
passes, remove those two routes (dashboard: the zone, Workers Routes; or `npx wrangler delete
kition-showcase`, which removes the Worker with its routes). Then run `check-live.mjs kition.ai` again:
its showcase lines must now come from kition.ai's Worker (`Cache-Control: public, max-age=0,
must-revalidate` on the sample file; the page has `Vary: Accept`).

**www.** No route has `www`: `www.kition.ai` answers today with a 301 to `https://kition.ai/<path>`
from Cloudflare, not from the origin, and keeps doing so. one.kition.ai and developer.kition.ai have
no `www` host.

### The live checks

Each line: the address, the status, and one header or string it must carry. Redirects are not
followed; every request is a GET or HEAD.

| Host | Address | Status | Must carry |
| --- | --- | --- | --- |
| kition.ai | `/pricing` | 200 | `Vary: Accept`; `<h1` in the body |
| kition.ai | `/pricing.md` | 200 | `X-Robots-Tag: noindex, follow` |
| kition.ai | `/pricing` with `Accept: text/markdown` | 200 | `Content-Location: /pricing.md` |
| kition.ai | `/no-such-page` | 404 | `X-Robots-Tag: noindex, nofollow` |
| kition.ai | `HEAD /sdk` | 301 | `Location: https://developer.kition.ai/` |
| kition.ai | `HEAD /help` | 301 | `Location: /docs` |
| kition.ai | `/robots.txt` | 200 | `text/plain`; `Sitemap:` |
| kition.ai | `/sitemap.xml` | 200 | `xml`; `<urlset` |
| kition.ai | `/llms.txt` | 200 | `text/plain` |
| kition.ai | `/rss.xml` | 200 | `xml`; `<rss` |
| kition.ai | `/blog`, `/showcase` | 200 | `Vary: Accept`; `<h1` |
| kition.ai | `/showcase/doc/academic-cv/showcase.yaml` | 200 | `Cache-Control: ... must-revalidate` |
| kition.ai | `/api/auth/me` | 401 | `Content-Type: application/json` (the origin) |
| kition.ai | `/login` | 200 | `href="/app/login"` |
| kition.ai | `/app`, then its first `/assets/....js` | 200, 200 | `text/html` and `/assets/`; then `javascript` (the origin's file, through the interim rule) |
| one.kition.ai | `/pricing`, `/pricing.md`, negotiated, `/no-such-page`, `/robots.txt`, `/sitemap.xml`, `/llms.txt`, `HEAD /help`, `/api/auth/me` | as for kition.ai | as for kition.ai |
| one.kition.ai | `HEAD /app` | 302 | `Location: https://kition.ai/app` |
| one.kition.ai | `HEAD /blog` | 301 | `Location: https://kition.ai/blog` |
| developer.kition.ai | `/docs/kits/note`, `/docs/kits/note.md`, negotiated, `/no-such-page`, `/robots.txt`, `/sitemap.xml`, `/llms.txt`, `HEAD /help`, `/api/auth/me` | as for kition.ai | as for kition.ai |
| developer.kition.ai | `HEAD /commands.jsonl` | 200 | `Content-Type: application/jsonl` |
| developer.kition.ai | `/skills/note-editing/SKILL.md` | 200 | `text/markdown`; `name: note-editing` |
| developer.kition.ai | `HEAD /app` | 302 | `Location: https://kition.ai/app` |

The same list runs on this machine before the deploy, against the Worker in Wrangler's local runtime
and a stand-in origin (`packages/checks/src/stub-origin.mjs`), with ports outside the ones in
development.md:

```sh
pnpm build:ai && node deploy/cloudflare/prepare.mjs kition.ai
node packages/checks/src/stub-origin.mjs 4410 &
(cd packages/edge && npx wrangler dev --config ../../deploy/cloudflare/kition.ai/wrangler.jsonc --ip 127.0.0.1 --port 4411 --local-upstream 127.0.0.1:4410) &
pnpm check:live kition.ai http://127.0.0.1:4411    # once wrangler prints "Ready on"
```

On 2026-12-04 this ran green for the three hosts (kition.ai 17 checks, one.kition.ai 11,
developer.kition.ai 12). Against today's origin (before the cutover) the list fails where the
Worker changes things on purpose: `HEAD /help` is a 404 there, `/rss.xml`, `/blog` (a 301 there)
and the showcase's `showcase.yaml` do not exist yet, and `/showcase` has no `Vary: Accept`.

### Roll back

- **A bad release of a live Worker:** `cd packages/edge && npx wrangler rollback --config
  ../../deploy/cloudflare/<host>/wrangler.jsonc` (the previous version: its build, rules and script).
- **Never by removing a host's route.** The origin has no public pages any more: without the
  Worker every page of the host is a JSON 404.

### After go-live

- **The showcase's old deploy**, once kition.ai has served `/showcase` from its own Worker through
  one release (and its rollback is no longer wanted): remove from kition-showcase its Worker and its
  deploy (below).
- **The interim rule**, once the origin serves its console under its own asset prefix: remove
  `originWhenMissing` from edge.yaml (above).
- **The origin's public pages and kition.ai's 404 page script**, once every host has run on its
  Worker through a release (below).

## What the origin server changes at the cutover

- **The console's asset prefix** (after the cutover; until then the interim rule covers it). The
  console (`/app/*`) was built with the sites and shares `/assets/*`. Its build should use its own
  prefix, such as `/app/assets/`, which the Worker passes to the origin, and load public pages with
  a full page load; then `originWhenMissing` is removed.
- **`/login`.** kition.ai's `/login` is a page of this repository's build, with this build's scripts;
  its button opens `/app/login`, the origin's console, which signs in through `/api/auth/...` (and
  the OAuth callbacks under it) and goes on to `/app`, all on the origin, and the session cookie
  (`.kition.ai`) is the origin's. Nothing changes for sign-in; the origin no longer needs to serve
  `/login`.
- **The page-view endpoint** (docs/edge-pageviews.md): `POST <PAGEVIEW_PATH>` with the bearer secret,
  recording each view as the origin's public-request middleware does today, with the same crawler
  classification.
- **The public pages.** After the rollback window: drop the three sites' builds from the origin's
  image and its static serving (the portal dists, the per-host roots, the redirect table, Markdown
  negotiation, the sites-only mode); keep `/app`, the admin console, the API, `/__manifest` (the
  console's own build), `/healthz` and One's install files.
- **The release pipeline.** The sites deploy from this repository (build, prepare, `wrangler deploy`
  per host), not with the origin's release. Until the public pages are dropped, the origin's release
  still carries a build of each site for the rollback.

## What kition-showcase's deploy can drop

When: its routes go at the kition.ai cutover (above); the rest once kition.ai has served `/showcase`
through one release. What: its own Cloudflare Worker (`kition-showcase` in its wrangler.jsonc: the routes `kition.ai/showcase`
and `kition.ai/showcase/*`, `.cloudflare/`), the site build for it (`tools/site.mjs` and `tools/site/`:
pages, styles, the `cloudflare-headers` file, the share images and the fonts, which now live in
kition.ai's build) and its `npm run deploy` with its Cloudflare secrets. The samples, their
`showcase.yaml` files, `.trace/` and the tools that build and check them stay: kition.ai's build reads
them.
