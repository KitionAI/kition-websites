import '@kition-websites/ui/styles/landing.css'
import { SITE_URL, siteHref } from '@kition-websites/ui/site'
import { ogImage } from '@kition-websites/seo/og'
import { Seo, breadcrumbJsonLd, faqPageJsonLd } from '@kition-websites/ui/routed/seo'
import { claim, isShown } from '@kition-websites/content/claims/claims'
import { ClaimText } from '@kition-websites/ui/components/sites/ClaimText'
import { Faq, type FaqItem } from '@kition-websites/ui/components/sites/Faq'
import { DevCta, DevClose, DevPriceCards, More, SecHead } from '../dev/DevSite'

interface WayIn {
  way: string
  what: string
  price: string
  key: string
  /** The claim the row stands on; its status decides "Available" or "Planned". */
  claim: string
}

const WAYS: WayIn[] = [
  { way: 'Embed in your page', what: '@kition/sdk/embed', price: 'Free', key: 'None', claim: 'D4' },
  { way: 'Viewer, read-only', what: 'KitionViewer in @kition/sdk/embed', price: 'Free', key: 'None', claim: 'D55' },
  { way: 'Script', what: '@kition/sdk/script', price: 'Free', key: 'None', claim: 'D4' },
  { way: 'Local MCP server', what: 'kition mcp · npm install -g @kition/cli', price: 'Free', key: 'None', claim: 'D4' },
  { way: 'Headless', what: 'kition-<kit> executables, on your servers', price: 'Free', key: 'None', claim: 'D6' },
  { way: 'Embed by link, single user', what: '@kition/sdk/embed/server · one signed iframe link', price: 'Free', key: 'None', claim: 'D5' },
]

const status = (id: string) => (claim(id).status === 'later' ? 'Planned' : claim(id).status === 'launch' ? 'At launch' : 'Available')

function pricingFaq(): FaqItem[] {
  return [
    {
      q: 'Do I need a licence key to use the kits?',
      a: `No. ${claim('D16').text} That covers the embedded editors, scripts, a local MCP server and headless kits on your own servers.`,
    },
    {
      q: 'Is headless free in production too?',
      a: `Yes. ${claim('D6').text} Run the kit executables on as many servers as you like, for batch jobs, previews or an agent backend.`,
    },
    {
      q: 'Do our end users need a licence?',
      a: 'No. The kits are free for everyone who uses them in your product, however many users you have.',
    },
    {
      q: 'What about editing the same file together?',
      a: `${claim('D12').text} It is free for up to 10 concurrent connections; ${claim('O21').text} ${claim('O86').text}`,
    },
  ]
}

/** Embedding by link is listed only while its claim (D5) is shown; the other rows are 'now' claims. */
const shownWays = () => WAYS.filter((w) => w.claim !== 'D5' || isShown(claim('D5')))

export default function DevPricing() {
  const faq = pricingFaq()
  const ways = shownWays()
  return (
    <div className="kl">
      <Seo displayFont ogImage={ogImage('dev-pricing')}
        title="Kition SDK pricing — every way in free, with no key"
        description="The Kition SDK is free in every form: embed, script, local MCP and headless, with no key. Real-time co-editing is part of Kition One, free for up to 10 concurrent connections."
        jsonLd={[
          breadcrumbJsonLd([
            { name: 'Developers', url: SITE_URL + '/' },
            { name: 'Pricing', url: SITE_URL + '/pricing' },
          ]),
          faqPageJsonLd(faq),
        ]}
      />
      <header className="pg-hero wrap dv-way-hero">
        <p className="dv-eyebrow"><i aria-hidden="true" />Pricing · free kits, no key</p>
        <h1 className="d">Kits are free.</h1>
        <p className="pg-lede">
          <ClaimText id="D16" /> <ClaimText id="D12" />
        </p>
        <div style={{ marginTop: 24 }}><DevCta placement="dev-pricing-hero" /></div>
      </header>

      <section className="pg-sec wrap" aria-labelledby="pr-plans">
        <h2 className="sr-only" id="pr-plans">Plans</h2>
        <DevPriceCards />
      </section>

      <section className="pg-sec wrap" aria-labelledby="pr-free">
        <SecHead id="pr-free" n="01" eyebrow="Free" title="What is free" />
        <figure className="comparison dv-free">
          <table>
            <caption>Every way in, and what it costs</caption>
            <thead>
              <tr><th scope="col">Way in</th><th scope="col">Price</th><th scope="col">Licence key</th><th scope="col">Status</th></tr>
            </thead>
            <tbody>
              {ways.map((w) => (
                <tr key={w.way} data-claim={w.claim}>
                  <th scope="row">{w.way}<small>{w.what}</small></th>
                  <td className="free">{w.price}</td>
                  <td>{w.key}</td>
                  <td data-value={status(w.claim) === 'Available' ? 'yes' : 'partial'}>{status(w.claim)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </figure>
        <p className="dv-small" style={{ marginTop: 14 }}>
          <ClaimText id="D40" /> <ClaimText id="D35" /> Hosted AI on Kition Cloud runs on compute rented by the month, in{' '}
          <a className="dv-more" href={siteHref('ai', '/pricing')}>Kition credits</a>.
        </p>
      </section>

      <section className="pg-sec wrap" aria-labelledby="pr-coedit">
        <SecHead id="pr-coedit" n="02" eyebrow="Kition One" title="Co-editing" />
        <div className="dv-copy">
          <p className="dv-body">
            <ClaimText id="D12" /> Kition One is free for up to 10 concurrent connections, with every feature. <ClaimText id="O21" /> <ClaimText id="O86" />
          </p>
          <More to="/collaboration">Co-editing and the SDK</More>
        </div>
      </section>

      <section className="pg-sec wrap" aria-labelledby="pr-faq">
        <SecHead id="pr-faq" n="03" eyebrow="FAQ" title="Pricing questions" />
        <Faq items={faq} />
      </section>

      <DevClose title="Start free, with no key" text="Install the package and mount a real editor." placement="dev-pricing" />
    </div>
  )
}
