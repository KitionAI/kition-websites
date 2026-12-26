// Every address developer.kition.ai prerenders, as the earlier site listed them (its
// marketingPaths('dev')): the way-in pages, the docs, the kit command reference, the agent skills and
// /pricing; since 2026-12-17 also the older docs versions and the Chinese docs pages. The pages' tests check against it, and the site builds each of them.
import { claim, isShown } from '@kition-websites/content/claims/claims'
import { devDocPaths } from '@kition-websites/content/kits/dev-docs'
import { devCommandPaths } from '@kition-websites/content/kits/dev-commands-data'
import { agentSkillPaths } from '@kition-websites/content/kits/agent-skills'
import { docsVersionPaths } from '@kition-websites/content/kits/dev-docs-versions'
import { devDocZhPaths } from '@kition-websites/content/kits/dev-docs-zh'

/** Whether /url (embedding by link, claim D5) is built. */
export const urlPageShown = () => isShown(claim('D5'))

export function devPaths(): string[] {
  return [
    '/',
    '/playground',
    '/embed',
    '/viewer',
    '/headless',
    '/cli',
    '/agents',
    '/kiv',
    '/collaboration',
    ...(urlPageShown() ? ['/url'] : []),
    ...devDocPaths(),
    ...docsVersionPaths(),
    ...devDocZhPaths(),
    ...devCommandPaths(),
    ...agentSkillPaths(),
    '/pricing',
  ]
}

/**
 * Where the 404 page sends an address the site does not build, as the earlier site's router did in
 * the browser: /url goes on to /embed while embedding by link (D5) is hidden. Nothing else on this
 * site was sent on.
 */
export function notFoundRedirects(): Record<string, string> {
  return urlPageShown() ? {} : { '/url': '/embed' }
}
