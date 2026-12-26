// The share cards kition.ai's build makes for its pages of a kind that has many (a Blog post, a
// scenario, an example, a skill): what each card says and shows, from the page's own data. The
// design is packages/seo/src/og-cards.mjs; the build renders them (packages/seo/src/og-build.mjs).
import type { SeoProps } from '@kition-websites/seo/seo-props'
import { KITS } from '@kition-websites/content/kits/kits'

type OgCard = NonNullable<SeoProps['ogCard']>

/** The kits' colours, the strip along the foot of a card without a picture. */
const KIT_STRIP = KITS.map((k) => k.color)

/** A Blog post's card: the Blog and the post's type, its title, its summary and its date. */
export function blogPostCard(post: { slug: string; title: string; excerpt: string }, type: string | undefined, date: string): OgCard {
  return {
    path: `/og/blog/${post.slug}.jpg`,
    alt: `${post.title}: an article on the Kition Blog`,
    card: { eyebrow: type ? `Kition Blog · ${type}` : 'Kition Blog', headline: post.title, size: 'l', sub: post.excerpt, facts: [date], strip: KIT_STRIP },
  }
}

/**
 * A page's card with one picture of the site (`picture`, an address under public/): what the page
 * is (`eyebrow`), its title and summary, and the picture beside them under `label`.
 */
export function pictureCard({ path, eyebrow, title, sub, picture, label }: { path: string; eyebrow: string; title: string; sub?: string; picture: string; label: string }): OgCard {
  return {
    path,
    alt: `${title}: ${eyebrow}, with its picture`,
    card: { eyebrow, headline: title, size: 'm', sub, visual: { type: 'picture', name: label, color: '#8a76ff' } },
    picture,
  }
}
