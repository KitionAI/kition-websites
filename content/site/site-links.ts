// Single source of truth for every external URL/account the marketing site links to.
// Add an account here only once it exists.
export const SITE_LINKS = {
  // Public source repository and release channel.
  releases: 'https://github.com/KitionAI/kition/releases/latest',
  // GitHub repository shown in marketing and used for star counts.
  githubRepo: 'https://github.com/KitionAI/kition',
  // Searchable public support, workflow showcase, and product discussion hub.
  githubDiscussions: 'https://github.com/KitionAI/kition/discussions',
  githubApiRepo: 'KitionAI/kition',
  githubOrg: 'https://github.com/KitionAI',
  discord: 'https://discord.gg/xKu4UZp3q8',
  reddit: 'https://www.reddit.com/r/Kition',
  x: 'https://x.com/KitionAI',
  universe: 'https://universe.kition.ai/',
  // Kition Showcase, sample documents built by every kit: a separate static site mounted on
  // kition.ai/showcase (not a portal route), so links to it are full-page loads.
  showcase: 'https://kition.ai/showcase',
  // Kition Tessera, the design system: components, icons, tokens and skins, its own site (D20).
  tessera: 'https://tessera.kition.ai/',
  // Kit Harness Protocol (KHP): the protocol's own site; the header's KHP item opens it.
  khp: 'https://kitharness.org/',
} as const

export type SiteLinkKey = keyof typeof SITE_LINKS
