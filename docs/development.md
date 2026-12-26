# Developing the Kition websites

How to install, build and check the sites. Where files go is in [structure.md](structure.md);
every check and what it must say is in [quality.md](quality.md).

## Install

Use Node 24.22.1 (`.nvmrc`; Node 22.23.4 or later works) and pnpm 10.34.9.

```sh
pnpm install
```

One install covers every site and package: the repository is a pnpm workspace (`sites/*`,
`packages/*`, `content`).

## Build a site

```sh
pnpm build:ai                          # kition.ai with its showcase: pnpm --filter kition.ai build
pnpm build:dev                         # developer.kition.ai: pnpm --filter developer.kition.ai build
pnpm build:one                         # one.kition.ai: pnpm --filter one.kition.ai build
```

kition.ai's showcase (/showcase) is made from the samples of a
[kition-showcase](https://github.com/KitionAI/kition-showcase) checkout: clone it beside this
repository (`../kition-showcase`), with Git LFS (its PSD documents are LFS files), or point
`KITION_SHOWCASE_DIR` at one. `pnpm build:ai` stops, saying what to do, without it. The replays come
from that checkout's `.trace/` folder, which its `tools/trace.mjs` makes and does not commit; without
it the showcase has no replays. The build copies each sample's files into
`sites/kition.ai/dist/showcase/` beside its page (about 300 MB); they are never committed here.

A site lands in its folder's `dist/`, such as `sites/one.kition.ai/dist/`: one `index.html` per page under a folder named
after its address (`/pricing` is `pricing/index.html`), its Markdown copy beside it
(`pricing.md`), `sitemap.xml`, `robots.txt`, `llms.txt` (kition.ai and developer.kition.ai also
`llms-full.txt`; developer.kition.ai also `commands.jsonl` and every agent skill's `SKILL.md`),
`.well-known/security.txt`, and the 404 page as `__spa-fallback.html`. Built assets are under
`assets/`. The build ends with the static SEO audit; it fails if the audit finds an error.

kition.ai's `dist/showcase/` is the showcase: `index.html`, a folder per kit, sample and embed, each
sample's files beside its page (`thumb.png`, `preview.webp`, `showcase.yaml`, the document,
`replay/`), each page's Markdown copy (`doc.md`, `doc/memo.md`; `index.md` for the front page),
`sitemap.xml`, `llms.txt`, `fonts/`, `assets/` (its share images) and `404.html`. kition.ai's
`sitemap.xml` lists the showcase's pages too. kition.ai's build, with the showcase's 413 pages and
its audit, takes about a minute.

developer.kition.ai is about 5,870 pages, most of them the kit command reference. On a 10-core
laptop its build takes under three minutes with the audit and peaks at about 1.6 GB of memory: the
pages render in about 20 seconds, the Markdown copies, llms files and sitemap take about 50, and
the audit, which reads every page, takes the rest.

To look at a site while you work on it:

```sh
pnpm --filter kition.ai dev            # http://localhost:4330 (the showcase at /showcase)
pnpm --filter one.kition.ai dev        # http://localhost:4331
pnpm --filter developer.kition.ai dev  # http://localhost:4332
pnpm --filter one.kition.ai preview    # the built site
```

The dev server serves the pages and the site's own `public/` folder. The files the build adds
afterwards (the Markdown copies, sitemap, robots.txt, llms.txt, the shared icons, the showcase's
sample files) exist only in the built site. kition.ai's dev server starts without a kition-showcase
checkout; its pages under /showcase then show the error that says what to do.

## Build settings

Every setting has its public value as the default; set an environment variable only to change it.

| Variable | Default | What it changes |
| --- | --- | --- |
| `KITION_GITHUB_STARS` | asked of GitHub when kition.ai builds | Pins the star count kition.ai's header badge starts from (the browser asks `/api/public/github` for a newer one). |
| `KITION_SHOWCASE_DIR` | `../kition-showcase` beside this repository | The kition-showcase checkout kition.ai's showcase is made from. |
| `KITION_ONE_ORIGIN` | `https://one.kition.ai` | one.kition.ai's origin: canonical URLs, the sitemap, Open Graph URLs, security.txt. A bare https origin, or the build fails. |
| `VITE_GA4_MEASUREMENT_ID` | the public Google Analytics id | The analytics id (loaded only after the visitor accepts analytics). |
| `VITE_KITS_ORIGIN` | `https://kits.kition.ai` | Where the kit packages are served from. |
| `VITE_EMBED_DEMO_LIVE` | off | `1` shows the live by-link embed demo. |
| `VITE_EMBED_DEMO_ORIGIN` | `https://embed.kition.ai` | developer.kition.ai's by-link demo: the embed server that signs the demo link (`POST /demo/link`). |

The sites call these addresses on their own origin at run time: `/api/public/contact` (the
contact and newsletter forms), `/api/events/track` (analytics events, after consent) and, on
kition.ai, `/api/auth/me` (whether the visitor is signed in), `/api/public/github` (the star
count) and `POST /newsletter/unsubscribe` (the unsubscribe page). developer.kition.ai's live
editors load the kit packages and the samples' index from `VITE_KITS_ORIGIN`, and its by-link demo
asks `VITE_EMBED_DEMO_ORIGIN` for a link.

## Run the checks

```sh
pnpm check
```

runs the tests, the type check, the three sites' builds (each ends with the audit), the Workers'
integration test over the builds (`check:edge`) and then the scan of the three builds for private
strings (`check:private`). The parts:

```sh
pnpm test                              # every test: tools, packages, sites
pnpm typecheck                         # astro check for every site
pnpm build:one && pnpm build:ai && pnpm build:dev   # the builds and their audits
pnpm check:edge                        # the three Workers over the builds
pnpm check:private                     # every text file of the three builds, for private strings
```

The browser checks read a built site and use the Playwright browsers already on the machine
(they never install any):

```sh
pnpm check:landing                     # kition.ai's / and /khp at 1440 and 390 px
pnpm check:landing --reduced-motion
pnpm check:overflow:ai                 # no page scrolls sideways at 360, 390 and 1440 px, then the header check
pnpm check:header                      # the header's row fits: every site and language, 320 to 1920 px
pnpm check:ai:showcase                 # kition.ai's showcase: overflow at 360, 390 and 1440 px with the
                                       # shared footer, search, filters, previews, replays, embeds, and
                                       # kition.ai's home page framing them
pnpm check:overflow:one
pnpm check:overflow:dev
```

The sites' Cloudflare Workers run locally, over the three builds, with Wrangler's test harness (its
`workerd` runtime; no Cloudflare account, nothing deployed):

```sh
pnpm check:edge                        # deploy/cloudflare/prepare.mjs, then packages/edge/test/workers.test.mjs
node deploy/cloudflare/prepare.mjs     # only the rules, _headers and the limits, for every host
```

`prepare.mjs` writes each Worker's `.generated/rules.json` and its build's `_headers` and prints each
build's file count and largest file against Cloudflare's limits. Deploying is
[deploy.md](deploy.md).

`parity.mjs` compares a site's build with an earlier build of the same site. kition.ai's build
holds what were two builds, so it is compared with each:

```sh
node packages/checks/src/parity.mjs <old-kition.ai-dist> sites/kition.ai/dist --skip showcase
node packages/checks/src/parity.mjs <old-showcase-dist> sites/kition.ai/dist --files --mount showcase   # every file, by its sha256
node packages/checks/src/parity.mjs <old-dist> sites/developer.kition.ai/dist
```

## Content imported from the earlier site project

The sites were first built by another project, whose content and data modules are imported here
with `tools/import-portal.mjs`. It reads a commit of that project with `git archive`, writes the
files under `content/` (and a few shared public files under `packages/seo/assets/` and the sites'
`public/` folders), and records the commit in `content/source.json`:

```sh
node tools/import-portal.mjs --from <checkout> --ref <commit>          # import
node tools/import-portal.mjs --from <checkout> --ref <commit> --check  # compare only
```

It changes nothing in the text of the content. It rewrites import paths to their new places,
removes comments that name private repositories or internal decisions, and leaves out the
evidence of each claim (only id, text and status are public). Once a site is served from this
repository, its content is edited here only and is no longer imported.

## Write a Blog post

kition.ai's Blog (`/blog`) lists the articles of `content/docs/articles`. A post is a `BlogPost` in
the module of its category (`posts-<category>.ts`); its publish date is its `date` (`YYYY-MM-DD`, the
day it goes out, never the day of a build), and a later real change is `updated`. The Blog lists it
once it is `status: 'published'`, its `date` has come and it is `searchIndexable: true`; its type is
its `category`, and a category gets its page (`/blog/type/<category>`) with its first listed post.
Its `slug` must not be a number. Then build kition.ai: the post, the feed, the type pages, the RSS
feed and the sitemap follow, and the audit checks them. [structure.md](structure.md#kitionais-blog-kitionaiblog)
has the rest.

Until kition.ai is served from this repository, `content/docs/articles` is still imported from the
earlier site project (`tools/import-portal.mjs` rewrites the folder): a post written here would be
undone by the next import, so add it there and import it, until the cutover. Nothing of the Blog
itself (its words in `content/pages/blog.ts`, its code under `sites/kition.ai/src/`) is imported.

## Share images

The sites' share images (Open Graph cards) are made from the content; [structure.md](structure.md#share-images-open-graph)
says which and where. After a change to what a committed card shows (a kit's name or colour, the
command count, the release, a page's headline, the kits' home-stage samples) run

```sh
node tools/og-images.mjs                 # every committed card, and packages/seo/src/og-images.json
node tools/og-images.mjs --only khp.png  # one card
node tools/og-images.mjs --check         # exit 1 when a card's recorded inputs differ from the content
```

and commit the PNG files with `og-images.json`; `pnpm test` tells you when it is needed. It needs
the kition-showcase checkout and Playwright's Chromium (the browser checks' browser; `CHROME` names
another). The cards of Blog posts, showcase samples, scenarios, examples and skills are made by
kition.ai's build and are not committed.

## Synced data: the published kits and the Kition SDK release

What developer.kition.ai and the docs say about the kits and the SDK (the kit command reference,
the SDK guides, the agent skills, the viewer's file table, and every version and system the sites
name for `@kition/cli`, `@kition/sdk`, `@kition/dsh-kits` and the kit index) is synced into
`content/generated/` from what is published: the npm packages (`npm pack` checks their integrity) and
github.com/KitionAI/kition-sdk at the release tag (`sdk-v<version>`, a shallow clone). No local
checkout of another repository is read.

```sh
node tools/sync-sdk-release.mjs     # content/generated/sdk-release: versions, the systems kition runs on, its install commands
node tools/sync-desktop.mjs         # content/generated/desktop-release: Kition Desktop's version, its day, and the names of its Settings pages
node tools/sync-commands.mjs        # content/generated/commands: every kit's agent commands (runs each published kit, about 5 minutes)
node tools/sync-viewer-formats.mjs  # content/generated/viewer-formats: each kit's file formats, exports and KHP level
node tools/sync-sdk-docs.mjs        # content/generated/sdk-docs: kition-sdk docs/sdk (and docs/architecture, docs/standards, docs/platform) at the tag, and content/pages/dev/sdk-quick-start.md
node tools/sync-skills.mjs          # content/generated/skills: the plugins' agent skills and the general skill at the tag
node tools/sync-commands.mjs --check   # any of them: exit 1 when the group differs from what it would write
node tools/sync-commands.mjs --out /tmp/kw-sync   # any of them: a dry run, writes <dir>/content/generated/<group> instead
node tools/sync-commands.mjs --out /tmp/kw-sync --kits html,note   # only those kits (only with --out)
```

The docs can be ahead of the release (owner 2026-12-17: the pinned version is the default): `DOCS_LATEST` in
`tools/sync-sdk-docs.mjs` names a version and a kition-sdk commit, and `/docs` shows the guides at
that commit. The sync fails unless the commit descends from the release's tag and the version is
newer than the release. The release's own guides are then an older version at
`/docs/<released>/<slug>` (`content/generated/sdk-docs-versions`), with the version picker in the
docs sidebar; a page of an older version names the latest one as its canonical. When the pinned
version is released, set `DOCS_LATEST` to `null`: `/docs` is the release's tag again. A guide's SVG
figures (`images/<name>.svg`) are copied into the group's `images/` and served at
`/docs/images/<name>.svg`, each with the width and height the sync records in `index.json`.

The latest docs version also has kition-sdk's layered documentation, each folder read whole (every
`*.md`, subfolders included; `DOC_GROUPS` in the tool), so a page added there appears after a re-sync:
`docs/architecture/` at `/docs/architecture/<page>` (its `README.md`, the map, at
`/docs/architecture/map`, since `/docs/architecture` is the guide), `docs/standards/` at `/docs/standards`
and `/docs/standards/<page>`, `docs/platform/` at `/docs/platform` (its `index.md`) and
`/docs/platform/<path>`. kition-sdk's `docs/README.md` (the entry page of its docs folder) is no page:
`/docs` stands for it (`DOC_ALIASES`), and links to it go there. A group's order is its index page, then the pages in the order the index
links them, then the rest alphabetically; a folder the commit lacks has no pages. Each kition-sdk
page starts with a front matter header (`layer`, `summary`, `read-when`, ...): the sync removes it,
and a group page's description is its `summary`, its title its first `# ` heading (the guides keep
the titles and descriptions of `PAGES`). A group page without a header fails the sync, unless
`HEADERLESS` names it (a generated page). Every relative link between synced pages becomes its site
address, across the groups and the guides, with its anchor (a GitHub heading slug such as
`#51-where-…` is pointed at the page's id); a link to a heading the target page lacks fails the sync;
any other file (schemas, tools, a guide the site does not show) is its GitHub page at the docs
version's commit. A group page's SVG figures are served at `/docs/images/<group>/<path>.svg`. The
older versions have the guides only: their links into these folders go to GitHub at their tag.

The same sync writes the Chinese pages (`content/generated/sdk-docs-zh`) from the translations in
`content/docs-zh/` ([i18n.md](i18n.md#the-docs-in-chinese)).

The agent commands are those `kition mcp` lists through `<prefix>_commands`, and the sync checks
them against the kit's whole catalogue (its `command.list` to a host) less what Kition keeps from
agents, by the Kition SDK's rule: a command the manifest's `agent.editorOnly` names (exactly, or by a
family key `<namespace>.*`) and a parameter it names as `<command>#<parameter>`, plus what Kition
closes in every kit unless the manifest opens it with `false` (`file.inspect`, `file.render`,
`file.export`, a comment's `author` and `created`, the undo/redo `scope`). When the two disagree, or a
kit does not answer, the sync reads every kit first and then fails naming each one.

The commands Kition keeps from agents are recorded too, as each kit file's `editor` (with what the
manifest says an agent uses instead), and each has a reference page marked "not offered to agents",
so every command of every catalogue keeps a page. A kit that cannot list its commands with nothing
open (html 0.2.3) is asked again about a new, empty document of its own format (`file.open` with
`create` on a handle the sync answers from memory). A command a kit no longer has loses its page;
developer.kition.ai's Worker sends its address to the kit's command list with a 301
(`missingPattern` in `content/site/edge.yaml`).

The release is the latest `@kition/cli` (its version is the SDK's) and the latest `@kition/kits`;
`KITION_SDK_VERSION`, `KITION_KITS_VERSION` and `KITION_CLI_VERSION` pin others. The commands are read
from each kit's `darwin-arm64` package on a Mac with Apple silicon (the platform of the machine that
runs it); the kits run in a scratch folder with a scratch `KITION_HOME`. Downloads are kept in
`KITION_SYNC_CACHE` (default a folder in the system's temp folder). `tools/sync.test.mjs` checks,
without the network, that every group's files are the ones its `source.json` records and that the
groups are one release. After a sync, run `pnpm test`: the counts in the copy, the share cards
(`node tools/og-images.mjs`) and the developer site's page floor follow the data.

## Sizes of the sample thumbnails

developer.kition.ai shows the thumbnails of the live kits' samples (`thumb.png` on the kits origin,
the files of a kition-showcase checkout). Their `width` and `height` come from
`sites/developer.kition.ai/src/lib/sample-thumbs.json`, which `tools/sync-sample-thumbs.mjs` writes
from the checkout (`KITION_SHOWCASE_DIR`, else `../kition-showcase`). Run it again when the samples
change; `--check` says whether the file is up to date, and its test compares the two when a
checkout is there.

## The recorded agent sessions

The home page of developer.kition.ai plays three recorded agent sessions. `node tools/record-replays.mjs`
records them again with the newest published `@kition/cli` and `@kition/kits`, over `kition mcp`, and
writes `content/pages/dev/replay/`; `--dry-run` runs them and writes nothing. It needs `cwebp`. Record
them again when a release changes a command they send.

## Adding a page or a site

See [structure.md](structure.md#add-a-page).
