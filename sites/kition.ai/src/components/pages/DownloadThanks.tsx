import { Section } from '../marketing/Section'
import type { ReactNode } from 'react'
import { SocialCard } from '../marketing/SocialCard'
import { MacDownloads } from '../marketing/MacDownloads'
import { GITHUB_STARS_BUILD, formatStars } from '@kition-websites/content/site/github'
import { GITHUB_STAR_SVG } from '@kition-websites/ui/lib/github-stars'
import { Seo } from '@kition-websites/ui/routed/seo'
import { SITE_LINKS } from '@kition-websites/content/site/site-links'
import { BUILD_FROM_SOURCE, DESKTOP_INSTALLERS, FIRST_RELEASE_MONTH, desktopReleased } from '@kition-websites/content/site/desktop-release'

/** The other installers' short names, for the line under "click here". */
const SHORT: Record<string, string> = { mac: 'macOS, Apple silicon', macIntel: 'macOS, Intel', windows: 'Windows', linux: 'Linux' }

/** What to do once the app is installed: open a file, turn on AI, try a task. */
const FIRST_STEPS = [
  {
    title: 'Open a file you already have',
    text: 'Choose a folder and open a Word, Excel, PowerPoint, PDF or Photoshop file from it. You need no account, and the file keeps its own format.',
    cta: 'Open a folder in Kition',
    href: '/docs/open-workspace',
  },
  {
    title: 'Turn on AI, if you want it',
    text: 'Use Kition Cloud with credits, your own provider key, or an agent already on your computer, such as Codex or Claude Code.',
    cta: 'Set up AI',
    href: '/docs/configure-provider',
  },
  {
    title: 'Ask for a first change',
    text: 'Choose Draft first, describe the change, then compare the draft with your file. Nothing changes in the file until you merge.',
    cta: 'Pick a task to try',
    href: '/use-cases',
  },
]

/**
 * After a download. Once released, the "click here" link names the latest release's file for the
 * visitor's OS (the download script fills it in: data-download-manual; before the script, the list
 * of installers on /download), and every installer is a link below it (an Intel Mac's, for one).
 */
export default function DownloadThanks() {
  const released = desktopReleased()
  const manualUrl = released ? '/download#installers' : BUILD_FROM_SOURCE.href

  // Where to follow Kition after a download, in the owner's order (2026-12-05): star the repository,
  // follow on X, Reddit, Discord. GitHub Discussions is the line under them.
  const socials: Array<{ key: string; title: string; desc: string; cta: string; href: string; badge?: ReactNode }> = [
    {
      key: 'github',
      title: 'GitHub',
      desc: 'The code, the issues and every release. A star helps other people find Kition.',
      cta: 'Star on GitHub',
      href: SITE_LINKS.githubRepo,
      // The header's badge count (the build's, refreshed by the header's one request).
      badge: (
        <span className="inline-flex items-center gap-1 text-white/60 tabular-nums" aria-hidden="true" data-github-stars>
          <span dangerouslySetInnerHTML={{ __html: GITHUB_STAR_SVG }} />
          <span data-github-stars-count>{formatStars(GITHUB_STARS_BUILD)}</span>
        </span>
      ),
    },
    { key: 'x', title: 'X', desc: 'Release announcements and what is new in Kition.', cta: 'Follow @KitionAI', href: SITE_LINKS.x },
    { key: 'reddit', title: 'Reddit', desc: 'Ask questions and show what you made with Kition.', cta: 'Join r/Kition', href: SITE_LINKS.reddit },
    { key: 'discord', title: 'Discord', desc: 'Chat with the people who build Kition.', cta: 'Join the Discord', href: SITE_LINKS.discord },
  ]

  return (
    <>
      <Seo title="Thanks for downloading Kition" description="" noindex />
      <Section tone="canvas" padded="lg">
        <div className="mx-auto max-w-3xl text-center">
          <h1 className="text-h1 text-ink">
            {released ? 'Thanks for downloading Kition!' : 'Kition Desktop is not released yet'}
          </h1>
          {released ? (
            <>
              <p className="mt-4 text-white/50">
                If your download hasn't started,{' '}
                <a href={manualUrl} className="underline" target="_blank" rel="noopener noreferrer" data-download-manual>
                  click here
                </a>
                .
              </p>
              <MacDownloads placement="thanks" className="mt-4 text-white/80" />
              <p className="mt-2 text-sm text-white/40">
                Another system:{' '}
                {DESKTOP_INSTALLERS.map((i, n) => (
                  <span key={i.id}>
                    {n ? ' · ' : null}
                    <a href={i.url} className="underline" data-download-asset={i.id} data-download-placement="thanks">{SHORT[i.id] ?? i.system}</a>
                  </span>
                ))}
              </p>
            </>
          ) : (
            <p className="mt-4 text-white/50">
              The first public release comes in {FIRST_RELEASE_MONTH}. Until then,{' '}
              <a href={manualUrl} className="underline" target="_blank" rel="noopener noreferrer">
                build it from source
              </a>
              .
            </p>
          )}
        </div>
        {released && (
          <div className="mx-auto mt-12 max-w-6xl">
            <h2 className="text-h3 text-center text-ink">Your first ten minutes</h2>
            <ol className="mt-6 grid gap-5 md:grid-cols-3">
              {FIRST_STEPS.map((s, i) => (
                <li key={s.title} className="rounded-2xl border border-hairline bg-canvas p-6">
                  <p className="text-sm text-primary">Step {i + 1}</p>
                  <p className="mt-2 text-h5 text-ink">{s.title}</p>
                  <p className="mt-2 text-sm leading-relaxed text-white/70">{s.text}</p>
                  <a href={s.href} className="mt-4 inline-block text-sm text-primary underline underline-offset-4">{s.cta}</a>
                </li>
              ))}
            </ol>
          </div>
        )}
        <h2 className="mt-16 text-h3 text-center text-ink">Follow Kition</h2>
        <div className="mx-auto mt-6 grid max-w-6xl gap-5 text-center sm:grid-cols-2 lg:grid-cols-4">
          {socials.map((s) => (
            <SocialCard key={s.key} title={s.title} desc={s.desc} cta={s.cta} href={s.href} badge={s.badge} />
          ))}
        </div>
        <p className="mt-8 text-center text-sm text-white/40">
          Questions?{' '}
          <a href={SITE_LINKS.githubDiscussions} className="underline" target="_blank" rel="noopener">GitHub Discussions</a>
        </p>
      </Section>
    </>
  )
}
