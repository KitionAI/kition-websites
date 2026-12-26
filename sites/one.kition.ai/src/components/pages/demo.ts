import { SITE_URL } from '@kition-websites/ui/site'
import { ogImage } from '@kition-websites/seo/og'
import { breadcrumbJsonLd } from '@kition-websites/seo/jsonld'
import type { SeoProps } from '@kition-websites/seo/seo-props'

/** `/demo` books a demo; `/demo?kind=early-access` requests early access (the pre-launch primary CTA). */
export function seo(): SeoProps {
  return {
    ogImage: ogImage('one-home'),
    title: "Book a Kition One demo",
    description: "See Kition One with your own use case: a 30-minute call with the people who build it, or request early access to install it on your servers.",
    jsonLd: breadcrumbJsonLd([
      { name: 'Kition One', url: SITE_URL + '/' },
      { name: 'Book a demo', url: SITE_URL + '/demo' },
    ]),
  }
}
