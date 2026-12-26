// Addresses kition.ai no longer has a page for, and where the browser goes instead (the earlier
// site's client-side redirects): help became the docs, the articles moved from the docs to the Blog
// (owner 2026-12-04), and the pages that moved or merged (`table`, from legacy-redirect-table.ts at
// build time).
//   /help, /help/<anything>       -> /docs
//   /docs/articles/<slug>         -> /blog/<slug>
//   /blog/category/<slug>         -> /blog (the table sends a type's to its page)

/** Where `pathname` goes now, or null when it is just an unknown address. */
export function legacyRedirect(pathname: string, table: Record<string, string> = {}): string | null {
  const path = pathname.replace(/\/+$/, '') || '/'
  if (Object.hasOwn(table, path)) return table[path]
  if (path === '/help' || path.startsWith('/help/')) return '/docs'
  if (path.startsWith('/blog/category/')) return '/blog'
  const post = /^\/docs\/articles\/([^/]+)$/.exec(path)
  if (post) return `/blog/${post[1]}`
  return null
}
