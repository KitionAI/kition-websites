// Build time only: the addresses the earlier site sent on in the browser because a page moved or
// was merged (an article's or a guide's old slug, a use case's old name, a removed Skill or
// example, a removed feature page), and, since the Blog was restored (owner 2026-12-04), every
// article's address under the docs (/docs/articles/<slug>, and its Markdown copy) to the Blog and the
// Blog's old category addresses to its type pages. The 404 page carries this table; lib/legacy-redirect.ts reads
// it. Each table's keys are read from its content module; the target comes from the module's own
// lookup, as the page did.
import articlesSource from '@kition-websites/content/docs/articles/index.ts?raw'
import guidesSource from '@kition-websites/content/docs/guides/index.ts?raw'
import useCasesSource from '@kition-websites/content/pages/use-cases.ts?raw'
import catalogSource from '@kition-websites/content/pages/template-catalog.ts?raw'
import { BLOG_CATEGORIES, canonicalPostSlug, isSearchIndexablePost, prerenderablePosts } from '@kition-websites/content/docs/articles'
import { BLOG_PATH, blogPostPath, blogTypePath, blogTypes } from './blog'
import { canonicalDocPath } from '@kition-websites/content/docs/guides'
import { USE_CASES, getUseCase, useCasePath } from '@kition-websites/content/pages/use-cases'
import { TEMPLATE_ASSETS, examplePath, removedExampleRedirect, removedSkillRedirect, templatePath } from '@kition-websites/content/pages/template-catalog'
import { FEATURE_REDIRECTS } from '../components/pages/features/Detail'

/** The keys of `const <name>: Record<string, string> = { ... }` in a content module's source. */
export function tableKeys(source: string, name: string): string[] {
  const start = source.indexOf(`const ${name}`)
  if (start < 0) throw new Error(`no ${name} in its content module`)
  const body = source.slice(source.indexOf('{', start) + 1, source.indexOf('\n}', start))
  return [...body.matchAll(/^\s*(?:'([^']+)'|([\w-]+))\s*:/gm)].map((m) => m[1] ?? m[2])
}

/** Old address to new, for every page the earlier site redirected in the browser. */
export function legacyRedirectTable(): Record<string, string> {
  const table: Record<string, string> = {}
  for (const post of prerenderablePosts()) {
    table[`/docs/articles/${post.slug}`] = blogPostPath(post.slug)
    if (isSearchIndexablePost(post)) table[`/docs/articles/${post.slug}.md`] = `${blogPostPath(post.slug)}.md`
  }
  for (const slug of tableKeys(articlesSource, 'POST_SLUG_ALIASES')) {
    table[`/docs/articles/${slug}`] = blogPostPath(canonicalPostSlug(slug))
    table[blogPostPath(slug)] = blogPostPath(canonicalPostSlug(slug))
  }
  const types = new Set(blogTypes().map((t) => t.slug))
  for (const category of BLOG_CATEGORIES) table[`${BLOG_PATH}/category/${category.slug}`] = types.has(category.slug) ? blogTypePath(category.slug) : BLOG_PATH
  for (const path of tableKeys(guidesSource, 'DOC_PATH_ALIASES')) {
    table[`/docs/${path}`] = `/docs/${canonicalDocPath(path)}`
    table[`/docs/${path}.md`] = `/docs/${canonicalDocPath(path)}.md`
  }
  for (const slug of tableKeys(useCasesSource, 'LEGACY_USE_CASE_ALIASES')) {
    const useCase = getUseCase(slug)
    if (!useCase) continue
    table[`/use-cases/${slug}`] = useCasePath(useCase)
    table[`/use-cases/${slug}.md`] = `${useCasePath(useCase)}.md`
  }
  // Use cases were filed flat (/use-cases/<slug>) until 2026-12-10; each now sits under its kit.
  for (const useCase of USE_CASES) {
    table[`/use-cases/${useCase.slug}`] = useCasePath(useCase)
    table[`/use-cases/${useCase.slug}.md`] = `${useCasePath(useCase)}.md`
  }
  for (const key of tableKeys(catalogSource, 'REMOVED_SKILL_REDIRECTS')) {
    const [category, slug] = key.split('/')
    const to = removedSkillRedirect(category, slug)
    if (to) table[`/skills/${key}`] = to
  }
  // The examples were removed on 2026-12-10 (owner): the list goes to the Skills, each Skill's example
  // to its Skill (whose page shows the completed artifact), the Motion launch film to the Motion
  // kit's showcase.
  table['/examples'] = '/skills'
  table['/examples.md'] = '/skills.md'
  for (const asset of TEMPLATE_ASSETS) {
    table[examplePath(asset)] = templatePath(asset)
    table[`${examplePath(asset)}.md`] = `${templatePath(asset)}.md`
  }
  table['/examples/motion-launch-film-example'] = '/showcase/motion'
  table['/examples/motion-launch-film-example.md'] = '/showcase/motion.md'
  for (const slug of tableKeys(catalogSource, 'REMOVED_EXAMPLE_REDIRECTS')) {
    const to = removedExampleRedirect(slug)
    if (to) table[`/examples/${slug}`] = to
  }
  for (const [slug, to] of Object.entries(FEATURE_REDIRECTS)) {
    table[`/features/${slug}`] = to
    // A feature page moved to another page with a Markdown copy: its Markdown copy follows it.
    if (to.startsWith('/features/') || to.startsWith('/showcase/')) table[`/features/${slug}.md`] = `${to}.md`
  }
  return table
}
