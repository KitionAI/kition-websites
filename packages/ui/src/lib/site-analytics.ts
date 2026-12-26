// Analytics on every page, after the visitor's consent: Google Analytics and Kition's own events
// load only once the cookie banner was accepted. On each page load: keep the landing URL's utm_*
// as the session's campaign (and strip them from the address bar), and count the page view.
// Clicks on the sites' buttons (`.btn-*`) are counted as cta_click.
import { analyticsSurface, captureCampaign, initAnalytics, persistCampaign, revokeAnalytics, trackEvent, trackPageView } from './analytics'
import { CONSENT_CHANGE_EVENT, type ConsentChoice } from './consent'

/** A click on a button-styled link or button, as a cta_click event (unless the element tracks itself). */
export function trackMarketingCta(event: Event, pathname = window.location.pathname): void {
  const target = event.target instanceof Element ? event.target.closest<HTMLElement>('a,button') : null
  if (!target || target.dataset.analyticsTracked === 'true') return
  if (![...target.classList].some((name) => name.startsWith('btn-'))) return
  if (!target.closest('.marketing-root')) return
  const destination = target instanceof HTMLAnchorElement ? target.getAttribute('href') ?? undefined : undefined
  trackEvent('cta_click', {
    surface: 'site',
    placement: target.dataset.analyticsPlacement ?? 'marketing-cta',
    content_id: pathname,
    cta_label: target.textContent?.trim().slice(0, 80),
    destination,
  })
}

export function initSiteAnalytics(): void {
  initAnalytics()
  window.addEventListener(CONSENT_CHANGE_EVENT, (event: Event) => {
    if ((event as CustomEvent<ConsentChoice>).detail === 'granted') {
      initAnalytics()
      persistCampaign()
      trackPageView(window.location.pathname, window.location.search, analyticsSurface(window.location.pathname))
    } else {
      revokeAnalytics()
    }
  })
  captureCampaign()
  trackPageView(window.location.pathname, window.location.search, analyticsSurface(window.location.pathname))
  document.addEventListener('click', (event) => trackMarketingCta(event), { capture: true })
}
