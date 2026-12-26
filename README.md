# Kition websites

The sources of Kition's public websites, built with [Astro](https://astro.build) as static pages.

| Site | What it is | Here |
| --- | --- | --- |
| [one.kition.ai](https://one.kition.ai) | Kition One, the team workspace you host yourself | `sites/one.kition.ai`, every page |
| [kition.ai](https://kition.ai) | Kition and Kition Desktop, the free desktop app, and [the Showcase](https://kition.ai/showcase): sample files made by every kit | `sites/kition.ai`, every page; the showcase's are made from a [kition-showcase](https://github.com/KitionAI/kition-showcase) checkout |
| [developer.kition.ai](https://developer.kition.ai) | The Kition SDK: embed the kits, script them, give them to AI agents | `sites/developer.kition.ai`, every page: the docs, the kit command reference, the agent skills |

Each site is its own Astro project under `sites/`; the header, footer, styles, search output
(canonical URLs, JSON-LD, sitemaps, `llms.txt`, a Markdown copy of every page) and the checks are
shared packages under `packages/`. Pages send no JavaScript unless they have an interactive part,
such as a form, a calculator, an animation, a live editor or the docs search.

## Build

```sh
pnpm install
pnpm build:ai      # kition.ai and its showcase (needs a kition-showcase checkout beside this one)
pnpm build:dev     # developer.kition.ai
pnpm build:one     # one.kition.ai
```

Each site is in its folder's `dist/`, such as `sites/kition.ai/dist/`. See [docs/development.md](docs/development.md) for the
settings and the checks, and [docs/structure.md](docs/structure.md) for where everything goes. Each
site is served by a Cloudflare Worker over its build (`packages/edge`, `deploy/cloudflare/`); see
[docs/deploy.md](docs/deploy.md).

## Contributing

Read [CONTRIBUTING.md](.github/CONTRIBUTING.md) and [docs/quality.md](docs/quality.md). Report a
problem with a page through an [issue](https://github.com/KitionAI/kition-websites/issues/new/choose),
and a security problem privately, as the [security policy](.github/SECURITY.md) says.

## License

Apache-2.0. See [LICENSE](LICENSE) and [NOTICE](NOTICE).
