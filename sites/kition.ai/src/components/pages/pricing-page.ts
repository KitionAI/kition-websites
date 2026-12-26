// The pricing page's browser side: the page view, and the cards' clicks (data-pricing-plan) as
// cta_click events. The compute rental's own clicks are counted by its island.
import { trackEvent } from '@kition-websites/ui/lib/analytics'

export function initPricingPage(root: ParentNode = document): void {
  trackEvent('pricing_view', { surface: 'site', page_path: window.location.pathname })
  for (const link of root.querySelectorAll<HTMLAnchorElement>('[data-pricing-plan]')) {
    link.addEventListener('click', () => {
      trackEvent('cta_click', {
        surface: 'site',
        placement: 'pricing-card',
        content_id: 'pricing',
        plan: link.dataset.pricingPlan,
        interval: undefined,
        destination: link.getAttribute('href') ?? undefined,
      })
    })
  }
}
