// Build time only (it reads the translations): a One page component's tree in its language.
import type { ReactNode } from 'react'
import { InLocale } from '@kition-websites/ui/i18n/locale-context'
import { copyFor, copyOrEnglish } from '@kition-websites/ui/i18n/server'
import { ClaimCopy } from '@kition-websites/ui/components/sites/ClaimText'
import { OneCopy } from './one-copy'
import { ShotAltCopy } from './OneShot'

/**
 * Renders `children` in `locale` (one.kition.ai's pages are not routed: the page passes its locale):
 * `useCopy` and `useHref` follow it, and the shared parts (claims, calls to action, plan cards,
 * screenshots' alt text) show the page's language.
 */
export function OnePage({ locale, children }: { locale: string; children?: ReactNode }) {
  return (
    <InLocale locale={locale}>
      <OneCopy common={copyFor('one-common', locale)}>
        <ShotAltCopy alts={copyOrEnglish('site', locale).oneShots}>
          <ClaimCopy claims={copyFor('claims-one', locale)}>{children}</ClaimCopy>
        </ShotAltCopy>
      </OneCopy>
    </InLocale>
  )
}
