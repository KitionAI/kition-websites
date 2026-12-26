import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { analyticsSurface, buildOAuth2LoginURL, ensureVisitorID, normalizeAppReturnTo, revokeAnalytics, trackEvent, trackPageView } from './analytics'
import { CONSENT_STORAGE_KEY } from './consent'

describe('analytics without consent', () => {
  afterEach(() => {
    window.localStorage.clear()
    window.history.replaceState({}, '', '/app')
    document.cookie = 'kition_visitor_id=; Max-Age=0; Path=/'
    document.head.innerHTML = ''
    delete window.gtag
    delete window.dataLayer
    vi.unstubAllGlobals()
    vi.resetModules()
  })

  it('sends no events, loads no Google Analytics and writes no visitor cookie before the visitor accepts', async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true })
    vi.stubGlobal('fetch', fetchMock)
    window.history.replaceState({}, '', '/pricing?visitor_id=url-visitor&utm_source=launch')

    const { initAnalytics } = await import('./analytics')
    initAnalytics()
    trackPageView('/pricing', '?utm_source=launch', 'site')
    trackEvent('cta_click', { surface: 'site' })

    expect(fetchMock).not.toHaveBeenCalled()
    expect(document.getElementById('ga4-script')).toBeNull()
    expect(window.dataLayer).toBeUndefined()
    expect(ensureVisitorID()).toBe('')
    expect(document.cookie).not.toContain('kition_visitor_id')
  })

  it('keeps invite and utm attribution in login redirects but no visitor id', () => {
    window.history.replaceState({}, '', '/app/login?invite=invite-xyz&visitor_id=url-visitor&utm_source=pricing')

    const url = new URL(buildOAuth2LoginURL('/app'), 'https://kition.ai')

    expect(url.searchParams.get('invite')).toBe('invite-xyz')
    expect(url.searchParams.get('utm_source')).toBe('pricing')
    expect(url.searchParams.has('visitor_id')).toBe(false)
  })

  it('sends nothing after the visitor declines and deletes the visitor cookie', () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true })
    vi.stubGlobal('fetch', fetchMock)
    window.localStorage.setItem(CONSENT_STORAGE_KEY, 'granted')
    expect(ensureVisitorID()).not.toBe('')
    expect(document.cookie).toContain('kition_visitor_id=')

    window.localStorage.setItem(CONSENT_STORAGE_KEY, 'denied')
    revokeAnalytics()
    trackEvent('cta_click', { surface: 'site' })

    expect(document.cookie).not.toContain('kition_visitor_id=')
    expect(fetchMock).not.toHaveBeenCalled()
  })
})

describe('app analytics helpers', () => {
  beforeEach(() => {
    window.localStorage.setItem(CONSENT_STORAGE_KEY, 'granted')
  })

  afterEach(() => {
    window.localStorage.clear()
    vi.unstubAllEnvs()
    vi.resetModules()
    window.history.replaceState({}, '', '/app')
    document.cookie = 'kition_visitor_id=; Max-Age=0; Path=/'
    document.head.innerHTML = ''
    delete window.gtag
    delete window.dataLayer
    vi.unstubAllGlobals()
  })

  it('propagates invite and utm params into oauth2 login redirects', () => {
    window.history.replaceState({}, '', '/app/login?invite=invite-xyz&utm_source=pricing')

    const loginURL = buildOAuth2LoginURL('/app')
    const url = new URL(loginURL, 'https://kition.ai')

    expect(url.pathname).toBe('/api/auth/oauth2/login')
    expect(url.searchParams.get('return_to')).toBe('/app')
    expect(url.searchParams.get('invite')).toBe('invite-xyz')
    expect(url.searchParams.get('visitor_id')).toBe(ensureVisitorID())
    expect(url.searchParams.get('utm_source')).toBe('pricing')
  })

	it('posts first-party events with keepalive even when ga4 is not configured', () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true })
    vi.stubGlobal('fetch', fetchMock)
    window.history.replaceState({}, '', '/app/billing?invite=invite-xyz')

    trackEvent('checkout_start', { surface: 'app', pack_code: 'hosted-300' })

    const payload = JSON.parse(String((fetchMock.mock.calls[0][1] as RequestInit).body))
    expect(payload.event_name).toBe('checkout_start')
    expect(payload.surface).toBe('app')
    expect(payload.visitor_id).toBe(ensureVisitorID())
    expect(payload.invite).toBe('invite-xyz')
    expect(payload.metadata.pack_code).toBe('hosted-300')
    expect(fetchMock).toHaveBeenCalledWith('/api/events/track', expect.objectContaining({ method: 'POST', keepalive: true, credentials: 'include' }))
		expect(window.dataLayer).toBeUndefined()
	})

	it('tracks marketing page views on the site surface', () => {
		const fetchMock = vi.fn().mockResolvedValue({ ok: true })
		vi.stubGlobal('fetch', fetchMock)
		window.history.replaceState({}, '', '/pricing?utm_source=launch')

		trackPageView('/pricing', '?utm_source=launch', 'site')

		const payload = JSON.parse(String((fetchMock.mock.calls[0][1] as RequestInit).body))
		expect(payload.event_name).toBe('page_view')
		expect(payload.surface).toBe('site')
		expect(payload.page_path).toBe('/pricing')
		expect(payload.utm_source).toBe('launch')
	})

	it('classifies only the user management area as the app analytics surface', () => {
		expect(analyticsSurface('/')).toBe('site')
		expect(analyticsSurface('/pricing')).toBe('site')
		expect(analyticsSurface('/app')).toBe('app')
		expect(analyticsSurface('/app/login')).toBe('app')
		expect(analyticsSurface('/application')).toBe('site')
	})

	it('initializes visitor cookie from a valid URL visitor_id and reuses it for events and oauth login', () => {
		const fetchMock = vi.fn().mockResolvedValue({ ok: true })
		vi.stubGlobal('fetch', fetchMock)
		window.history.replaceState({}, '', '/app/login?visitor_id=url-visitor-123&utm_source=site')

		trackEvent('login_start', { surface: 'app', placement: 'login-page' })
		const loginURL = buildOAuth2LoginURL('/app')
		const url = new URL(loginURL, 'https://kition.ai')
		const payload = JSON.parse(String((fetchMock.mock.calls[0][1] as RequestInit).body))

		expect(ensureVisitorID()).toBe('url-visitor-123')
		expect(document.cookie).toContain('kition_visitor_id=url-visitor-123')
		expect(payload.visitor_id).toBe('url-visitor-123')
		expect(url.searchParams.get('visitor_id')).toBe('url-visitor-123')
		expect(url.searchParams.get('utm_source')).toBe('site')
	})

	it('keeps an existing visitor cookie ahead of raw URL visitor_id for events and oauth login', () => {
		const fetchMock = vi.fn().mockResolvedValue({ ok: true })
		vi.stubGlobal('fetch', fetchMock)
		document.cookie = 'kition_visitor_id=cookie-visitor; Path=/'
		window.history.replaceState({}, '', '/app/login?visitor_id=url-visitor&utm_source=site')

		trackEvent('login_start', { surface: 'app', visitor_id: 'url-visitor', placement: 'login-page' })
		const loginURL = buildOAuth2LoginURL('/app')
		const url = new URL(loginURL, 'https://kition.ai')
		const payload = JSON.parse(String((fetchMock.mock.calls[0][1] as RequestInit).body))

		expect(ensureVisitorID()).toBe('cookie-visitor')
		expect(payload.visitor_id).toBe('cookie-visitor')
		expect(url.searchParams.get('visitor_id')).toBe('cookie-visitor')
		expect(url.searchParams.get('utm_source')).toBe('site')
	})

  it('normalizes app-internal return targets under /app before redirecting to oauth2 login', () => {
    const loginURL = buildOAuth2LoginURL('/billing?status=success&session_id=cs_test_123')
    const url = new URL(loginURL, 'https://kition.ai')

    expect(url.searchParams.get('return_to')).toBe('/app/billing?status=success&session_id=cs_test_123')
  })

  it('keeps absolute preview return targets unchanged', () => {
    expect(normalizeAppReturnTo('https://kition.ai/p/share-token')).toBe('https://kition.ai/p/share-token')
  })

  it('rejects untrusted absolute and protocol-relative return targets (open-redirect guard)', () => {
    expect(normalizeAppReturnTo('https://evil.com/phish')).toBe('/app')
    expect(normalizeAppReturnTo('http://kition.ai.evil.com')).toBe('/app')
    expect(normalizeAppReturnTo('//evil.com')).toBe('/app')
    expect(normalizeAppReturnTo('/\\evil.com')).toBe('/app')
    // Trusted subdomains remain allowed.
    expect(normalizeAppReturnTo('https://app.kition.ai/p/x')).toBe('https://app.kition.ai/p/x')
  })

  it('returns to /app only: any other path of the site is one below it', () => {
    for (const target of ['/ops/console', '/ops/console/users?page=2', '/ops/console#top']) {
      expect(normalizeAppReturnTo(target)).toBe(`/app${target}`)
    }
    expect(normalizeAppReturnTo('//evil.example/ops/console')).toBe('/app')
    expect(normalizeAppReturnTo('https://evil.example/ops/console')).toBe('/app')
    expect(normalizeAppReturnTo('/ops/console/../api/admin')).toBe('/app')
  })

  it('rejects path-traversal return targets that would escape the /app sandbox', () => {
    expect(normalizeAppReturnTo('/app/../admin')).toBe('/app')
    expect(normalizeAppReturnTo('/app/%2e%2e/admin')).toBe('/app')
    expect(normalizeAppReturnTo('/app/..%2fadmin')).toBe('/app')
    // Legitimate nested app paths still pass through untouched.
    expect(normalizeAppReturnTo('/app/billing')).toBe('/app/billing')
  })

  it('initializes gtag using arguments objects so ga4 can consume the queue', async () => {
    vi.stubEnv('VITE_GA4_MEASUREMENT_ID', 'G-TESTAPP123')

    const { initAnalytics } = await import('./analytics')
    initAnalytics()

    const dataLayer = window.dataLayer as IArguments[]

    expect(dataLayer).toHaveLength(2)
    expect(Array.isArray(dataLayer[0])).toBe(false)
    expect(dataLayer[0][0]).toBe('js')
    expect(dataLayer[1][0]).toBe('config')
    expect(dataLayer[1][1]).toBe('G-TESTAPP123')
    expect(document.getElementById('ga4-script')?.getAttribute('src')).toContain('G-TESTAPP123')
  })

  it('uses the production measurement id when no build override is provided', async () => {
    const { defaultGA4MeasurementID, initAnalytics } = await import('./analytics')
    initAnalytics()

    expect(defaultGA4MeasurementID).toBe('G-GBYV8G0T4S')
    expect(document.getElementById('ga4-script')?.getAttribute('src')).toContain('G-GBYV8G0T4S')
  })
})

describe('campaign (utm) capture', () => {
  afterEach(() => {
    window.localStorage.clear()
    window.sessionStorage.clear()
    window.history.replaceState({}, '', '/')
    document.cookie = 'kition_visitor_id=; Max-Age=0; Path=/'
    vi.unstubAllGlobals()
    vi.resetModules()
  })

  it('keeps the landing utm_* first-touch for the session and strips them from the URL', async () => {
    window.localStorage.setItem(CONSENT_STORAGE_KEY, 'granted')
    const fetchMock = vi.fn().mockResolvedValue({ ok: true })
    vi.stubGlobal('fetch', fetchMock)
    window.history.replaceState({ idx: 0 }, '', '/docs/articles/x?invite=abc&utm_source=hn&utm_medium=post&utm_campaign=pre1#top')

    const analytics = await import('./analytics')
    expect(analytics.captureCampaign()).toEqual({ utm_source: 'hn', utm_medium: 'post', utm_campaign: 'pre1' })
    expect(`${window.location.pathname}${window.location.search}${window.location.hash}`).toBe('/docs/articles/x?invite=abc#top')
    expect(window.history.state).toEqual({ idx: 0 })
    expect(JSON.parse(window.sessionStorage.getItem(analytics.CAMPAIGN_STORAGE_KEY) ?? '{}')).toEqual({ utm_source: 'hn', utm_medium: 'post', utm_campaign: 'pre1' })

    // A later campaign link in the same session does not replace the first touch.
    window.history.replaceState({}, '', '/pricing?utm_source=x&utm_campaign=d0')
    analytics.captureCampaign()
    expect(window.location.search).toBe('')

    analytics.trackPageView('/pricing', '?utm_source=x&utm_campaign=d0', 'site')
    analytics.trackEvent('download_click', { surface: 'site', platform: 'mac' })
    const pageView = JSON.parse(String((fetchMock.mock.calls[0][1] as RequestInit).body))
    const download = JSON.parse(String((fetchMock.mock.calls[fetchMock.mock.calls.length - 1][1] as RequestInit).body))
    expect(pageView).toMatchObject({ event_name: 'page_view', utm_source: 'hn', utm_medium: 'post', utm_campaign: 'pre1' })
    expect(pageView.metadata.page_search).toBe('')
    expect(download).toMatchObject({ event_name: 'download_click', utm_source: 'hn', utm_campaign: 'pre1' })

    // A full reload in the tab still knows the campaign.
    vi.resetModules()
    const reloaded = await import('./analytics')
    expect(reloaded.campaignParams()).toEqual({ utm_source: 'hn', utm_medium: 'post', utm_campaign: 'pre1' })
  })

  it('never sends the newsletter unsubscribe token to analytics', async () => {
    window.localStorage.setItem(CONSENT_STORAGE_KEY, 'granted')
    const fetchMock = vi.fn().mockResolvedValue({ ok: true })
    vi.stubGlobal('fetch', fetchMock)
    const gtag = vi.fn()
    window.gtag = gtag
    const token = 'ab'.repeat(32)
    window.history.replaceState({}, '', `/newsletter/unsubscribe?token=${token}&ref=mail`)

    const analytics = await import('./analytics')
    analytics.trackPageView('/newsletter/unsubscribe', `?token=${token}&ref=mail`, 'site')
    const pageView = JSON.parse(String((fetchMock.mock.calls[0][1] as RequestInit).body))
    expect(pageView.metadata.page_search).toBe('?ref=mail')
    expect(JSON.stringify(pageView)).not.toContain(token)
    expect(gtag).toHaveBeenCalledWith('event', 'page_view', expect.objectContaining({ page_location: 'http://localhost:3000/newsletter/unsubscribe?ref=mail' }))
    for (const call of gtag.mock.calls) expect(JSON.stringify(call)).not.toContain(token)
    delete window.gtag
  })

  it('without consent strips the URL and keeps the campaign in memory only', async () => {
    window.history.replaceState({}, '', '/?utm_source=x&utm_campaign=pre2')
    const analytics = await import('./analytics')
    expect(analytics.captureCampaign()).toEqual({ utm_source: 'x', utm_campaign: 'pre2' })
    expect(window.location.search).toBe('')
    expect(window.sessionStorage.getItem(analytics.CAMPAIGN_STORAGE_KEY)).toBeNull()

    // Accepting later stores it; declining removes it again.
    window.localStorage.setItem(CONSENT_STORAGE_KEY, 'granted')
    analytics.persistCampaign()
    expect(window.sessionStorage.getItem(analytics.CAMPAIGN_STORAGE_KEY)).not.toBeNull()
    window.localStorage.setItem(CONSENT_STORAGE_KEY, 'denied')
    analytics.revokeAnalytics()
    expect(window.sessionStorage.getItem(analytics.CAMPAIGN_STORAGE_KEY)).toBeNull()
  })

  it('leaves a URL without utm_* untouched', async () => {
    window.history.replaceState({}, '', '/kits?tab=photo')
    const replace = vi.spyOn(window.history, 'replaceState')
    const analytics = await import('./analytics')
    expect(analytics.captureCampaign()).toEqual({})
    expect(replace).not.toHaveBeenCalled()
    replace.mockRestore()
  })
})
