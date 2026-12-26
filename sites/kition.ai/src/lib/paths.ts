// Every address kition.ai prerenders, as the earlier site listed them (its
// marketingPaths('ai')), with the Blog in place of the docs' articles (owner 2026-12-04): the pages'
// tests check against it, and the site builds each of them.
import { blueprintPaths } from '@kition-websites/content/blueprint/blueprint'
import { FEATURES } from '@kition-websites/content/pages/features/features'
import { USE_CASES, useCaseKitPath, useCaseKits, useCasePath } from '@kition-websites/content/pages/use-cases'
import { COMPARES } from '@kition-websites/content/pages/compares'
import { TEMPLATE_ASSETS, TEMPLATE_CATEGORIES, templatePath } from '@kition-websites/content/pages/template-catalog'
import { prerenderablePosts } from '@kition-websites/content/docs/articles'
import { blogPaths, blogTypes, feedPosts } from './blog'
import { prerenderableDocPages } from '@kition-websites/content/docs/guides'
import { SCENARIO_DOC_LOCALES, SCENARIO_SLUGS, scenarioDocPath, scenarioIndexPath } from '@kition-websites/content/docs/scenario-docs'

export function mainPaths(): string[] {
  const staticPaths = [
    '',
    'features',
    'khp',
    'skills',
    'use-cases',
    'compare',
    'why-kition',
    'pricing',
    'download',
    'download/thanks',
    'newsletter/unsubscribe',
    'about',
    'security',
    'privacy',
    'terms',
    'contact',
    'changelog',
    'login',
    'docs',
  ]
  const dynamic = [
    ...blueprintPaths().map((path) => path.slice(1)),
    ...Object.keys(TEMPLATE_CATEGORIES).map((category) => 'skills/' + category),
    ...TEMPLATE_ASSETS.map((asset) => templatePath(asset).slice(1)),
    ...FEATURES.map((f) => `features/${f.slug}`),
    ...useCaseKits().map((kit) => useCaseKitPath(kit).slice(1)),
    ...USE_CASES.map((u) => useCasePath(u).slice(1)),
    ...COMPARES.map((c) => `compare/${c.slug}`),
    ...blogPaths(feedPosts(), prerenderablePosts(), blogTypes()).map((path) => path.slice(1)),
    ...prerenderableDocPages().map((p) => `docs/${p.path}`),
    ...SCENARIO_DOC_LOCALES.flatMap((locale) => [
      scenarioIndexPath(locale).slice(1),
      ...SCENARIO_SLUGS.map((slug) => scenarioDocPath(locale, slug).slice(1)),
    ]),
  ]
  const rel = [...staticPaths, ...dynamic]
  return Array.from(new Set(rel.map((r) => `/${r}`.replace(/\/$/, '') || '/')))
}

/** kition.ai's addresses (the earlier site's marketingPaths('ai')). */
export function marketingPaths(_site: 'ai' = 'ai'): string[] {
  return mainPaths()
}
