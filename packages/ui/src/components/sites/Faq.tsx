import '../../styles/sites.css'

export interface FaqItem {
  q: string
  a: string
}

/**
 * A `<details>` FAQ list reusing the `.faq` look. Its FAQPage JSON-LD goes in the page's head with the
 * page's other structured data (`faqPageJsonLd` in the page's `<Seo jsonLd>`): a page has one JSON-LD
 * script.
 */
export function Faq({ items, className }: { items: FaqItem[]; className?: string }) {
  return (
    <>
      <div className={['faq-list', className].filter(Boolean).join(' ')}>
        {items.map((item) => (
          <details key={item.q}>
            <summary>{item.q}</summary>
            <p>{item.a}</p>
          </details>
        ))}
      </div>
    </>
  )
}
