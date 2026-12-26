/**
 * A page's visible breadcrumb trail: the same items, in the same order, as its BreadcrumbList JSON-LD
 * (`breadcrumbJsonLd(items)`), each but the last a link, the last the page itself. Static markup, no
 * script. It is left out of the page's Markdown copy (`data-md-skip`): the copy names its canonical
 * page in its front matter.
 */
export interface Crumb {
  name: string
  /** The page's absolute URL, as the JSON-LD has it. */
  url: string
}

/** A crumb's link: root-relative on this site, absolute on another. */
const href = (url: string, origin: string) => (url.startsWith(`${origin}/`) || url === origin ? url.slice(origin.length) || '/' : url)

export function Breadcrumbs({ items, origin, className = '' }: { items: Crumb[]; origin: string; className?: string }) {
  return (
    <nav aria-label="Breadcrumb" data-breadcrumbs data-md-skip className={`text-sm text-white/60 ${className}`.trim()}>
      <ol className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
        {items.map((item, i) => {
          const last = i === items.length - 1
          return (
            <li key={item.url} className="flex min-w-0 items-center gap-x-2">
              {i > 0 && <span aria-hidden="true" className="text-white/45">/</span>}
              {last ? (
                <span aria-current="page" className="min-w-0 break-words text-ink">{item.name}</span>
              ) : (
                <a href={href(item.url, origin)} className="transition hover:text-primary">{item.name}</a>
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
