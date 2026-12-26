/** What a page tells <Seo> (Seo.astro) about itself. */
export interface SeoProps {
  title: string
  description?: string
  /**
   * Canonical path; defaults to the page's own path. null: the page has no address of its own (the
   * 404 page, served at every unknown address): no canonical, no og:url, no hreflang.
   */
  canonical?: string | null
  /** Structured data (JSON-LD) blocks. */
  jsonLd?: object | object[]
  ogImage?: string
  /** What the Open Graph image shows; defaults to OG_ALTS (og-image.mjs), else the page's title. */
  ogImageAlt?: string
  /**
   * A share card the build makes for this page (og-build.mjs), in place of `ogImage`: its address
   * under /og/ (`.jpg`), what it shows, the design's input (og-cards.mjs, without pictures) and the
   * address on this site of the one picture a `picture` visual shows. `astro dev` shows `ogImage`.
   */
  ogCard?: { path: string; alt: string; card: Record<string, unknown>; picture?: string | null }
  ogType?: 'website' | 'article'
  noindex?: boolean
  /** An explicit robots directive; emits <meta name="robots">. */
  robots?: string
  /** Explicit hreflang alternatives for localized pages. */
  alternates?: Array<{ hrefLang: string; href: string }>
  /** Open Graph locale, such as en_US or zh_CN; by default the one of `lang`. */
  ogLocale?: string
  /**
   * The page's language (a locale id of content/locales/locales.ts; the layout sets it from the
   * address). With `alternates` it gives og:locale:alternate and the JSON-LD's `inLanguage`.
   */
  lang?: string
  /**
   * The page paints its headline (H1, above the fold) in the display face of styles/landing.css
   * (Archivo): the head preloads that one font file (packages/ui/src/chrome/DisplayFontPreload.astro).
   */
  displayFont?: boolean
  /** An article's dates (ISO, YYYY-MM-DD): `article:published_time` and `article:modified_time`. */
  article?: { publishedTime?: string; modifiedTime?: string }
}
