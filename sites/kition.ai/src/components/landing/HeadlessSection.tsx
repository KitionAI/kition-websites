import { memo } from 'react'
import { claim } from '@kition-websites/content/claims/claims'
import { HEADLESS } from '@kition-websites/content/kits/dev-snippets'
import { CLI_LANDING } from '@kition-websites/content/kits/cli'
import { siteHref } from '@kition-websites/ui/site'
import { pad } from '../../lib/kit-layout'
import { useCopy } from '@kition-websites/ui/i18n/server'
import { rich } from '@kition-websites/ui/i18n/rich'
import { claimText } from '../../lib/claim-text'

/** Each point is a claim (D65, D66, D6); the lede is D64. */
const POINTS = ['D65', 'D66', 'D6'] as const

/**
 * Headless: the kit's native executable, with the developer site's own minimal script
 * (content/kits/dev-snippets.ts HEADLESS, from kition-sdk docs/sdk/script.md) beside it.
 */
export const HeadlessSection = memo(function HeadlessSection() {
  const c = useCopy('home').headless
  const claims = useCopy('claims')
  return (
    <section id="headless" className="pad-y wrap" aria-labelledby="headless-title">
      <div className="grid sec-head" data-rv="">
        <div className="label">{c.label}</div>
        <h2 className="d" id="headless-title">{rich(c.title)}</h2>
        <p className="lede" data-claim="D64">{claimText(claims, 'D64')}</p>
      </div>
      <div className="grid sdk">
        <div className="sdk-copy" data-rv="">
          <ol>
            {POINTS.map((id, i) => (
              <li key={id} data-claim={id}><span>{pad(i + 1)}</span>{claimText(claims, id)}</li>
            ))}
          </ol>
          <p className="lede">{rich(c.cli)}</p>
          <a href={siteHref('dev', '/headless')} className="btn btn-ghost sec-more">
            {c.more} <span className="arr" aria-hidden="true">→</span>
          </a>
          <a href={siteHref('dev', '/cli')} className="btn btn-ghost sec-more">
            {c.cliMore} <span className="arr" aria-hidden="true">→</span>
          </a>
        </div>
        <div className="sdk-demo" data-rv="">
          <div className="code" role="group" aria-label={c.scriptExample}>
            <span className="file">script.ts · from docs/sdk/script.md</span>
            <pre>{HEADLESS}</pre>
          </div>
          <div className="code" role="group" aria-label={c.cliExample} style={{ marginTop: 16 }}>
            <span className="file">terminal · kition</span>
            <pre>{CLI_LANDING}</pre>
          </div>
        </div>
      </div>
    </section>
  )
})
