export const FLAGS = {
  /** Kition One is publicly downloadable. While false, the primary CTA is "Request early access". */
  onePublic: false,
  npmPublic: true,
  /** Kition Desktop has a published GitHub release (content/site/desktop-installers.mjs): the buttons download it. */
  githubReleases: true as boolean,
  showLaunch: true,
  /** Show claims whose status is 'later'. */
  showLater: true,
  launchCountdown: { enabled: false as boolean, date: '2026-12-01T14:00:00Z' },
  mainSiteLaunched: true as boolean,
  embedDemoLive: (import.meta.env.VITE_EMBED_DEMO_LIVE ?? '') === '1',
} as const
