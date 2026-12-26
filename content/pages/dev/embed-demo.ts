export const EMBED_DEMO_ORIGIN: string = (import.meta.env.VITE_EMBED_DEMO_ORIGIN ?? 'https://embed.kition.ai').replace(/\/+$/, '')

export const demoLinkUrl = () => `${EMBED_DEMO_ORIGIN}/demo/link`

/** What `POST /demo/link` answers. Times are Unix seconds. */
export interface DemoLink {
  /** The editor page's URL with its signed open token: `<origin>/v1/open?token=ko1.…`. */
  url: string
  /** The visitor's copy of the note: send it back to reopen the same copy. */
  doc: string
  /** Whether this link opened a new copy (the old one, if any, had expired). */
  fresh: boolean
  file: string
  /** When the copy is dropped. */
  expiresAt: number
  /** When the link's token stops opening the page. */
  linkExpiresAt: number
}

export type DemoLinkFailure = 'unreachable' | 'busy'

export class DemoLinkError extends Error {
  constructor(readonly reason: DemoLinkFailure) {
    super(reason === 'busy' ? 'the demo embed server is busy' : 'the demo embed server is not reachable')
  }
}

/** The visitor's copy, kept for this tab's session so /embed and /url reopen the same note. */
const DOC_KEY = 'kition.embed-demo.doc'

export function storedDoc(): string | null {
  try {
    return sessionStorage.getItem(DOC_KEY)
  } catch {
    return null
  }
}

function storeDoc(doc: string) {
  try {
    sessionStorage.setItem(DOC_KEY, doc)
  } catch {
    // No session storage (a private window's settings): every open makes a new copy.
  }
}

/** A fresh link to the visitor's copy (a new copy when there is none or it expired). */
export async function requestDemoLink(doc: string | null = storedDoc()): Promise<DemoLink> {
  let response: Response
  try {
    response = await fetch(demoLinkUrl(), {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(doc ? { doc } : {}),
      credentials: 'omit',
    })
  } catch {
    throw new DemoLinkError('unreachable')
  }
  if (response.status === 503 || response.status === 429) throw new DemoLinkError('busy')
  if (!response.ok) throw new DemoLinkError('unreachable')
  const link = (await response.json().catch(() => null)) as DemoLink | null
  if (!link || typeof link.url !== 'string' || !link.url.startsWith(`${EMBED_DEMO_ORIGIN}/v1/open?token=`) || typeof link.doc !== 'string') throw new DemoLinkError('unreachable')
  storeDoc(link.doc)
  return link
}

/** The link as the page shows it: the token elided, its length kept. */
export function elideToken(url: string): { shown: string; tokenLength: number } {
  const [base, token = ''] = url.split('token=')
  const decoded = decodeURIComponent(token)
  return { shown: `${base}token=ko1.…`, tokenLength: decoded.length }
}
