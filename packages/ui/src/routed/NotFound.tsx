import { Link } from './router'
import { useLocale } from './i18n'
import { Container } from '../components/Container'
import { Seo } from './seo'

export default function NotFound() {
  const { t, path } = useLocale()
  return (
    <>
      <Seo title={t.notFound.title} description={t.notFound.desc} noindex />
      <Container className="flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
        <p className="text-h2 font-mono text-white/45">{t.notFound.code}</p>
        <h1 className="mt-4 text-h2 text-ink">{t.notFound.title}</h1>
        <p className="mt-3 max-w-md text-white/70">{t.notFound.desc}</p>
        <Link to={path('/')} className="btn-primary mt-8">
          {t.notFound.cta}
        </Link>
      </Container>
    </>
  )
}
