import { Link } from '@kition-websites/ui/routed/router'
import { useLocale } from '@kition-websites/ui/routed/i18n'
import { Container } from '@kition-websites/ui/components/Container'
import { Seo } from '@kition-websites/ui/routed/seo'
import { downloadLinkLabel } from '@kition-websites/content/site/desktop-release'

export default function Login() {
  const { t, path } = useLocale()
  return (
    <>
      <Seo
        title="Sign in to Kition"
        description="Sign in to manage your KitionAI workspace, hosted credits, subscriptions, downloads, and feedback."
        noindex
      />
      <Container className="flex min-h-[70vh] flex-col items-center justify-center py-20 text-center">
        <div className="rounded-3xl border border-hairline bg-canvas p-10 shadow-sm">
          <h1 className="text-h2 text-ink">{t.pageLabels.login}</h1>
          <p className="mt-4 max-w-md text-white/70">
            Kition Desktop works without an account for core editing and bring-your-own-key workflows. Sign in to manage hosted credits, subscriptions, downloads, and feedback.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <a href="/app/login" className="btn-primary">Sign in to workspace</a>
            <Link to={path('/pricing')} className="btn-ghost">
              {t.pageLabels.pricing}
            </Link>
          </div>
          <p className="mt-8 text-xs text-white/45">
            Want to try the desktop app first?{' '}
            <Link className="link-underline" to={path('/download')}>
              {downloadLinkLabel('Download Kition')}
            </Link>
          </p>
        </div>
      </Container>
    </>
  )
}
