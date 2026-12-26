import { memo, type ReactNode } from 'react'
import { Link } from '@kition-websites/ui/routed/router'
import { commandFacts } from '@kition-websites/content/kits/dev-commands-data'
import { claim } from '@kition-websites/content/claims/claims'
import { SITE_LINKS } from '@kition-websites/content/site/site-links'
import { siteHref } from '@kition-websites/ui/site'
import { fmt } from '@kition-websites/content/locales/format'
import type { Copy } from '@kition-websites/content/locales/namespaces'
import { useCopy } from '@kition-websites/ui/i18n/server'
import { rich } from '@kition-websites/ui/i18n/rich'
import { claimText } from '../../lib/claim-text'

/** Present facts only (claims D68, D69, D70, D83, D40): how the kits are open and regular, as design. */
const POINTS: { claim: 'D68' | 'D69' | 'D70' | 'D83' | 'D40'; href: string }[] = [
  { claim: 'D68', href: '/blueprint/commands' },
  { claim: 'D69', href: siteHref('dev', '/docs/kits') },
  { claim: 'D70', href: SITE_LINKS.showcase },
  { claim: 'D83', href: siteHref('dev', '/skills') },
  { claim: 'D40', href: SITE_LINKS.githubOrg },
]

// This section is rendered at build time. Derive the shared examples from the same
// catalog as the blueprint so the number of supporting kits never needs a manual edit.
function namingExample(c: Copy<'home'>['learned'], claims: Copy<'claims'>) {
  const facts = commandFacts(['edit.undo', 'edit.redo', 'edit.copy', 'edit.paste'])
  const copies = facts['kits:edit.copy']
  if (facts['kits:edit.undo'] !== facts.kits || facts['kits:edit.redo'] !== facts.kits || copies !== facts['kits:edit.paste']) {
    return claimText(claims, 'D68')
  }
  return fmt(c.naming, { kits: facts.kits, copies })
}

/** A claim's text with its command ids (edit.undo, namespace.action) set as code. */
function withIds(text: string): ReactNode[] {
  return text.split(/(\b[a-z]+\.[a-z][A-Za-z]*\b)/).map((part, i) => (i % 2 ? <code key={i}>{part}</code> : part))
}

/** Built for models to learn: the kits are open and their commands follow one standard. */
export const LearnedSection = memo(function LearnedSection() {
  const c = useCopy('home').learned
  const claims = useCopy('claims')
  return (
    <section id="learned" className="pad-y wrap" aria-labelledby="learned-title">
      <div className="grid sec-head" data-rv="">
        <div className="label">{c.label}</div>
        <h2 className="d" id="learned-title">{rich(c.title)}</h2>
        <p className="lede">{c.lede}</p>
      </div>
      <ul className="kit-facts sec-facts learned-facts">
        {POINTS.map((p) => (
          <li key={p.claim} className="kit-fact" data-rv="" data-claim={p.claim}>
            <h3>{c.points[p.claim].title}</h3>
            <p>{withIds(p.claim === 'D68' ? namingExample(c, claims) : claimText(claims, p.claim))}</p>
            {p.href.startsWith('/')
              ? <Link to={p.href} className="more">{c.points[p.claim].more} →</Link>
              : <Link to={p.href} className="more">{c.points[p.claim].more} →</Link>}
          </li>
        ))}
      </ul>
      <Link to="/blueprint" className="btn btn-ghost sec-more" data-rv="">
        {c.blueprint} <span className="arr" aria-hidden="true">→</span>
      </Link>
    </section>
  )
})
