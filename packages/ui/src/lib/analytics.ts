import { APP_ANALYTICS_EVENTS } from './analytics-events'
import { analyticsConsented } from './consent'

const TRACKED_PARAMS = [
  'invite',
  'visitor_id',
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_term',
  'utm_content',
  'utm_id',
] as const

/** Campaign parameters kept first-touch for the session and stripped from the visible URL. */
export const UTM_PARAMS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'utm_id'] as const
/** Secret query parameters (the newsletter unsubscribe token) never sent to analytics. */
export const PRIVATE_PARAMS = ['token'] as const
/** sessionStorage key of the session's first-touch campaign (written only with analytics consent). */
export const CAMPAIGN_STORAGE_KEY = 'kition_campaign'
const utmMaxLength = 191

type EventParams = Record<string, string | number | boolean | undefined>
type TrackPayload = Record<string, string | number | boolean | Record<string, string | number | boolean> | undefined>

declare global {
  interface Window {
    dataLayer?: unknown[]
    gtag?: (...args: unknown[]) => void
  }
}

export const defaultGA4MeasurementID = 'G-GBYV8G0T4S'
const measurementID = import.meta.env.VITE_GA4_MEASUREMENT_ID?.trim() || defaultGA4MeasurementID
let analyticsInitialized = false
const appBasePath = '/app'
const visitorCookieName = 'kition_visitor_id'
const visitorCookieMaxAge = 180 * 24 * 60 * 60

/** Google Analytics runs only with a measurement ID and the visitor's consent. */
export function analyticsEnabled() {
  return Boolean(measurementID) && analyticsConsented()
}

export function analyticsSurface(pathname: string): 'site' | 'app' {
  return pathname === appBasePath || pathname.startsWith(`${appBasePath}/`) ? 'app' : 'site'
}

export function initAnalytics() {
  if (!analyticsEnabled() || analyticsInitialized) return
  if (typeof window === 'undefined' || typeof document === 'undefined') return
  delete (window as unknown as Record<string, unknown>)[`ga-disable-${measurementID}`]

  const scriptID = 'ga4-script'
  if (!document.getElementById(scriptID)) {
    const script = document.createElement('script')
    script.id = scriptID
    script.async = true
    script.src = `https://www.googletagmanager.com/gtag/js?id=${measurementID}`
    document.head.appendChild(script)
  }

  window.dataLayer = window.dataLayer ?? []
  window.gtag =
    window.gtag ??
    function gtag() {
      window.dataLayer?.push(arguments)
    }
  window.gtag('js', new Date())
  window.gtag('config', measurementID, { send_page_view: false })
  analyticsInitialized = true
}

export function extractAttributionParams(currentSearch: string) {
	const source = new URLSearchParams(currentSearch)
	return Object.fromEntries(
		TRACKED_PARAMS.flatMap((key) => {
      const value = source.get(key)
      return value ? [[key, value]] : []
    }),
	)
}

/**
 * The session's first-touch campaign. It lives in memory for the page (no storage, so no consent
 * needed) and, once the visitor accepts analytics, in sessionStorage so it survives reloads and
 * full-page navigations within the tab.
 */
let sessionCampaign: Record<string, string> | null = null

function readStoredCampaign(): Record<string, string> | null {
  try {
    const raw = window.sessionStorage.getItem(CAMPAIGN_STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as unknown
    if (!parsed || typeof parsed !== 'object') return null
    const campaign = Object.fromEntries(
      UTM_PARAMS.flatMap((key) => {
        const value = (parsed as Record<string, unknown>)[key]
        return typeof value === 'string' && value ? [[key, value.slice(0, utmMaxLength)]] : []
      }),
    )
    return Object.keys(campaign).length > 0 ? campaign : null
  } catch {
    return null
  }
}

/** The session's first-touch utm_* values ({} when the visit did not come from a campaign link). */
export function campaignParams(): Record<string, string> {
  if (typeof window === 'undefined') return {}
  if (!sessionCampaign) sessionCampaign = readStoredCampaign()
  return sessionCampaign ? { ...sessionCampaign } : {}
}

/** Writes the in-memory campaign to sessionStorage, only with analytics consent. */
export function persistCampaign() {
  if (typeof window === 'undefined' || !sessionCampaign || !analyticsConsented()) return
  try {
    window.sessionStorage.setItem(CAMPAIGN_STORAGE_KEY, JSON.stringify(sessionCampaign))
  } catch {
    // Storage blocked: the campaign lasts for this page only.
  }
}

/**
 * Reads utm_* from the landing URL, keeps them as the session's campaign unless one is already
 * kept (first touch wins), then removes them from the visible URL with history.replaceState so
 * shared links and bookmarks do not carry them. Other query parameters are left alone.
 */
export function captureCampaign() {
  if (typeof window === 'undefined') return {}
  const url = new URL(window.location.href)
  const found = Object.fromEntries(
    UTM_PARAMS.flatMap((key) => {
      const value = url.searchParams.get(key)?.trim()
      return value ? [[key, value.slice(0, utmMaxLength)]] : []
    }),
  )
  if (Object.keys(found).length > 0 && Object.keys(campaignParams()).length === 0) {
    sessionCampaign = found
    persistCampaign()
  }
  if (UTM_PARAMS.some((key) => url.searchParams.has(key))) {
    for (const key of UTM_PARAMS) url.searchParams.delete(key)
    window.history.replaceState(window.history.state, '', `${url.pathname}${url.search}${url.hash}`)
  }
  return campaignParams()
}

/** Google Analytics' manual campaign fields, since the utm_* are gone from the URL it reads. */
function gaCampaignParams(): EventParams {
  const campaign = campaignParams()
  return {
    campaign_source: campaign.utm_source,
    campaign_medium: campaign.utm_medium,
    campaign_name: campaign.utm_campaign,
    campaign_term: campaign.utm_term,
    campaign_content: campaign.utm_content,
    campaign_id: campaign.utm_id,
  }
}

function attributionWithVisitorID(currentSearch: string) {
	const attrs: Record<string, string> = { ...extractAttributionParams(currentSearch), ...campaignParams() }
	const visitorID = ensureVisitorID(currentSearch)
	if (!visitorID) {
		delete attrs.visitor_id
		return attrs
	}
	return { ...attrs, visitor_id: visitorID }
}

// A safe return_to must be a root-relative path. Reject absolute URLs
// (`http://…`, which don't start with `/`) and protocol-relative values
// (`//evil.com`, `/\evil.com`) to prevent open-redirect / OAuth phishing.
export function isSafeInternalPath(path: string): boolean {
  return path.startsWith('/') && !path.startsWith('//') && !path.startsWith('/\\')
}

// Absolute return targets are only honored for Kition-owned hosts (e.g. the
// share/preview flow returning to https://kition.ai/p/...). Everything else
// falls back to the app base path so an attacker cannot use return_to for an
// open redirect / OAuth phishing bounce.
const trustedReturnHosts = ['kition.ai']

function isTrustedAbsoluteURL(value: string): boolean {
  try {
    const u = new URL(value)
    if (u.protocol !== 'https:' && u.protocol !== 'http:') return false
    const host = u.hostname.toLowerCase()
    return trustedReturnHosts.some((h) => host === h || host.endsWith(`.${h}`))
  } catch {
    return false
  }
}

function decodeForTraversalCheck(value: string): string {
  try {
    return decodeURIComponent(value)
  } catch {
    return value
  }
}

export function normalizeAppReturnTo(returnTo = appBasePath) {
  const requested = returnTo.trim()
  if (!requested) return appBasePath
  if (/^https?:\/\//i.test(requested)) {
    return isTrustedAbsoluteURL(requested) ? requested : appBasePath
  }
  if (!isSafeInternalPath(requested)) return appBasePath
  // Reject path traversal (raw or percent-encoded) so return_to can't escape the
  // /app sandbox to a sibling route once the browser/backend resolves it.
  if (decodeForTraversalCheck(requested).includes('..')) return appBasePath
  if (
    requested === '/api/oauth/desktop/authorize' || requested.startsWith('/api/oauth/desktop/authorize?') ||
    requested === '/api/cli/login/complete' || requested.startsWith('/api/cli/login/complete?') ||
    requested === '/api/cli/login/verify' || requested.startsWith('/api/cli/login/verify?')
  ) {
    return requested
  }
  if (
    requested === appBasePath ||
    requested.startsWith(`${appBasePath}/`) ||
    requested.startsWith(`${appBasePath}?`) ||
    requested.startsWith(`${appBasePath}#`)
  ) {
    return requested
  }
  if (requested === '/') return appBasePath
  if (requested.startsWith('/?') || requested.startsWith('/#')) {
    return `${appBasePath}${requested.slice(1)}`
  }
  return `${appBasePath}${requested}`
}

/** The visitor cookie's ID, created on first use. Without analytics consent there is none. */
export function ensureVisitorID(currentSearch = window.location.search) {
	if (typeof document === 'undefined') return ''
	if (!analyticsConsented()) return ''
	const existing = readCookie(visitorCookieName)
	if (existing && isVisitorIDValid(existing)) return existing
	const fromURL = new URLSearchParams(currentSearch).get('visitor_id')?.trim()
	const visitorID = fromURL && isVisitorIDValid(fromURL) ? fromURL : generateVisitorID()
	writeVisitorCookie(visitorID)
	return visitorID
}

export function buildOAuth2LoginURL(returnTo = '/app', currentSearch = window.location.search) {
  return buildProviderLoginURL('oauth2', returnTo, currentSearch)
}

export function buildGitHubLoginURL(returnTo = '/app', currentSearch = window.location.search) {
  return buildProviderLoginURL('github', returnTo, currentSearch)
}

export const buildGoogleLoginURL = buildOAuth2LoginURL

function buildProviderLoginURL(provider: 'oauth2' | 'google' | 'github', returnTo: string, currentSearch: string) {
  const url = new URL(`/api/auth/${provider}/login`, window.location.origin)
  url.searchParams.set('return_to', normalizeAppReturnTo(returnTo))

	const attrs = attributionWithVisitorID(currentSearch)
  for (const [key, value] of Object.entries(attrs)) {
    url.searchParams.set(key, value)
  }

  trackAttributionCarry(url.pathname, attrs)

  return `${url.pathname}${url.search}`
}

/** Sends an event to Kition and Google Analytics, only after the visitor accepted analytics. */
export function trackEvent(name: string, params: EventParams = {}) {
  if (typeof window === 'undefined') return
  if (!analyticsConsented()) return
  const payload = buildTrackPayload(name, params)
  void postFirstPartyEvent(payload)
  if (analyticsEnabled()) {
    const campaign = Object.fromEntries(Object.entries(gaCampaignParams()).filter(([, value]) => value !== undefined))
    window.gtag?.('event', name, { ...campaign, ...privatePageLocation(), ...params })
  }
}

/** Google Analytics reads page_location from the address bar; give it one without secrets. */
function privatePageLocation(): { page_location?: string } {
  const url = new URL(window.location.href)
  if (!PRIVATE_PARAMS.some((key) => url.searchParams.has(key))) return {}
  for (const key of PRIVATE_PARAMS) url.searchParams.delete(key)
  return { page_location: url.toString() }
}

export function trackPageView(pathname: string, currentSearch: string, surface: 'site' | 'app' = 'app') {
  const attrs = extractAttributionParams(currentSearch)
  // The session's first-touch campaign wins over utm_* still in the router's location.
  trackEvent('page_view', {
    page_path: pathname,
    page_search: stripCampaignSearch(currentSearch),
    surface,
    ...attrs,
    ...campaignParams(),
  })
  if (Object.keys(attrs).length > 0) {
    trackEvent(APP_ANALYTICS_EVENTS.inviteParamHit, { surface, page_path: pathname, ...attrs })
  }
}

function stripCampaignSearch(search: string) {
  const params = new URLSearchParams(search)
  for (const key of UTM_PARAMS) params.delete(key)
  for (const key of PRIVATE_PARAMS) params.delete(key)
  const rest = params.toString()
  return rest ? `?${rest}` : ''
}

function trackAttributionCarry(destinationPath: string, attrs: Record<string, string>) {
  if (Object.keys(attrs).length === 0) return
  trackEvent(APP_ANALYTICS_EVENTS.inviteParamCarried, {
    surface: 'app',
    destination_path: destinationPath,
    ...attrs,
  })
}

function buildTrackPayload(name: string, params: EventParams): TrackPayload {
	const attrs = attributionWithVisitorID(window.location.search)
	const payload: TrackPayload = {
		...attrs,
		event_name: name,
		surface: typeof params.surface === 'string' ? params.surface : 'app',
		page_path: typeof params.page_path === 'string' ? params.page_path : window.location.pathname,
		referrer: document.referrer || undefined,
	}
  const metadata: Record<string, string | number | boolean> = {}
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined) continue
    if (key === 'visitor_id') continue
    if (['surface', 'invite', 'utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'utm_id', 'page_path', 'referrer', 'api_key_id', 'order_id'].includes(key)) {
      payload[key] = value
    } else {
      metadata[key] = value
    }
  }
  if (Object.keys(metadata).length > 0) {
    payload.metadata = metadata
  }
  return payload
}

async function postFirstPartyEvent(payload: TrackPayload) {
  try {
    await fetch('/api/events/track', {
      method: 'POST',
      credentials: 'include',
      keepalive: true,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
  } catch {
    // Analytics must never block navigation.
  }
}

/**
 * After the visitor declines: stop Google Analytics on this page and delete the
 * visitor cookie and the cookies Google Analytics set.
 */
export function revokeAnalytics() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return
  try {
    window.sessionStorage.removeItem(CAMPAIGN_STORAGE_KEY)
  } catch {
    // Storage blocked: nothing was stored.
  }
  if (measurementID) {
    ;(window as unknown as Record<string, unknown>)[`ga-disable-${measurementID}`] = true
  }
  const names = document.cookie
    .split(';')
    .map((part) => part.trim().split('=')[0])
    .filter((name) => name === visitorCookieName || name === '_ga' || name.startsWith('_ga_'))
  const host = window.location.hostname
  const domains = ['', host, `.${host.split('.').slice(-2).join('.')}`]
  for (const name of names) {
    for (const domain of domains) {
      document.cookie = `${name}=; Max-Age=0; Path=/${domain ? `; Domain=${domain}` : ''}`
    }
  }
}

function readCookie(name: string) {
  if (typeof document === 'undefined') return undefined
  return document.cookie
    .split(';')
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${name}=`))
		?.slice(name.length + 1)
}

function writeVisitorCookie(visitorID: string) {
	if (typeof document === 'undefined') return
	const secure = window.location.protocol === 'https:' ? '; Secure' : ''
	document.cookie = `${visitorCookieName}=${encodeURIComponent(visitorID)}; Max-Age=${visitorCookieMaxAge}; Path=/; SameSite=Lax${secure}`
}

function isVisitorIDValid(value: string) {
	return value.length > 0 && value.length <= 96 && /^[A-Za-z0-9_.:-]+$/.test(value)
}

function generateVisitorID() {
  if (typeof crypto === 'undefined') return ''
  if (crypto.randomUUID) {
    return crypto.randomUUID()
  }
  const bytes = new Uint8Array(16)
  crypto.getRandomValues(bytes)
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('')
}
