// A claim's text in the page's language (docs/i18n.md): the `claims` namespace holds the register's
// text, or its template where the text has numbers from the data (CLAIM_TEMPLATES), filled here.
import { CLAIM_TEMPLATES } from '@kition-websites/content/claims/claims'
import { fmt } from '@kition-websites/content/locales/format'

export const claimText = (claims: Record<string, string>, id: string): string => {
  const text = claims[id]
  if (text === undefined) throw new Error(`claim ${id} is not in the claims namespace (content/locales/computed.ts CLAIMS_SHOWN)`)
  return fmt(text, CLAIM_TEMPLATES[id]?.values ?? {})
}
