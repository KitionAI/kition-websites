import { createContext, createElement, useContext, type ReactNode } from 'react'
import { CLAIM_TEMPLATES, claim, isShown } from '@kition-websites/content/claims/claims'
import { fmt } from '@kition-websites/content/locales/format'

/**
 * The claims' text in the page's language (docs/i18n.md): a page in a language provides its claims
 * namespace (`claims-one`: the register's text by id, or its template, CLAIM_TEMPLATES), and an
 * island gets the claims it shows in its props. Without a provider a claim is the register's
 * English. Safe in the browser: it holds no translation.
 */
const ClaimCopyContext = createContext<Record<string, string> | null>(null)

/** Renders `children` with the claims' text from `claims` (a claims namespace, or the part an island shows). */
export function ClaimCopy({ claims, children }: { claims: Record<string, string>; children?: ReactNode }) {
  return createElement(ClaimCopyContext.Provider, { value: claims }, children)
}

/** A claim's text in the component's language; with a provider, a claim it lacks fails loudly. */
export function useClaimText(): (id: string) => string {
  const claims = useContext(ClaimCopyContext)
  return (id) => {
    if (!claims) return claim(id).text
    const text = claims[id]
    if (text === undefined) throw new Error(`claim ${id} is not in the page's claims copy (content/locales/computed.ts CLAIMS_SHOWN)`)
    return fmt(text, CLAIM_TEMPLATES[id]?.values ?? {})
  }
}

/** Renders a registered claim, or nothing when its status is switched off for this build. */
export function ClaimText({ id, as: Tag = 'span', className }: { id: string; as?: 'span' | 'p' | 'li'; className?: string }) {
  const text = useClaimText()
  const c = claim(id)
  if (!isShown(c)) return null
  return <Tag className={className} data-claim={id}>{text(id)}</Tag>
}
