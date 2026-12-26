/** A page path as canonical URLs and sitemaps have it: no trailing slash, except the root. */
export function canonicalPath(pathname: string): string {
  const path = pathname || '/'
  return path === '/' ? '/' : path.replace(/\/+$/, '') || '/'
}
