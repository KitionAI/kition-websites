import { FLAGS } from '../claims/flags'
import { SITE_LINKS } from './site-links'
import { DESKTOP_INSTALLERS, DESKTOP_RELEASE_DATE, DESKTOP_RELEASE_PAGE, DESKTOP_VERSION, type DesktopInstaller } from './desktop-installers.mjs'

export { DESKTOP_INSTALLERS, DESKTOP_RELEASE_DATE, DESKTOP_RELEASE_PAGE, DESKTOP_VERSION, type DesktopInstaller }

export const desktopReleased = (): boolean => FLAGS.githubReleases

export const FIRST_RELEASE_MONTH = 'December 2026'

/** The one line said beside a download button before the first release. */
export const PRE_RELEASE_NOTE = `First release: ${FIRST_RELEASE_MONTH}`

/** Where a pre-release button sends people: the desktop repository's run-from-source guide. */
export const BUILD_FROM_SOURCE = {
  label: 'Build from source',
  href: `${SITE_LINKS.githubRepo}/blob/main/.github/CONTRIBUTING.md#run-from-source`,
} as const

/** The label of a link to the /download page: "Download …" once released, the product's name before. */
export const downloadLinkLabel = (released: string): string => (desktopReleased() ? released : 'Get Kition Desktop')
