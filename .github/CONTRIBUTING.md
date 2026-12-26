# Contributing to Kition websites

The sources of Kition's public websites: kition.ai (with its showcase, kition.ai/showcase), developer.kition.ai and one.kition.ai, built with Astro as static pages.

Thank you for contributing; every change keeps the checks green.

## Scope

| Path | Contents |
| --- | --- |
| `sites/` | One Astro project per site; the folder name is its address |
| `packages/ui` | The shell, header, footer, styles and components the sites share |
| `packages/seo` | The `<Seo>` head, JSON-LD, Markdown copies, sitemap, robots, llms.txt and security.txt |
| `packages/checks` | The static SEO audit and the parity check between two builds |
| `content/` | Page copy, the public claims register, kit facts, and data synced from other repositories |
| `tools/` | Import and sync scripts |
| `tests/` | Tests that cover the whole repository |

## Local setup

Use Node 24.22.1 (see `.nvmrc`; Node 22.23.4 or later works) and pnpm 10.34.9.

```sh
pnpm install
pnpm --filter one.kition.ai build
```

Before you open a pull request, run the check; it must exit 0:

```sh
pnpm check
```

## Rules

[docs/quality.md](../docs/quality.md) is the testing reference, and
[docs/development.md](../docs/development.md) and [docs/structure.md](../docs/structure.md) have the layout
and the rules of this repository; they apply to people and to coding agents alike. The rules that most often matter:

- **Tests are the spec.** A new feature comes with a test; a bug fix starts with a failing test.
- **Expected results are protected.** Never change an expected result to make a test pass, and never weaken a test.
  Only a maintainer approves an expected-result change.
- **No compatibility layers**: no aliases, old names, old file suffixes, migrations, or readers
  for old formats.
- **English** for code, comments, docs, and commit messages.
- **[docs/structure.md](../docs/structure.md)** says where each file goes; a change follows it.
- **No secrets and no private paths**: build settings come from environment variables with public defaults.

## Pull requests

1. Open an issue first for a new feature or a change to a public interface, so the shape is agreed before the work.
2. Keep a pull request to one change. Add or update a case or test with it.
3. Run the check above; it must exit 0.
4. For a visual change, add screenshots.

By contributing you agree that your contribution is licensed under the
[Apache License 2.0](../LICENSE). Follow the [Code of Conduct](CODE_OF_CONDUCT.md), and report security
problems privately as the [security policy](SECURITY.md) says.
