import '@kition-websites/ui/styles/landing.css'
import type { ReactNode } from 'react'
import { SITE_URL } from '@kition-websites/ui/site'
import { ogImage } from '@kition-websites/seo/og'
import { Seo, breadcrumbJsonLd } from '@kition-websites/ui/routed/seo'
import { PlaygroundApp } from '../islands/PlaygroundApp'

/** The page's heading, and the playground itself (an island the page file places in `app`). */
export default function Playground({ app }: { app?: ReactNode }) {
  return (
    <div className="kl">
      <Seo displayFont ogImage={ogImage('dev-playground')}
        title="Playground — the Kition SDK live in your browser"
        description="Open a spreadsheet, slide deck, document, PSD or Markdown note in the real Kition editors, or open your own file: it stays in your browser. Edit, download, and copy the code that does the same in your product."
        jsonLd={breadcrumbJsonLd([{ name: 'Developers', url: SITE_URL + '/' }, { name: 'Playground', url: SITE_URL + '/playground' }])}
      />
      <header className="pg-hero wrap dv-play-hero">
        <p className="dv-eyebrow"><i aria-hidden="true" />Playground · live editors</p>
        <h1 className="d">The real editors, live</h1>
        <p className="pg-lede">
          Pick a kit, open a sample or your own file, edit it and download the result. Your file stays in this tab: nothing
          is uploaded. Under it: the code that puts the same editor in your product, and how to hand the file to an agent.
        </p>
      </header>

      {app ?? <PlaygroundApp />}
    </div>
  )
}
